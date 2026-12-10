import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk, isValidIsoDate } from "@/lib/apiResponse";
import {
  createGoogleEventForBlockedBlock,
  deleteGoogleCalendarEvent,
} from "@/lib/googleCalendarServer";
import { SERVICE_INQUIRIES_SEED } from "@/lib/mockData";
import { parseTimeToMinutes } from "@/lib/slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapBlockedRangeRowToDomain,
  mapInquiryRowToDomain,
  mapKathaEventRow,
  type DbBlockedRangeRow,
  type DbServiceInquiryRow,
} from "@/lib/supabaseServer";
import type {
  BlockedDateRange,
  KathaEvent,
  KathaLanguage,
  ServiceInquiry,
} from "@/lib/types";
import {
  generateOpaqueId,
  isValidTimeHHMM,
  sanitizeText,
} from "@/lib/validation";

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
    return apiError("Invalid inquiry decision payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const inquiryId = sanitizeText(body.inquiryId, 120);
  const decision = sanitizeText(body.decision, 20).toLowerCase();

  if (!inquiryId) {
    return apiError("inquiryId is required.", 400, "MISSING_INQUIRY_ID");
  }

  if (decision !== "approve" && decision !== "decline") {
    return apiError(
      "decision must be 'approve' or 'decline'.",
      400,
      "INVALID_DECISION"
    );
  }

  const adminNotes =
    typeof body.adminNotes === "string"
      ? sanitizeText(body.adminNotes, 2000)
      : undefined;

  if (decision === "decline") {
    try {
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { data: existingInq, error: findErr } = await supabase
          .from("service_inquiries")
          .select("*")
          .eq("id", inquiryId)
          .maybeSingle();

        if (findErr || !existingInq) {
          return apiError("Inquiry not found.", 404, "INQUIRY_NOT_FOUND");
        }

        const prevBlockId = (
          existingInq as { linked_blocked_range_id?: string | null }
        ).linked_blocked_range_id;

        if (prevBlockId) {
          const { data: blkRow } = await supabase
            .from("blocked_ranges")
            .select("google_event_id")
            .eq("id", prevBlockId)
            .maybeSingle();
          const gcalEventId = (
            blkRow as { google_event_id?: string | null } | null
          )?.google_event_id;
          if (gcalEventId) {
            await deleteGoogleCalendarEvent(gcalEventId);
          }
          await supabase.from("blocked_ranges").delete().eq("id", prevBlockId);
        }

        const { data: updatedRow, error: updErr } = await supabase
          .from("service_inquiries")
          .update({
            status: "archived",
            decided_start_date_iso: null,
            decided_end_date_iso: null,
            linked_blocked_range_id: null,
            ...(adminNotes !== undefined ? { admin_notes: adminNotes } : {}),
            updated_at: new Date().toISOString(),
          })
          .eq("id", inquiryId)
          .select("*")
          .single();

        if (updErr || !updatedRow) {
          return apiError(
            "Unable to update inquiry decision.",
            500,
            "DB_UPDATE_FAILED"
          );
        }

        return apiOk({
          source: "supabase" as const,
          decision: "decline" as const,
          inquiry: mapInquiryRowToDomain(updatedRow as DbServiceInquiryRow),
          removedBlockId: prevBlockId ?? null,
        });
      }

      const seedMatch = SERVICE_INQUIRIES_SEED.find((i) => i.id === inquiryId);
      const demoInquiry: ServiceInquiry | undefined = seedMatch
        ? {
            ...seedMatch,
            status: "archived",
            decidedStartDateISO: undefined,
            decidedEndDateISO: undefined,
            linkedBlockedRangeId: undefined,
            ...(adminNotes !== undefined ? { adminNotes } : {}),
            updatedAt: new Date().toISOString(),
          }
        : undefined;

      return apiOk({
        source: "demo" as const,
        decision: "decline" as const,
        inquiry: demoInquiry ?? null,
        removedBlockId: null,
      });
    } catch (err) {
      console.error("POST /api/admin/inquiries/decision decline error:", err);
      return apiError(
        "Unable to decline inquiry right now.",
        500,
        "INTERNAL_ERROR"
      );
    }
  }

  // Approve & Schedule onto Calendar
  const startDateISO = sanitizeText(body.startDateISO, 10);
  const endDateISO = sanitizeText(body.endDateISO, 10) || startDateISO;
  const calendarTitle = sanitizeText(body.calendarTitle, 160);
  const confirmedMuhuratLabel = sanitizeText(body.confirmedMuhuratLabel, 180);
  const devoteeGuidanceNote = sanitizeText(body.devoteeGuidanceNote, 1500);

  if (!isValidIsoDate(startDateISO) || !isValidIsoDate(endDateISO)) {
    return apiError(
      "startDateISO and endDateISO must be valid YYYY-MM-DD dates.",
      400,
      "INVALID_DATE"
    );
  }

  if (endDateISO < startDateISO) {
    return apiError(
      "End date must be on or after start date.",
      400,
      "INVALID_DATE_RANGE"
    );
  }

  let partialDayWindow: { startTime: string; endTime: string } | undefined;
  if (body.partialDayWindow && typeof body.partialDayWindow === "object") {
    const pw = body.partialDayWindow as Record<string, unknown>;
    const startTime = sanitizeText(pw.startTime, 5);
    const endTime = sanitizeText(pw.endTime, 5);
    if (!isValidTimeHHMM(startTime) || !isValidTimeHHMM(endTime)) {
      return apiError(
        "Time window must use valid HH:mm format.",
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

  const rawPublish =
    body.publishPublicKatha && typeof body.publishPublicKatha === "object"
      ? (body.publishPublicKatha as Record<string, unknown>)
      : null;

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data: existingInq, error: findErr } = await supabase
        .from("service_inquiries")
        .select("*")
        .eq("id", inquiryId)
        .maybeSingle();

      if (findErr || !existingInq) {
        return apiError("Inquiry not found.", 404, "INQUIRY_NOT_FOUND");
      }

      const inqRow = existingInq as DbServiceInquiryRow & {
        linked_blocked_range_id?: string | null;
      };

      // Replace prior linked block cleanly if Panditji adjusted approved dates
      if (inqRow.linked_blocked_range_id) {
        const { data: oldBlk } = await supabase
          .from("blocked_ranges")
          .select("google_event_id")
          .eq("id", inqRow.linked_blocked_range_id)
          .maybeSingle();
        const oldGcalId = (oldBlk as { google_event_id?: string | null } | null)
          ?.google_event_id;
        if (oldGcalId) {
          await deleteGoogleCalendarEvent(oldGcalId);
        }
        await supabase
          .from("blocked_ranges")
          .delete()
          .eq("id", inqRow.linked_blocked_range_id);
      }

      const effectiveTitle =
        calendarTitle ||
        `${inqRow.service_title || inqRow.intent.toUpperCase()} — ${inqRow.full_name} (${inqRow.city})`;
      const reasonType =
        inqRow.intent === "katha" ? "bhagwat_katha" : "temple_utsav";
      const reasonLabel =
        inqRow.intent === "katha"
          ? "Approved Bhagwat Katha"
          : "Approved Pooja / E-Pooja";

      const gcalCreated = await createGoogleEventForBlockedBlock({
        title: effectiveTitle,
        startDateISO,
        endDateISO,
        partialDayWindow,
        notes: `Inquiry: ${inqRow.inquiry_ref}\nDevotee: ${inqRow.full_name} (${inqRow.phone_whatsapp})\nLocation: ${inqRow.city}, ${inqRow.country}${
          confirmedMuhuratLabel ? `\nMuhurat: ${confirmedMuhuratLabel}` : ""
        }`,
      });

      const { data: insertedBlock, error: blockErr } = await supabase
        .from("blocked_ranges")
        .insert({
          title: effectiveTitle,
          start_date_iso: startDateISO,
          end_date_iso: endDateISO,
          reason: reasonLabel,
          reason_type: reasonType,
          partial_day_window: partialDayWindow ?? null,
          linked_inquiry_id: inquiryId,
          google_event_id: gcalCreated.googleEventId ?? null,
          notes: `${inqRow.inquiry_ref} • ${inqRow.full_name}`,
        })
        .select("*")
        .single();

      if (blockErr || !insertedBlock) {
        console.error("Failed inserting approved inquiry block:", blockErr);
        return apiError(
          "Unable to block approved dates on calendar.",
          500,
          "DB_INSERT_FAILED"
        );
      }

      const block = mapBlockedRangeRowToDomain(insertedBlock as DbBlockedRangeRow);

      const { data: updatedInq, error: updErr } = await supabase
        .from("service_inquiries")
        .update({
          status: "finalized",
          decided_start_date_iso: startDateISO,
          decided_end_date_iso: endDateISO,
          linked_blocked_range_id: block.id,
          ...(confirmedMuhuratLabel
            ? { confirmed_muhurat_label: confirmedMuhuratLabel }
            : {}),
          ...(devoteeGuidanceNote
            ? { devotee_guidance_note: devoteeGuidanceNote }
            : {}),
          ...(adminNotes !== undefined ? { admin_notes: adminNotes } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", inquiryId)
        .select("*")
        .single();

      if (updErr || !updatedInq) {
        return apiError(
          "Calendar dates blocked, but inquiry status update failed.",
          500,
          "DB_UPDATE_FAILED"
        );
      }

      let createdKathaEvent: KathaEvent | null = null;
      if (rawPublish && rawPublish.enabled === true) {
        const venueName =
          sanitizeText(rawPublish.venueName, 180) ||
          `${inqRow.city}, ${inqRow.country}`;
        const dailyTimingIST =
          sanitizeText(rawPublish.dailyTimingIST, 80) ||
          confirmedMuhuratLabel ||
          "3:00 PM – 6:30 PM IST";
        const languageRaw = sanitizeText(rawPublish.language, 40);
        const language: KathaLanguage =
          languageRaw === "Gujarati" || languageRaw === "Hindi"
            ? languageRaw
            : "Gujarati & Hindi";
        const kathaId = `katha-${inqRow.inquiry_ref.toLowerCase()}`;

        const { data: kathaRow } = await supabase
          .from("katha_events")
          .upsert(
            {
              id: kathaId,
              title: effectiveTitle,
              occasion_type: "Shrimad Bhagwat Katha",
              city: inqRow.city,
              state_or_country: inqRow.country,
              venue_name: venueName,
              start_date_iso: startDateISO,
              end_date_iso: endDateISO,
              daily_timing_ist: dailyTimingIST,
              language,
              host_committee: inqRow.full_name,
              youtube_live_url: "https://www.youtube.com/@raghudadaradheradhe",
              status: "upcoming",
              is_published: true,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          )
          .select("*")
          .maybeSingle();

        if (kathaRow) {
          createdKathaEvent = mapKathaEventRow(
            kathaRow as Record<string, unknown>
          );
        }
      }

      return apiOk({
        source: "supabase" as const,
        decision: "approve" as const,
        inquiry: mapInquiryRowToDomain(updatedInq as DbServiceInquiryRow),
        block,
        kathaEvent: createdKathaEvent,
      });
    }

    // Demo fallback payload
    const nowIso = new Date().toISOString();
    const block: BlockedDateRange = {
      id: generateOpaqueId("blk"),
      title: calendarTitle || "Approved Pooja / Katha",
      reasonType: "bhagwat_katha",
      startDate: startDateISO,
      endDate: endDateISO,
      anchorTimezone: "Asia/Kolkata",
      affectedServiceKinds: "all",
      partialDayWindow,
      isPublicOnCalendar: true,
      linkedInquiryId: inquiryId,
      notes: "Approved by Panditji",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    return apiOk({
      source: "demo" as const,
      decision: "approve" as const,
      inquiry: null,
      block,
      kathaEvent: null,
    });
  } catch (err) {
    console.error("POST /api/admin/inquiries/decision approve error:", err);
    return apiError(
      "Unable to schedule approved inquiry right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
