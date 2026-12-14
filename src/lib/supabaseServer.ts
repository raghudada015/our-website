import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SERVICES_SEED } from "./mockData";
import { istDateTimeToUtc } from "./timezone";
import type {
  AvailabilityRule,
  BlockReasonType,
  BlockedDateRange,
  Booking,
  BookingRescheduleRequest,
  BookingStatus,
  Client,
  CurrencyCode,
  DateAvailabilityOverride,
  DayOfWeek,
  DeliveryMode,
  DevoteeLanguage,
  DevoteeReflection,
  KathaEvent,
  KathaEventStatus,
  KathaLanguage,
  KathaOccasionType,
  Payment,
  PaymentGateway,
  PaymentMethod,
  PaymentStatus,
  ReflectionOfferingCategory,
  ReflectionRegion,
  SacredMediaCategory,
  SacredMediaItem,
  SacredMediaPlatform,
  Service,
  ServiceBookingMode,
  ServiceCategory,
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
  ServiceKind,
  TimeWindow,
} from "./types";

let cachedAdminClient: SupabaseClient | null = null;
let cachedAnonClient: SupabaseClient | null = null;

function getSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
}

function getServiceRoleKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
}

function getAnonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    ""
  );
}

/**
 * Returns true when server-side Supabase PostgreSQL access is configured.
 * When false, API routes fall back cleanly to src/lib/mockData.ts (source: "demo").
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getServiceRoleKey());
}

/**
 * Server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Returns null if Supabase credentials are not configured or if invoked in browser.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (typeof window !== "undefined") {
    return null;
  }

  const url = getSupabaseUrl();
  const serviceKey = getServiceRoleKey();
  if (!url || !serviceKey) {
    return null;
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return cachedAdminClient;
}

/**
 * Optional read-only Supabase anon client when NEXT_PUBLIC_SUPABASE_ANON_KEY is present.
 */
export function getSupabaseAnonClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const anonKey = getAnonKey();
  if (!url || !anonKey) {
    return null;
  }

  if (!cachedAnonClient) {
    cachedAnonClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return cachedAnonClient;
}

// ---------------------------------------------------------------------------
// PostgreSQL Row Contracts & Domain Mappers
// ---------------------------------------------------------------------------

export interface DbServiceRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  booking_mode: string;
  short_description: string;
  price_inr: number | null;
  price_usd: number | null;
  pricing_label: string | null;
  duration_minutes: number;
  supported_modes: unknown;
  highlights: unknown;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface DbAvailabilityRuleRow {
  day_of_week: number;
  is_open: boolean;
  windows: unknown;
  updated_at: string;
}

export interface DbDateOverrideRow {
  date_iso: string;
  is_closed: boolean;
  windows: unknown;
  note: string | null;
  updated_at: string;
}

export interface DbBlockedRangeRow {
  id: string;
  title: string;
  start_date_iso: string;
  end_date_iso: string;
  reason: string | null;
  reason_type?: string | null;
  partial_day_window?: unknown;
  linked_inquiry_id?: string | null;
  google_event_id?: string | null;
  is_public_on_calendar?: boolean | null;
  notes?: string | null;
  created_at: string;
}

export interface DbBusyBookingRow {
  id: string;
  service_id: string;
  consultation_mode: string;
  date_iso: string;
  start_time_ist: string;
  end_time_ist: string;
  status: string;
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

function parseStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string");
}

function parseTimeWindows(raw: unknown): TimeWindow[] {
  if (!Array.isArray(raw)) return [];
  const parsed: TimeWindow[] = [];
  for (const item of raw) {
    if (
      item &&
      typeof item === "object" &&
      typeof (item as { startTime?: unknown }).startTime === "string" &&
      typeof (item as { endTime?: unknown }).endTime === "string"
    ) {
      const candidate = item as {
        startTime: string;
        endTime: string;
        allowedServiceKinds?: unknown;
        allowedDeliveryModes?: unknown;
      };
      parsed.push({
        startTime: candidate.startTime,
        endTime: candidate.endTime,
        allowedServiceKinds: Array.isArray(candidate.allowedServiceKinds)
          ? (candidate.allowedServiceKinds as ServiceKind[])
          : undefined,
        allowedDeliveryModes: Array.isArray(candidate.allowedDeliveryModes)
          ? (candidate.allowedDeliveryModes as DeliveryMode[])
          : undefined,
      });
    }
  }
  return parsed;
}

