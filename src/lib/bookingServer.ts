import {
  createGoogleEventForBooking,
  fetchGoogleCalendarBusyRanges,
} from "./googleCalendarServer";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  DATE_OVERRIDES_SEED,
  SERVICES_SEED,
} from "./mockData";
import { generateSlotsForDate, hasSlotConflict } from "./slotEngine";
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
} from "./supabaseServer";
import { ANCHOR_TIMEZONE, formatSlotInTimezones } from "./timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  ComputedSlot,
  DateAvailabilityOverride,
  DeliveryMode,
  Payment,
  PaymentGateway,
  Service,
} from "./types";
import {
  generateBookingRef,
  generateOpaqueId,
  generatePaymentRef,
  type ValidatedBookingInput,
} from "./validation";

const ACTIVE_DB_BOOKING_STATUSES = ["confirmed", "pending", "held", "rescheduled"];

export interface ValidatedSlotCheckResult {
  ok: true;
  source: "supabase" | "demo";
  service: Service;
  matchedSlot: ComputedSlot;
  endTimeIST: string;
  amountMajor: number;
  amountSubunit: number;
}

export interface SlotCheckErrorResult {
  ok: false;
  status: 400 | 404 | 409 | 500;
  code: string;
  error: string;
}

/**
 * Loads service & schedule data from Supabase (or demo seeds), enforces
 * Astrology/Vastu fixed-slot rules, computes server-side fees, and verifies
 * that the requested IST slot is open and conflict-free.
 */
export async function verifyFixedSlotAvailability(params: {
  serviceId: string;
  consultationMode: DeliveryMode;
  dateISO: string;
  startTimeIST: string;
  currency: "INR" | "USD";
  visitorTimeZone: string;
}): Promise<ValidatedSlotCheckResult | SlotCheckErrorResult> {
  const now = new Date();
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
      return {
        ok: false,
        status: 500,
        code: "DB_UNAVAILABLE",
        error: "Database client could not be initialized.",
      };
    }

    const [serviceRes, rulesRes, overridesRes, blockedRes, busyBookingsRes] =
      await Promise.all([
        supabase
          .from("services")
          .select("*")
          .eq("is_active", true)
          .or(`id.eq.${params.serviceId},slug.eq.${params.serviceId}`)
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
        supabase
          .from("bookings")
          .select(
            "id, service_id, consultation_mode, date_iso, start_time_ist, end_time_ist, status"
          )
          .in("status", ACTIVE_DB_BOOKING_STATUSES)
          .eq("date_iso", params.dateISO),
      ]);

    if (
      serviceRes.error ||
      rulesRes.error ||
      overridesRes.error ||
      blockedRes.error ||
      busyBookingsRes.error
    ) {
      console.error("verifyFixedSlotAvailability Supabase error:", {
        serviceError: serviceRes.error,
        rulesError: rulesRes.error,
        overridesError: overridesRes.error,
        blockedError: blockedRes.error,
        busyError: busyBookingsRes.error,
      });
      return {
        ok: false,
        status: 500,
        code: "DB_QUERY_FAILED",
        error: "Unable to verify consultation availability.",
      };
    }

    if (!serviceRes.data) {
      return {
        ok: false,
        status: 404,
        code: "SERVICE_NOT_FOUND",
        error:
          "Requested consultation service was not found or is currently paused.",
      };
    }

    service = mapServiceRowToDomain(serviceRes.data as DbServiceRow);
    availabilityRules = ((rulesRes.data ?? []) as DbAvailabilityRuleRow[]).map(
      mapAvailabilityRuleRowToDomain
    );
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
          (item.id === params.serviceId || item.slug === params.serviceId)
      ) ?? null;

    if (!service) {
      return {
        ok: false,
        status: 404,
        code: "SERVICE_NOT_FOUND",
        error:
          "Requested consultation service was not found or is currently paused.",
      };
    }

    availabilityRules = AVAILABILITY_RULES_SEED;
    overrides = DATE_OVERRIDES_SEED;
    blockedRanges = BLOCKED_RANGES_SEED;
    activeBookings = BOOKINGS_SEED.filter(
      (b) => b.serviceKind === "consultation"
    );
  }

  if (service.bookingMode !== "fixed-slot" || !service.pricing) {
    return {
      ok: false,
      status: 400,
      code: "INQUIRY_ONLY_SERVICE",
      error: `"${service.title}" is coordinated directly via /contact?intent=pooja rather than fixed-slot online payment.`,
    };
  }

  if (!service.deliveryModes.includes(params.consultationMode)) {
    return {
      ok: false,
      status: 400,
      code: "UNSUPPORTED_MODE",
      error: `Consultation mode "${params.consultationMode}" is not enabled for "${service.title}".`,
    };
  }

  const amountSubunit =
    params.currency === "INR"
      ? service.pricing.inrMinor
      : service.pricing.usdMinor;
  const amountMajor = Math.round(amountSubunit / 100);

  const googleBusyBlocks = await fetchGoogleCalendarBusyRanges(
    params.dateISO,
    params.dateISO
  );
  const combinedBlockedRanges =
    googleBusyBlocks.length > 0
      ? [...blockedRanges, ...googleBusyBlocks]
      : blockedRanges;

  const dateSlots = generateSlotsForDate({
    dateISO: params.dateISO,
    service,
    visitorTimeZone: params.visitorTimeZone,
    availabilityRules,
    overrides,
    blockedRanges: combinedBlockedRanges,
    existingBookings: activeBookings,
    bufferMinutes: service.bufferAfterMinutes ?? 15,
    now,
  });

  const matchedSlot = dateSlots.slots.find(
    (slot) => slot.startTimeIST === params.startTimeIST && slot.isAvailable
  );

  if (!matchedSlot || !matchedSlot.endTimeIST) {
    return {
      ok: false,
      status: 409,
      code: "SLOT_CONFLICT",
      error:
        "This sacred slot is no longer available. Please select another time.",
    };
  }

  const conflict = hasSlotConflict(
    params.dateISO,
    params.startTimeIST,
    matchedSlot.endTimeIST,
    activeBookings,
    service.bufferAfterMinutes ?? 15
  );

  if (conflict) {
    return {
      ok: false,
      status: 409,
      code: "SLOT_CONFLICT",
      error:
        "This sacred slot is no longer available. Please select another time.",
    };
  }

  return {
    ok: true,
    source,
    service,
    matchedSlot,
    endTimeIST: matchedSlot.endTimeIST,
    amountMajor,
    amountSubunit,
  };
}

