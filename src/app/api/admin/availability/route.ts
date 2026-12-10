import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk, isValidIsoDate } from "@/lib/apiResponse";
import {
  createGoogleEventForBlockedBlock,
  deleteGoogleCalendarEvent,
} from "@/lib/googleCalendarServer";
import { parseTimeToMinutes } from "@/lib/slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapDateOverrideRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbDateOverrideRow,
} from "@/lib/supabaseServer";
import type { TimeWindow } from "@/lib/types";
import {
  generateOpaqueId,
  isValidTimeHHMM,
  sanitizeText,
} from "@/lib/validation";

function validateWindows(rawWindows: unknown): {
  ok: true;
  windows: TimeWindow[];
} | {
  ok: false;
  error: string;
} {
  if (!Array.isArray(rawWindows)) {
    return { ok: false, error: "windows must be an array." };
  }

  const cleaned: TimeWindow[] = [];
  for (const item of rawWindows) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Each window must specify startTime and endTime." };
    }
    const win = item as Record<string, unknown>;
    const startTime = sanitizeText(win.startTime, 5);
    const endTime = sanitizeText(win.endTime, 5);

    if (!isValidTimeHHMM(startTime) || !isValidTimeHHMM(endTime)) {
      return {
        ok: false,
        error: "Window startTime and endTime must be valid HH:mm strings.",
      };
    }

    if (parseTimeToMinutes(endTime) <= parseTimeToMinutes(startTime)) {
      return {
        ok: false,
        error: "Each time window endTime must be later than startTime.",
      };
    }

    cleaned.push({ startTime, endTime });
  }

  return { ok: true, windows: cleaned };
}

export async function POST(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid availability payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const type = sanitizeText(body.type, 24);

  try {
    if (type === "rule") {
      const dayNum = Number(body.dayOfWeek);
      if (!Number.isInteger(dayNum) || dayNum < 0 || dayNum > 6) {
        return apiError(
          "dayOfWeek must be an integer between 0 (Sunday) and 6 (Saturday).",
          400,
          "INVALID_DAY_OF_WEEK"
        );
      }

      const isOpen = Boolean(body.isOpen);
      const parsedWindows = validateWindows(body.windows ?? []);
      if (!parsedWindows.ok) {
        return apiError(parsedWindows.error, 400, "INVALID_WINDOWS");
      }

      if (isOpen && parsedWindows.windows.length === 0) {
        return apiError(
          "An open weekday must include at least one IST consultation window.",
          400,
          "OPEN_DAY_NEEDS_WINDOWS"
        );
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { data, error } = await supabase
          .from("availability_rules")
          .upsert(
            {
              day_of_week: dayNum,
              is_open: isOpen,
              windows: isOpen ? parsedWindows.windows : [],
              updated_at: new Date().toISOString(),
            },
            { onConflict: "day_of_week" }
          )
          .select("*")
          .single();

        if (error || !data) {
          console.error("POST /api/admin/availability rule error:", error);
          return apiError(
            "Failed to save weekly availability rule.",
            500,
            "DB_UPDATE_FAILED"
          );
        }

        return apiOk({
          source: "supabase" as const,
          rule: mapAvailabilityRuleRowToDomain(data as DbAvailabilityRuleRow),
        });
      }

      const rule = mapAvailabilityRuleRowToDomain({
        day_of_week: dayNum,
        is_open: isOpen,
        windows: isOpen ? parsedWindows.windows : [],
        updated_at: new Date().toISOString(),
      });

      return apiOk({
        source: "demo" as const,
        rule,
      });
    }

    if (type === "block") {
      const title = sanitizeText(body.title, 160);
      const startDateISO = sanitizeText(body.startDateISO, 10);
      const endDateISO = sanitizeText(body.endDateISO, 10);
      const reason = sanitizeText(body.reason, 120) || "Panditji Event Block";
      const reasonTypeRaw = sanitizeText(body.reasonType, 40) || "personal_sadhana";
      const linkedInquiryId = sanitizeText(body.linkedInquiryId, 120) || null;
      const notes = sanitizeText(body.notes, 300) || null;

      let partialDayWindow: { startTime: string; endTime: string } | undefined;
      if (body.partialDayWindow && typeof body.partialDayWindow === "object") {
        const pw = body.partialDayWindow as Record<string, unknown>;
        const startTime = sanitizeText(pw.startTime, 5);
        const endTime = sanitizeText(pw.endTime, 5);
        if (!isValidTimeHHMM(startTime) || !isValidTimeHHMM(endTime)) {
          return apiError(
            "partialDayWindow startTime and endTime must be valid HH:mm strings.",
            400,
            "INVALID_TIME_WINDOW"
          );
        }
        if (parseTimeToMinutes(endTime) <= parseTimeToMinutes(startTime)) {
          return apiError(
            "End time must be later than start time.",
            400,
            "INVALID_TIME_WINDOW"
          );
        }
        partialDayWindow = { startTime, endTime };
      }

      if (title.length < 2) {
        return apiError(
          "Provide a title for the blocked date range.",
          400,
          "MISSING_TITLE"
        );
      }

      if (!isValidIsoDate(startDateISO) || !isValidIsoDate(endDateISO)) {
        return apiError(
          "startDateISO and endDateISO must be valid YYYY-MM-DD dates.",
          400,
          "INVALID_DATE"
        );
      }

      if (endDateISO < startDateISO) {
        return apiError(
          "endDateISO must be on or after startDateISO.",
          400,
          "INVALID_DATE_RANGE"
        );
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const gcalCreated = await createGoogleEventForBlockedBlock({
          title,
          startDateISO,
          endDateISO,
          partialDayWindow,
          notes: notes ?? reason,
        });

        const { data, error } = await supabase
          .from("blocked_ranges")
          .insert({
            title,
            start_date_iso: startDateISO,
            end_date_iso: endDateISO,
            reason,
            reason_type: reasonTypeRaw,
            partial_day_window: partialDayWindow ?? null,
            linked_inquiry_id: linkedInquiryId,
            google_event_id: gcalCreated.googleEventId ?? null,
            notes: notes ?? reason,
          })
          .select("*")
          .single();

        if (error || !data) {
          console.error("POST /api/admin/availability block error:", error);
          return apiError(
            "Failed to create blocked date range.",
            500,
            "DB_INSERT_FAILED"
          );
        }

        return apiOk(
          {
            source: "supabase" as const,
            block: mapBlockedRangeRowToDomain(data as DbBlockedRangeRow),
          },
          201
        );
      }

      const block = mapBlockedRangeRowToDomain({
        id: generateOpaqueId("blk"),
        title,
        start_date_iso: startDateISO,
        end_date_iso: endDateISO,
        reason,
        reason_type: reasonTypeRaw,
        partial_day_window: partialDayWindow ?? null,
        linked_inquiry_id: linkedInquiryId,
        notes: notes ?? reason,
        created_at: new Date().toISOString(),
      });

      return apiOk(
        {
          source: "demo" as const,
          block,
        },
        201
      );
    }

    if (type === "override") {
      const dateISO = sanitizeText(body.dateISO, 10);
      const isClosed = Boolean(body.isClosed);
      const note = sanitizeText(body.note, 200) || null;

      if (!isValidIsoDate(dateISO)) {
        return apiError(
          "dateISO must be a valid YYYY-MM-DD date.",
          400,
          "INVALID_DATE"
        );
      }

      const parsedWindows = validateWindows(body.windows ?? []);
      if (!parsedWindows.ok) {
        return apiError(parsedWindows.error, 400, "INVALID_WINDOWS");
      }

      if (!isClosed && parsedWindows.windows.length === 0) {
        return apiError(
          "Custom date override requires at least one IST window unless marked closed.",
          400,
          "OVERRIDE_NEEDS_WINDOWS"
        );
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { data, error } = await supabase
          .from("date_overrides")
          .upsert(
            {
              date_iso: dateISO,
              is_closed: isClosed,
              windows: isClosed ? [] : parsedWindows.windows,
              note,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "date_iso" }
          )
          .select("*")
          .single();

        if (error || !data) {
          console.error("POST /api/admin/availability override error:", error);
          return apiError(
            "Failed to save date override.",
            500,
            "DB_UPDATE_FAILED"
          );
        }

        return apiOk({
          source: "supabase" as const,
          override: mapDateOverrideRowToDomain(data as DbDateOverrideRow),
        });
      }

      const override = mapDateOverrideRowToDomain({
        date_iso: dateISO,
        is_closed: isClosed,
        windows: isClosed ? [] : parsedWindows.windows,
        note,
        updated_at: new Date().toISOString(),
      });

      return apiOk({
        source: "demo" as const,
        override,
      });
    }

    return apiError(
      "type must be 'rule', 'block', or 'override'.",
      400,
      "INVALID_TYPE"
    );
  } catch (err) {
    console.error("POST /api/admin/availability unexpected error:", err);
    return apiError(
      "Unable to save schedule configuration.",
      500,
      "INTERNAL_ERROR"
    );
  }
}

