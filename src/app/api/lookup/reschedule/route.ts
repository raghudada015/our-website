import { connection, type NextRequest } from "next/server";
import { apiError, apiOk, isValidIsoDate } from "@/lib/apiResponse";
import {
  checkSlidingWindowRateLimit,
  getRequestClientIp,
} from "@/lib/rateLimit";
import { fetchGoogleCalendarBusyRanges } from "@/lib/googleCalendarServer";
import { doesContactMatch } from "@/lib/lookupHelpers";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  DATE_OVERRIDES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import { siteConfig } from "@/lib/siteConfig";
import {
  generateSlotsForDate,
  hasSlotConflict,
  minutesToTime,
  parseTimeToMinutes,
} from "@/lib/slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapBusyBookingRowToSlotBlock,
  mapClientRowToDomain,
  mapDateOverrideRowToDomain,
  mapFullBookingRowToDomain,
  mapServiceRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbBusyBookingRow,
  type DbClientRow,
  type DbDateOverrideRow,
  type DbFullBookingRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import { istDateTimeToUtc } from "@/lib/timezone";
import type {
  Booking,
  BookingRescheduleRequest,
  DeliveryMode,
} from "@/lib/types";
import { isValidTimeHHMM, sanitizeText } from "@/lib/validation";

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const ACTIVE_DB_BOOKING_STATUSES = ["confirmed", "pending", "held", "rescheduled"];

const GENERIC_NOT_FOUND_MESSAGE =
  "No matching consultation was found for that Reference ID and Email/Phone.";

