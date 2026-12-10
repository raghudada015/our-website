import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  BOOKINGS_SEED,
  SERVICE_INQUIRIES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapClientRowToDomain,
  mapFullBookingRowToDomain,
  mapInquiryRowToDomain,
  mapServiceRowToDomain,
  type DbClientRow,
  type DbFullBookingRow,
  type DbServiceInquiryRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import type { Booking, Service, ServiceInquiry } from "@/lib/types";
import { sanitizeText } from "@/lib/validation";

const GENERIC_NOT_FOUND_MESSAGE =
  "No matching consultation or inquiry was found for that Reference ID and Email/Phone.";

function doesContactMatch(
  contactInput: string,
  storedEmail: string,
  storedPhone: string
): boolean {
  const trimmed = contactInput.trim();
  if (!trimmed) return false;

  if (trimmed.includes("@")) {
    return trimmed.toLowerCase() === storedEmail.trim().toLowerCase();
  }

  const inputDigits = trimmed.replace(/\D/g, "");
  const storedDigits = storedPhone.replace(/\D/g, "");

  if (inputDigits.length < 7 || storedDigits.length < 7) {
    return trimmed.toLowerCase() === storedEmail.trim().toLowerCase();
  }

  if (inputDigits === storedDigits) {
    return true;
  }

  if (inputDigits.length >= 8 && storedDigits.length >= 8) {
    return inputDigits.slice(-8) === storedDigits.slice(-8);
  }

  return false;
}

function sanitizePublicBooking(booking: Booking): Booking {
  const isOnlineConsultation =
    booking.serviceKind === "consultation" &&
    (booking.deliveryMode === "online_video" ||
      booking.deliveryMode === "online_audio");
  const resolvedMeetingUrl = isOnlineConsultation
    ? (booking.meetingUrl ?? booking.meetingLink)
    : undefined;

  const resolvedGuidanceSummary =
    booking.serviceKind === "consultation" &&
    typeof booking.devoteeGuidanceSummary === "string" &&
    booking.devoteeGuidanceSummary.trim()
      ? booking.devoteeGuidanceSummary.trim()
      : undefined;

  return {
    ...booking,
    meetingUrl: resolvedMeetingUrl,
    meetingLink: resolvedMeetingUrl,
    devoteeGuidanceSummary: resolvedGuidanceSummary,
    rescheduleRequest:
      booking.serviceKind === "consultation"
        ? booking.rescheduleRequest
        : undefined,
    adminNotes: undefined,
    consultationIntake: undefined,
    rescheduleHistory: undefined,
  };
}

function sanitizePublicInquiry(inquiry: ServiceInquiry): ServiceInquiry {
  return {
    ...inquiry,
    confirmedMuhuratLabel:
      typeof inquiry.confirmedMuhuratLabel === "string" &&
      inquiry.confirmedMuhuratLabel.trim()
        ? inquiry.confirmedMuhuratLabel.trim()
        : undefined,
    devoteeGuidanceNote:
      typeof inquiry.devoteeGuidanceNote === "string" &&
      inquiry.devoteeGuidanceNote.trim()
        ? inquiry.devoteeGuidanceNote.trim()
        : undefined,
    ceremonyStreamUrl:
      typeof inquiry.ceremonyStreamUrl === "string" &&
      inquiry.ceremonyStreamUrl.trim()
        ? inquiry.ceremonyStreamUrl.trim()
        : undefined,
    adminNotes: undefined,
  };
}

