import type { SupabaseClient } from "@supabase/supabase-js";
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
import { sendBookingConfirmationEmails } from "./notificationsServer";
import { normalizeRazorpayMethod } from "./razorpayServer";
import { generateSlotsForDate, hasSlotConflict } from "./slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapBusyBookingRowToSlotBlock,
  mapDateOverrideRowToDomain,
  mapFullBookingRowToDomain,
  mapPaymentRowToDomain,
  mapServiceRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbBusyBookingRow,
  type DbClientRow,
  type DbDateOverrideRow,
  type DbFullBookingRow,
  type DbPaymentRow,
  type DbServiceRow,
} from "./supabaseServer";
import {
  ANCHOR_TIMEZONE,
  formatSlotInTimezones,
  istDateTimeToUtc,
} from "./timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  ComputedSlot,
  DateAvailabilityOverride,
  DeliveryMode,
  Payment,
  PaymentGateway,
  PaymentMethod,
  Service,
} from "./types";
import {
  generateBookingRef,
  generateOpaqueId,
  generatePaymentRef,
  type ValidatedBookingInput,
} from "./validation";

export const ACTIVE_DB_BOOKING_STATUSES = [
  "confirmed",
  "pending",
  "held",
  "rescheduled",
];
export const SLOT_HOLD_DURATION_MINUTES = 10;

const CONFIRMED_DB_BOOKING_STATUSES = new Set([
  "confirmed",
  "rescheduled",
  "completed",
]);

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

export type BookingPersistenceResult =
  | {
      ok: true;
      source: "supabase" | "demo";
      alreadyConfirmed?: boolean;
      booking: Booking;
      payment: Payment;
    }
  | { ok: false; status: 409 | 500; code: string; error: string };

export interface FinalizeHeldBookingParams {
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  actualMethod?: string | null;
  input?: ValidatedBookingInput;
  slotCheck?: ValidatedSlotCheckResult;
  gateway?: PaymentGateway;
}

export type BookingFinalizationResult =
  | {
      ok: true;
      source: "supabase" | "demo";
      alreadyConfirmed?: boolean;
      booking: Booking;
      payment: Payment;
    }
  | { ok: false; status: 404 | 409 | 500; code: string; error: string };

interface DbJoinedBookingRow extends DbFullBookingRow {
  google_event_id?: string | null;
  hold_expires_at?: string | null;
  razorpay_order_id?: string | null;
  services?: DbServiceRow | DbServiceRow[] | null;
  clients?: DbClientRow | DbClientRow[] | null;
}

interface DbJoinedPaymentRow extends DbPaymentRow {
  bookings?: DbJoinedBookingRow | DbJoinedBookingRow[] | null;
}

function unwrapJoined<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function computeDurationMinutesFromIST(
  dateISO: string,
  startTimeIST: string,
  endTimeIST: string
): number {
  const startUtc = istDateTimeToUtc(dateISO, startTimeIST);
  const endUtc = istDateTimeToUtc(dateISO, endTimeIST);
  return Math.max(
    15,
    Math.round((endUtc.getTime() - startUtc.getTime()) / 60_000)
  );
}

function isMissingHoldSchemaError(
  error: { code?: string | null; message?: string | null } | null | undefined
): boolean {
  if (!error) return false;
  const code = String(error.code ?? "");
  const msg = String(error.message ?? "");
  return (
    code === "42703" ||
    code === "PGRST204" ||
    code === "23514" ||
    /hold_expires_at|razorpay_order_id|bookings_status_check|schema cache/i.test(msg)
  );
}

/**
 * Releases any expired slot holds (`status = 'held'` AND `hold_expires_at < NOW()`)
 * back to `cancelled`, and marks any linked `pending` payment records as `failed`.
 * Falls back cleanly via `payments` timestamps when pre-migration DBs lack `hold_expires_at`.
 */
export async function releaseExpiredSlotHolds(
  supabase: SupabaseClient
): Promise<void> {
  const nowIso = new Date().toISOString();

  const { data: expiredBookings, error: releaseError } = await supabase
    .from("bookings")
    .update({
      status: "cancelled",
      updated_at: nowIso,
    })
    .eq("status", "held")
    .lt("hold_expires_at", nowIso)
    .select("id");

  if (releaseError) {
    if (isMissingHoldSchemaError(releaseError)) {
      const cutoffIso = new Date(
        Date.now() - SLOT_HOLD_DURATION_MINUTES * 60_000
      ).toISOString();

      const { data: stalePayments } = await supabase
        .from("payments")
        .select("id, booking_id")
        .eq("status", "pending")
        .eq("provider", "razorpay")
        .lt("created_at", cutoffIso);

      const staleList = (stalePayments ?? []) as Array<{
        id: string;
        booking_id: string;
      }>;
      if (staleList.length === 0) {
        return;
      }

      const staleBookingIds = staleList.map((row) => row.booking_id);
      const { data: releasedPending } = await supabase
        .from("bookings")
        .update({
          status: "cancelled",
          updated_at: nowIso,
        })
        .in("id", staleBookingIds)
        .eq("status", "pending")
        .select("id");

      const confirmedCancelledIds = new Set(
        ((releasedPending ?? []) as Array<{ id?: string }>)
          .map((r) => r.id)
          .filter((id): id is string => Boolean(id))
      );

      if (confirmedCancelledIds.size > 0) {
        await supabase
          .from("payments")
          .update({ status: "failed" })
          .in("booking_id", Array.from(confirmedCancelledIds))
          .eq("status", "pending");
      }
      return;
    }

    console.error("releaseExpiredSlotHolds booking update error:", releaseError);
    return;
  }

  const releasedIds = (expiredBookings ?? [])
    .map((row) => (row as { id?: string }).id)
    .filter((id): id is string => Boolean(id));

  if (releasedIds.length === 0) {
    return;
  }

  const { error: paymentError } = await supabase
    .from("payments")
    .update({ status: "failed" })
    .in("booking_id", releasedIds)
    .eq("status", "pending");

  if (paymentError) {
    console.error("releaseExpiredSlotHolds payment update error:", paymentError);
  }
}

