import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
import { SERVICE_INQUIRIES_SEED } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapInquiryRowToDomain,
  type DbServiceInquiryRow,
} from "@/lib/supabaseServer";
import type {
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";
import {
  generateInquiryRef,
  generateOpaqueId,
  isValidEmail,
  isValidPhone,
  sanitizeText,
} from "@/lib/validation";

const ALLOWED_INTENTS = new Set<ServiceInquiryIntent>([
  "pooja",
  "e-pooja",
  "katha",
  "general",
]);

const ALLOWED_INQUIRY_STATUSES = new Set<ServiceInquiryStatus>([
  "new",
  "contacted",
  "finalized",
  "archived",
]);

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
    return apiError("Invalid inquiry payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const intentRaw = sanitizeText(body.intent, 24).toLowerCase() as ServiceInquiryIntent;
  const fullName = sanitizeText(body.fullName, 140);
  const phoneWhatsApp = sanitizeText(body.phoneWhatsApp, 32);
  const email = sanitizeText(body.email, 254);
  const city = sanitizeText(body.city, 100) || "Not specified";
  const country = sanitizeText(body.country, 100) || "India";
  const serviceTitle = sanitizeText(body.serviceTitle, 180) || undefined;
  const preferredDateOrMonth =
    sanitizeText(body.preferredDateOrMonth, 140) || undefined;
  const notes = sanitizeText(body.notes, 2000) || "Logged via Seva Desk.";
  const adminNotes = sanitizeText(body.adminNotes, 1000) || undefined;
  const initialStatusRaw = sanitizeText(
    body.status,
    24
  ).toLowerCase() as ServiceInquiryStatus;
  const status: ServiceInquiryStatus =
    initialStatusRaw === "contacted" ? "contacted" : "new";

  if (!ALLOWED_INTENTS.has(intentRaw)) {
    return apiError(
      "intent must be 'pooja', 'e-pooja', 'katha', or 'general'.",
      400,
      "INVALID_INTENT"
    );
  }

  if (!fullName || !phoneWhatsApp) {
    return apiError(
      "fullName and phoneWhatsApp are required.",
      400,
      "MISSING_REQUIRED_FIELDS"
    );
  }

  if (!isValidPhone(phoneWhatsApp)) {
    return apiError(
      "Please enter a valid WhatsApp / phone number with country code.",
      400,
      "INVALID_PHONE"
    );
  }

  if (email && !isValidEmail(email)) {
    return apiError("Please enter a valid email address.", 400, "INVALID_EMAIL");
  }

  const inquiryReference = generateInquiryRef();
  const nowIso = new Date().toISOString();

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data, error } = await supabase
        .from("service_inquiries")
        .insert({
          inquiry_ref: inquiryReference,
          intent: intentRaw,
          service_id: null,
          service_title: serviceTitle ?? null,
          full_name: fullName,
          email,
          phone_whatsapp: phoneWhatsApp,
          country,
          city,
          preferred_date_or_month: preferredDateOrMonth ?? null,
          family_gotra_or_notes: notes,
          status,
          admin_notes: adminNotes ?? null,
        })
        .select("*")
        .single();

      if (error || !data) {
        console.error("POST /api/admin/inquiries insert error:", error);
        return apiError(
          "Unable to save desk inquiry right now.",
          500,
          "DB_INSERT_FAILED"
        );
      }

      return apiOk(
        {
          source: "supabase" as const,
          inquiry: mapInquiryRowToDomain(data as DbServiceInquiryRow),
        },
        201
      );
    }

    const demoInquiry: ServiceInquiry = {
      id: generateOpaqueId("inq"),
      inquiryReference,
      intent: intentRaw,
      serviceTitle,
      fullName,
      email,
      phoneWhatsApp,
      country,
      city,
      preferredDateOrMonth,
      familyGotraOrNotes: notes,
      status,
      adminNotes,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    return apiOk(
      {
        source: "demo" as const,
        inquiry: demoInquiry,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/admin/inquiries unexpected error:", err);
    return apiError(
      "Unable to save desk inquiry right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}

export async function PATCH(request: NextRequest) {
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
    return apiError("Invalid inquiry update payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const inquiryId = sanitizeText(body.inquiryId, 120);
  const hasStatus = typeof body.status === "string" && body.status.trim() !== "";
  const statusRaw = hasStatus
    ? (sanitizeText(body.status, 24).toLowerCase() as ServiceInquiryStatus)
    : undefined;
  const adminNotes =
    typeof body.adminNotes === "string"
      ? sanitizeText(body.adminNotes, 2000)
      : undefined;
  const hasMuhurat =
    "confirmedMuhuratLabel" in body &&
    body.confirmedMuhuratLabel !== undefined;
  const hasGuidanceNote =
    "devoteeGuidanceNote" in body && body.devoteeGuidanceNote !== undefined;
  const hasStreamUrl =
    "ceremonyStreamUrl" in body && body.ceremonyStreamUrl !== undefined;

  if (!inquiryId) {
    return apiError("inquiryId is required.", 400, "MISSING_INQUIRY_ID");
  }

  if (
    !hasStatus &&
    adminNotes === undefined &&
    !hasMuhurat &&
    !hasGuidanceNote &&
    !hasStreamUrl
  ) {
    return apiError(
      "Provide status, adminNotes, or ceremony coordination fields to update.",
      400,
      "NOTHING_TO_UPDATE"
    );
  }

  if (statusRaw && !ALLOWED_INQUIRY_STATUSES.has(statusRaw)) {
    return apiError(
      "status must be 'new', 'contacted', 'finalized', or 'archived'.",
      400,
      "INVALID_STATUS"
    );
  }

  let normalizedMuhurat: string | null | undefined = undefined;
  if (hasMuhurat) {
    if (body.confirmedMuhuratLabel === null) {
      normalizedMuhurat = null;
    } else if (typeof body.confirmedMuhuratLabel !== "string") {
      return apiError(
        "confirmedMuhuratLabel must be a string or null.",
        400,
        "INVALID_MUHURAT_LABEL"
      );
    } else {
      const cleaned = body.confirmedMuhuratLabel
        .replace(/[<>]/g, "")
        .replace(/[\x00-\x1F\x7F]/g, "")
        .trim()
        .slice(0, 180)
        .trim();
      normalizedMuhurat = cleaned === "" ? null : cleaned;
    }
  }

  let normalizedGuidanceNote: string | null | undefined = undefined;
  if (hasGuidanceNote) {
    if (body.devoteeGuidanceNote === null) {
      normalizedGuidanceNote = null;
    } else if (typeof body.devoteeGuidanceNote !== "string") {
      return apiError(
        "devoteeGuidanceNote must be a string or null.",
        400,
        "INVALID_GUIDANCE_NOTE"
      );
    } else {
      const cleaned = body.devoteeGuidanceNote
        .replace(/[<>]/g, "")
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
        .replace(/\r\n?/g, "\n")
        .trim()
        .slice(0, 1500)
        .trim();
      normalizedGuidanceNote = cleaned === "" ? null : cleaned;
    }
  }

  let normalizedStreamUrl: string | null | undefined = undefined;
  if (hasStreamUrl) {
    if (body.ceremonyStreamUrl === null) {
      normalizedStreamUrl = null;
    } else if (typeof body.ceremonyStreamUrl !== "string") {
      return apiError(
        "ceremonyStreamUrl must be a string or null.",
        400,
        "INVALID_STREAM_URL"
      );
    } else {
      const trimmedUrl = body.ceremonyStreamUrl
        .replace(/[\x00-\x1F\x7F]/g, "")
        .trim();
      if (trimmedUrl === "") {
        normalizedStreamUrl = null;
      } else {
        if (trimmedUrl.length > 300 || !trimmedUrl.startsWith("https://")) {
          return apiError(
            "Live E-Pooja / Satsang URL must start with https:// and be 300 characters or fewer.",
            400,
            "INVALID_STREAM_URL"
          );
        }
        try {
          const parsedUrl = new URL(trimmedUrl);
          if (parsedUrl.protocol !== "https:") {
            return apiError(
              "Live E-Pooja / Satsang URL must use https://.",
              400,
              "INVALID_STREAM_URL"
            );
          }
        } catch {
          return apiError(
            "Please enter a valid https:// Live E-Pooja / Satsang URL.",
            400,
            "INVALID_STREAM_URL"
          );
        }
        normalizedStreamUrl = trimmedUrl;
      }
    }
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const updatePayload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (statusRaw) {
        updatePayload.status = statusRaw;
      }
      if (adminNotes !== undefined) {
        updatePayload.admin_notes = adminNotes;
      }
      if (hasMuhurat) {
        updatePayload.confirmed_muhurat_label = normalizedMuhurat ?? null;
      }
      if (hasGuidanceNote) {
        updatePayload.devotee_guidance_note = normalizedGuidanceNote ?? null;
      }
      if (hasStreamUrl) {
        updatePayload.ceremony_stream_url = normalizedStreamUrl ?? null;
      }

      const { data, error } = await supabase
        .from("service_inquiries")
        .update(updatePayload)
        .eq("id", inquiryId)
        .select("*")
        .maybeSingle();

      if (error) {
        console.error("PATCH /api/admin/inquiries error:", error);
        return apiError(
          "Failed to update inquiry.",
          500,
          "DB_UPDATE_FAILED"
        );
      }

      if (!data) {
        return apiError("Inquiry not found.", 404, "INQUIRY_NOT_FOUND");
      }

      return apiOk({
        source: "supabase" as const,
        inquiry: mapInquiryRowToDomain(data as DbServiceInquiryRow),
      });
    }

    const seedMatch = SERVICE_INQUIRIES_SEED.find((i) => i.id === inquiryId);
    const nowIso = new Date().toISOString();
    const updatedInquiry = seedMatch
      ? {
          ...seedMatch,
          ...(statusRaw ? { status: statusRaw } : {}),
          ...(adminNotes !== undefined ? { adminNotes } : {}),
          ...(hasMuhurat
            ? { confirmedMuhuratLabel: normalizedMuhurat ?? undefined }
            : {}),
          ...(hasGuidanceNote
            ? { devoteeGuidanceNote: normalizedGuidanceNote ?? undefined }
            : {}),
          ...(hasStreamUrl
            ? { ceremonyStreamUrl: normalizedStreamUrl ?? undefined }
            : {}),
          updatedAt: nowIso,
        }
      : {
          id: inquiryId,
          ...(statusRaw ? { status: statusRaw } : {}),
          ...(adminNotes !== undefined ? { adminNotes } : {}),
          ...(hasMuhurat
            ? { confirmedMuhuratLabel: normalizedMuhurat ?? undefined }
            : {}),
          ...(hasGuidanceNote
            ? { devoteeGuidanceNote: normalizedGuidanceNote ?? undefined }
            : {}),
          ...(hasStreamUrl
            ? { ceremonyStreamUrl: normalizedStreamUrl ?? undefined }
            : {}),
          updatedAt: nowIso,
        };

    return apiOk({
      source: "demo" as const,
      inquiry: updatedInquiry,
    });
  } catch (err) {
    console.error("PATCH /api/admin/inquiries unexpected error:", err);
    return apiError(
      "Unable to update inquiry status.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