export async function POST(request: NextRequest) {
  await connection();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid lookup payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const referenceId = sanitizeText(body.referenceId, 64).toUpperCase();
  const contactIdentifier = sanitizeText(body.contactIdentifier, 254);

  if (!referenceId || !contactIdentifier) {
    return apiError(
      "Both Reference ID and Registered Email or WhatsApp Number are required.",
      400,
      "MISSING_FIELDS"
    );
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      if (referenceId.startsWith("RD-")) {
        const { data: bookingData, error: bookingErr } = await supabase
          .from("bookings")
          .select("*")
          .eq("booking_ref", referenceId)
          .limit(1)
          .maybeSingle();

        if (bookingErr) {
          console.error("POST /api/lookup booking query error:", bookingErr);
          return apiError("Unable to complete lookup.", 500, "DB_QUERY_FAILED");
        }

        if (!bookingData) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        const row = bookingData as DbFullBookingRow;

        const [serviceRes, clientRes] = await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("id", row.service_id)
            .maybeSingle(),
          supabase
            .from("clients")
            .select("*")
            .eq("id", row.client_id)
            .maybeSingle(),
        ]);

        if (clientRes.error || !clientRes.data) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        const client = mapClientRowToDomain(clientRes.data as DbClientRow);
        if (
          !doesContactMatch(
            contactIdentifier,
            client.email,
            client.whatsappE164 || client.phoneE164
          )
        ) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        const service: Service | null = serviceRes.data
          ? mapServiceRowToDomain(serviceRes.data as DbServiceRow)
          : null;

        const mappedBooking = mapFullBookingRowToDomain(row, {
          serviceTitle: service?.title,
          serviceCategory: service?.category,
          clientName: client.fullName,
          clientEmail: client.email,
          clientPhone: client.phoneE164,
        });

        return apiOk({
          source: "supabase" as const,
          kind: "booking" as const,
          booking: sanitizePublicBooking(mappedBooking),
          service,
        });
      }

      if (referenceId.startsWith("INQ-")) {
        const { data: inquiryData, error: inquiryErr } = await supabase
          .from("service_inquiries")
          .select("*")
          .eq("inquiry_ref", referenceId)
          .limit(1)
          .maybeSingle();

        if (inquiryErr) {
          console.error("POST /api/lookup inquiry query error:", inquiryErr);
          return apiError("Unable to complete lookup.", 500, "DB_QUERY_FAILED");
        }

        if (!inquiryData) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        const mappedInquiry = mapInquiryRowToDomain(
          inquiryData as DbServiceInquiryRow
        );

        if (
          !doesContactMatch(
            contactIdentifier,
            mappedInquiry.email,
            mappedInquiry.phoneWhatsApp
          )
        ) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        return apiOk({
          source: "supabase" as const,
          kind: "inquiry" as const,
          inquiry: sanitizePublicInquiry(mappedInquiry),
        });
      }

      return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
    }

    // Demo Mode Lookup against mockData.ts
    if (referenceId.startsWith("RD-")) {
      const bookingMatch = BOOKINGS_SEED.find(
        (b) =>
          b.serviceKind === "consultation" &&
          b.bookingReference.toUpperCase() === referenceId
      );

      if (bookingMatch) {
        if (
          !doesContactMatch(
            contactIdentifier,
            bookingMatch.clientEmailSnapshot,
            bookingMatch.clientPhoneSnapshot
          )
        ) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        const matchedService =
          SERVICES_SEED.find((s) => s.id === bookingMatch.serviceId) ?? null;

        return apiOk({
          source: "demo" as const,
          kind: "booking" as const,
          booking: sanitizePublicBooking(bookingMatch),
          service: matchedService,
        });
      }
    }

    if (referenceId.startsWith("INQ-")) {
      const inquiryMatch = SERVICE_INQUIRIES_SEED.find(
        (inq) => inq.inquiryReference.toUpperCase() === referenceId
      );

      if (inquiryMatch) {
        if (
          !doesContactMatch(
            contactIdentifier,
            inquiryMatch.email,
            inquiryMatch.phoneWhatsApp
          )
        ) {
          return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
        }

        return apiOk({
          source: "demo" as const,
          kind: "inquiry" as const,
          inquiry: sanitizePublicInquiry(inquiryMatch),
        });
      }
    }

    // Allow client in demo mode to check browser localStorage AppStoreProvider
    return apiOk({
      source: "demo" as const,
      notFoundOnServer: true,
    });
  } catch (err) {
    console.error("POST /api/lookup unexpected error:", err);
    return apiError("Unable to verify booking or inquiry.", 500, "INTERNAL_ERROR");
  }
}