/**
 * Loads the canonical active fixed-slot service and returns its authoritative
 * server-side price in subunits (`inrMinor` or `usdMinor`).
 */
export async function verifyFixedServicePricing(
  serviceId: string,
  currency: "INR" | "USD"
): Promise<
  | {
      ok: true;
      source: "supabase" | "demo";
      service: Service;
      amountMajor: number;
      amountSubunit: number;
    }
  | SlotCheckErrorResult
> {
  let source: "supabase" | "demo" = "demo";
  let service: Service | null = null;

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

    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .or(`id.eq.${serviceId},slug.eq.${serviceId}`)
      .limit(1)
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        status: 500,
        code: "DB_QUERY_FAILED",
        error: "Unable to verify consultation service pricing.",
      };
    }

    if (data) {
      service = mapServiceRowToDomain(data as DbServiceRow);
    }
  } else {
    service =
      SERVICES_SEED.find(
        (item) =>
          item.isActive && (item.id === serviceId || item.slug === serviceId)
      ) ?? null;
  }

  if (!service) {
    return {
      ok: false,
      status: 404,
      code: "SERVICE_NOT_FOUND",
      error:
        "Requested consultation service was not found or is currently paused.",
    };
  }

  if (service.bookingMode !== "fixed-slot" || !service.pricing) {
    return {
      ok: false,
      status: 400,
      code: "INQUIRY_ONLY_SERVICE",
      error: `"${service.title}" is coordinated directly via /contact?intent=pooja rather than fixed-slot online payment.`,
    };
  }

  const amountSubunit =
    currency === "INR" ? service.pricing.inrMinor : service.pricing.usdMinor;
  const amountMajor = Math.round(amountSubunit / 100);

  return {
    ok: true,
    source,
    service,
    amountMajor,
    amountSubunit,
  };
}

/**
 * Loads service & schedule data from Supabase (or demo seeds), releases expired
 * holds, enforces Astrology/Vastu fixed-slot rules, computes server-side fees,
 * and verifies that the requested IST slot is open and conflict-free.
 */
export async function verifyFixedSlotAvailability(params: {
  serviceId: string;
  consultationMode: DeliveryMode;
  dateISO: string;
  startTimeIST: string;
  currency: "INR" | "USD";
  visitorTimeZone: string;
  excludeBookingId?: string;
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

    await releaseExpiredSlotHolds(supabase);

    let busyQuery = supabase
      .from("bookings")
      .select(
        "id, service_id, consultation_mode, date_iso, start_time_ist, end_time_ist, status"
      )
      .in("status", ACTIVE_DB_BOOKING_STATUSES)
      .eq("date_iso", params.dateISO);

    if (params.excludeBookingId) {
      busyQuery = busyQuery.neq("id", params.excludeBookingId);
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
        busyQuery,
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
    deliveryMode: params.consultationMode,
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

async function findOrCreateClientId(
  supabase: SupabaseClient,
  input: ValidatedBookingInput
): Promise<
  | { ok: true; clientId: string }
  | { ok: false; status: 500; code: string; error: string }
> {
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
    return { ok: true, clientId: existingByEmail.data.id as string };
  }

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
    return { ok: true, clientId: existingByPhone.data.id as string };
  }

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

  return { ok: true, clientId: clientInsert.data.id as string };
}

function buildDomainBookingAndPayment(params: {
  bookingId: string;
  bookingRef: string;
  clientId: string;
  paymentId: string;
  paymentRef: string;
  input: ValidatedBookingInput;
  service: Service;
  endTimeIST: string;
  amountSubunit: number;
  gateway: PaymentGateway;
  paymentMethod?: PaymentMethod;
  providerOrderId: string;
  providerPaymentId: string;
  bookingCreatedAt: string;
  bookingUpdatedAt: string;
  paymentCreatedAt: string;
}): { booking: Booking; payment: Payment } {
  const {
    bookingId,
    bookingRef,
    clientId,
    paymentId,
    paymentRef,
    input,
    service,
    endTimeIST,
    amountSubunit,
    gateway,
    paymentMethod,
    providerOrderId,
    providerPaymentId,
    bookingCreatedAt,
    bookingUpdatedAt,
    paymentCreatedAt,
  } = params;

  const formattedSlot = formatSlotInTimezones(
    input.dateISO,
    input.startTimeIST,
    endTimeIST,
    input.visitorTimeZone
  );

  const durationMinutes =
    service.durationMinutes > 0
      ? service.durationMinutes
      : computeDurationMinutesFromIST(
          input.dateISO,
          input.startTimeIST,
          endTimeIST
        );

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
      durationMinutes,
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
    createdAt: bookingCreatedAt,
    updatedAt: bookingUpdatedAt,
  };

  const payment: Payment = {
    id: paymentId,
    bookingId,
    bookingReference: bookingRef,
    clientId,
    gateway,
    method: paymentMethod ?? input.paymentMethod,
    status: "captured",
    amount: {
      amountMinor: amountSubunit,
      currency: input.currency,
    },
    gatewayOrderId: providerOrderId,
    gatewayPaymentId: providerPaymentId,
    receiptNumber: paymentRef,
    paidAt: paymentCreatedAt,
    createdAt: paymentCreatedAt,
    updatedAt: paymentCreatedAt,
  };

  return { booking, payment };
}

