/**
 * Shared Domain TypeScript Contracts
 * Platform: Pujya Shree Raghu Dada
 *
 * Covers Services, Consultation & Pooja Bookings, Bhagwat Katha Inquiries,
 * Availability Rules, Blocked Dates / Katha Ranges, Clients, and Payments
 * for both Indian devotees (INR / IST) and international/NRI visitors.
 */

// ---------------------------------------------------------------------------
// Primitive & Localization Value Types
// ---------------------------------------------------------------------------

/** Calendar date in YYYY-MM-DD format (interpreted in the relevant timezone). */
export type ISODateString = string;

/** Full UTC timestamp in ISO-8601 format (e.g. "2026-12-15T10:30:00.000Z"). */
export type ISODateTimeString = string;

/** 24-hour clock string in HH:mm format (e.g. "09:30", "18:45"). */
export type TimeOfDay = string;

/** Standard IANA timezone identifier (e.g. "Asia/Kolkata", "America/New_York"). */
export type IanaTimezone = string;

/** Day of week aligned with JS Date.getDay(): 0 = Sunday .. 6 = Saturday. */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type CurrencyCode =
  | "INR"
  | "USD"
  | "GBP"
  | "CAD"
  | "AUD"
  | "EUR"
  | "AED";

export type DevoteeLanguage = "en" | "hi" | "gu";

export type DevoteeRegion = "india" | "international";

/**
 * Monetary value stored in integer minor units (paise for INR, cents for USD, etc.)
 * to eliminate floating-point rounding drift across booking and payment flows.
 */
export interface MoneyAmount {
  amountMinor: number;
  currency: CurrencyCode;
}

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  minorUnitDigits: number;
  /** Indicative conversion multiplier from 1 USD for display estimates. */
  ratePerUsd: number;
}

export interface TimezoneOption {
  iana: IanaTimezone;
  label: string;
  shortCode: string;
  regionGroup:
  | "India"
  | "North America"
  | "Europe & UK"
  | "Middle East"
  | "Asia Pacific";
}

// ---------------------------------------------------------------------------
// 1. Services
// ---------------------------------------------------------------------------

export type ServiceKind = "consultation" | "pooja_vidhi" | "katha_inquiry";

export type ServiceBookingMode = "fixed-slot" | "connect-inquiry";

export type ServiceCategory =
  | "vedic_astrology"
  | "muhurat_vastu"
  | "online_pooja"
  | "in_person_vidhi"
  | "bhagwat_katha";

export type DeliveryMode =
  | "online_video"
  | "online_audio"
  | "in_person_residence"
  | "in_person_temple"
  | "on_site_katha";

export type PricingModel = "fixed" | "starting_from" | "custom_dakshina";

export interface ServicePricing {
  /** Domestic Indian fee/dakshina in paise (e.g. 50100 = INR 501, 210000 = INR 2,100). */
  inrMinor: number;
  /** International/NRI baseline fee/dakshina in cents (e.g. 2500 = USD 25, 5100 = USD 51). */
  usdMinor: number;
  pricingModel: PricingModel;
  /** Whether NRI users can preview converted estimates in GBP/CAD/AUD/EUR/AED. */
  allowCurrencyConversion: boolean;
}

