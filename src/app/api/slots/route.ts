import { connection, type NextRequest } from "next/server";
import { apiError, apiOk, isValidIsoDate, sanitizeTimeZone } from "@/lib/apiResponse";
import {
  ACTIVE_DB_BOOKING_STATUSES,
  releaseExpiredSlotHolds,
} from "@/lib/bookingServer";
import { fetchGoogleCalendarBusyRanges } from "@/lib/googleCalendarServer";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  DATE_OVERRIDES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import {
  addDaysToDateISO,
  generateSlotsForDate,
  getAvailableDatesSummary,
} from "@/lib/slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapBusyBookingRowToSlotBlock,
  mapDateOverrideRowToDomain,
  mapServiceRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbBusyBookingRow,
  type DbDateOverrideRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import { ANCHOR_TIMEZONE, formatDateISOInTimezone } from "@/lib/timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  DateAvailabilityOverride,
  DeliveryMode,
  Service,
} from "@/lib/types";

const ALLOWED_SLOT_MODES = new Set<DeliveryMode>([
  "online_video",
  "online_audio",
  "in_person_temple",
  "in_person_residence",
]);

export async function GET(request: NextRequest) {
  await connection();
  try {
    const searchParams = request.nextUrl.searchParams;
    const serviceKey = searchParams.get("serviceId")?.trim() ?? "";
    const requestedDate = searchParams.get("date")?.trim() || null;
    const rawMode = searchParams.get("mode")?.trim() || "";
    const deliveryMode = ALLOWED_SLOT_MODES.has(rawMode as DeliveryMode)
      ? (rawMode as DeliveryMode)
      : undefined;
    const timeZone = sanitizeTimeZone(searchParams.get("tz"));
    const rawDays = Number(searchParams.get("days") ?? "14");
    const daysCount = Number.isFinite(rawDays)
      ? Math.min(30, Math.max(1, Math.round(rawDays)))
      : 14;

    if (!serviceKey) {
      return apiError(
        "Missing required query parameter: serviceId.",
        400,
        "MISSING_SERVICE_ID"
      );
    }

    if (!/^[a-zA-Z0-9_-]{1,120}$/.test(serviceKey)) {
      return apiError(
        "No active service found for the provided serviceId.",
        404,
        "SERVICE_NOT_FOUND"
      );
    }

    if (requestedDate && !isValidIsoDate(requestedDate)) {
      return apiError(
        "Invalid date parameter. Expected YYYY-MM-DD format.",
        400,
        "INVALID_DATE"
      );
    }

    const now = new Date();
    const todayIstISO = formatDateISOInTimezone(now, ANCHOR_TIMEZONE);

    let source: "supabase" | "demo" = "demo";
    let service: Service | null = null;
    let availabilityRules: AvailabilityRule[] = [];
    let overrides: DateAvailabilityOverride[] = [];
    let blockedRanges: BlockedDateRange[] = [];
    let activeBookings: Booking[] = [];

    if (isSupabaseConfigured()) {
      source = "supabase";
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError(
          "Database client could not be initialized.",
          500,
          "DB_UNAVAILABLE"
        );
      }

      await releaseExpiredSlotHolds(supabase);

      const [serviceRes, rulesRes, overridesRes, blockedRes, busyBookingsRes] =
        await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("is_active", true)
            .or(`id.eq.${serviceKey},slug.eq.${serviceKey}`)
            .limit(1)
            .maybeSingle(),
          supabase
            .from("availability_rules")
            .select("*")
            .order("day_of_week", { ascending: true }),
          supabase
            .from("date_overrides")
            .select("*")
            .order("date_iso", { ascending: true }),
          supabase
            .from("blocked_ranges")
            .select("*")
            .order("start_date_iso", { ascending: true }),
          // Strictly query anonymized slot occupancy fields — zero client PII selected
          supabase
            .from("bookings")
            .select(
              "id, service_id, consultation_mode, date_iso, start_time_ist, end_time_ist, status"
            )
            .in("status", ACTIVE_DB_BOOKING_STATUSES)
            .gte("date_iso", todayIstISO),
        ]);

      if (serviceRes.error) {
        console.error("GET /api/slots service lookup error:", serviceRes.error);
        return apiError("Failed to look up service.", 500, "DB_QUERY_FAILED");
      }

      if (
        rulesRes.error ||
        overridesRes.error ||
        blockedRes.error ||
        busyBookingsRes.error
      ) {
        console.error("GET /api/slots schedule lookup error:", {
          rulesError: rulesRes.error,
          overridesError: overridesRes.error,
          blockedError: blockedRes.error,
          busyError: busyBookingsRes.error,
        });
        return apiError(
          "Failed to load schedule data.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      if (!serviceRes.data) {
        return apiError(
          "No active service found for the provided serviceId.",
          404,
          "SERVICE_NOT_FOUND"
        );
      }

      service = mapServiceRowToDomain(serviceRes.data as DbServiceRow);
      availabilityRules = (
        (rulesRes.data ?? []) as DbAvailabilityRuleRow[]
      ).map(mapAvailabilityRuleRowToDomain);
      overrides = ((overridesRes.data ?? []) as DbDateOverrideRow[]).map(
        mapDateOverrideRowToDomain
      );
      blockedRanges = ((blockedRes.data ?? []) as DbBlockedRangeRow[]).map(
        mapBlockedRangeRowToDomain
      );
      activeBookings = ((busyBookingsRes.data ?? []) as DbBusyBookingRow[]).map(
        mapBusyBookingRowToSlotBlock
      );
    } else {
      service =
        SERVICES_SEED.find(
          (item) =>
            item.isActive &&
            (item.id === serviceKey || item.slug === serviceKey)
        ) ?? null;

      if (!service) {
        return apiError(
          "No active service found for the provided serviceId.",
          404,
          "SERVICE_NOT_FOUND"
        );
      }

      availabilityRules = AVAILABILITY_RULES_SEED;
      overrides = DATE_OVERRIDES_SEED;
      blockedRanges = BLOCKED_RANGES_SEED;
      activeBookings = BOOKINGS_SEED.filter(
        (b) => b.serviceKind === "consultation"
      );
    }

    // Strict business rule: only fixed-slot Astrology & Vastu consultations have online time slots
    if (service.bookingMode !== "fixed-slot") {
      return apiError(
        `"${service.title}" is a connect-to-finalize offering with no fixed online slots. Please submit an inquiry via /contact?intent=pooja or message +91 63555 80770.`,
        400,
        "INQUIRY_ONLY_SERVICE"
      );
    }

    const endSummaryISO = addDaysToDateISO(todayIstISO, daysCount);
    const maxLookupISO =
      requestedDate && requestedDate > endSummaryISO
        ? requestedDate
        : endSummaryISO;
    const googleBusyBlocks = await fetchGoogleCalendarBusyRanges(
      todayIstISO,
      maxLookupISO
    );
    const combinedBlockedRanges =
      googleBusyBlocks.length > 0
        ? [...blockedRanges, ...googleBusyBlocks]
        : blockedRanges;

    const datesSummary = getAvailableDatesSummary({
      startDateISO: todayIstISO,
      daysCount,
      service,
      visitorTimeZone: timeZone,
      availabilityRules,
      overrides,
      blockedRanges: combinedBlockedRanges,
      existingBookings: activeBookings,
      deliveryMode,
      now,
    });

    const selectedDateISO =
      requestedDate ??
      datesSummary.find((d) => !d.isBlocked && d.availableCount > 0)?.dateISO ??
      todayIstISO;

    const slotsResult = generateSlotsForDate({
      dateISO: selectedDateISO,
      service,
      visitorTimeZone: timeZone,
      availabilityRules,
      overrides,
      blockedRanges: combinedBlockedRanges,
      existingBookings: activeBookings,
      deliveryMode,
      now,
    });

    return apiOk({
      source,
      serviceId: service.id,
      serviceTitle: service.title,
      durationMinutes: service.durationMinutes,
      timeZone,
      selectedDateISO,
      datesSummary,
      isBlocked: slotsResult.isBlocked,
      unavailableReason: slotsResult.unavailableReason ?? null,
      slots: slotsResult.slots,
    });
  } catch (err) {
    console.error("GET /api/slots unexpected error:", err);
    return apiError("Unable to compute available slots.", 500, "INTERNAL_ERROR");
  }
}