export async function DELETE(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  const searchParams = request.nextUrl.searchParams;
  const type = sanitizeText(searchParams.get("type"), 24);
  const id = sanitizeText(searchParams.get("id"), 120);
  const dateISO = sanitizeText(searchParams.get("dateISO"), 10);

  try {
    if (type === "block") {
      if (!id) {
        return apiError(
          "Missing block id query parameter.",
          400,
          "MISSING_BLOCK_ID"
        );
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { data: existingRow } = await supabase
          .from("blocked_ranges")
          .select("google_event_id")
          .eq("id", id)
          .maybeSingle();

        const { error } = await supabase
          .from("blocked_ranges")
          .delete()
          .eq("id", id);

        if (error) {
          console.error("DELETE /api/admin/availability block error:", error);
          return apiError(
            "Failed to remove blocked date range.",
            500,
            "DB_DELETE_FAILED"
          );
        }

        const gcalEventId = (existingRow as { google_event_id?: string | null } | null)
          ?.google_event_id;
        if (gcalEventId) {
          await deleteGoogleCalendarEvent(gcalEventId);
        }

        return apiOk({
          source: "supabase" as const,
          deleted: true,
          type: "block",
          id,
        });
      }

      return apiOk({
        source: "demo" as const,
        deleted: true,
        type: "block",
        id,
      });
    }

    if (type === "override") {
      if (!isValidIsoDate(dateISO)) {
        return apiError(
          "Valid dateISO query parameter (YYYY-MM-DD) is required.",
          400,
          "INVALID_DATE"
        );
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { error } = await supabase
          .from("date_overrides")
          .delete()
          .eq("date_iso", dateISO);

        if (error) {
          console.error("DELETE /api/admin/availability override error:", error);
          return apiError(
            "Failed to remove date override.",
            500,
            "DB_DELETE_FAILED"
          );
        }

        return apiOk({
          source: "supabase" as const,
          deleted: true,
          type: "override",
          dateISO,
        });
      }

      return apiOk({
        source: "demo" as const,
        deleted: true,
        type: "override",
        dateISO,
      });
    }

    return apiError(
      "type must be 'block' or 'override'.",
      400,
      "INVALID_TYPE"
    );
  } catch (err) {
    console.error("DELETE /api/admin/availability unexpected error:", err);
    return apiError(
      "Unable to delete schedule entry.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