function resolveServiceKind(category: ServiceCategory): ServiceKind {
  if (category === "vedic_astrology" || category === "muhurat_vastu") {
    return "consultation";
  }
  if (category === "bhagwat_katha") {
    return "katha_inquiry";
  }
  return "pooja_vidhi";
}

export function mapServiceRowToDomain(row: DbServiceRow): Service {
  const category = row.category as ServiceCategory;
  const bookingMode = row.booking_mode as ServiceBookingMode;
  const kind = resolveServiceKind(category);
  const deliveryModes = parseStringArray(row.supported_modes) as DeliveryMode[];
  const seedMeta = SERVICES_SEED.find(
    (item) => item.id === row.id || item.slug === row.slug
  );

  const isFixed =
    bookingMode === "fixed-slot" &&
    row.price_inr !== null &&
    row.price_inr > 0 &&
    row.price_usd !== null &&
    row.price_usd > 0;

  const isPalmistry =
    row.id === "srv-palmistry-hastrekha" ||
    row.slug.includes("palm") ||
    row.slug.includes("hastrekha");

  const isFixedFlagship =
    row.id === "srv-kundli-life" ||
    row.id === "srv-vastu-consultation" ||
    row.slug === "complete-janma-kundli-life-guidance" ||
    row.slug === "home-commercial-vastu-shastra-consultation";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    sanskritSubtitle: seedMeta?.sanskritSubtitle,
    kind,
    bookingMode,
    category,
    shortDescription: row.short_description,
    fullDescription: seedMeta?.fullDescription ?? row.short_description,
    highlights: parseStringArray(row.highlights),
    preparationNotes: seedMeta?.preparationNotes,
    deliveryModes,
    durationMinutes: row.duration_minutes,
    bufferAfterMinutes: isFixed ? 15 : 0,
    advanceBookingMinHours: seedMeta?.advanceBookingMinHours ?? 12,
    advanceBookingMaxDays: seedMeta?.advanceBookingMaxDays ?? 45,
    pricing: isFixed
      ? {
        inrMinor: Math.round((row.price_inr ?? 0) * 100),
        usdMinor: Math.round((row.price_usd ?? 0) * 100),
        pricingModel: "fixed",
        allowCurrencyConversion: true,
      }
      : null,
    pricingLabel: isFixed
      ? undefined
      : row.pricing_label ?? "Connect for Muhurat & Dakshina",
    intakeRequirements: {
      requiresBirthDetails:
        seedMeta?.intakeRequirements.requiresBirthDetails ??
        (category === "vedic_astrology" && !isPalmistry),
      requiresGotraAndSankalpam:
        seedMeta?.intakeRequirements.requiresGotraAndSankalpam ??
        (category === "online_pooja" || category === "in_person_vidhi"),
      requiresVenueAddress:
        seedMeta?.intakeRequirements.requiresVenueAddress ??
        (category === "muhurat_vastu" ||
          category === "in_person_vidhi" ||
          category === "bhagwat_katha"),
      requiresSamagriPreference:
        seedMeta?.intakeRequirements.requiresSamagriPreference ??
        category === "in_person_vidhi",
    },
    badge: seedMeta?.badge,
    isFeatured: isFixed ? isFixedFlagship : row.sort_order <= 9,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAvailabilityRuleRowToDomain(
  row: DbAvailabilityRuleRow
): AvailabilityRule {
  const day = Math.max(0, Math.min(6, row.day_of_week)) as DayOfWeek;
  return {
    id: `rule-day-${day}`,
    label: `${DAY_NAMES[day]} IST Schedule`,
    dayOfWeek: day,
    anchorTimezone: "Asia/Kolkata",
    windows: parseTimeWindows(row.windows),
    slotIntervalMinutes: 30,
    isActive: row.is_open,
  };
}

export function mapDateOverrideRowToDomain(
  row: DbDateOverrideRow
): DateAvailabilityOverride {
  return {
    id: `ovr-${row.date_iso}`,
    date: row.date_iso,
    anchorTimezone: "Asia/Kolkata",
    reason: row.note ?? (row.is_closed ? "Closed" : "Custom IST Hours"),
    isUnavailable: row.is_closed,
    customWindows: row.is_closed ? undefined : parseTimeWindows(row.windows),
  };
}

function mapBlockReasonType(reason: string | null): BlockReasonType {
  const lower = (reason ?? "").toLowerCase();
  if (lower.includes("katha")) return "bhagwat_katha";
  if (lower.includes("festival") || lower.includes("vrat") || lower.includes("utsav")) {
    return "temple_utsav";
  }
  if (lower.includes("travel")) return "travel";
  return "personal_sadhana";
}

export function mapBlockedRangeRowToDomain(
  row: DbBlockedRangeRow
): BlockedDateRange {
  const rawPartial = row.partial_day_window;
  let partialDayWindow: { startTime: string; endTime: string } | undefined;
  if (
    rawPartial &&
    typeof rawPartial === "object" &&
    !Array.isArray(rawPartial) &&
    typeof (rawPartial as { startTime?: unknown }).startTime === "string" &&
    typeof (rawPartial as { endTime?: unknown }).endTime === "string"
  ) {
    partialDayWindow = {
      startTime: (rawPartial as { startTime: string }).startTime,
      endTime: (rawPartial as { endTime: string }).endTime,
    };
  }

  const validReasonTypes = new Set<BlockReasonType>([
    "bhagwat_katha",
    "temple_utsav",
    "travel",
    "personal_sadhana",
    "maintenance",
  ]);
  const explicitReasonType =
    typeof row.reason_type === "string" &&
      validReasonTypes.has(row.reason_type as BlockReasonType)
      ? (row.reason_type as BlockReasonType)
      : mapBlockReasonType(row.reason);

  return {
    id: row.id,
    title: row.title,
    reasonType: explicitReasonType,
    startDate: row.start_date_iso,
    endDate: row.end_date_iso,
    anchorTimezone: "Asia/Kolkata",
    affectedServiceKinds: "all",
    partialDayWindow,
    isPublicOnCalendar: row.is_public_on_calendar ?? true,
    linkedInquiryId:
      typeof row.linked_inquiry_id === "string" && row.linked_inquiry_id.trim()
        ? row.linked_inquiry_id.trim()
        : undefined,
    googleEventId:
      typeof row.google_event_id === "string" && row.google_event_id.trim()
        ? row.google_event_id.trim()
        : undefined,
    notes:
      typeof row.notes === "string" && row.notes.trim()
        ? row.notes.trim()
        : row.reason ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.created_at,
  };
}

export function normalizeDbBookingStatus(raw: string): BookingStatus {
  if (raw === "pending" || raw === "held") return "pending_confirmation";
  if (raw === "cancelled") return "cancelled_by_admin";
  if (
    raw === "pending_payment" ||
    raw === "pending_confirmation" ||
    raw === "confirmed" ||
    raw === "rescheduled" ||
    raw === "completed" ||
    raw === "cancelled_by_client" ||
    raw === "cancelled_by_admin" ||
    raw === "no_show"
  ) {
    return raw;
  }
  return "confirmed";
}

/**
 * Maps an anonymized DB busy slot row into the minimal Booking shape needed
 * by slotEngine without touching or exposing any client PII.
 */
export function mapBusyBookingRowToSlotBlock(row: DbBusyBookingRow): Booking {
  const startUtc = istDateTimeToUtc(row.date_iso, row.start_time_ist);
  const endUtc = istDateTimeToUtc(row.date_iso, row.end_time_ist);
  const durationMinutes = Math.max(
    15,
    Math.round((endUtc.getTime() - startUtc.getTime()) / 60_000)
  );

  return {
    id: row.id,
    bookingReference: "",
    serviceId: row.service_id,
    serviceTitleSnapshot: "",
    serviceKind: "consultation",
    deliveryMode: (row.consultation_mode || "online_video") as DeliveryMode,
    clientId: "",
    clientNameSnapshot: "",
    clientEmailSnapshot: "",
    clientPhoneSnapshot: "",
    slot: {
      dateAnchor: row.date_iso,
      startTimeUtc: startUtc.toISOString(),
      endTimeUtc: endUtc.toISOString(),
      durationMinutes,
      anchorTimezone: "Asia/Kolkata",
      clientTimezone: "Asia/Kolkata",
    },
    status: normalizeDbBookingStatus(row.status),
    paymentStatus: "captured",
    quotedAmount: { amountMinor: 0, currency: "INR" as CurrencyCode },
    createdAt: startUtc.toISOString(),
    updatedAt: startUtc.toISOString(),
  };
}

export interface DbClientRow {
  id: string;
  full_name: string;
  email: string;
  phone_whatsapp: string;
  city: string | null;
  country: string;
  preferred_language: string;
  created_at: string;
  updated_at: string;
}

export interface DbFullBookingRow {
  id: string;
  booking_ref: string;
  service_id: string;
  client_id: string;
  consultation_mode: string;
  date_iso: string;
  start_time_ist: string;
  end_time_ist: string;
  visitor_timezone: string;
  status: string;
  currency: string;
  amount: number;
  intake_data: unknown;
  pandit_notes: string | null;
  meeting_url?: string | null;
  devotee_guidance_summary?: string | null;
  reschedule_request?: unknown;
  hold_expires_at?: string | null;
  razorpay_order_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbPaymentRow {
  id: string;
  payment_ref: string;
  booking_id: string;
  provider: string;
  method: string | null;
  currency: string;
  amount: number;
  status: string;
  provider_order_id: string | null;
  provider_payment_id: string | null;
  created_at: string;
}

export interface DbServiceInquiryRow {
  id: string;
  inquiry_ref: string;
  intent: string;
  service_id: string | null;
  service_title: string | null;
  full_name: string;
  email: string;
  phone_whatsapp: string;
  country: string;
  city: string;
  preferred_date_or_month: string | null;
  family_gotra_or_notes: string;
  status: string;
  admin_notes: string | null;
  confirmed_muhurat_label?: string | null;
  devotee_guidance_note?: string | null;
  ceremony_stream_url?: string | null;
  created_at: string;
  updated_at: string;
}

export function mapClientRowToDomain(
  row: DbClientRow,
  bookingsCount = 0
): Client {
  const isIndia = row.country.trim().toLowerCase() === "india";
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phoneE164: row.phone_whatsapp,
    whatsappE164: row.phone_whatsapp,
    region: isIndia ? "india" : "international",
    preferredTimezone: isIndia ? "Asia/Kolkata" : "America/New_York",
    preferredCurrency: isIndia ? "INR" : "USD",
    preferredLanguage: (row.preferred_language || "en") as DevoteeLanguage,
    city: row.city ?? undefined,
    country: row.country,
    totalBookingsCount: bookingsCount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseRescheduleRequest(
  raw: unknown
): BookingRescheduleRequest | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const candidate = raw as Record<string, unknown>;
  const requestedDateISO =
    typeof candidate.requestedDateISO === "string"
      ? candidate.requestedDateISO.trim()
      : "";
  const requestedStartTimeIST =
    typeof candidate.requestedStartTimeIST === "string"
      ? candidate.requestedStartTimeIST.trim()
      : "";
  const requestedAtISO =
    typeof candidate.requestedAtISO === "string"
      ? candidate.requestedAtISO.trim()
      : "";

  if (!requestedDateISO || !requestedStartTimeIST || !requestedAtISO) {
    return undefined;
  }

  return {
    requestedDateISO,
    requestedStartTimeIST,
    reason:
      typeof candidate.reason === "string" && candidate.reason.trim()
        ? candidate.reason.trim()
        : undefined,
    requestedAtISO,
  };
}

export function mapFullBookingRowToDomain(
  row: DbFullBookingRow,
  context?: {
    serviceTitle?: string;
    serviceCategory?: ServiceCategory;
    clientName?: string;
    clientEmail?: string;
    clientPhone?: string;
    paymentId?: string;
    paymentStatus?: PaymentStatus;
  }
): Booking {
  const startUtc = istDateTimeToUtc(row.date_iso, row.start_time_ist);
  const endUtc = istDateTimeToUtc(row.date_iso, row.end_time_ist);
  const durationMinutes = Math.max(
    15,
    Math.round((endUtc.getTime() - startUtc.getTime()) / 60_000)
  );
  const intake =
    row.intake_data && typeof row.intake_data === "object"
      ? (row.intake_data as Record<string, unknown>)
      : {};
  const isVastu = context?.serviceCategory === "muhurat_vastu";
  const meetingUrl =
    typeof row.meeting_url === "string" && row.meeting_url.trim()
      ? row.meeting_url.trim()
      : undefined;
  const devoteeGuidanceSummary =
    typeof row.devotee_guidance_summary === "string" &&
      row.devotee_guidance_summary.trim()
      ? row.devotee_guidance_summary.trim()
      : undefined;
  const rescheduleRequest = parseRescheduleRequest(row.reschedule_request);

  return {
    id: row.id,
    bookingReference: row.booking_ref,
    serviceId: row.service_id,
    serviceTitleSnapshot:
      context?.serviceTitle ?? "Vedic Astrology Consultation",
    serviceKind: "consultation",
    deliveryMode: (row.consultation_mode || "online_video") as DeliveryMode,
    clientId: row.client_id,
    clientNameSnapshot: context?.clientName ?? "Devotee",
    clientEmailSnapshot: context?.clientEmail ?? "",
    clientPhoneSnapshot: context?.clientPhone ?? "",
    slot: {
      dateAnchor: row.date_iso,
      startTimeUtc: startUtc.toISOString(),
      endTimeUtc: endUtc.toISOString(),
      durationMinutes,
      anchorTimezone: "Asia/Kolkata",
      clientTimezone: row.visitor_timezone || "Asia/Kolkata",
    },
    status: normalizeDbBookingStatus(row.status),
    isSlotHold: row.status === "held" ? true : undefined,
    holdExpiresAt:
      typeof row.hold_expires_at === "string" && row.hold_expires_at.trim()
        ? row.hold_expires_at.trim()
        : undefined,
    razorpayOrderId:
      typeof row.razorpay_order_id === "string" && row.razorpay_order_id.trim()
        ? row.razorpay_order_id.trim()
        : undefined,
    paymentId: context?.paymentId,
    paymentStatus:
      context?.paymentStatus ??
      (row.status === "held"
        ? "pending"
        : row.status === "cancelled"
          ? "failed"
          : "captured"),
    quotedAmount: {
      amountMinor: Math.round(row.amount * 100),
      currency: (row.currency === "USD" ? "USD" : "INR") as CurrencyCode,
    },
    meetingUrl,
    meetingLink: meetingUrl,
    googleEventId:
      typeof (row as unknown as { google_event_id?: unknown }).google_event_id ===
        "string" &&
        String(
          (row as unknown as { google_event_id?: unknown }).google_event_id
        ).trim()
        ? String(
          (row as unknown as { google_event_id?: unknown }).google_event_id
        ).trim()
        : undefined,
    devoteeGuidanceSummary,
    rescheduleRequest,
    consultationIntake: {
      primaryQuestions:
        typeof intake.questions === "string" ? intake.questions : "",
      topics: [isVastu ? "Vastu Shastra" : "Vedic Astrology"],
      birthDetails: {
        dateOfBirth:
          typeof intake.birthDate === "string"
            ? intake.birthDate
            : "1990-01-01",
        timeOfBirth:
          typeof intake.birthTime === "string" ? intake.birthTime : undefined,
        isBirthTimeExact:
          typeof intake.isBirthTimeExact === "boolean"
            ? intake.isBirthTimeExact
            : true,
        placeOfBirth:
          typeof intake.birthPlace === "string" ? intake.birthPlace : "",
      },
    },
    specialRequests: isVastu
      ? [
        typeof intake.propertyType === "string"
          ? `Property: ${intake.propertyType}`
          : "",
        typeof intake.facingDirection === "string"
          ? `Facing: ${intake.facingDirection}`
          : "",
      ]
        .filter(Boolean)
        .join(" • ") || undefined
      : undefined,
    adminNotes: row.pandit_notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeDbPaymentStatus(raw: string): PaymentStatus {
  if (raw === "paid") return "captured";
  if (raw === "failed") return "failed";
  if (raw === "refunded") return "refunded";
  return "pending";
}

export function mapPaymentRowToDomain(
  row: DbPaymentRow,
  context?: { bookingRef?: string; clientId?: string }
): Payment {
  return {
    id: row.id,
    bookingId: row.booking_id,
    bookingReference: context?.bookingRef ?? "",
    clientId: context?.clientId ?? "",
    gateway: (row.provider || "razorpay") as PaymentGateway,
    method: (row.method ?? undefined) as PaymentMethod | undefined,
    status: normalizeDbPaymentStatus(row.status),
    amount: {
      amountMinor: Math.round(row.amount * 100),
      currency: (row.currency === "USD" ? "USD" : "INR") as CurrencyCode,
    },
    gatewayOrderId: row.provider_order_id ?? undefined,
    gatewayPaymentId: row.provider_payment_id ?? undefined,
    receiptNumber: row.payment_ref,
    paidAt: row.status === "paid" ? row.created_at : undefined,
    createdAt: row.created_at,
    updatedAt: row.created_at,
  };
}

export function mapInquiryRowToDomain(row: DbServiceInquiryRow): ServiceInquiry {
  return {
    id: row.id,
    inquiryReference: row.inquiry_ref,
    intent: row.intent as ServiceInquiryIntent,
    serviceId: row.service_id ?? undefined,
    serviceTitle: row.service_title ?? undefined,
    fullName: row.full_name,
    email: row.email,
    phoneWhatsApp: row.phone_whatsapp,
    country: row.country,
    city: row.city,
    preferredDateOrMonth: row.preferred_date_or_month ?? undefined,
    familyGotraOrNotes: row.family_gotra_or_notes,
    status: row.status as ServiceInquiryStatus,
    adminNotes: row.admin_notes ?? undefined,
    confirmedMuhuratLabel:
      typeof row.confirmed_muhurat_label === "string" &&
        row.confirmed_muhurat_label.trim()
        ? row.confirmed_muhurat_label.trim()
        : undefined,
    devoteeGuidanceNote:
      typeof row.devotee_guidance_note === "string" &&
        row.devotee_guidance_note.trim()
        ? row.devotee_guidance_note.trim()
        : undefined,
    ceremonyStreamUrl:
      typeof row.ceremony_stream_url === "string" &&
        row.ceremony_stream_url.trim()
        ? row.ceremony_stream_url.trim()
        : undefined,
    decidedStartDateISO:
      typeof (row as unknown as { decided_start_date_iso?: unknown })
        .decided_start_date_iso === "string" &&
        String(
          (row as unknown as { decided_start_date_iso?: unknown })
            .decided_start_date_iso
        ).trim()
        ? String(
          (row as unknown as { decided_start_date_iso?: unknown })
            .decided_start_date_iso
        ).trim()
        : undefined,
    decidedEndDateISO:
      typeof (row as unknown as { decided_end_date_iso?: unknown })
        .decided_end_date_iso === "string" &&
        String(
          (row as unknown as { decided_end_date_iso?: unknown })
            .decided_end_date_iso
        ).trim()
        ? String(
          (row as unknown as { decided_end_date_iso?: unknown })
            .decided_end_date_iso
        ).trim()
        : undefined,
    linkedBlockedRangeId:
      typeof (row as unknown as { linked_blocked_range_id?: unknown })
        .linked_blocked_range_id === "string" &&
        String(
          (row as unknown as { linked_blocked_range_id?: unknown })
            .linked_blocked_range_id
        ).trim()
        ? String(
          (row as unknown as { linked_blocked_range_id?: unknown })
            .linked_blocked_range_id
        ).trim()
        : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeKathaOccasionType(raw: unknown): KathaOccasionType {
  if (
    raw === "Shrimad Bhagwat Katha" ||
    raw === "Shri Ram Katha" ||
    raw === "Sacred Mahotsav" ||
    raw === "Global NRI Satsang"
  ) {
    return raw;
  }
  return "Shrimad Bhagwat Katha";
}

function normalizeKathaLanguage(raw: unknown): KathaLanguage {
  if (raw === "Gujarati" || raw === "Hindi" || raw === "Gujarati & Hindi") {
    return raw;
  }
  return "Gujarati & Hindi";
}

function normalizeKathaStatus(raw: unknown): KathaEventStatus {
  if (raw === "upcoming" || raw === "live-now" || raw === "completed") {
    return raw;
  }
  return "upcoming";
}

export function mapKathaEventRow(row: Record<string, unknown>): KathaEvent {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    occasionType: normalizeKathaOccasionType(row.occasion_type),
    city: String(row.city ?? ""),
    stateOrCountry: String(row.state_or_country ?? ""),
    venueName: String(row.venue_name ?? ""),
    startDateISO: String(row.start_date_iso ?? ""),
    endDateISO: String(row.end_date_iso ?? ""),
    dailyTimingIST: String(row.daily_timing_ist ?? ""),
    language: normalizeKathaLanguage(row.language),
    hostCommittee:
      typeof row.host_committee === "string" && row.host_committee.trim()
        ? row.host_committee
        : undefined,
    youtubeLiveUrl:
      typeof row.youtube_live_url === "string" && row.youtube_live_url.trim()
        ? row.youtube_live_url
        : undefined,
    status: normalizeKathaStatus(row.status),
    isPublished: row.is_published !== false,
  };
}

function normalizeReflectionRegion(raw: unknown): ReflectionRegion {
  return raw === "Global / NRI" ? "Global / NRI" : "India";
}

function normalizeReflectionOfferingCategory(
  raw: unknown
): ReflectionOfferingCategory {
  if (
    raw === "Astrology & Kundli" ||
    raw === "Vastu Shastra" ||
    raw === "Live NRI E-Pooja" ||
    raw === "Shrimad Bhagwat Katha"
  ) {
    return raw;
  }
  return "Astrology & Kundli";
}

export function parseReflectionRating(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === "") return 5;
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
    return null;
  }
  return parsed;
}

export function normalizeReflectionRating(raw: unknown): number {
  return parseReflectionRating(raw) ?? 5;
}

export function isMissingRatingColumnError(
  error: { message?: string | null; code?: string | null } | null | undefined
): boolean {
  if (!error) return false;
  const msg = String(error.message ?? "");
  const code = String(error.code ?? "");
  return (
    /rating/i.test(msg) &&
    (code === "42703" || code === "PGRST204" || /column|schema cache/i.test(msg))
  );
}

export function mapDevoteeReflectionRow(
  row: Record<string, unknown>
): DevoteeReflection {
  return {
    id: String(row.id ?? ""),
    devoteeName: String(row.devotee_name ?? ""),
    city: String(row.city ?? ""),
    country: String(row.country ?? ""),
    region: normalizeReflectionRegion(row.region),
    offeringCategory: normalizeReflectionOfferingCategory(row.offering_category),
    rating: normalizeReflectionRating(row.rating),
    quote: String(row.quote ?? ""),
    isFeatured: row.is_featured === true,
    isPublished: row.is_published !== false,
  };
}

function normalizeSacredMediaPlatform(raw: unknown): SacredMediaPlatform {
  if (raw === "Instagram") return "Instagram";
  if (raw === "Facebook") return "Facebook";
  return "YouTube";
}

function normalizeSacredMediaCategory(
  raw: unknown,
  title = "",
  durationLabel = ""
): SacredMediaCategory {
  if (
    raw === "Shrimad Bhagwat Katha" ||
    raw === "Pooja & Yagya" ||
    raw === "Astrology & Kundli" ||
    raw === "Vastu Guidance" ||
    raw === "Bhajan & Satsang" ||
    raw === "Gau Seva" ||
    raw === "NRI Videos"
  ) {
    // Support older live Supabase CHECK constraints seamlessly via semantic cues
    const trimmedDuration = durationLabel.trim();
    if (raw === "Shrimad Bhagwat Katha" && /^NRI Videos\b/i.test(trimmedDuration)) {
      return "NRI Videos";
    }
    const combined = `${durationLabel} ${title}`;
    if (raw === "Bhajan & Satsang" && /\bgau\s*seva\b/i.test(combined)) {
      return "Gau Seva";
    }
    if (
      raw === "Shrimad Bhagwat Katha" &&
      /\b(pooja|yagya|yagna)\b/i.test(durationLabel) &&
      !/\bkatha\b/i.test(title)
    ) {
      return "Pooja & Yagya";
    }
    return raw;
  }
  return "Shrimad Bhagwat Katha";
}

export function mapSacredMediaRow(
  row: Record<string, unknown>
): SacredMediaItem {
  const rawYt =
    typeof row.youtube_video_id === "string" ? row.youtube_video_id.trim() : "";
  const title = String(row.title ?? "");
  const durationLabel = String(row.duration_label ?? "");

  return {
    id: String(row.id ?? ""),
    title,
    platform: normalizeSacredMediaPlatform(row.platform),
    category: normalizeSacredMediaCategory(row.category, title, durationLabel),
    externalUrl: String(row.external_url ?? ""),
    youtubeVideoId: /^[A-Za-z0-9_-]{11}$/.test(rawYt) ? rawYt : undefined,
    durationLabel,
    publishedLabel: String(row.published_label ?? ""),
    summary: String(row.summary ?? ""),
    isFeatured: row.is_featured === true,
    isPublished: row.is_published !== false,
  };
}