async function resolveServiceForBookingRow(
  supabase: SupabaseClient,
  joinedServiceRow: DbServiceRow | null,
  bookingRow: DbJoinedBookingRow,
  fallbackService?: Service
): Promise<Service> {
  if (joinedServiceRow) {
    return mapServiceRowToDomain(joinedServiceRow);
  }
  if (fallbackService && fallbackService.id === bookingRow.service_id) {
    return fallbackService;
  }

  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("id", bookingRow.service_id)
    .limit(1)
    .maybeSingle();

  if (data) {
    return mapServiceRowToDomain(data as DbServiceRow);
  }

  const seeded = SERVICES_SEED.find((s) => s.id === bookingRow.service_id);
  if (seeded) {
    return seeded;
  }

  const fallbackDuration = computeDurationMinutesFromIST(
    bookingRow.date_iso,
    bookingRow.start_time_ist,
    bookingRow.end_time_ist
  );

  return {
    id: bookingRow.service_id,
    slug: bookingRow.service_id,
    title: "Vedic Consultation",
    kind: "consultation",
    bookingMode: "fixed-slot",
    category: "vedic_astrology",
    shortDescription: "Fixed-slot consultation session",
    fullDescription: "Fixed-slot consultation session",
    highlights: [],
    deliveryModes: [(bookingRow.consultation_mode || "online_video") as DeliveryMode],
    durationMinutes: fallbackDuration,
    bufferAfterMinutes: 15,
    advanceBookingMinHours: 12,
    advanceBookingMaxDays: 45,
    pricing: null,
    intakeRequirements: {
      requiresBirthDetails: true,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    },
    isFeatured: false,
    isActive: true,
    sortOrder: 99,
    createdAt: bookingRow.created_at,
    updatedAt: bookingRow.updated_at,
  };
}

function hydrateJoinedBookingAndPayment(params: {
  bookingRow: DbJoinedBookingRow;
  paymentRow: DbPaymentRow;
  service: Service;
  clientRow: DbClientRow | null;
  fallbackInput?: ValidatedBookingInput;
}): { booking: Booking; payment: Payment } {
  const { bookingRow, paymentRow, service, clientRow, fallbackInput } = params;

  const booking = mapFullBookingRowToDomain(bookingRow, {
    serviceTitle: service.title,
    serviceCategory: service.category,
    clientName:
      clientRow?.full_name ?? fallbackInput?.fullName ?? "Devotee",
    clientEmail: clientRow?.email ?? fallbackInput?.email ?? "",
    clientPhone:
      clientRow?.phone_whatsapp ?? fallbackInput?.phoneWhatsApp ?? "",
    paymentId: paymentRow.id,
  });

  if (service.durationMinutes > 0) {
    booking.slot.durationMinutes = service.durationMinutes;
  }

  const payment = mapPaymentRowToDomain(paymentRow, {
    bookingRef: bookingRow.booking_ref,
    clientId: bookingRow.client_id,
  });

  return { booking, payment };
}