export interface IntakeRequirement {
  requiresBirthDetails: boolean;
  requiresGotraAndSankalpam: boolean;
  requiresVenueAddress: boolean;
  requiresSamagriPreference: boolean;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  sanskritSubtitle?: string;
  kind: ServiceKind;
  bookingMode: ServiceBookingMode;
  category: ServiceCategory;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  preparationNotes?: string[];
  deliveryModes: DeliveryMode[];
  /** Nominal duration in minutes (0 when custom multi-day Katha). */
  durationMinutes: number;
  /** Mandatory buffer after session before next slot starts. */
  bufferAfterMinutes: number;
  advanceBookingMinHours: number;
  advanceBookingMaxDays: number;
  /** Fixed fee structure for fixed-slot consultations; null for inquiry-first Pooja & Katha. */
  pricing: ServicePricing | null;
  /** Dignified display label when bookingMode is 'connect-inquiry'. */
  pricingLabel?: string;
  intakeRequirements: IntakeRequirement;
  badge?: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ---------------------------------------------------------------------------
// 2. Clients
// ---------------------------------------------------------------------------

export interface BirthDetails {
  dateOfBirth: ISODateString;
  timeOfBirth?: TimeOfDay;
  isBirthTimeExact: boolean;
  placeOfBirth: string;
  latitude?: number;
  longitude?: number;
}

export interface SankalpamDetails {
  gotra?: string;
  nakshatra?: string;
  rashi?: string;
  familyMembers?: string[];
  sankalpamPurpose?: string;
}

export interface PostalAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Client {
  id: string;
  fullName: string;
  email: string;
  phoneE164: string;
  whatsappE164?: string;
  region: DevoteeRegion;
  preferredTimezone: IanaTimezone;
  preferredCurrency: CurrencyCode;
  preferredLanguage: DevoteeLanguage;
  city?: string;
  country: string;
  birthDetails?: BirthDetails;
  sankalpamDetails?: SankalpamDetails;
  defaultAddress?: PostalAddress;
  totalBookingsCount: number;
  adminNotes?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ---------------------------------------------------------------------------
// 3. Availability Rules & Date Overrides
// ---------------------------------------------------------------------------

export interface TimeWindow {
  startTime: TimeOfDay;
  endTime: TimeOfDay;
  /** Restricts this window to specific service types when set. */
  allowedServiceKinds?: ServiceKind[];
  /** Restricts this window to specific delivery modes when set. */
  allowedDeliveryModes?: DeliveryMode[];
}

export interface AvailabilityRule {
  id: string;
  label: string;
  dayOfWeek: DayOfWeek;
  /** Schedule authority timezone (typically "Asia/Kolkata"). */
  anchorTimezone: IanaTimezone;
  windows: TimeWindow[];
  /** Step granularity in minutes for slot start candidates (e.g. 15 or 30). */
  slotIntervalMinutes: number;
  effectiveFrom?: ISODateString;
  effectiveUntil?: ISODateString;
  isActive: boolean;
}

export interface DateAvailabilityOverride {
  id: string;
  date: ISODateString;
  anchorTimezone: IanaTimezone;
  reason: string;
  /** When true, no slots are bookable on this date regardless of weekly rules. */
  isUnavailable: boolean;
  /** Replaces weekly windows for this specific date when isUnavailable is false. */
  customWindows?: TimeWindow[];
}

// ---------------------------------------------------------------------------
// 4. Blocked Dates & Katha Ranges
// ---------------------------------------------------------------------------

export type BlockReasonType =
  | "bhagwat_katha"
  | "temple_utsav"
  | "travel"
  | "personal_sadhana"
  | "maintenance";

export interface BlockedDateRange {
  id: string;
  title: string;
  reasonType: BlockReasonType;
  startDate: ISODateString;
  endDate: ISODateString;
  anchorTimezone: IanaTimezone;
  kathaLocation?: string;
  affectedServiceKinds: ServiceKind[] | "all";
  /** Optional intraday block if only specific hours on each day are blocked. */
  partialDayWindow?: {
    startTime: TimeOfDay;
    endTime: TimeOfDay;
  };
  /** When true, devotees can see the Katha/Utsav notice on the booking calendar. */
  isPublicOnCalendar: boolean;
  linkedInquiryId?: string;
  googleEventId?: string;
  notes?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ---------------------------------------------------------------------------
// 5. Consultation / Pooja Bookings & Katha Inquiries
// ---------------------------------------------------------------------------

export type BookingStatus =
  | "pending_payment"
  | "pending_confirmation"
  | "confirmed"
  | "rescheduled"
  | "completed"
  | "cancelled_by_client"
  | "cancelled_by_admin"
  | "no_show";

export interface BookingSlot {
  /** Calendar date in the anchor schedule timezone ("Asia/Kolkata"). */
  dateAnchor: ISODateString;
  startTimeUtc: ISODateTimeString;
  endTimeUtc: ISODateTimeString;
  durationMinutes: number;
  anchorTimezone: IanaTimezone;
  clientTimezone: IanaTimezone;
}

export interface ConsultationIntake {
  primaryQuestions: string;
  topics: string[];
  birthDetails: BirthDetails;
}

export type SamagriArrangement =
  | "acharya_brings"
  | "client_prepares_from_list"
  | "not_applicable";

export interface PoojaVidhiIntake {
  sankalpamDetails: SankalpamDetails;
  venueAddress?: PostalAddress;
  samagriArrangement: SamagriArrangement;
  preferredPanchangTithi?: string;
  attendeeCount?: number;
}

export interface RescheduleHistoryEntry {
  previousStartUtc: ISODateTimeString;
  newStartUtc: ISODateTimeString;
  reason?: string;
  changedBy: "client" | "admin";
  changedAt: ISODateTimeString;
}

export interface BookingRescheduleRequest {
  requestedDateISO: string;
  requestedStartTimeIST: string;
  reason?: string;
  requestedAtISO: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  serviceId: string;
  serviceTitleSnapshot: string;
  serviceKind: Exclude<ServiceKind, "katha_inquiry">;
  deliveryMode: DeliveryMode;
  clientId: string;
  clientNameSnapshot: string;
  clientEmailSnapshot: string;
  clientPhoneSnapshot: string;
  slot: BookingSlot;
  status: BookingStatus;
  isSlotHold?: boolean;
  holdExpiresAt?: ISODateTimeString;
  razorpayOrderId?: string;
  paymentId?: string;
  paymentStatus: PaymentStatus;
  quotedAmount: MoneyAmount;
  meetingUrl?: string;
  meetingLink?: string;
  googleEventId?: string;
  devoteeGuidanceSummary?: string;
  rescheduleRequest?: BookingRescheduleRequest;
  consultationIntake?: ConsultationIntake;
  poojaIntake?: PoojaVidhiIntake;
  specialRequests?: string;
  adminNotes?: string;
  rescheduleHistory?: RescheduleHistoryEntry[];
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export type ConsultationBooking = Booking;

export type KathaType =
  | "shrimad_bhagwat_saptah"
  | "ram_katha"
  | "shiv_mahapuran"
  | "devi_bhagwat"
  | "devotional_pravachan";

export type KathaInquiryStatus =
  | "new"
  | "reviewing"
  | "proposal_sent"
  | "dates_held"
  | "confirmed"
  | "declined"
  | "archived";

export interface KathaInquiry {
  id: string;
  inquiryReference: string;
  clientId?: string;
  hostName: string;
  hostOrganization?: string;
  email: string;
  phoneE164: string;
  kathaType: KathaType;
  preferredStartDate: ISODateString;
  preferredEndDate: ISODateString;
  isDatesFlexible: boolean;
  venueCity: string;
  venueState?: string;
  venueCountry: string;
  expectedAudienceCount?: number;
  requiresSoundAndPandalGuidance: boolean;
  requiresTravelAndStayDiscussion: boolean;
  message: string;
  status: KathaInquiryStatus;
  /** Linked block range once dates are held or confirmed on the calendar. */
  linkedBlockedRangeId?: string;
  adminNotes?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface ComputedSlot {
  slotId: string;
  startTimeUtc: ISODateTimeString;
  endTimeUtc: ISODateTimeString;
  anchorDate: ISODateString;
  anchorTimeLabel: string;
  clientDate: ISODateString;
  clientTimeLabel: string;
  startTimeIST?: TimeOfDay;
  endTimeIST?: TimeOfDay;
  istDateLabel?: string;
  visitorDateLabel?: string;
  dayShiftLabel?: "" | "Next day" | "Previous day";
  isSameZone?: boolean;
  isAvailable: boolean;
  unavailableReason?:
  | "booked"
  | "blocked_katha"
  | "blocked_date"
  | "past_lead_time"
  | "outside_rule";
  conflictReason?: "booked" | "past" | "blocked";
}

// ---------------------------------------------------------------------------
// 6. Payments
// ---------------------------------------------------------------------------

export type PaymentGateway =
  | "razorpay"
  | "stripe"
  | "bank_transfer"
  | "upi_manual"
  | "cash_dakshina";

export type PaymentMethod =
  | "upi"
  | "card"
  | "netbanking"
  | "wallet"
  | "apple_pay"
  | "google_pay"
  | "wire_transfer"
  | "cash";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "authorized"
  | "captured"
  | "failed"
  | "refund_pending"
  | "refunded"
  | "partially_refunded";

export interface Payment {
  id: string;
  bookingId: string;
  bookingReference: string;
  clientId: string;
  gateway: PaymentGateway;
  method?: PaymentMethod;
  status: PaymentStatus;
  amount: MoneyAmount;
  /** Optional INR equivalent for unified Admin ledger reporting. */
  inrEquivalentMinor?: number;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  receiptNumber?: string;
  paidAt?: ISODateTimeString;
  refundedAmountMinor?: number;
  refundedAt?: ISODateTimeString;
  refundReason?: string;
  metadata?: Record<string, string>;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ---------------------------------------------------------------------------
// 7. Media & Katha Discourses
// ---------------------------------------------------------------------------

export type MediaPlatform = "instagram" | "youtube" | "facebook";

export type MediaCategory =
  | "Viral Reel"
  | "Bhagwat Katha"
  | "Astrology Insight"
  | "Pooja & Yagya"
  | "Gau Seva"
  | "NRI Videos";

export interface MediaItem {
  id: string;
  title: string;
  platform: MediaPlatform;
  category: MediaCategory;
  durationOrViews: string;
  excerpt: string;
  externalUrl: string;
  youtubeVideoId?: string;
  aspect: "vertical" | "landscape";
  thumbnailHint: string;
}

// ---------------------------------------------------------------------------
// 8. Unified Service Inquiries (Pooja, Live E-Pooja, Katha & General)
// ---------------------------------------------------------------------------

export type ServiceInquiryIntent = "pooja" | "e-pooja" | "katha" | "general";

export type ServiceInquiryStatus =
  | "new"
  | "contacted"
  | "finalized"
  | "archived";

export interface ServiceInquiry {
  id: string;
  inquiryReference: string;
  intent: ServiceInquiryIntent;
  serviceId?: string;
  serviceTitle?: string;
  fullName: string;
  email: string;
  phoneWhatsApp: string;
  country: string;
  city: string;
  preferredDateOrMonth?: string;
  familyGotraOrNotes: string;
  status: ServiceInquiryStatus;
  adminNotes?: string;
  confirmedMuhuratLabel?: string;
  devoteeGuidanceNote?: string;
  ceremonyStreamUrl?: string;
  decidedStartDateISO?: ISODateString;
  decidedEndDateISO?: ISODateString;
  linkedBlockedRangeId?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ---------------------------------------------------------------------------
// 9. Public Katha & Sacred Utsav Announcements
// ---------------------------------------------------------------------------

export type KathaOccasionType =
  | "Shrimad Bhagwat Katha"
  | "Shri Ram Katha"
  | "Sacred Mahotsav"
  | "Global NRI Satsang";

export type KathaLanguage = "Gujarati" | "Hindi" | "Gujarati & Hindi";

export type KathaEventStatus = "upcoming" | "live-now" | "completed";

export interface KathaEvent {
  id: string;
  title: string;
  occasionType: KathaOccasionType;
  city: string;
  stateOrCountry: string;
  venueName: string;
  startDateISO: string;
  endDateISO: string;
  dailyTimingIST: string;
  language: KathaLanguage;
  hostCommittee?: string;
  youtubeLiveUrl?: string;
  status: KathaEventStatus;
  isPublished: boolean;
}

// ---------------------------------------------------------------------------
// 10. Devotee Reflections & Blessings
// ---------------------------------------------------------------------------

export type ReflectionRegion = "India" | "Global / NRI";

export type ReflectionOfferingCategory =
  | "Astrology & Kundli"
  | "Vastu Shastra"
  | "Live NRI E-Pooja"
  | "Shrimad Bhagwat Katha";

export interface DevoteeReflection {
  id: string;
  devoteeName: string;
  city: string;
  country: string;
  region: ReflectionRegion;
  offeringCategory: ReflectionOfferingCategory;
  rating?: number;
  quote: string;
  isFeatured: boolean;
  isPublished: boolean;
}

// ---------------------------------------------------------------------------
// 11. Curated Sacred Media Library
// ---------------------------------------------------------------------------

export type SacredMediaPlatform = "YouTube" | "Instagram" | "Facebook";

export type SacredMediaCategory =
  | "Shrimad Bhagwat Katha"
  | "Pooja & Yagya"
  | "Astrology & Kundli"
  | "Vastu Guidance"
  | "Bhajan & Satsang"
  | "Gau Seva"
  | "NRI Videos";

export interface SacredMediaItem {
  id: string;
  title: string;
  platform: SacredMediaPlatform;
  category: SacredMediaCategory;
  externalUrl: string;
  youtubeVideoId?: string;
  durationLabel: string;
  publishedLabel: string;
  summary: string;
  isFeatured: boolean;
  isPublished: boolean;
}

// ---------------------------------------------------------------------------
// 12. Google Calendar 2-Way Sync Contracts
// ---------------------------------------------------------------------------

export type GoogleCalendarMode = "oauth" | "service-account" | "local-only";

export type GoogleOAuthHealthStatus =
  | "connected"
  | "needs_reconnect"
  | "disconnected";

export interface GoogleCalendarStatus {
  configured: boolean;
  connected: boolean;
  status: GoogleOAuthHealthStatus;
  activeMode: GoogleCalendarMode;
  serviceAccountConfigured: boolean;
  accountEmail?: string;
  calendarId?: string;
  redirectUri: string;
  setupLinks: {
    enableCalendarApiUrl: string;
    consentScreenUrl: string;
    credentialsUrl: string;
  };
}

export interface GoogleCalendarEventItem {
  id: string;
  title: string;
  startDateISO: ISODateString;
  endDateISO: ISODateString;
  startTimeIST?: TimeOfDay;
  endTimeIST?: TimeOfDay;
  isAllDay: boolean;
  htmlLink?: string;
  hangoutLink?: string;
}

// ---------------------------------------------------------------------------
// 13. Official Inquiry-Only Sacred Yagna, Puja & Katha Catalog Types
// ---------------------------------------------------------------------------

export type SacredRitualIconKey =
  | "flame"
  | "vastu"
  | "devi"
  | "ganesha"
  | "vishnu"
  | "rudra"
  | "home"
  | "office"
  | "showroom"
  | "factory"
  | "festival"
  | "scripture"
  | "marriage"
  | "global"
  | "vyaspeeth";

export type SacredRitualGroup = "yagna" | "puja_path" | "bhagwat_katha";

export interface SacredRitualCatalogItem {
  id: string;
  slug: string;
  title: string;
  /** Short 6–8 word visual subtitle (never includes numeric prices). */
  subtitle: string;
  /** Sanskrit / Gujarati micro-tag shown on cards and tabs. */
  microTag: string;
  iconKey: SacredRitualIconKey;
  group: SacredRitualGroup;
  intent: Extract<ServiceInquiryIntent, "pooja" | "e-pooja" | "katha">;
  bookingMode: "connect-inquiry";
}

export interface ShreemadBhagwatKathaSpec {
  id: string;
  slug: string;
  title: string;
  /** Short 6–8 word visual subtitle (never includes numeric prices). */
  subtitle: string;
  microTag: string;
  iconKey: "vyaspeeth";
  intent: "katha";
  bookingMode: "connect-inquiry";
  formats: ReadonlyArray<{
    id: string;
    title: string;
    badge: string;
    subtitle: string;
  }>;
  languages: readonly string[];
  deskPhoneDisplay: string;
  deskNote: string;
}
