import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  checkSlidingWindowRateLimit,
  getRequestClientIp,
} from "@/lib/rateLimit";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabaseServer";
import type { ServiceInquiry } from "@/lib/types";
import {
  generateInquiryRef,
  generateOpaqueId,
  validateInquiryPayload,
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  await connection();

  const rateLimit = checkSlidingWindowRateLimit({
    bucket: "public_inquiries",
    identifier: getRequestClientIp(request),
    maxRequests: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return apiError(
      `We have received multiple inquiry submissions from this connection. Please wait ${rateLimit.retryAfterSeconds} seconds or message our WhatsApp Seva Desk (+91 63555 80770).`,
      429,
      "RATE_LIMITED",
      { "Retry-After": String(rateLimit.retryAfterSeconds) }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = validateInquiryPayload(rawBody);
  if (!parsed.ok) {
    return apiError(parsed.error, 400, "VALIDATION_ERROR");
  }

  const data = parsed.data;
  const inquiryReference = generateInquiryRef();
  const nowIso = new Date().toISOString();

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError(
          "Database client could not be initialized.",
          500,
          "DB_UNAVAILABLE"
        );
      }

      // Verify optional serviceId against services table so FK never errors
      let resolvedServiceId: string | null = null;
      let resolvedServiceTitle: string | null = data.serviceTitle ?? null;

      if (data.serviceId) {
        const srvLookup = await supabase
          .from("services")
          .select("id, title")
          .or(`id.eq.${data.serviceId},slug.eq.${data.serviceId}`)
          .limit(1)
          .maybeSingle();

        if (!srvLookup.error && srvLookup.data?.id) {
          resolvedServiceId = srvLookup.data.id as string;
          if (!resolvedServiceTitle && typeof srvLookup.data.title === "string") {
            resolvedServiceTitle = srvLookup.data.title;
          }
        }
      }

      const insertRes = await supabase
        .from("service_inquiries")
        .insert({
          inquiry_ref: inquiryReference,
          intent: data.intent,
          service_id: resolvedServiceId,
          service_title: resolvedServiceTitle,
          full_name: data.fullName,
          email: data.email,
          phone_whatsapp: data.phoneWhatsApp,
          country: data.country,
          city: data.city,
          preferred_date_or_month: data.preferredDateOrMonth ?? null,
          family_gotra_or_notes: data.familyGotraOrNotes,
          status: "new",
          admin_notes: null,
        })
        .select("id, created_at, updated_at")
        .single();

      if (insertRes.error || !insertRes.data?.id) {
        console.error("POST /api/inquiries insert error:", insertRes.error);
        return apiError(
          "Unable to save your Pooja / Katha inquiry right now.",
          500,
          "DB_INSERT_FAILED"
        );
      }

      const inquiry: ServiceInquiry = {
        id: insertRes.data.id as string,
        inquiryReference,
        intent: data.intent,
        serviceId: resolvedServiceId ?? undefined,
        serviceTitle: resolvedServiceTitle ?? undefined,
        fullName: data.fullName,
        email: data.email,
        phoneWhatsApp: data.phoneWhatsApp,
        country: data.country,
        city: data.city,
        preferredDateOrMonth: data.preferredDateOrMonth,
        familyGotraOrNotes: data.familyGotraOrNotes,
        status: "new",
        createdAt: insertRes.data.created_at as string,
        updatedAt: insertRes.data.updated_at as string,
      };

      return apiOk(
        {
          source: "supabase" as const,
          inquiry,
        },
        201
      );
    }

    // Demo fallback mode
    const inquiry: ServiceInquiry = {
      id: generateOpaqueId("inq"),
      inquiryReference,
      intent: data.intent,
      serviceId: data.serviceId,
      serviceTitle: data.serviceTitle,
      fullName: data.fullName,
      email: data.email,
      phoneWhatsApp: data.phoneWhatsApp,
      country: data.country,
      city: data.city,
      preferredDateOrMonth: data.preferredDateOrMonth,
      familyGotraOrNotes: data.familyGotraOrNotes,
      status: "new",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    return apiOk(
      {
        source: "demo" as const,
        inquiry,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/inquiries unexpected error:", err);
    return apiError(
      "Unable to submit inquiry right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