async function fetchOrderPaymentBundle(
  supabase: SupabaseClient,
  razorpayOrderId: string,
  razorpayPaymentId?: string
): Promise<{
  paymentRow: DbPaymentRow | null;
  bookingRow: DbJoinedBookingRow | null;
  serviceRow: DbServiceRow | null;
  clientRow: DbClientRow | null;
} | null> {
  let matchedPayRow: DbJoinedPaymentRow | null = null;

  if (razorpayOrderId) {
    const { data, error } = await supabase
      .from("payments")
      .select("*, bookings(*, services(*), clients(*))")
      .eq("provider_order_id", razorpayOrderId)
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      matchedPayRow = data as DbJoinedPaymentRow;
    }
  }

  if (!matchedPayRow && razorpayPaymentId) {
    const { data, error } = await supabase
      .from("payments")
      .select("*, bookings(*, services(*), clients(*))")
      .eq("provider_payment_id", razorpayPaymentId)
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      matchedPayRow = data as DbJoinedPaymentRow;
    }
  }

  if (matchedPayRow) {
    let bookingRow = unwrapJoined(matchedPayRow.bookings);
    if (!bookingRow && matchedPayRow.booking_id) {
      const { data: bData } = await supabase
        .from("bookings")
        .select("*, services(*), clients(*)")
        .eq("id", matchedPayRow.booking_id)
        .limit(1)
        .maybeSingle();
      bookingRow = (bData as DbJoinedBookingRow | null) ?? null;
    }

    return {
      paymentRow: matchedPayRow,
      bookingRow,
      serviceRow: bookingRow ? unwrapJoined(bookingRow.services) : null,
      clientRow: bookingRow ? unwrapJoined(bookingRow.clients) : null,
    };
  }

  if (!razorpayOrderId) {
    return null;
  }

  const { data: orderBookingData, error: orderBookingErr } = await supabase
    .from("bookings")
    .select("*, services(*), clients(*)")
    .eq("razorpay_order_id", razorpayOrderId)
    .limit(1)
    .maybeSingle();

  if (orderBookingErr || !orderBookingData) {
    return null;
  }

  const bookingRow = orderBookingData as DbJoinedBookingRow;
  const { data: linkedPayData } = await supabase
    .from("payments")
    .select("*")
    .eq("booking_id", bookingRow.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    paymentRow: (linkedPayData as DbPaymentRow | null) ?? null,
    bookingRow,
    serviceRow: unwrapJoined(bookingRow.services),
    clientRow: unwrapJoined(bookingRow.clients),
  };
}