export async function POST(request: NextRequest) {
  await connection();

  const rateLimit = checkSlidingWindowRateLimit({
    bucket: "public_lookup_reschedule",
    identifier: getRequestClientIp(request),
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return apiError(
      `Too many reschedule requests in a short window. Please wait ${rateLimit.retryAfterSeconds} seconds or reach our WhatsApp Seva Desk (+91 63555 80770).`,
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

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid reschedule request payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const bookingRef = sanitizeText(body.bookingRef, 32).toUpperCase();
  const contactIdentifier = sanitizeText(body.contactIdentifier, 254);
  const requestedDateISO = sanitizeText(body.requestedDateISO, 10);
  const requestedStartTimeIST = sanitizeText(body.requestedStartTimeIST, 5);
  const reason = sanitizeText(body.reason, 240).replace(/[<>]/g, "").trim();

  if (!bookingRef || !bookingRef.startsWith("RD-")) {
    return apiError(
      "A valid consultation Reference ID (RD-...) is required.",
      400,
      "INVALID_BOOKING_REF"
    );
  }

  if (!contactIdentifier) {
    return apiError(
      "Registered Email or WhatsApp number is required.",
      400,
      "MISSING_CONTACT"
    );
  }

  if (!isValidIsoDate(requestedDateISO)) {
    return apiError(
      "Please select a valid target date (YYYY-MM-DD).",
      400,
      "INVALID_DATE"
    );
  }

  if (!isValidTimeHHMM(requestedStartTimeIST)) {
    return apiError(
      "Please select a valid IST time slot (HH:mm).",
      400,
      "INVALID_TIME"
    );
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data: bookingData, error: bookingErr } = await supabase
        .from("bookings")
        .select("*")
        .eq("booking_ref", bookingRef)
        .limit(1)
        .maybeSingle();

      if (bookingErr) {
        console.error("POST /api/lookup/reschedule query error:", bookingErr);
        return apiError("Unable to look up consultation.", 500, "DB_QUERY_FAILED");
      }

      if (!bookingData) {
        return apiError(GENERIC_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
      }

      const row = bookingData as DbFullBookingRow;

      const [serviceRes, clientRes, rulesRes, overridesRes, blockedRes, busyRes] =
        await Promise.all([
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
          supabase
            .from("availability_rules")
            .select("*")
            .order("day_of_week", { ascending: true }),
          supabase
            .from("date_overrides")
            .select("*")
            .eq("date_iso", requestedDateISO),
          supabase
            .from("blocked_ranges")
            .select("*")
            .order("start_date_iso", { ascending: true }),
          supabase
            .from("bookings")
            .select(
              "id, service_id, consultation_mode, date_iso, start_time_ist, end_time_ist, status"
            )
            .in("status", ACTIVE_DB_BOOKING_STATUSES)
            .eq("date_iso", requestedDateISO),
        ]);

      if (clientRes.error || !clientRes.data || serviceRes.error || !serviceRes.data) {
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

      const service = mapServiceRowToDomain(serviceRes.data as DbServiceRow);
      const domainBooking = mapFullBookingRowToDomain(row, {
        serviceTitle: service.title,
        serviceCategory: service.category,
        clientName: client.fullName,
        clientEmail: client.email,
        clientPhone: client.phoneE164,
      });

      if (domainBooking.status !== "confirmed") {
        return apiError(
          "Only confirmed consultations can submit a self-service reschedule request.",
          400,
          "INVALID_BOOKING_STATUS"
        );
      }

      if (domainBooking.rescheduleRequest) {
        return apiError(
          "A reschedule request is already pending desk review for this consultation. Please reach our WhatsApp desk for updates.",
          409,
          "RESCHEDULE_ALREADY_PENDING"
        );
      }

      const scheduledStartUtcMs = istDateTimeToUtc(
        row.date_iso,
        row.start_time_ist
      ).getTime();

      if (scheduledStartUtcMs - Date.now() < TWELVE_HOURS_MS) {
        return apiError(
          `Consultations can only be rescheduled online at least 12 hours before the scheduled IST start time. For urgent same-day changes, please WhatsApp our desk at ${siteConfig.deskPhoneDisplay}.`,
          400,
          "POLICY_WINDOW"
        );
      }

      const rules = ((rulesRes.data ?? []) as DbAvailabilityRuleRow[]).map(
        mapAvailabilityRuleRowToDomain
      );
      const overrides = ((overridesRes.data ?? []) as DbDateOverrideRow[]).map(
        mapDateOverrideRowToDomain
      );
      const dbBlockedRanges = ((blockedRes.data ?? []) as DbBlockedRangeRow[]).map(
        mapBlockedRangeRowToDomain
      );
      const googleBusyBlocks = await fetchGoogleCalendarBusyRanges(
        requestedDateISO,
        requestedDateISO
      );
      const blockedRanges =
        googleBusyBlocks.length > 0
          ? [...dbBlockedRanges, ...googleBusyBlocks]
          : dbBlockedRanges;
      const busyBookings = ((busyRes.data ?? []) as DbBusyBookingRow[]).map(
        mapBusyBookingRowToSlotBlock
      );

      const generated = generateSlotsForDate({
        dateISO: requestedDateISO,
        service,
        visitorTimeZone: domainBooking.slot.clientTimezone || "Asia/Kolkata",
        availabilityRules: rules,
        overrides,
        blockedRanges,
        existingBookings: busyBookings.filter((b) => b.id !== row.id),
        bufferMinutes: service.bufferAfterMinutes ?? 15,
        deliveryMode: (row.consultation_mode || "online_video") as DeliveryMode,
      });

      const requestedEndTimeIST = minutesToTime(
        parseTimeToMinutes(requestedStartTimeIST) + service.durationMinutes
      );

      const matchingSlot = generated.slots.find(
        (slot) => slot.startTimeIST === requestedStartTimeIST && slot.isAvailable
      );

      const conflict = hasSlotConflict(
        requestedDateISO,
        requestedStartTimeIST,
        requestedEndTimeIST,
        busyBookings,
        service.bufferAfterMinutes ?? 15,
        row.id
      );

      if (!matchingSlot || conflict) {
        return apiError(
          "That IST slot is no longer available. Please choose another open slot.",
          409,
          "SLOT_CONFLICT"
        );
      }

      const rescheduleRequest: BookingRescheduleRequest = {
        requestedDateISO,
        requestedStartTimeIST,
        ...(reason ? { reason } : {}),
        requestedAtISO: new Date().toISOString(),
      };

      const { error: updateErr } = await supabase
        .from("bookings")
        .update({
          reschedule_request: rescheduleRequest,
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);

      if (updateErr) {
        console.error("POST /api/lookup/reschedule update error:", updateErr);
        return apiError(
          "Unable to save reschedule request right now.",
          500,
          "DB_UPDATE_FAILED"
        );
      }

      return apiOk({
        source: "supabase" as const,
        rescheduleRequest,
      });
    }

    // Demo Mode lookup against mockData.ts
    const bookingMatch: Booking | undefined = BOOKINGS_SEED.find(
      (b) =>
        b.serviceKind === "consultation" &&
        b.bookingReference.toUpperCase() === bookingRef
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

      if (bookingMatch.status !== "confirmed") {
        return apiError(
          "Only confirmed consultations can submit a self-service reschedule request.",
          400,
          "INVALID_BOOKING_STATUS"
        );
      }

      if (bookingMatch.rescheduleRequest) {
        return apiError(
          "A reschedule request is already pending desk review for this consultation. Please reach our WhatsApp desk for updates.",
          409,
          "RESCHEDULE_ALREADY_PENDING"
        );
      }

      const scheduledStartUtcMs = Date.parse(bookingMatch.slot.startTimeUtc);
      if (scheduledStartUtcMs - Date.now() < TWELVE_HOURS_MS) {
        return apiError(
          `Consultations can only be rescheduled online at least 12 hours before the scheduled IST start time. For urgent same-day changes, please WhatsApp our desk at ${siteConfig.deskPhoneDisplay}.`,
          400,
          "POLICY_WINDOW"
        );
      }

      const service = SERVICES_SEED.find((s) => s.id === bookingMatch.serviceId);
      if (!service) {
        return apiError("Consultation service not found.", 404, "NOT_FOUND");
      }

      const generated = generateSlotsForDate({
        dateISO: requestedDateISO,
        service,
        visitorTimeZone: bookingMatch.slot.clientTimezone || "Asia/Kolkata",
        availabilityRules: AVAILABILITY_RULES_SEED,
        overrides: DATE_OVERRIDES_SEED,
        blockedRanges: BLOCKED_RANGES_SEED,
        existingBookings: BOOKINGS_SEED.filter(
          (b) => b.serviceKind === "consultation" && b.id !== bookingMatch.id
        ),
        bufferMinutes: service.bufferAfterMinutes ?? 15,
        deliveryMode: bookingMatch.deliveryMode,
      });

      const requestedEndTimeIST = minutesToTime(
        parseTimeToMinutes(requestedStartTimeIST) + service.durationMinutes
      );

      const matchingSlot = generated.slots.find(
        (slot) => slot.startTimeIST === requestedStartTimeIST && slot.isAvailable
      );

      const conflict = hasSlotConflict(
        requestedDateISO,
        requestedStartTimeIST,
        requestedEndTimeIST,
        BOOKINGS_SEED.filter((b) => b.serviceKind === "consultation"),
        service.bufferAfterMinutes ?? 15,
        bookingMatch.id
      );

      if (!matchingSlot || conflict) {
        return apiError(
          "That IST slot is no longer available. Please choose another open slot.",
          409,
          "SLOT_CONFLICT"
        );
      }

      const rescheduleRequest: BookingRescheduleRequest = {
        requestedDateISO,
        requestedStartTimeIST,
        ...(reason ? { reason } : {}),
        requestedAtISO: new Date().toISOString(),
      };

      return apiOk({
        source: "demo" as const,
        rescheduleRequest,
      });
    }

    // Allow browser AppStoreProvider to validate and store local demo bookings
    return apiOk({
      source: "demo" as const,
      notFoundOnServer: true,
    });
  } catch (err) {
    console.error("POST /api/lookup/reschedule unexpected error:", err);
    return apiError(
      "Unable to process reschedule request right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