/**
 * Persists a verified fixed-slot booking & payment (either in Supabase Postgres
 * or as clean in-memory demo objects when Supabase env vars are unconfigured).
 */
export async function persistConfirmedBookingAndPayment(params: {
  input: ValidatedBookingInput;
  slotCheck: ValidatedSlotCheckResult;
  gateway: PaymentGateway;
  providerOrderId: string;
  providerPaymentId: string;
}): Promise<
  | { ok: true; source: "supabase" | "demo"; booking: Booking; payment: Payment }
  | { ok: false; status: 409 | 500; code: string; error: string }
> {
  const { input, slotCheck, gateway, providerOrderId, providerPaymentId } =
    params;
  const { service, endTimeIST, amountMajor, amountSubunit } = slotCheck;

  const formattedSlot = formatSlotInTimezones(
    input.dateISO,
    input.startTimeIST,
    endTimeIST,
    input.visitorTimeZone
  );

  const bookingRef = generateBookingRef();
  const paymentRef = generatePaymentRef();
  const nowIso = new Date().toISOString();

  if (slotCheck.source === "supabase") {
    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return {
        ok: false,
        status: 500,
        code: "DB_UNAVAILABLE",
        error: "Database client unavailable.",
      };
    }

    let clientId: string | null = null;
    const existingByEmail = await supabase
      .from("clients")
      .select("id")
      .ilike("email", input.email)
      .limit(1)
      .maybeSingle();

    if (existingByEmail.error) {
      return {
        ok: false,
        status: 500,
        code: "DB_QUERY_FAILED",
        error: "Failed to prepare devotee record.",
      };
    }

    if (existingByEmail.data?.id) {
      clientId = existingByEmail.data.id as string;
    } else {
      const existingByPhone = await supabase
        .from("clients")
        .select("id")
        .eq("phone_whatsapp", input.phoneWhatsApp)
        .limit(1)
        .maybeSingle();

      if (existingByPhone.error) {
        return {
          ok: false,
          status: 500,
          code: "DB_QUERY_FAILED",
          error: "Failed to prepare devotee record.",
        };
      }

      if (existingByPhone.data?.id) {
        clientId = existingByPhone.data.id as string;
      }
    }

    if (!clientId) {
      const clientInsert = await supabase
        .from("clients")
        .insert({
          full_name: input.fullName,
          email: input.email,
          phone_whatsapp: input.phoneWhatsApp,
          city: input.city,
          country: input.country,
          preferred_language: input.preferredLanguage,
        })
        .select("id")
        .single();

      if (clientInsert.error || !clientInsert.data?.id) {
        return {
          ok: false,
          status: 500,
          code: "DB_INSERT_FAILED",
          error: "Unable to save devotee contact details.",
        };
      }

      clientId = clientInsert.data.id as string;
    }

    const bookingInsert = await supabase
      .from("bookings")
      .insert({
        booking_ref: bookingRef,
        service_id: service.id,
        client_id: clientId,
        consultation_mode: input.consultationMode,
        date_iso: input.dateISO,
        start_time_ist: input.startTimeIST,
        end_time_ist: endTimeIST,
        visitor_timezone: input.visitorTimeZone,
        status: "confirmed",
        currency: input.currency,
        amount: amountMajor,
        intake_data: input.intakeData,
        pandit_notes: null,
      })
      .select("id, created_at, updated_at")
      .single();

    if (bookingInsert.error) {
      if (bookingInsert.error.code === "23505") {
        return {
          ok: false,
          status: 409,
          code: "SLOT_CONFLICT",
          error:
            "This sacred slot is no longer available. Please select another time.",
        };
      }

      console.error("Booking insert error:", bookingInsert.error);
      return {
        ok: false,
        status: 500,
        code: "DB_INSERT_FAILED",
        error: "Unable to confirm booking at this time.",
      };
    }

    const bookingId = bookingInsert.data.id as string;

    const paymentInsert = await supabase
      .from("payments")
      .insert({
        payment_ref: paymentRef,
        booking_id: bookingId,
        provider: gateway,
        method: input.paymentMethod,
        currency: input.currency,
        amount: amountMajor,
        status: "paid",
        provider_order_id: providerOrderId,
        provider_payment_id: providerPaymentId,
      })
      .select("id, created_at")
      .single();

    if (paymentInsert.error || !paymentInsert.data?.id) {
      console.error("Payment insert error:", paymentInsert.error);
      return {
        ok: false,
        status: 500,
        code: "DB_INSERT_FAILED",
        error: "Booking recorded, but payment receipt creation failed.",
      };
    }

    const paymentId = paymentInsert.data.id as string;

    const booking: Booking = {
      id: bookingId,
      bookingReference: bookingRef,
      serviceId: service.id,
      serviceTitleSnapshot: service.title,
      serviceKind: "consultation",
      deliveryMode: input.consultationMode,
      clientId,
      clientNameSnapshot: input.fullName,
      clientEmailSnapshot: input.email,
      clientPhoneSnapshot: input.phoneWhatsApp,
      slot: {
        dateAnchor: input.dateISO,
        startTimeUtc: formattedSlot.startTimeUtc,
        endTimeUtc: formattedSlot.endTimeUtc,
        durationMinutes: service.durationMinutes,
        anchorTimezone: ANCHOR_TIMEZONE,
        clientTimezone: input.visitorTimeZone,
      },
      status: "confirmed",
      paymentId,
      paymentStatus: "captured",
      quotedAmount: {
        amountMinor: amountSubunit,
        currency: input.currency,
      },
      consultationIntake: {
        primaryQuestions: input.intakeData.questions,
        topics: [
          service.category === "muhurat_vastu"
            ? "Vastu Shastra"
            : "Vedic Astrology",
        ],
        birthDetails: {
          dateOfBirth: input.intakeData.birthDate ?? "1990-01-01",
          timeOfBirth: input.intakeData.birthTime,
          isBirthTimeExact: input.intakeData.isBirthTimeExact,
          placeOfBirth: input.intakeData.birthPlace ?? input.city,
        },
      },
      createdAt: bookingInsert.data.created_at as string,
      updatedAt: bookingInsert.data.updated_at as string,
    };

    try {
      const gcalSync = await createGoogleEventForBooking({
        booking,
        serviceTitle: service.title,
      });
      if (gcalSync.googleEventId || gcalSync.meetingUrl) {
        booking.googleEventId = gcalSync.googleEventId;
        if (gcalSync.meetingUrl) {
          booking.meetingUrl = gcalSync.meetingUrl;
          booking.meetingLink = gcalSync.meetingUrl;
        }
        await supabase
          .from("bookings")
          .update({
            ...(gcalSync.googleEventId
              ? { google_event_id: gcalSync.googleEventId }
              : {}),
            ...(gcalSync.meetingUrl ? { meeting_url: gcalSync.meetingUrl } : {}),
          })
          .eq("id", bookingId);
      }
    } catch {
      // Non-blocking Google Calendar sync
    }

    const payment: Payment = {
      id: paymentId,
      bookingId,
      bookingReference: bookingRef,
      clientId,
      gateway,
      method: input.paymentMethod,
      status: "captured",
      amount: {
        amountMinor: amountSubunit,
        currency: input.currency,
      },
      gatewayOrderId: providerOrderId,
      gatewayPaymentId: providerPaymentId,
      receiptNumber: paymentRef,
      paidAt: paymentInsert.data.created_at as string,
      createdAt: paymentInsert.data.created_at as string,
      updatedAt: paymentInsert.data.created_at as string,
    };

    return { ok: true, source: "supabase", booking, payment };
  }

  // Demo mode
  const demoClientId = generateOpaqueId("cli");
  const demoBookingId = generateOpaqueId("bkg");
  const demoPaymentId = generateOpaqueId("pay");

  const booking: Booking = {
    id: demoBookingId,
    bookingReference: bookingRef,
    serviceId: service.id,
    serviceTitleSnapshot: service.title,
    serviceKind: "consultation",
    deliveryMode: input.consultationMode,
    clientId: demoClientId,
    clientNameSnapshot: input.fullName,
    clientEmailSnapshot: input.email,
    clientPhoneSnapshot: input.phoneWhatsApp,
    slot: {
      dateAnchor: input.dateISO,
      startTimeUtc: formattedSlot.startTimeUtc,
      endTimeUtc: formattedSlot.endTimeUtc,
      durationMinutes: service.durationMinutes,
      anchorTimezone: ANCHOR_TIMEZONE,
      clientTimezone: input.visitorTimeZone,
    },
    status: "confirmed",
    paymentId: demoPaymentId,
    paymentStatus: "captured",
    quotedAmount: {
      amountMinor: amountSubunit,
      currency: input.currency,
    },
    consultationIntake: {
      primaryQuestions: input.intakeData.questions,
      topics: [
        service.category === "muhurat_vastu"
          ? "Vastu Shastra"
          : "Vedic Astrology",
      ],
      birthDetails: {
        dateOfBirth: input.intakeData.birthDate ?? "1990-01-01",
        timeOfBirth: input.intakeData.birthTime,
        isBirthTimeExact: input.intakeData.isBirthTimeExact,
        placeOfBirth: input.intakeData.birthPlace ?? input.city,
      },
    },
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const payment: Payment = {
    id: demoPaymentId,
    bookingId: demoBookingId,
    bookingReference: bookingRef,
    clientId: demoClientId,
    gateway,
    method: input.paymentMethod,
    status: "captured",
    amount: {
      amountMinor: amountSubunit,
      currency: input.currency,
    },
    gatewayOrderId: providerOrderId,
    gatewayPaymentId: providerPaymentId,
    receiptNumber: paymentRef,
    paidAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return { ok: true, source: "demo", booking, payment };
}