async function syncGoogleCalendarAndPersist(
  supabase: SupabaseClient,
  booking: Booking,
  serviceTitle: string
): Promise<void> {
  if (booking.googleEventId) {
    return;
  }

  try {
    const gcalSync = await createGoogleEventForBooking({
      booking,
      serviceTitle,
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
        .eq("id", booking.id);
    }
  } catch {
    // Non-blocking Google Calendar sync
  }
}

async function sendConfirmationEmailsNonBlocking(params: {
  booking: Booking;
  service: Service;
  payment: Payment;
}): Promise<void> {
  try {
    await sendBookingConfirmationEmails({
      booking: params.booking,
      service: params.service,
      payment: params.payment,
    });
  } catch (emailErr) {
    console.error("Non-blocking booking confirmation email error:", emailErr);
  }
}

async function insertFreshConfirmedBookingAndPayment(params: {
  supabase: SupabaseClient;
  input: ValidatedBookingInput;
  slotCheck: ValidatedSlotCheckResult;
  gateway: PaymentGateway;
  paymentMethod: PaymentMethod;
  providerOrderId: string;
  providerPaymentId: string;
}): Promise<BookingPersistenceResult> {
  const {
    supabase,
    input,
    slotCheck,
    gateway,
    paymentMethod,
    providerOrderId,
    providerPaymentId,
  } = params;
  const { service, endTimeIST, amountMajor, amountSubunit } = slotCheck;

  const clientRes = await findOrCreateClientId(supabase, input);
  if (!clientRes.ok) {
    return clientRes;
  }

  const bookingRef = generateBookingRef();
  const paymentRef = generatePaymentRef();

  let bookingInsert = await supabase
    .from("bookings")
    .insert({
      booking_ref: bookingRef,
      service_id: service.id,
      client_id: clientRes.clientId,
      consultation_mode: input.consultationMode,
      date_iso: input.dateISO,
      start_time_ist: input.startTimeIST,
      end_time_ist: endTimeIST,
      visitor_timezone: input.visitorTimeZone,
      status: "confirmed",
      hold_expires_at: null,
      razorpay_order_id: providerOrderId || null,
      currency: input.currency,
      amount: amountMajor,
      intake_data: input.intakeData,
      pandit_notes: null,
    })
    .select("id, created_at, updated_at")
    .single();

  if (bookingInsert.error && isMissingHoldSchemaError(bookingInsert.error)) {
    bookingInsert = await supabase
      .from("bookings")
      .insert({
        booking_ref: bookingRef,
        service_id: service.id,
        client_id: clientRes.clientId,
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
  }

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
      method: paymentMethod,
      currency: input.currency,
      amount: amountMajor,
      status: "paid",
      provider_order_id: providerOrderId || null,
      provider_payment_id: providerPaymentId || null,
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

  const { booking, payment } = buildDomainBookingAndPayment({
    bookingId,
    bookingRef,
    clientId: clientRes.clientId,
    paymentId: paymentInsert.data.id as string,
    paymentRef,
    input,
    service,
    endTimeIST,
    amountSubunit,
    gateway,
    paymentMethod,
    providerOrderId,
    providerPaymentId,
    bookingCreatedAt: bookingInsert.data.created_at as string,
    bookingUpdatedAt: bookingInsert.data.updated_at as string,
    paymentCreatedAt: paymentInsert.data.created_at as string,
  });

  await syncGoogleCalendarAndPersist(supabase, booking, service.title);

  return { ok: true, source: "supabase", booking, payment };
}

/**
 * Reserves an exclusive 10-minute slot hold (`status = 'held'`) along with a
 * linked `pending` payment row when initializing Razorpay checkout.
 */
export async function createHeldBookingAndPendingPayment(params: {
  input: ValidatedBookingInput;
  slotCheck: ValidatedSlotCheckResult;
  gateway: PaymentGateway;
  providerOrderId: string;
  bookingRef?: string;
  holdMinutes?: number;
}): Promise<
  | {
      ok: true;
      source: "supabase" | "demo";
      bookingId: string | null;
      bookingRef: string;
      paymentRef: string;
      holdExpiresAt: string;
    }
  | { ok: false; status: 409 | 500; code: string; error: string }
> {
  const {
    input,
    slotCheck,
    gateway,
    providerOrderId,
    holdMinutes = SLOT_HOLD_DURATION_MINUTES,
  } = params;
  const bookingRef = params.bookingRef ?? generateBookingRef();
  const paymentRef = generatePaymentRef();
  const holdExpiresAt = new Date(
    Date.now() + holdMinutes * 60_000
  ).toISOString();

  if (slotCheck.source !== "supabase") {
    return {
      ok: true,
      source: "demo",
      bookingId: null,
      bookingRef,
      paymentRef,
      holdExpiresAt,
    };
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return {
      ok: false,
      status: 500,
      code: "DB_UNAVAILABLE",
      error: "Database client unavailable.",
    };
  }

  const clientRes = await findOrCreateClientId(supabase, input);
  if (!clientRes.ok) {
    return clientRes;
  }

  const { service, endTimeIST, amountMajor } = slotCheck;

  let bookingInsert = await supabase
    .from("bookings")
    .insert({
      booking_ref: bookingRef,
      service_id: service.id,
      client_id: clientRes.clientId,
      consultation_mode: input.consultationMode,
      date_iso: input.dateISO,
      start_time_ist: input.startTimeIST,
      end_time_ist: endTimeIST,
      visitor_timezone: input.visitorTimeZone,
      status: "held",
      hold_expires_at: holdExpiresAt,
      razorpay_order_id: providerOrderId,
      currency: input.currency,
      amount: amountMajor,
      intake_data: input.intakeData,
      pandit_notes: null,
    })
    .select("id")
    .single();

  // Backwards-compatible fallback when live DB hasn't run hold_expires_at / held CHECK migration
  if (bookingInsert.error && isMissingHoldSchemaError(bookingInsert.error)) {
    bookingInsert = await supabase
      .from("bookings")
      .insert({
        booking_ref: bookingRef,
        service_id: service.id,
        client_id: clientRes.clientId,
        consultation_mode: input.consultationMode,
        date_iso: input.dateISO,
        start_time_ist: input.startTimeIST,
        end_time_ist: endTimeIST,
        visitor_timezone: input.visitorTimeZone,
        status: "pending",
        currency: input.currency,
        amount: amountMajor,
        intake_data: input.intakeData,
        pandit_notes: null,
      })
      .select("id")
      .single();
  }

  if (bookingInsert.error) {
    if (bookingInsert.error.code === "23505") {
      return {
        ok: false,
        status: 409,
        code: "SLOT_CONFLICT",
        error:
          "This sacred slot was just reserved by another devotee. Please select another time.",
      };
    }

    console.error("Held booking insert error:", bookingInsert.error);
    return {
      ok: false,
      status: 500,
      code: "DB_INSERT_FAILED",
      error: "Unable to place slot hold at this time.",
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
      status: "pending",
      provider_order_id: providerOrderId,
      provider_payment_id: null,
    })
    .select("id")
    .single();

  if (paymentInsert.error || !paymentInsert.data?.id) {
    console.error("Pending payment insert error:", paymentInsert.error);
    // Clean up orphaned hold immediately if pending payment failed to record
    await supabase.from("bookings").delete().eq("id", bookingId);
    return {
      ok: false,
      status: 500,
      code: "DB_INSERT_FAILED",
      error: "Unable to initialize pending payment record.",
    };
  }

  return {
    ok: true,
    source: "supabase",
    bookingId,
    bookingRef,
    paymentRef,
    holdExpiresAt,
  };
}

/**
 * Marks a `pending` payment as `failed` and releases any unpaid active `held`
 * booking back to `cancelled`. Never touches already confirmed or paid rows.
 */
export async function markHeldBookingPaymentFailed(params: {
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}): Promise<{
  source: "supabase" | "demo";
  released: boolean;
  alreadyPaid?: boolean;
  bookingId?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { source: "demo", released: false };
  }

  const orderId = (params.razorpayOrderId ?? "").trim();
  const paymentId = (params.razorpayPaymentId ?? "").trim();
  if (!orderId && !paymentId) {
    return { source: "supabase", released: false };
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { source: "supabase", released: false };
  }

  const bundle = await fetchOrderPaymentBundle(supabase, orderId, paymentId);
  if (!bundle?.bookingRow) {
    return { source: "supabase", released: false };
  }

  const bookingId = bundle.bookingRow.id;
  const isPaid = bundle.paymentRow?.status === "paid";
  if (isPaid || CONFIRMED_DB_BOOKING_STATUSES.has(bundle.bookingRow.status)) {
    return { source: "supabase", released: false, alreadyPaid: isPaid, bookingId };
  }

  if (bundle.paymentRow && bundle.paymentRow.status === "pending") {
    const failPayUpdate: Record<string, unknown> = { status: "failed" };
    if (paymentId && !bundle.paymentRow.provider_payment_id) {
      failPayUpdate.provider_payment_id = paymentId;
    }
    await supabase
      .from("payments")
      .update(failPayUpdate)
      .eq("id", bundle.paymentRow.id)
      .eq("status", "pending");
  }

  const isPendingCheckoutHold =
    bundle.bookingRow.status === "held" ||
    (bundle.bookingRow.status === "pending" &&
      (!bundle.paymentRow || bundle.paymentRow.status !== "paid"));

  if (!isPendingCheckoutHold) {
    return { source: "supabase", released: false, bookingId };
  }

  const { error: cancelError } = await supabase
    .from("bookings")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", bookingId)
    .in("status", ["held", "pending"]);

  if (cancelError) {
    console.error("markHeldBookingPaymentFailed update error:", cancelError);
    return { source: "supabase", released: false, bookingId };
  }

  return { source: "supabase", released: true, bookingId };
}

/**
 * Releases an unpaid active `held` booking back to `cancelled` when checkout is dismissed.
 */
export async function releaseHeldBookingByOrderId(
  razorpayOrderId: string
): Promise<{
  source: "supabase" | "demo";
  released: boolean;
  alreadyPaid?: boolean;
  bookingId?: string;
}> {
  return markHeldBookingPaymentFailed({ razorpayOrderId });
}

/**
 * Finds an existing held, confirmed, or timed-out booking created during `/api/payments/razorpay/order`.
 */
export async function findBookingRowByOrderId(
  razorpayOrderId: string
): Promise<{
  id: string;
  booking_ref: string;
  service_id: string;
  date_iso: string;
  start_time_ist: string;
  currency: string;
  amount: number;
  status: string;
  client_id: string;
  google_event_id: string | null;
  meeting_url: string | null;
  created_at: string;
  updated_at: string;
} | null> {
  if (!isSupabaseConfigured() || !razorpayOrderId) {
    return null;
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) return null;

  await releaseExpiredSlotHolds(supabase);

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, booking_ref, service_id, date_iso, start_time_ist, currency, amount, status, client_id, google_event_id, meeting_url, created_at, updated_at"
    )
    .eq("razorpay_order_id", razorpayOrderId)
    .limit(1)
    .maybeSingle();

  if (!error && data) {
    return data as {
      id: string;
      booking_ref: string;
      service_id: string;
      date_iso: string;
      start_time_ist: string;
      currency: string;
      amount: number;
      status: string;
      client_id: string;
      google_event_id: string | null;
      meeting_url: string | null;
      created_at: string;
      updated_at: string;
    };
  }

  // Fallback via payments.provider_order_id when pre-migration DBs lack bookings.razorpay_order_id
  const bundle = await fetchOrderPaymentBundle(supabase, razorpayOrderId);
  if (bundle?.bookingRow) {
    const b = bundle.bookingRow;
    return {
      id: b.id,
      booking_ref: b.booking_ref,
      service_id: b.service_id,
      date_iso: b.date_iso,
      start_time_ist: b.start_time_ist,
      currency: b.currency,
      amount: b.amount,
      status: b.status,
      client_id: b.client_id,
      google_event_id: b.google_event_id ?? null,
      meeting_url: b.meeting_url ?? null,
      created_at: b.created_at,
      updated_at: b.updated_at,
    };
  }

  return null;
}

async function fetchHydratedConfirmedResult(params: {
  supabase: SupabaseClient;
  orderId: string;
  paymentId: string;
  fallbackService: Service;
  fallbackInput?: ValidatedBookingInput;
}): Promise<BookingFinalizationResult | null> {
  const refreshed = await fetchOrderPaymentBundle(
    params.supabase,
    params.orderId,
    params.paymentId
  );
  if (
    !refreshed?.bookingRow ||
    !refreshed.paymentRow ||
    refreshed.paymentRow.status !== "paid"
  ) {
    return null;
  }

  const hydrated = hydrateJoinedBookingAndPayment({
    bookingRow: refreshed.bookingRow,
    paymentRow: refreshed.paymentRow,
    service: params.fallbackService,
    clientRow: refreshed.clientRow,
    fallbackInput: params.fallbackInput,
  });

  return {
    ok: true,
    source: "supabase",
    alreadyConfirmed: true,
    booking: hydrated.booking,
    payment: hydrated.payment,
  };
}

/**
 * Single shared, idempotent confirmation engine invoked by both
 * `/api/payments/razorpay/verify` and `/api/payments/razorpay/webhook`.
 *
 * Promotes `held`/`pending` records atomically to `confirmed`/`paid`, generates
 * Google Calendar Meet links, and sends confirmation emails once only.
 */
export async function finalizeHeldBookingPayment(
  params: FinalizeHeldBookingParams
): Promise<BookingFinalizationResult> {
  const orderId = params.razorpayOrderId.trim();
  const paymentId = (params.razorpayPaymentId ?? "").trim();
  const gateway: PaymentGateway = params.gateway ?? "razorpay";

  if (!isSupabaseConfigured() || params.slotCheck?.source === "demo") {
    if (!params.input || !params.slotCheck) {
      return {
        ok: false,
        status: 404,
        code: "DEMO_ORDER_NOT_FOUND",
        error: "Booking details unavailable in local demo mode.",
      };
    }

    const nowIso = new Date().toISOString();
    const resolvedMethod = normalizeRazorpayMethod(
      params.actualMethod,
      params.input.paymentMethod
    );
    const { booking, payment } = buildDomainBookingAndPayment({
      bookingId: generateOpaqueId("bkg"),
      bookingRef: generateBookingRef(),
      clientId: generateOpaqueId("cli"),
      paymentId: generateOpaqueId("pay"),
      paymentRef: generatePaymentRef(),
      input: params.input,
      service: params.slotCheck.service,
      endTimeIST: params.slotCheck.endTimeIST,
      amountSubunit: params.slotCheck.amountSubunit,
      gateway,
      paymentMethod: resolvedMethod,
      providerOrderId: orderId,
      providerPaymentId: paymentId,
      bookingCreatedAt: nowIso,
      bookingUpdatedAt: nowIso,
      paymentCreatedAt: nowIso,
    });

    await sendConfirmationEmailsNonBlocking({
      booking,
      service: params.slotCheck.service,
      payment,
    });

    return { ok: true, source: "demo", booking, payment };
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return {
      ok: false,
      status: 500,
      code: "DB_UNAVAILABLE",
      error: "Database client unavailable.",
    };
  }

  const bundle = await fetchOrderPaymentBundle(supabase, orderId, paymentId);

  if (!bundle?.bookingRow) {
    if (params.input && params.slotCheck) {
      const resolvedMethod = normalizeRazorpayMethod(
        params.actualMethod,
        params.input.paymentMethod
      );
      const inserted = await insertFreshConfirmedBookingAndPayment({
        supabase,
        input: params.input,
        slotCheck: params.slotCheck,
        gateway,
        paymentMethod: resolvedMethod,
        providerOrderId: orderId,
        providerPaymentId: paymentId,
      });

      if (!inserted.ok) {
        return inserted;
      }

      await sendConfirmationEmailsNonBlocking({
        booking: inserted.booking,
        service: params.slotCheck.service,
        payment: inserted.payment,
      });

      return inserted;
    }

    return {
      ok: false,
      status: 404,
      code: "ORDER_NOT_FOUND",
      error: "No held booking or payment record found for this Razorpay order.",
    };
  }

  let { bookingRow, paymentRow } = bundle;
  const service = await resolveServiceForBookingRow(
    supabase,
    bundle.serviceRow,
    bookingRow,
    params.slotCheck?.service
  );

  const isBookingConfirmed = CONFIRMED_DB_BOOKING_STATUSES.has(
    bookingRow.status
  );
  const isPaymentPaid = paymentRow?.status === "paid";

  if (isBookingConfirmed && isPaymentPaid && paymentRow) {
    const hydrated = hydrateJoinedBookingAndPayment({
      bookingRow,
      paymentRow,
      service,
      clientRow: bundle.clientRow,
      fallbackInput: params.input,
    });

    return {
      ok: true,
      source: "supabase",
      alreadyConfirmed: true,
      booking: hydrated.booking,
      payment: hydrated.payment,
    };
  }

  const nowIso = new Date().toISOString();
  let wonPromotionClaim = false;

  if (!isBookingConfirmed) {
    const bookingUpdate: Record<string, unknown> = {
      status: "confirmed",
      hold_expires_at: null,
      updated_at: nowIso,
    };
    if (params.input) {
      bookingUpdate.visitor_timezone = params.input.visitorTimeZone;
      bookingUpdate.intake_data = params.input.intakeData;
    }

    let { data: promotedBooking, error: promoteError } = await supabase
      .from("bookings")
      .update(bookingUpdate)
      .eq("id", bookingRow.id)
      .in("status", ["held", "pending", "cancelled"])
      .select("*")
      .maybeSingle();

    if (promoteError && isMissingHoldSchemaError(promoteError)) {
      const legacyUpdate = { ...bookingUpdate };
      delete legacyUpdate.hold_expires_at;
      const retryPromote = await supabase
        .from("bookings")
        .update(legacyUpdate)
        .eq("id", bookingRow.id)
        .in("status", ["pending", "cancelled"])
        .select("*")
        .maybeSingle();
      promotedBooking = retryPromote.data;
      promoteError = retryPromote.error;
    }

    if (promoteError) {
      if (promoteError.code === "23505") {
        return {
          ok: false,
          status: 409,
          code: "SLOT_CONFLICT",
          error:
            "This sacred slot is no longer available. Please select another time.",
        };
      }

      console.error("finalizeHeldBookingPayment booking promote error:", promoteError);
      return {
        ok: false,
        status: 500,
        code: "DB_UPDATE_FAILED",
        error: "Unable to confirm booking at this time.",
      };
    }

    if (!promotedBooking) {
      // Concurrent request just confirmed this exact booking; pause briefly for its payment row update
      await new Promise((resolve) => setTimeout(resolve, 50));
      const confirmedResult = await fetchHydratedConfirmedResult({
        supabase,
        orderId,
        paymentId,
        fallbackService: service,
        fallbackInput: params.input,
      });
      if (confirmedResult) {
        return confirmedResult;
      }
      return {
        ok: false,
        status: 500,
        code: "DB_UPDATE_FAILED",
        error: "Booking state changed concurrently; please refresh status.",
      };
    }

    bookingRow = promotedBooking as DbJoinedBookingRow;
    wonPromotionClaim = true;
  }

  const resolvedMethod = normalizeRazorpayMethod(
    params.actualMethod,
    normalizeRazorpayMethod(paymentRow?.method ?? params.input?.paymentMethod)
  );
  let wonPaymentClaim = false;

  if (paymentRow) {
    if (paymentRow.status !== "paid") {
      const paymentUpdate: Record<string, unknown> = {
        status: "paid",
        method: resolvedMethod,
      };
      if (paymentId) {
        paymentUpdate.provider_payment_id = paymentId;
      }

      const { data: claimedPayment, error: payUpdateError } = await supabase
        .from("payments")
        .update(paymentUpdate)
        .eq("id", paymentRow.id)
        .neq("status", "paid")
        .select("*")
        .maybeSingle();

      if (payUpdateError) {
        if (payUpdateError.code === "23505") {
          const confirmedResult = await fetchHydratedConfirmedResult({
            supabase,
            orderId,
            paymentId,
            fallbackService: service,
            fallbackInput: params.input,
          });
          if (confirmedResult) {
            return confirmedResult;
          }
        }

        console.error("finalizeHeldBookingPayment payment update error:", payUpdateError);
        return {
          ok: false,
          status: 500,
          code: "DB_UPDATE_FAILED",
          error: "Booking confirmed, but payment receipt update failed.",
        };
      }

      if (claimedPayment) {
        paymentRow = claimedPayment as DbPaymentRow;
        wonPaymentClaim = true;
      } else {
        const confirmedResult = await fetchHydratedConfirmedResult({
          supabase,
          orderId,
          paymentId,
          fallbackService: service,
          fallbackInput: params.input,
        });
        if (confirmedResult) {
          return confirmedResult;
        }
      }
    }
  } else {
    const paymentInsert = await supabase
      .from("payments")
      .insert({
        payment_ref: generatePaymentRef(),
        booking_id: bookingRow.id,
        provider: gateway,
        method: resolvedMethod,
        currency: bookingRow.currency,
        amount: bookingRow.amount,
        status: "paid",
        provider_order_id: orderId || null,
        provider_payment_id: paymentId || null,
      })
      .select("*")
      .single();

    if (paymentInsert.error || !paymentInsert.data) {
      console.error("finalizeHeldBookingPayment payment insert error:", paymentInsert.error);
      return {
        ok: false,
        status: 500,
        code: "DB_INSERT_FAILED",
        error: "Booking confirmed, but payment receipt creation failed.",
      };
    }

    paymentRow = paymentInsert.data as DbPaymentRow;
    wonPaymentClaim = true;
  }

  const hydrated = hydrateJoinedBookingAndPayment({
    bookingRow,
    paymentRow,
    service,
    clientRow: bundle.clientRow,
    fallbackInput: params.input,
  });

  const shouldRunSideEffects = wonPromotionClaim || wonPaymentClaim;
  if (shouldRunSideEffects) {
    await syncGoogleCalendarAndPersist(supabase, hydrated.booking, service.title);
    await sendConfirmationEmailsNonBlocking({
      booking: hydrated.booking,
      service,
      payment: hydrated.payment,
    });
  }

  return {
    ok: true,
    source: "supabase",
    alreadyConfirmed: !shouldRunSideEffects,
    booking: hydrated.booking,
    payment: hydrated.payment,
  };
}

/**
 * Persists a freshly confirmed consultation booking (used by local demo mode).
 */
export async function persistConfirmedBookingAndPayment(params: {
  input: ValidatedBookingInput;
  slotCheck: ValidatedSlotCheckResult;
  gateway: PaymentGateway;
  providerOrderId: string;
  providerPaymentId: string;
}): Promise<BookingPersistenceResult> {
  const { input, slotCheck, gateway, providerOrderId, providerPaymentId } =
    params;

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

    return insertFreshConfirmedBookingAndPayment({
      supabase,
      input,
      slotCheck,
      gateway,
      paymentMethod: input.paymentMethod,
      providerOrderId,
      providerPaymentId,
    });
  }

  const nowIso = new Date().toISOString();
  const { booking, payment } = buildDomainBookingAndPayment({
    bookingId: generateOpaqueId("bkg"),
    bookingRef: generateBookingRef(),
    clientId: generateOpaqueId("cli"),
    paymentId: generateOpaqueId("pay"),
    paymentRef: generatePaymentRef(),
    input,
    service: slotCheck.service,
    endTimeIST: slotCheck.endTimeIST,
    amountSubunit: slotCheck.amountSubunit,
    gateway,
    providerOrderId,
    providerPaymentId,
    bookingCreatedAt: nowIso,
    bookingUpdatedAt: nowIso,
    paymentCreatedAt: nowIso,
  });

  return { ok: true, source: "demo", booking, payment };
}
