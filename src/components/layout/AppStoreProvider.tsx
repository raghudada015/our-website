"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  SUPPORTED_CURRENCIES,
  getServicePrice,
  isFixedSlotService,
} from "@/lib/currency";
import type { DeskBackupPayload } from "@/lib/deskBackup";
import {
  ENABLE_MULTI_LANGUAGE_SWITCHER,
  type DevotionalLocale,
} from "@/lib/i18n";
import { OBSOLETE_PLACEHOLDER_MEDIA_ID_SET } from "@/lib/mediaHelpers";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  CLIENTS_SEED,
  DATE_OVERRIDES_SEED,
  INITIAL_DEVOTEE_REFLECTIONS,
  INITIAL_KATHA_EVENTS,
  INITIAL_SACRED_MEDIA,
  PAYMENTS_SEED,
  SERVICES_SEED,
  SERVICE_INQUIRIES_SEED,
} from "@/lib/mockData";
import {
  getDateStatus,
  hasSlotConflict,
  minutesToTime,
  parseTimeToMinutes,
} from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatSlotInTimezones,
  isIndiaTimezone,
} from "@/lib/timezone";
import type {
  AvailabilityRule,
  BirthDetails,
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
  ISODateString,
  IanaTimezone,
  KathaEvent,
  KathaLanguage,
  Payment,
  PaymentGateway,
  PaymentMethod,
  PaymentStatus,
  PostalAddress,
  SacredMediaItem,
  Service,
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
  TimeOfDay,
} from "@/lib/types";
import { usePreferences } from "./PreferencesProvider";

const APP_STORE_STORAGE_KEY = "raghudada_app_store_v1";
const LOCALE_STORAGE_KEY = "raghudada_locale";

interface AppDataState {
  services: Service[];
  availabilityRules: AvailabilityRule[];
  overrides: DateAvailabilityOverride[];
  blockedRanges: BlockedDateRange[];
  bookings: Booking[];
  inquiries: ServiceInquiry[];
  clients: Client[];
  payments: Payment[];
  kathaEvents: KathaEvent[];
  devoteeReflections: DevoteeReflection[];
  mediaItems: SacredMediaItem[];
}

export type DataSourceMode = "demo" | "supabase";

export interface AppStoreSnapshot extends AppDataState {
  isHydrated: boolean;
  dataSource: DataSourceMode;
  locale: DevotionalLocale;
}

export interface CreateFixedSlotBookingInput {
  serviceId: string;
  deliveryMode: DeliveryMode;
  dateISO: ISODateString;
  startTimeIST: TimeOfDay;
  endTimeIST: TimeOfDay;
  clientTimezone: IanaTimezone;
  currency: CurrencyCode;
  fullName: string;
  email: string;
  phoneE164: string;
  preferredLanguage?: DevoteeLanguage;
  city?: string;
  country: string;
  birthDetails?: BirthDetails;
  venueAddress?: PostalAddress;
  primaryQuestions: string;
  topics?: string[];
  specialRequests?: string;
  paymentGateway?: PaymentGateway;
  paymentMethod?: PaymentMethod;
}

export type CreateFixedSlotBookingResult =
  | { ok: true; booking: Booking; payment: Payment }
  | { ok: false; error: string };

export type RescheduleBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: string };

export interface CreateServiceInquiryInput {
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
}

export type CreateServiceInquiryResult = {
  ok: true;
  inquiry: ServiceInquiry;
};

export type AdminMutationResult = {
  ok: boolean;
  error?: string;
};

async function executeAdminJsonRequest<T>(
  url: string,
  options: RequestInit,
  fallbackError: string
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, options);
    const json = (await res.json().catch(() => null)) as
      | (T & { ok?: boolean; error?: string })
      | null;

    if (!res.ok || !json?.ok) {
      if (res.status === 401) {
        return {
          ok: false,
          error:
            json?.error ||
            "Your Seva Desk session expired (401). Please unlock the portal again and retry.",
        };
      }
      return {
        ok: false,
        error: json?.error || fallbackError,
      };
    }

    return { ok: true, data: json };
  } catch {
    return {
      ok: false,
      error: "Network error — could not reach the server. Changes were not saved.",
    };
  }
}

export interface AddBlockedRangeInput
  extends Omit<BlockedDateRange, "id" | "createdAt" | "updatedAt"> {
  id?: string;
}

export interface AppStoreContextValue extends AppStoreSnapshot {
  createFixedSlotBooking: (
    input: CreateFixedSlotBookingInput
  ) => CreateFixedSlotBookingResult;
  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus,
    panditNotes?: string
  ) => void;
  updateBookingMeetingUrl: (
    bookingId: string,
    meetingUrl: string
  ) => Promise<boolean>;
  updateBookingGuidanceSummary: (
    bookingId: string,
    summary: string
  ) => Promise<boolean>;
  rescheduleBooking: (
    bookingId: string,
    newDateISO: ISODateString,
    newStartTimeIST: TimeOfDay,
    newEndTimeIST: TimeOfDay
  ) => RescheduleBookingResult;
  setBookingRescheduleRequest: (
    bookingId: string,
    request: BookingRescheduleRequest
  ) => void;
  resolveBookingReschedule: (
    bookingId: string,
    decision: "approve" | "dismiss"
  ) => Promise<{ ok: boolean; error?: string }>;
  createServiceInquiry: (
    input: CreateServiceInquiryInput
  ) => CreateServiceInquiryResult;
  updateInquiryStatus: (
    inquiryId: string,
    status: ServiceInquiryStatus,
    adminNotes?: string
  ) => void;
  updateInquiryCoordination: (
    inquiryId: string,
    details: {
      confirmedMuhuratLabel?: string;
      devoteeGuidanceNote?: string;
      ceremonyStreamUrl?: string;
      status?: ServiceInquiryStatus;
    }
  ) => Promise<boolean>;
  decideInquirySchedule: (params: {
    inquiryId: string;
    decision: "approve" | "decline";
    startDateISO?: ISODateString;
    endDateISO?: ISODateString;
    partialDayWindow?: { startTime: TimeOfDay; endTime: TimeOfDay };
    calendarTitle?: string;
    confirmedMuhuratLabel?: string;
    devoteeGuidanceNote?: string;
    adminNotes?: string;
    publishPublicKatha?: {
      enabled: boolean;
      venueName?: string;
      dailyTimingIST?: string;
      language?: KathaLanguage;
    };
  }) => Promise<{ ok: boolean; error?: string }>;
  upsertService: (service: Service) => Promise<AdminMutationResult>;
  toggleServiceActive: (serviceId: string) => Promise<AdminMutationResult>;
  deleteService: (serviceId: string) => Promise<AdminMutationResult>;
  updateAvailabilityRule: (
    dayOfWeek: DayOfWeek,
    patch: Partial<Omit<AvailabilityRule, "dayOfWeek">>
  ) => Promise<AdminMutationResult>;
  addBlockedRange: (
    range: AddBlockedRangeInput
  ) => Promise<AdminMutationResult & { block?: BlockedDateRange }>;
  removeBlockedRange: (rangeId: string) => Promise<AdminMutationResult>;
  upsertDateOverride: (
    override: DateAvailabilityOverride
  ) => Promise<AdminMutationResult>;
  removeDateOverride: (dateISO: ISODateString) => Promise<AdminMutationResult>;
  upsertKathaEvent: (event: KathaEvent) => Promise<AdminMutationResult>;
  deleteKathaEvent: (id: string) => Promise<AdminMutationResult>;
  upsertDevoteeReflection: (
    item: DevoteeReflection,
    options?: { skipAdminSync?: boolean }
  ) => Promise<AdminMutationResult>;
  deleteDevoteeReflection: (id: string) => Promise<AdminMutationResult>;
  upsertMediaItem: (item: SacredMediaItem) => Promise<AdminMutationResult>;
  deleteMediaItem: (id: string) => Promise<AdminMutationResult>;
  syncOfficialMediaLibrary: () => Promise<AdminMutationResult>;
  setLocale: (next: DevotionalLocale) => void;
  preferredCurrency: "INR" | "USD" | "GBP";
  setPreferredCurrency: (currency: "INR" | "USD" | "GBP") => void;
  updatePaymentStatus: (
    paymentId: string,
    status: "paid" | PaymentStatus,
    options?: { method?: string; transactionNote?: string }
  ) => Promise<boolean>;
  ingestServerBooking: (booking: Booking, payment: Payment) => void;
  ingestServerInquiry: (inquiry: ServiceInquiry) => void;
  syncAdminStateFromServer: () => Promise<boolean>;
  restoreDeskBackup: (payload: DeskBackupPayload) => void;
  resetDemoData: () => void;
}

function createInitialDataState(): AppDataState {
  return {
    services: [...SERVICES_SEED],
    availabilityRules: [...AVAILABILITY_RULES_SEED],
    overrides: [...DATE_OVERRIDES_SEED],
    blockedRanges: [...BLOCKED_RANGES_SEED],
    bookings: [...BOOKINGS_SEED],
    inquiries: [...SERVICE_INQUIRIES_SEED],
    clients: [...CLIENTS_SEED],
    payments: [...PAYMENTS_SEED],
    kathaEvents: [...INITIAL_KATHA_EVENTS],
    devoteeReflections: [...INITIAL_DEVOTEE_REFLECTIONS],
    mediaItems: [...INITIAL_SACRED_MEDIA],
  };
}

const SERVER_SNAPSHOT: AppStoreSnapshot = {
  ...createInitialDataState(),
  isHydrated: false,
  dataSource: "demo",
  locale: "en",
};

let cachedClientSnapshot: AppStoreSnapshot | null = null;
const listeners = new Set<() => void>();

function readStoredLocale(): DevotionalLocale {
  if (!ENABLE_MULTI_LANGUAGE_SWITCHER) return "en";
  if (typeof window === "undefined") return "en";
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw === "gu" || raw === "hi" || raw === "en") return raw;
  } catch {
    // Ignore storage access errors in restricted modes.
  }
  return "en";
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined") {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === APP_STORE_STORAGE_KEY ||
        event.key === LOCALE_STORAGE_KEY
      ) {
        cachedClientSnapshot = null;
        notifyListeners();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return () => {
    listeners.delete(listener);
  };
}

function safeParseStoredState(raw: string | null): AppDataState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AppDataState> | null;
    if (!parsed || typeof parsed !== "object") return null;
    const defaults = createInitialDataState();

    return {
      services: Array.isArray(parsed.services)
        ? parsed.services
        : defaults.services,
      availabilityRules: Array.isArray(parsed.availabilityRules)
        ? parsed.availabilityRules
        : defaults.availabilityRules,
      overrides: Array.isArray(parsed.overrides)
        ? parsed.overrides
        : defaults.overrides,
      blockedRanges: Array.isArray(parsed.blockedRanges)
        ? parsed.blockedRanges
        : defaults.blockedRanges,
      bookings: Array.isArray(parsed.bookings)
        ? parsed.bookings
        : defaults.bookings,
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : defaults.inquiries,
      clients: Array.isArray(parsed.clients)
        ? parsed.clients
        : defaults.clients,
      payments: Array.isArray(parsed.payments)
        ? parsed.payments
        : defaults.payments,
      kathaEvents: Array.isArray(parsed.kathaEvents)
        ? parsed.kathaEvents
        : defaults.kathaEvents,
      devoteeReflections: Array.isArray(parsed.devoteeReflections)
        ? parsed.devoteeReflections
        : defaults.devoteeReflections,
      mediaItems:
        Array.isArray(parsed.mediaItems) &&
        parsed.mediaItems.some(
          (item) =>
            Boolean(item?.id) && !OBSOLETE_PLACEHOLDER_MEDIA_ID_SET.has(item.id)
        )
          ? parsed.mediaItems.filter(
              (item) => !OBSOLETE_PLACEHOLDER_MEDIA_ID_SET.has(item.id)
            )
          : defaults.mediaItems,
    };
  } catch {
    return null;
  }
}

function getClientSnapshot(): AppStoreSnapshot {
  if (cachedClientSnapshot) {
    return cachedClientSnapshot;
  }

  let baseData = createInitialDataState();
  if (typeof window !== "undefined") {
    try {
      const stored = safeParseStoredState(
        window.localStorage.getItem(APP_STORE_STORAGE_KEY)
      );
      if (stored) {
        baseData = stored;
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes.
    }
  }

  cachedClientSnapshot = {
    ...baseData,
    isHydrated: true,
    dataSource: "demo",
    locale: readStoredLocale(),
  };

  return cachedClientSnapshot;
}

function getServerSnapshot(): AppStoreSnapshot {
  return SERVER_SNAPSHOT;
}

function commitStoreState(
  updater: (prev: AppDataState) => AppDataState,
  nextSource?: DataSourceMode
): AppDataState {
  const current = getClientSnapshot();
  const dataSource = nextSource ?? current.dataSource;
  const nextData = updater({
    services: current.services,
    availabilityRules: current.availabilityRules,
    overrides: current.overrides,
    blockedRanges: current.blockedRanges,
    bookings: current.bookings,
    inquiries: current.inquiries,
    clients: current.clients,
    payments: current.payments,
    kathaEvents: current.kathaEvents,
    devoteeReflections: current.devoteeReflections,
    mediaItems: current.mediaItems,
  });

  cachedClientSnapshot = {
    ...nextData,
    isHydrated: true,
    dataSource,
    locale: current.locale,
  };

  if (typeof window !== "undefined" && dataSource === "demo") {
    try {
      window.localStorage.setItem(
        APP_STORE_STORAGE_KEY,
        JSON.stringify(nextData)
      );
    } catch {
      // Ignore quota/storage errors in private browsing modes.
    }
  }

  notifyListeners();
  return nextData;
}

function createUniqueReference(prefix: string, existingRefs: string[]): string {
  const existingSet = new Set(existingRefs);
  let seq = 1050 + existingRefs.length;
  let candidate = `${prefix}-${seq}`;
  while (existingSet.has(candidate)) {
    seq += 1;
    candidate = `${prefix}-${seq}`;
  }
  return candidate;
}

function computeInrEquivalentMinor(
  amountMinor: number,
  currency: CurrencyCode
): number {
  if (currency === "INR") return amountMinor;
  const inrRate = SUPPORTED_CURRENCIES.INR.ratePerUsd;
  const srcRate = SUPPORTED_CURRENCIES[currency]?.ratePerUsd ?? 1;
  const usdMajor = amountMinor / 100 / srcRate;
  return Math.round(usdMajor * inrRate) * 100;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const { currency: preferredCurrency, setCurrency: setPreferredCurrency } =
    usePreferences();
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  // Sync public catalog & schedule from live backend if Supabase is configured
  useEffect(() => {
    let cancelled = false;

    async function hydratePublicCatalogAndSchedule() {
      try {
        const [
          servicesRes,
          availabilityRes,
          kathaRes,
          reflectionsRes,
          mediaRes,
        ] = await Promise.all([
          fetch("/api/services", { cache: "no-store" }),
          fetch("/api/availability", { cache: "no-store" }),
          fetch("/api/katha-events", { cache: "no-store" }),
          fetch("/api/reflections", { cache: "no-store" }),
          fetch("/api/media", { cache: "no-store" }),
        ]);

        if (cancelled) return;

        const servicesJson = servicesRes.ok
          ? ((await servicesRes.json()) as {
              ok?: boolean;
              source?: DataSourceMode;
              services?: Service[];
            })
          : null;
        const availabilityJson = availabilityRes.ok
          ? ((await availabilityRes.json()) as {
              ok?: boolean;
              source?: DataSourceMode;
              availabilityRules?: AvailabilityRule[];
              overrides?: DateAvailabilityOverride[];
              blockedRanges?: BlockedDateRange[];
            })
          : null;
        const kathaJson = kathaRes.ok
          ? ((await kathaRes.json()) as {
              ok?: boolean;
              source?: DataSourceMode;
              kathaEvents?: KathaEvent[];
            })
          : null;
        const reflectionsJson = reflectionsRes.ok
          ? ((await reflectionsRes.json()) as {
              ok?: boolean;
              source?: DataSourceMode;
              reflections?: DevoteeReflection[];
            })
          : null;
        const mediaJson = mediaRes.ok
          ? ((await mediaRes.json()) as {
              ok?: boolean;
              source?: DataSourceMode;
              mediaItems?: SacredMediaItem[];
            })
          : null;

        if (cancelled) return;

        if (
          servicesJson?.ok &&
          servicesJson.source === "supabase" &&
          availabilityJson?.ok &&
          availabilityJson.source === "supabase"
        ) {
          commitStoreState(
            (prev) => ({
              ...prev,
              services: servicesJson.services ?? prev.services,
              availabilityRules:
                availabilityJson.availabilityRules ?? prev.availabilityRules,
              overrides: availabilityJson.overrides ?? prev.overrides,
              blockedRanges:
                availabilityJson.blockedRanges ?? prev.blockedRanges,
              kathaEvents:
                kathaJson?.ok && kathaJson.source === "supabase"
                  ? (kathaJson.kathaEvents ?? prev.kathaEvents)
                  : prev.kathaEvents,
              devoteeReflections:
                reflectionsJson?.ok && reflectionsJson.source === "supabase"
                  ? (reflectionsJson.reflections ?? prev.devoteeReflections)
                  : prev.devoteeReflections,
              mediaItems:
                mediaJson?.ok && mediaJson.source === "supabase"
                  ? (mediaJson.mediaItems ?? prev.mediaItems)
                  : prev.mediaItems,
            }),
            "supabase"
          );
        } else if (
          (kathaJson?.ok && kathaJson.source === "supabase") ||
          (reflectionsJson?.ok && reflectionsJson.source === "supabase") ||
          (mediaJson?.ok && mediaJson.source === "supabase")
        ) {
          commitStoreState((prev) => ({
            ...prev,
            kathaEvents:
              kathaJson?.ok && kathaJson.source === "supabase"
                ? (kathaJson.kathaEvents ?? prev.kathaEvents)
                : prev.kathaEvents,
            devoteeReflections:
              reflectionsJson?.ok && reflectionsJson.source === "supabase"
                ? (reflectionsJson.reflections ?? prev.devoteeReflections)
                : prev.devoteeReflections,
            mediaItems:
              mediaJson?.ok && mediaJson.source === "supabase"
                ? (mediaJson.mediaItems ?? prev.mediaItems)
                : prev.mediaItems,
          }));
        }
      } catch {
        // Offline / local dev gracefully stays on demo seed/localStorage mode
      }
    }

    void hydratePublicCatalogAndSchedule();

    return () => {
      cancelled = true;
    };
  }, []);

  const syncAdminStateFromServer = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/state", { cache: "no-store" });
      if (!res.ok) return false;

      const json = (await res.json()) as {
        ok?: boolean;
        source?: DataSourceMode;
        services?: Service[];
        availabilityRules?: AvailabilityRule[];
        overrides?: DateAvailabilityOverride[];
        blockedRanges?: BlockedDateRange[];
        bookings?: Booking[];
        inquiries?: ServiceInquiry[];
        clients?: Client[];
        payments?: Payment[];
        kathaEvents?: KathaEvent[];
        devoteeReflections?: DevoteeReflection[];
        mediaItems?: SacredMediaItem[];
      };

      if (!json.ok || json.source !== "supabase") {
        return false;
      }

      commitStoreState(
        (prev) => ({
          services: json.services ?? prev.services,
          availabilityRules:
            json.availabilityRules ?? prev.availabilityRules,
          overrides: json.overrides ?? prev.overrides,
          blockedRanges: json.blockedRanges ?? prev.blockedRanges,
          bookings: json.bookings ?? prev.bookings,
          inquiries: json.inquiries ?? prev.inquiries,
          clients: json.clients ?? prev.clients,
          payments: json.payments ?? prev.payments,
          kathaEvents: json.kathaEvents ?? prev.kathaEvents,
          devoteeReflections:
            json.devoteeReflections ?? prev.devoteeReflections,
          mediaItems: json.mediaItems ?? prev.mediaItems,
        }),
        "supabase"
      );

      return true;
    } catch {
      return false;
    }
  }, []);

  const ingestServerBooking = useCallback((booking: Booking, payment: Payment) => {
    const nowIso = new Date().toISOString();
    commitStoreState((prev) => {
      const hasBooking = prev.bookings.some((b) => b.id === booking.id);
      const hasPayment = prev.payments.some((p) => p.id === payment.id);
      const normalizedEmail = booking.clientEmailSnapshot.trim().toLowerCase();
      const existingClient = prev.clients.find(
        (c) =>
          c.id === booking.clientId ||
          c.email.trim().toLowerCase() === normalizedEmail
      );

      const isIndia = booking.quotedAmount.currency === "INR";
      const nextClient: Client = existingClient
        ? {
            ...existingClient,
            fullName: booking.clientNameSnapshot,
            email: booking.clientEmailSnapshot,
            phoneE164: booking.clientPhoneSnapshot,
            totalBookingsCount: existingClient.totalBookingsCount + (hasBooking ? 0 : 1),
            updatedAt: nowIso,
          }
        : {
            id: booking.clientId,
            fullName: booking.clientNameSnapshot,
            email: booking.clientEmailSnapshot,
            phoneE164: booking.clientPhoneSnapshot,
            whatsappE164: booking.clientPhoneSnapshot,
            region: isIndia ? "india" : "international",
            preferredTimezone: booking.slot.clientTimezone,
            preferredCurrency: booking.quotedAmount.currency,
            preferredLanguage: "en",
            country: isIndia ? "India" : "Global",
            totalBookingsCount: 1,
            createdAt: nowIso,
            updatedAt: nowIso,
          };

      return {
        ...prev,
        clients: existingClient
          ? prev.clients.map((c) => (c.id === existingClient.id ? nextClient : c))
          : [nextClient, ...prev.clients],
        bookings: hasBooking
          ? prev.bookings.map((b) => (b.id === booking.id ? booking : b))
          : [booking, ...prev.bookings],
        payments: hasPayment
          ? prev.payments.map((p) => (p.id === payment.id ? payment : p))
          : [payment, ...prev.payments],
      };
    });
  }, []);

  const ingestServerInquiry = useCallback((inquiry: ServiceInquiry) => {
    commitStoreState((prev) => {
      const exists = prev.inquiries.some((i) => i.id === inquiry.id);
      return {
        ...prev,
        inquiries: exists
          ? prev.inquiries.map((i) => (i.id === inquiry.id ? inquiry : i))
          : [inquiry, ...prev.inquiries],
      };
    });
  }, []);

  const createFixedSlotBooking = useCallback(
    (input: CreateFixedSlotBookingInput): CreateFixedSlotBookingResult => {
      const current = getClientSnapshot();
      const service = current.services.find(
        (item) => item.id === input.serviceId || item.slug === input.serviceId
      );

      if (!service || !service.isActive) {
        return {
          ok: false,
          error: "Selected consultation service is currently unavailable.",
        };
      }

      if (!isFixedSlotService(service)) {
        return {
          ok: false,
          error:
            "Pooja, Live E-Pooja, and Bhagwat Katha offerings require direct inquiry rather than fixed-slot booking.",
        };
      }

      const dateStatus = getDateStatus(
        input.dateISO,
        current.availabilityRules,
        current.overrides,
        current.blockedRanges,
        {
          serviceKind: service.kind,
          deliveryMode: input.deliveryMode,
        }
      );

      if (dateStatus.isBlocked) {
        return {
          ok: false,
          error:
            dateStatus.reason ??
            "Selected date is unavailable due to a scheduled Katha or observance.",
        };
      }

      const conflict = hasSlotConflict(
        input.dateISO,
        input.startTimeIST,
        input.endTimeIST,
        current.bookings,
        service.bufferAfterMinutes
      );

      if (conflict) {
        return {
          ok: false,
          error:
            "This consultation slot conflicts with an existing booking. Please choose another available time.",
        };
      }

      const nowIso = new Date().toISOString();
      const formattedSlot = formatSlotInTimezones(
        input.dateISO,
        input.startTimeIST,
        input.endTimeIST,
        input.clientTimezone
      );

      const resolvedPrice = getServicePrice(service, input.currency) ?? {
        amountMinor: service.pricing?.inrMinor ?? 110000,
        currency: "INR",
      };

      const normalizedEmail = input.email.trim().toLowerCase();
      const normalizedPhone = input.phoneE164.trim();

      const existingClient = current.clients.find(
        (client) =>
          client.email.toLowerCase() === normalizedEmail ||
          client.phoneE164 === normalizedPhone
      );

      const clientId =
        existingClient?.id ?? `cli-${Date.now().toString(36)}-${current.clients.length + 1}`;
      const isIndia =
        input.currency === "INR" || isIndiaTimezone(input.clientTimezone);

      const nextClient: Client = existingClient
        ? {
            ...existingClient,
            fullName: input.fullName.trim(),
            email: input.email.trim(),
            phoneE164: normalizedPhone,
            preferredTimezone: input.clientTimezone,
            preferredCurrency: input.currency,
            preferredLanguage:
              input.preferredLanguage ?? existingClient.preferredLanguage,
            city: input.city?.trim() || existingClient.city,
            country: input.country.trim() || existingClient.country,
            birthDetails: input.birthDetails ?? existingClient.birthDetails,
            defaultAddress: input.venueAddress ?? existingClient.defaultAddress,
            totalBookingsCount: existingClient.totalBookingsCount + 1,
            updatedAt: nowIso,
          }
        : {
            id: clientId,
            fullName: input.fullName.trim(),
            email: input.email.trim(),
            phoneE164: normalizedPhone,
            whatsappE164: normalizedPhone,
            region: isIndia ? "india" : "international",
            preferredTimezone: input.clientTimezone,
            preferredCurrency: input.currency,
            preferredLanguage: input.preferredLanguage ?? "en",
            city: input.city?.trim(),
            country: input.country.trim(),
            birthDetails: input.birthDetails,
            defaultAddress: input.venueAddress,
            totalBookingsCount: 1,
            createdAt: nowIso,
            updatedAt: nowIso,
          };

      const bookingReference = createUniqueReference(
        "RD-2026",
        current.bookings.map((b) => b.bookingReference)
      );
      const bookingId = `bkg-${Date.now().toString(36)}`;
      const paymentId = `pay-${Date.now().toString(36)}`;
      const receiptNumber = `RCPT-${bookingReference}`;
      const gateway: PaymentGateway =
        input.paymentGateway ?? (resolvedPrice.currency === "INR" ? "razorpay" : "stripe");
      const method: PaymentMethod =
        input.paymentMethod ?? (resolvedPrice.currency === "INR" ? "upi" : "card");

      const meetingLink =
        input.deliveryMode === "online_video" ||
        input.deliveryMode === "online_audio"
          ? `https://meet.google.com/raghu-${bookingReference.toLowerCase()}`
          : undefined;

      const newBooking: Booking = {
        id: bookingId,
        bookingReference,
        serviceId: service.id,
        serviceTitleSnapshot: service.title,
        serviceKind: "consultation",
        deliveryMode: input.deliveryMode,
        clientId: nextClient.id,
        clientNameSnapshot: nextClient.fullName,
        clientEmailSnapshot: nextClient.email,
        clientPhoneSnapshot: nextClient.phoneE164,
        slot: {
          dateAnchor: formattedSlot.istDateISO,
          startTimeUtc: formattedSlot.startTimeUtc,
          endTimeUtc: formattedSlot.endTimeUtc,
          durationMinutes: service.durationMinutes,
          anchorTimezone: ANCHOR_TIMEZONE,
          clientTimezone: input.clientTimezone,
        },
        status: "confirmed",
        paymentId,
        paymentStatus: "captured",
        quotedAmount: resolvedPrice,
        meetingLink,
        consultationIntake: input.birthDetails
          ? {
              primaryQuestions: input.primaryQuestions.trim(),
              topics: input.topics ?? [],
              birthDetails: input.birthDetails,
            }
          : undefined,
        specialRequests: input.specialRequests?.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const newPayment: Payment = {
        id: paymentId,
        bookingId,
        bookingReference,
        clientId: nextClient.id,
        gateway,
        method,
        status: "captured",
        amount: resolvedPrice,
        inrEquivalentMinor: computeInrEquivalentMinor(
          resolvedPrice.amountMinor,
          resolvedPrice.currency
        ),
        gatewayOrderId: `${gateway}_${bookingReference}`,
        gatewayPaymentId: `tx_${Date.now().toString(36)}`,
        receiptNumber,
        paidAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      commitStoreState((prev) => ({
        ...prev,
        clients: existingClient
          ? prev.clients.map((c) => (c.id === existingClient.id ? nextClient : c))
          : [nextClient, ...prev.clients],
        bookings: [newBooking, ...prev.bookings],
        payments: [newPayment, ...prev.payments],
      }));

      return {
        ok: true,
        booking: newBooking,
        payment: newPayment,
      };
    },
    []
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus, panditNotes?: string) => {
      const nowIso = new Date().toISOString();
      const source = getClientSnapshot().dataSource;

      commitStoreState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status,
                adminNotes:
                  panditNotes !== undefined ? panditNotes : booking.adminNotes,
                updatedAt: nowIso,
              }
            : booking
        ),
      }));

      if (source === "supabase") {
        void fetch("/api/admin/bookings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            action: "update",
            status,
            ...(panditNotes !== undefined ? { panditNotes } : {}),
          }),
        }).catch(() => undefined);
      }
    },
    []
  );

  const updateBookingMeetingUrl = useCallback(
    async (bookingId: string, meetingUrl: string): Promise<boolean> => {
      const trimmed = meetingUrl.trim();
      if (trimmed !== "") {
        if (trimmed.length > 300 || !trimmed.startsWith("https://")) {
          return false;
        }
        try {
          const parsed = new URL(trimmed);
          if (parsed.protocol !== "https:") return false;
        } catch {
          return false;
        }
      }

      const source = getClientSnapshot().dataSource;
      const nowIso = new Date().toISOString();
      const nextUrl = trimmed || undefined;

      if (source === "supabase") {
        try {
          const res = await fetch("/api/admin/bookings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bookingId,
              action: "update",
              meetingUrl: trimmed || null,
            }),
          });
          const json = (await res.json()) as {
            ok?: boolean;
            booking?: Booking;
          };
          if (!res.ok || !json.ok) {
            return false;
          }

          commitStoreState((prev) => ({
            ...prev,
            bookings: prev.bookings.map((booking) =>
              booking.id === bookingId
                ? {
                    ...(json.booking ?? booking),
                    meetingUrl: nextUrl,
                    meetingLink: nextUrl,
                    updatedAt: json.booking?.updatedAt ?? nowIso,
                  }
                : booking
            ),
          }));

          return true;
        } catch {
          return false;
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                meetingUrl: nextUrl,
                meetingLink: nextUrl,
                updatedAt: nowIso,
              }
            : booking
        ),
      }));

      return true;
    },
    []
  );

  const updateBookingGuidanceSummary = useCallback(
    async (bookingId: string, summary: string): Promise<boolean> => {
      const current = getClientSnapshot();
      const target = current.bookings.find((b) => b.id === bookingId);
      if (target && target.serviceKind !== "consultation") {
        return false;
      }

      const cleaned = summary
        .replace(/[<>]/g, "")
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
        .replace(/\r\n?/g, "\n")
        .trim()
        .slice(0, 1500)
        .trim();

      const nextSummary = cleaned === "" ? undefined : cleaned;
      const source = current.dataSource;
      const nowIso = new Date().toISOString();

      if (source === "supabase") {
        try {
          const res = await fetch("/api/admin/bookings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bookingId,
              action: "update",
              devoteeGuidanceSummary: cleaned || null,
            }),
          });
          const json = (await res.json()) as {
            ok?: boolean;
            booking?: Booking;
          };
          if (!res.ok || !json.ok) {
            return false;
          }

          commitStoreState((prev) => ({
            ...prev,
            bookings: prev.bookings.map((booking) =>
              booking.id === bookingId
                ? {
                    ...(json.booking ?? booking),
                    devoteeGuidanceSummary: nextSummary,
                    updatedAt: json.booking?.updatedAt ?? nowIso,
                  }
                : booking
            ),
          }));

          return true;
        } catch {
          return false;
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                devoteeGuidanceSummary: nextSummary,
                updatedAt: nowIso,
              }
            : booking
        ),
      }));

      return true;
    },
    []
  );

  const rescheduleBooking = useCallback(
    (
      bookingId: string,
      newDateISO: ISODateString,
      newStartTimeIST: TimeOfDay,
      newEndTimeIST: TimeOfDay
    ): RescheduleBookingResult => {
      const current = getClientSnapshot();
      const target = current.bookings.find((b) => b.id === bookingId);

      if (!target) {
        return { ok: false, error: "Booking record not found." };
      }

      const service = current.services.find((s) => s.id === target.serviceId);
      const bufferMinutes = service?.bufferAfterMinutes ?? 15;

      const dateStatus = getDateStatus(
        newDateISO,
        current.availabilityRules,
        current.overrides,
        current.blockedRanges,
        {
          serviceKind: target.serviceKind,
          deliveryMode: target.deliveryMode,
        }
      );

      if (dateStatus.isBlocked) {
        return {
          ok: false,
          error:
            dateStatus.reason ??
            "Selected reschedule date is blocked on the calendar.",
        };
      }

      const conflict = hasSlotConflict(
        newDateISO,
        newStartTimeIST,
        newEndTimeIST,
        current.bookings,
        bufferMinutes,
        bookingId
      );

      if (conflict) {
        return {
          ok: false,
          error:
            "The new slot overlaps with another active consultation. Please pick another time.",
        };
      }

      const nowIso = new Date().toISOString();
      const formatted = formatSlotInTimezones(
        newDateISO,
        newStartTimeIST,
        newEndTimeIST,
        target.slot.clientTimezone
      );

      const updatedBooking: Booking = {
        ...target,
        slot: {
          ...target.slot,
          dateAnchor: formatted.istDateISO,
          startTimeUtc: formatted.startTimeUtc,
          endTimeUtc: formatted.endTimeUtc,
        },
        status: "rescheduled",
        rescheduleHistory: [
          ...(target.rescheduleHistory ?? []),
          {
            previousStartUtc: target.slot.startTimeUtc,
            newStartUtc: formatted.startTimeUtc,
            reason: "Rescheduled via Admin Operations",
            changedBy: "admin",
            changedAt: nowIso,
          },
        ],
        updatedAt: nowIso,
      };

      commitStoreState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? updatedBooking : b
        ),
      }));

      if (getClientSnapshot().dataSource === "supabase") {
        void fetch("/api/admin/bookings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            action: "reschedule",
            newDateISO,
            newStartTimeIST,
            newEndTimeIST,
          }),
        }).catch(() => undefined);
      }

      return { ok: true, booking: updatedBooking };
    },
    []
  );

  const setBookingRescheduleRequest = useCallback(
    (bookingId: string, request: BookingRescheduleRequest) => {
      const nowIso = new Date().toISOString();
      commitStoreState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                rescheduleRequest: request,
                updatedAt: nowIso,
              }
            : booking
        ),
      }));
    },
    []
  );

  const resolveBookingReschedule = useCallback(
    async (
      bookingId: string,
      decision: "approve" | "dismiss"
    ): Promise<{ ok: boolean; error?: string }> => {
      const current = getClientSnapshot();
      const target = current.bookings.find((b) => b.id === bookingId);
      const source = current.dataSource;
      const nowIso = new Date().toISOString();

      if (source === "supabase") {
        try {
          const res = await fetch("/api/admin/bookings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bookingId,
              action:
                decision === "approve"
                  ? "approve-reschedule"
                  : "dismiss-reschedule",
            }),
          });
          const json = (await res.json()) as {
            ok?: boolean;
            error?: string;
            booking?: Booking;
          };
          if (!res.ok || !json.ok || !json.booking) {
            return {
              ok: false,
              error: json.error || "Unable to process reschedule request.",
            };
          }

          commitStoreState((prev) => ({
            ...prev,
            bookings: prev.bookings.map((b) =>
              b.id === bookingId ? json.booking! : b
            ),
          }));

          return { ok: true };
        } catch {
          return {
            ok: false,
            error: "Network error while updating reschedule request.",
          };
        }
      }

      if (!target) {
        return { ok: false, error: "Booking record not found." };
      }

      if (decision === "dismiss") {
        commitStoreState((prev) => ({
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  rescheduleRequest: undefined,
                  updatedAt: nowIso,
                }
              : b
          ),
        }));
        return { ok: true };
      }

      const pendingReq = target.rescheduleRequest;
      if (!pendingReq) {
        return {
          ok: false,
          error: "No pending reschedule request found on this consultation.",
        };
      }

      const service = current.services.find((s) => s.id === target.serviceId);
      const durationMinutes =
        service?.durationMinutes || target.slot.durationMinutes || 45;
      const bufferMinutes = service?.bufferAfterMinutes ?? 15;
      const newEndTimeIST = minutesToTime(
        parseTimeToMinutes(pendingReq.requestedStartTimeIST) + durationMinutes
      );

      const dateStatus = getDateStatus(
        pendingReq.requestedDateISO,
        current.availabilityRules,
        current.overrides,
        current.blockedRanges,
        {
          serviceKind: target.serviceKind,
          deliveryMode: target.deliveryMode,
        }
      );

      if (dateStatus.isBlocked) {
        return {
          ok: false,
          error:
            dateStatus.reason ??
            "Requested reschedule date is blocked on the calendar.",
        };
      }

      const conflict = hasSlotConflict(
        pendingReq.requestedDateISO,
        pendingReq.requestedStartTimeIST,
        newEndTimeIST,
        current.bookings,
        bufferMinutes,
        bookingId
      );

      if (conflict) {
        return {
          ok: false,
          error:
            "The requested slot now overlaps another active consultation. Please pick or assign another time.",
        };
      }

      const formatted = formatSlotInTimezones(
        pendingReq.requestedDateISO,
        pendingReq.requestedStartTimeIST,
        newEndTimeIST,
        target.slot.clientTimezone
      );

      commitStoreState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                slot: {
                  ...b.slot,
                  dateAnchor: formatted.istDateISO,
                  startTimeUtc: formatted.startTimeUtc,
                  endTimeUtc: formatted.endTimeUtc,
                },
                status: "rescheduled",
                rescheduleRequest: undefined,
                rescheduleHistory: [
                  ...(b.rescheduleHistory ?? []),
                  {
                    previousStartUtc: b.slot.startTimeUtc,
                    newStartUtc: formatted.startTimeUtc,
                    reason:
                      pendingReq.reason ||
                      "Approved devotee reschedule request",
                    changedBy: "admin",
                    changedAt: nowIso,
                  },
                ],
                updatedAt: nowIso,
              }
            : b
        ),
      }));

      return { ok: true };
    },
    []
  );

  const createServiceInquiry = useCallback(
    (input: CreateServiceInquiryInput): CreateServiceInquiryResult => {
      const current = getClientSnapshot();
      const nowIso = new Date().toISOString();
      const inquiryReference = createUniqueReference(
        "INQ-2026",
        current.inquiries.map((i) => i.inquiryReference)
      );

      const newInquiry: ServiceInquiry = {
        id: `inq-${Date.now().toString(36)}`,
        inquiryReference,
        intent: input.intent,
        serviceId: input.serviceId,
        serviceTitle: input.serviceTitle,
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        phoneWhatsApp: input.phoneWhatsApp.trim(),
        country: input.country.trim(),
        city: input.city.trim(),
        preferredDateOrMonth: input.preferredDateOrMonth?.trim() || undefined,
        familyGotraOrNotes: input.familyGotraOrNotes.trim(),
        status: "new",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      commitStoreState((prev) => ({
        ...prev,
        inquiries: [newInquiry, ...prev.inquiries],
      }));

      return { ok: true, inquiry: newInquiry };
    },
    []
  );

  const updateInquiryStatus = useCallback(
    (
      inquiryId: string,
      status: ServiceInquiryStatus,
      adminNotes?: string
    ) => {
      const nowIso = new Date().toISOString();
      const source = getClientSnapshot().dataSource;

      commitStoreState((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inquiry) =>
          inquiry.id === inquiryId
            ? {
                ...inquiry,
                status,
                adminNotes:
                  adminNotes !== undefined ? adminNotes : inquiry.adminNotes,
                updatedAt: nowIso,
              }
            : inquiry
        ),
      }));

      if (source === "supabase") {
        void fetch("/api/admin/inquiries", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiryId,
            status,
            ...(adminNotes !== undefined ? { adminNotes } : {}),
          }),
        }).catch(() => undefined);
      }
    },
    []
  );

  const updateInquiryCoordination = useCallback(
    async (
      inquiryId: string,
      details: {
        confirmedMuhuratLabel?: string;
        devoteeGuidanceNote?: string;
        ceremonyStreamUrl?: string;
        status?: ServiceInquiryStatus;
      }
    ): Promise<boolean> => {
      const cleanedMuhurat = (details.confirmedMuhuratLabel ?? "")
        .replace(/[<>]/g, "")
        .replace(/[\x00-\x1F\x7F]/g, "")
        .trim()
        .slice(0, 180)
        .trim();

      const cleanedGuidance = (details.devoteeGuidanceNote ?? "")
        .replace(/[<>]/g, "")
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
        .replace(/\r\n?/g, "\n")
        .trim()
        .slice(0, 1500)
        .trim();

      const cleanedStreamUrl = (details.ceremonyStreamUrl ?? "").trim();
      if (cleanedStreamUrl !== "") {
        if (
          cleanedStreamUrl.length > 300 ||
          !cleanedStreamUrl.startsWith("https://")
        ) {
          return false;
        }
        try {
          const parsed = new URL(cleanedStreamUrl);
          if (parsed.protocol !== "https:") return false;
        } catch {
          return false;
        }
      }

      const nextMuhurat = cleanedMuhurat || undefined;
      const nextGuidance = cleanedGuidance || undefined;
      const nextStreamUrl = cleanedStreamUrl || undefined;
      const source = getClientSnapshot().dataSource;
      const nowIso = new Date().toISOString();

      if (source === "supabase") {
        try {
          const res = await fetch("/api/admin/inquiries", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiryId,
              ...(details.status ? { status: details.status } : {}),
              confirmedMuhuratLabel: cleanedMuhurat || null,
              devoteeGuidanceNote: cleanedGuidance || null,
              ceremonyStreamUrl: cleanedStreamUrl || null,
            }),
          });
          const json = (await res.json()) as {
            ok?: boolean;
            inquiry?: ServiceInquiry;
          };
          if (!res.ok || !json.ok) {
            return false;
          }

          commitStoreState((prev) => ({
            ...prev,
            inquiries: prev.inquiries.map((inquiry) =>
              inquiry.id === inquiryId
                ? {
                    ...(json.inquiry ?? inquiry),
                    confirmedMuhuratLabel: nextMuhurat,
                    devoteeGuidanceNote: nextGuidance,
                    ceremonyStreamUrl: nextStreamUrl,
                    ...(details.status ? { status: details.status } : {}),
                    updatedAt: json.inquiry?.updatedAt ?? nowIso,
                  }
                : inquiry
            ),
          }));

          return true;
        } catch {
          return false;
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inquiry) =>
          inquiry.id === inquiryId
            ? {
                ...inquiry,
                ...(details.status ? { status: details.status } : {}),
                confirmedMuhuratLabel: nextMuhurat,
                devoteeGuidanceNote: nextGuidance,
                ceremonyStreamUrl: nextStreamUrl,
                updatedAt: nowIso,
              }
            : inquiry
        ),
      }));

      return true;
    },
    []
  );

  const upsertService = useCallback(
    async (service: Service): Promise<AdminMutationResult> => {
      const nowIso = new Date().toISOString();
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const isFixed = service.bookingMode === "fixed-slot" && service.pricing;
        const result = await executeAdminJsonRequest<{ service?: Service }>(
          "/api/admin/services",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: service.id,
              slug: service.slug,
              title: service.title,
              category: service.category,
              bookingMode: service.bookingMode,
              shortDescription: service.shortDescription,
              priceINR: isFixed ? Math.round(service.pricing!.inrMinor / 100) : null,
              priceUSD: isFixed ? Math.round(service.pricing!.usdMinor / 100) : null,
              pricingLabel: service.pricingLabel ?? null,
              durationMinutes: service.durationMinutes,
              supportedModes: service.deliveryModes,
              highlights: service.highlights,
              isActive: service.isActive,
              sortOrder: service.sortOrder,
            }),
          },
          "Failed to save service configuration."
        );

        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedService = result.data.service ?? {
          ...service,
          updatedAt: nowIso,
        };
        commitStoreState((prev) => {
          const exists = prev.services.some((s) => s.id === savedService.id);
          const nextServices = exists
            ? prev.services.map((s) =>
                s.id === savedService.id ? savedService : s
              )
            : [...prev.services, savedService];

          return {
            ...prev,
            services: [...nextServices].sort((a, b) => a.sortOrder - b.sortOrder),
          };
        });
        return { ok: true };
      }

      commitStoreState((prev) => {
        const exists = prev.services.some((s) => s.id === service.id);
        const nextServices = exists
          ? prev.services.map((s) =>
              s.id === service.id ? { ...service, updatedAt: nowIso } : s
            )
          : [...prev.services, { ...service, updatedAt: nowIso }];

        return {
          ...prev,
          services: [...nextServices].sort((a, b) => a.sortOrder - b.sortOrder),
        };
      });
      return { ok: true };
    },
    []
  );

  const toggleServiceActive = useCallback(
    async (serviceId: string): Promise<AdminMutationResult> => {
      const nowIso = new Date().toISOString();
      const current = getClientSnapshot();
      const target = current.services.find((s) => s.id === serviceId);
      if (!target) {
        return { ok: false, error: "Service offering was not found." };
      }
      const nextIsActive = !target.isActive;

      if (current.dataSource === "supabase") {
        const result = await executeAdminJsonRequest<{ service?: Service }>(
          "/api/admin/services",
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              serviceId,
              isActive: nextIsActive,
            }),
          },
          "Failed to update service visibility."
        );

        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedService = result.data.service ?? {
          ...target,
          isActive: nextIsActive,
          updatedAt: nowIso,
        };
        commitStoreState((prev) => ({
          ...prev,
          services: prev.services.map((s) =>
            s.id === serviceId ? savedService : s
          ),
        }));
        return { ok: true };
      }

      commitStoreState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === serviceId
            ? { ...s, isActive: nextIsActive, updatedAt: nowIso }
            : s
        ),
      }));
      return { ok: true };
    },
    []
  );

  const deleteService = useCallback(
    async (serviceId: string): Promise<AdminMutationResult> => {
      const current = getClientSnapshot();
      if (current.bookings.some((b) => b.serviceId === serviceId)) {
        return {
          ok: false,
          error:
            "This offering is linked to existing consultation bookings and cannot be deleted permanently. Use 'Pause' instead to hide it from devotees.",
        };
      }

      if (current.dataSource === "supabase") {
        const result = await executeAdminJsonRequest<{ deletedId?: string }>(
          `/api/admin/services?id=${encodeURIComponent(serviceId)}`,
          { method: "DELETE" },
          "Failed to delete service offering."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== serviceId),
      }));
      return { ok: true };
    },
    []
  );

  const updateAvailabilityRule = useCallback(
    async (
      dayOfWeek: DayOfWeek,
      patch: Partial<Omit<AvailabilityRule, "dayOfWeek">>
    ): Promise<AdminMutationResult> => {
      const current = getClientSnapshot();
      const existing = current.availabilityRules.find(
        (r) => r.dayOfWeek === dayOfWeek
      );
      const mergedRule: AvailabilityRule = existing
        ? { ...existing, ...patch }
        : {
            id: `rule-day-${dayOfWeek}`,
            label: "IST Schedule",
            dayOfWeek,
            anchorTimezone: "Asia/Kolkata",
            windows: patch.windows ?? [],
            slotIntervalMinutes: patch.slotIntervalMinutes ?? 30,
            isActive: patch.isActive ?? false,
          };

      if (current.dataSource === "supabase") {
        const result = await executeAdminJsonRequest<{
          rule?: AvailabilityRule;
        }>(
          "/api/admin/availability",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "rule",
              dayOfWeek,
              isOpen: mergedRule.isActive,
              windows: mergedRule.windows,
            }),
          },
          "Failed to save weekly availability rule."
        );

        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedRule = result.data.rule ?? mergedRule;
        commitStoreState((prev) => ({
          ...prev,
          availabilityRules: prev.availabilityRules.some(
            (r) => r.dayOfWeek === dayOfWeek
          )
            ? prev.availabilityRules.map((r) =>
                r.dayOfWeek === dayOfWeek ? savedRule : r
              )
            : [...prev.availabilityRules, savedRule],
        }));
        return { ok: true };
      }

      commitStoreState((prev) => ({
        ...prev,
        availabilityRules: prev.availabilityRules.some(
          (rule) => rule.dayOfWeek === dayOfWeek
        )
          ? prev.availabilityRules.map((rule) =>
              rule.dayOfWeek === dayOfWeek ? mergedRule : rule
            )
          : [...prev.availabilityRules, mergedRule],
      }));
      return { ok: true };
    },
    []
  );

  const addBlockedRange = useCallback(
    async (
      range: AddBlockedRangeInput
    ): Promise<AdminMutationResult & { block?: BlockedDateRange }> => {
      const nowIso = new Date().toISOString();
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{
          block?: BlockedDateRange;
        }>(
          "/api/admin/availability",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "block",
              title: range.title,
              startDateISO: range.startDate,
              endDateISO: range.endDate,
              reason: range.notes ?? range.reasonType,
              reasonType: range.reasonType,
              partialDayWindow: range.partialDayWindow,
              linkedInquiryId: range.linkedInquiryId,
              notes: range.notes,
            }),
          },
          "Failed to save blocked date range."
        );

        if (!result.ok || !result.data.block) {
          return {
            ok: false,
            error: result.ok
              ? "Server did not return a saved date block."
              : result.error,
          };
        }

        const savedBlock = result.data.block;
        commitStoreState((prev) => ({
          ...prev,
          blockedRanges: [savedBlock, ...prev.blockedRanges],
        }));
        return { ok: true, block: savedBlock };
      }

      const created: BlockedDateRange = {
        ...range,
        id: range.id ?? `blk-${Date.now().toString(36)}`,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      commitStoreState((prev) => ({
        ...prev,
        blockedRanges: [created, ...prev.blockedRanges],
      }));
      return { ok: true, block: created };
    },
    []
  );

  const decideInquirySchedule = useCallback(
    async (params: {
      inquiryId: string;
      decision: "approve" | "decline";
      startDateISO?: ISODateString;
      endDateISO?: ISODateString;
      partialDayWindow?: { startTime: TimeOfDay; endTime: TimeOfDay };
      calendarTitle?: string;
      confirmedMuhuratLabel?: string;
      devoteeGuidanceNote?: string;
      adminNotes?: string;
      publishPublicKatha?: {
        enabled: boolean;
        venueName?: string;
        dailyTimingIST?: string;
        language?: KathaLanguage;
      };
    }): Promise<{ ok: boolean; error?: string }> => {
      const current = getClientSnapshot();
      const target = current.inquiries.find((i) => i.id === params.inquiryId);
      if (!target) {
        return { ok: false, error: "Inquiry record not found." };
      }

      const nowIso = new Date().toISOString();

      if (current.dataSource === "supabase") {
        try {
          const response = await fetch("/api/admin/inquiries/decision", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(params),
          });
          const json = (await response.json()) as {
            ok?: boolean;
            error?: string;
            inquiry?: ServiceInquiry | null;
            block?: BlockedDateRange | null;
            kathaEvent?: KathaEvent | null;
            removedBlockId?: string | null;
          };
          if (!response.ok || !json.ok) {
            return {
              ok: false,
              error: json.error || "Unable to save inquiry decision.",
            };
          }

          commitStoreState((prev) => {
            const nextInquiries = json.inquiry
              ? prev.inquiries.map((inq) =>
                  inq.id === params.inquiryId ? json.inquiry! : inq
                )
              : prev.inquiries;

            let nextBlocks = prev.blockedRanges.filter(
              (b) =>
                b.linkedInquiryId !== params.inquiryId &&
                b.id !== json.removedBlockId &&
                b.id !== target.linkedBlockedRangeId
            );
            if (json.block) {
              nextBlocks = [json.block, ...nextBlocks];
            }

            let nextKathaEvents = prev.kathaEvents;
            if (json.kathaEvent) {
              const exists = nextKathaEvents.some(
                (k) => k.id === json.kathaEvent!.id
              );
              nextKathaEvents = exists
                ? nextKathaEvents.map((k) =>
                    k.id === json.kathaEvent!.id ? json.kathaEvent! : k
                  )
                : [...nextKathaEvents, json.kathaEvent];
            }

            return {
              ...prev,
              inquiries: nextInquiries,
              blockedRanges: nextBlocks,
              kathaEvents: nextKathaEvents,
            };
          });

          return { ok: true };
        } catch {
          return {
            ok: false,
            error: "Network error while saving inquiry decision.",
          };
        }
      }

      // Demo mode transition
      if (params.decision === "decline") {
        commitStoreState((prev) => ({
          ...prev,
          inquiries: prev.inquiries.map((inq) =>
            inq.id === params.inquiryId
              ? {
                  ...inq,
                  status: "archived",
                  decidedStartDateISO: undefined,
                  decidedEndDateISO: undefined,
                  linkedBlockedRangeId: undefined,
                  ...(params.adminNotes !== undefined
                    ? { adminNotes: params.adminNotes }
                    : {}),
                  updatedAt: nowIso,
                }
              : inq
          ),
          blockedRanges: prev.blockedRanges.filter(
            (b) =>
              b.linkedInquiryId !== params.inquiryId &&
              b.id !== target.linkedBlockedRangeId
          ),
        }));
        return { ok: true };
      }

      const startDateISO = params.startDateISO ?? "";
      const endDateISO = params.endDateISO ?? startDateISO;
      if (!startDateISO) {
        return { ok: false, error: "Please select a start date." };
      }

      const blockId = `blk-${Date.now().toString(36)}`;
      const blockTitle =
        params.calendarTitle?.trim() ||
        `${target.serviceTitle || target.intent.toUpperCase()} — ${target.fullName}`;
      const newBlock: BlockedDateRange = {
        id: blockId,
        title: blockTitle,
        reasonType: target.intent === "katha" ? "bhagwat_katha" : "temple_utsav",
        startDate: startDateISO,
        endDate: endDateISO,
        anchorTimezone: "Asia/Kolkata",
        affectedServiceKinds: "all",
        partialDayWindow: params.partialDayWindow,
        isPublicOnCalendar: true,
        linkedInquiryId: target.id,
        notes: `${target.inquiryReference} • ${target.fullName}`,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const newKathaEvent: KathaEvent | null =
        params.publishPublicKatha?.enabled
          ? {
              id: `katha-${target.inquiryReference.toLowerCase()}`,
              title: blockTitle,
              occasionType: "Shrimad Bhagwat Katha",
              city: target.city,
              stateOrCountry: target.country,
              venueName:
                params.publishPublicKatha.venueName?.trim() ||
                `${target.city}, ${target.country}`,
              startDateISO,
              endDateISO,
              dailyTimingIST:
                params.publishPublicKatha.dailyTimingIST?.trim() ||
                params.confirmedMuhuratLabel?.trim() ||
                "3:00 PM – 6:30 PM IST",
              language: params.publishPublicKatha.language ?? "Gujarati & Hindi",
              hostCommittee: target.fullName,
              youtubeLiveUrl: "https://www.youtube.com/@raghudadaradheradhe",
              status: "upcoming",
              isPublished: true,
            }
          : null;

      commitStoreState((prev) => {
        const cleanedBlocks = prev.blockedRanges.filter(
          (b) =>
            b.linkedInquiryId !== target.id &&
            b.id !== target.linkedBlockedRangeId
        );
        const nextKathas = newKathaEvent
          ? prev.kathaEvents.some((k) => k.id === newKathaEvent.id)
            ? prev.kathaEvents.map((k) =>
                k.id === newKathaEvent.id ? newKathaEvent : k
              )
            : [...prev.kathaEvents, newKathaEvent]
          : prev.kathaEvents;

        return {
          ...prev,
          inquiries: prev.inquiries.map((inq) =>
            inq.id === target.id
              ? {
                  ...inq,
                  status: "finalized",
                  decidedStartDateISO: startDateISO,
                  decidedEndDateISO: endDateISO,
                  linkedBlockedRangeId: blockId,
                  ...(params.confirmedMuhuratLabel
                    ? { confirmedMuhuratLabel: params.confirmedMuhuratLabel }
                    : {}),
                  ...(params.devoteeGuidanceNote
                    ? { devoteeGuidanceNote: params.devoteeGuidanceNote }
                    : {}),
                  ...(params.adminNotes !== undefined
                    ? { adminNotes: params.adminNotes }
                    : {}),
                  updatedAt: nowIso,
                }
              : inq
          ),
          blockedRanges: [newBlock, ...cleanedBlocks],
          kathaEvents: nextKathas,
        };
      });

      return { ok: true };
    },
    []
  );

  const removeBlockedRange = useCallback(
    async (rangeId: string): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{ deleted?: boolean }>(
          `/api/admin/availability?type=block&id=${encodeURIComponent(rangeId)}`,
          { method: "DELETE" },
          "Failed to remove blocked date range."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        blockedRanges: prev.blockedRanges.filter((r) => r.id !== rangeId),
      }));
      return { ok: true };
    },
    []
  );

  const upsertDateOverride = useCallback(
    async (
      override: DateAvailabilityOverride
    ): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{
          override?: DateAvailabilityOverride;
        }>(
          "/api/admin/availability",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "override",
              dateISO: override.date,
              isClosed: override.isUnavailable,
              windows: override.customWindows ?? [],
              note: override.reason,
            }),
          },
          "Failed to save date override."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedOverride = result.data.override ?? override;
        commitStoreState((prev) => {
          const exists = prev.overrides.some(
            (o) => o.date === savedOverride.date || o.id === savedOverride.id
          );
          return {
            ...prev,
            overrides: exists
              ? prev.overrides.map((o) =>
                  o.date === savedOverride.date || o.id === savedOverride.id
                    ? savedOverride
                    : o
                )
              : [...prev.overrides, savedOverride],
          };
        });
        return { ok: true };
      }

      commitStoreState((prev) => {
        const exists = prev.overrides.some(
          (o) => o.date === override.date || o.id === override.id
        );
        return {
          ...prev,
          overrides: exists
            ? prev.overrides.map((o) =>
                o.date === override.date || o.id === override.id ? override : o
              )
            : [...prev.overrides, override],
        };
      });
      return { ok: true };
    },
    []
  );

  const removeDateOverride = useCallback(
    async (dateISO: ISODateString): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{ deleted?: boolean }>(
          `/api/admin/availability?type=override&dateISO=${encodeURIComponent(dateISO)}`,
          { method: "DELETE" },
          "Failed to remove date override."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        overrides: prev.overrides.filter((o) => o.date !== dateISO),
      }));
      return { ok: true };
    },
    []
  );

  const upsertKathaEvent = useCallback(
    async (event: KathaEvent): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{ event?: KathaEvent }>(
          "/api/admin/katha-events",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(event),
          },
          "Failed to save Katha announcement."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedEvent = result.data.event ?? event;
        commitStoreState((prev) => {
          const exists = prev.kathaEvents.some(
            (item) => item.id === savedEvent.id
          );
          return {
            ...prev,
            kathaEvents: exists
              ? prev.kathaEvents.map((item) =>
                  item.id === savedEvent.id ? savedEvent : item
                )
              : [savedEvent, ...prev.kathaEvents],
          };
        });
        return { ok: true };
      }

      commitStoreState((prev) => {
        const exists = prev.kathaEvents.some((item) => item.id === event.id);
        return {
          ...prev,
          kathaEvents: exists
            ? prev.kathaEvents.map((item) =>
                item.id === event.id ? event : item
              )
            : [event, ...prev.kathaEvents],
        };
      });
      return { ok: true };
    },
    []
  );

  const deleteKathaEvent = useCallback(
    async (id: string): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{ deletedId?: string }>(
          `/api/admin/katha-events?id=${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "Failed to delete Katha announcement."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        kathaEvents: prev.kathaEvents.filter((item) => item.id !== id),
      }));
      return { ok: true };
    },
    []
  );

  const upsertDevoteeReflection = useCallback(
    async (
      item: DevoteeReflection,
      options?: { skipAdminSync?: boolean }
    ): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase" && !options?.skipAdminSync) {
        const result = await executeAdminJsonRequest<{
          reflection?: DevoteeReflection;
        }>(
          "/api/admin/reflections",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          },
          "Failed to save devotee reflection."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedReflection = result.data.reflection ?? item;
        commitStoreState((prev) => {
          const exists = prev.devoteeReflections.some(
            (r) => r.id === savedReflection.id
          );
          return {
            ...prev,
            devoteeReflections: exists
              ? prev.devoteeReflections.map((r) =>
                  r.id === savedReflection.id ? savedReflection : r
                )
              : [savedReflection, ...prev.devoteeReflections],
          };
        });
        return { ok: true };
      }

      commitStoreState((prev) => {
        const exists = prev.devoteeReflections.some((r) => r.id === item.id);
        return {
          ...prev,
          devoteeReflections: exists
            ? prev.devoteeReflections.map((r) => (r.id === item.id ? item : r))
            : [item, ...prev.devoteeReflections],
        };
      });
      return { ok: true };
    },
    []
  );

  const deleteDevoteeReflection = useCallback(
    async (id: string): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{ deletedId?: string }>(
          `/api/admin/reflections?id=${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "Failed to delete devotee reflection."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        devoteeReflections: prev.devoteeReflections.filter((r) => r.id !== id),
      }));
      return { ok: true };
    },
    []
  );

  const upsertMediaItem = useCallback(
    async (item: SacredMediaItem): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{
          item?: SacredMediaItem;
        }>(
          "/api/admin/media",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          },
          "Failed to save sacred media entry."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const savedItem = result.data.item ?? item;
        commitStoreState((prev) => {
          const exists = prev.mediaItems.some((m) => m.id === savedItem.id);
          return {
            ...prev,
            mediaItems: exists
              ? prev.mediaItems.map((m) =>
                  m.id === savedItem.id ? savedItem : m
                )
              : [savedItem, ...prev.mediaItems],
          };
        });
        return { ok: true };
      }

      commitStoreState((prev) => {
        const exists = prev.mediaItems.some((m) => m.id === item.id);
        return {
          ...prev,
          mediaItems: exists
            ? prev.mediaItems.map((m) => (m.id === item.id ? item : m))
            : [item, ...prev.mediaItems],
        };
      });
      return { ok: true };
    },
    []
  );

  const deleteMediaItem = useCallback(
    async (id: string): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{ deletedId?: string }>(
          `/api/admin/media?id=${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "Failed to delete sacred media entry."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
      }

      commitStoreState((prev) => ({
        ...prev,
        mediaItems: prev.mediaItems.filter((m) => m.id !== id),
      }));
      return { ok: true };
    },
    []
  );

  const syncOfficialMediaLibrary = useCallback(
    async (): Promise<AdminMutationResult> => {
      const source = getClientSnapshot().dataSource;

      if (source === "supabase") {
        const result = await executeAdminJsonRequest<{
          mediaItems?: SacredMediaItem[];
        }>(
          "/api/admin/media",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "sync-official" }),
          },
          "Failed to sync official YouTube library."
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }

        const nextMedia = result.data.mediaItems ?? [...INITIAL_SACRED_MEDIA];
        commitStoreState((prev) => ({
          ...prev,
          mediaItems: nextMedia,
        }));
        return { ok: true };
      }

      commitStoreState((prev) => ({
        ...prev,
        mediaItems: [...INITIAL_SACRED_MEDIA],
      }));
      return { ok: true };
    },
    []
  );

  const updatePaymentStatus = useCallback(
    async (
      paymentId: string,
      status: "paid" | PaymentStatus,
      options?: { method?: string; transactionNote?: string }
    ): Promise<boolean> => {
      const nowIso = new Date().toISOString();
      const source = getClientSnapshot().dataSource;

      const apiStatus: "paid" | "pending" | "refunded" | "failed" =
        status === "paid" || status === "captured"
          ? "paid"
          : status === "refunded" ||
              status === "partially_refunded" ||
              status === "refund_pending"
            ? "refunded"
            : status === "failed"
              ? "failed"
              : "pending";

      const domainStatus: PaymentStatus =
        apiStatus === "paid"
          ? "captured"
          : apiStatus === "refunded"
            ? "refunded"
            : apiStatus === "failed"
              ? "failed"
              : "pending";

      const methodStr = options?.method?.trim() || "";
      const noteStr = options?.transactionNote?.trim() || "";
      const methodLower = methodStr.toLowerCase();

      let nextGatewayPatch: PaymentGateway | undefined;
      let nextMethodPatch: PaymentMethod | undefined;
      if (methodLower.includes("upi")) {
        nextGatewayPatch = "upi_manual";
        nextMethodPatch = "upi";
      } else if (
        methodLower.includes("neft") ||
        methodLower.includes("bank") ||
        methodLower.includes("wire")
      ) {
        nextGatewayPatch = "bank_transfer";
        nextMethodPatch = "wire_transfer";
      } else if (methodLower.includes("cash")) {
        nextGatewayPatch = "cash_dakshina";
        nextMethodPatch = "cash";
      }

      if (source === "supabase") {
        try {
          const res = await fetch("/api/admin/payments", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId,
              status: apiStatus,
              ...(methodStr ? { method: methodStr } : {}),
              ...(noteStr ? { transactionNote: noteStr } : {}),
            }),
          });
          if (!res.ok) return false;

          const json = (await res.json()) as {
            ok?: boolean;
            payment?: Payment;
            promotedBookingId?: string | null;
          };

          commitStoreState((prev) => {
            const targetPayment = prev.payments.find((p) => p.id === paymentId);
            const linkedBookingId =
              json.promotedBookingId ?? targetPayment?.bookingId;

            return {
              ...prev,
              payments: prev.payments.map((p) =>
                p.id === paymentId
                  ? json.payment
                    ? {
                        ...p,
                        ...json.payment,
                        bookingReference:
                          json.payment.bookingReference || p.bookingReference,
                        clientId: json.payment.clientId || p.clientId,
                      }
                    : {
                        ...p,
                        status: domainStatus,
                        gateway: nextGatewayPatch ?? p.gateway,
                        method: nextMethodPatch ?? p.method,
                        gatewayPaymentId: noteStr || p.gatewayPaymentId,
                        updatedAt: nowIso,
                      }
                  : p
              ),
              bookings: prev.bookings.map((b) => {
                if (
                  b.id !== linkedBookingId &&
                  b.paymentId !== paymentId
                ) {
                  return b;
                }
                const shouldPromote =
                  domainStatus === "captured" &&
                  (b.status === "pending_payment" ||
                    b.status === "pending_confirmation");
                return {
                  ...b,
                  paymentStatus: domainStatus,
                  status: shouldPromote ? "confirmed" : b.status,
                  updatedAt: nowIso,
                };
              }),
            };
          });

          return true;
        } catch {
          return false;
        }
      }

      // Demo mode: update local state immediately & mirror to server route if active
      commitStoreState((prev) => {
        const targetPayment = prev.payments.find((p) => p.id === paymentId);
        return {
          ...prev,
          payments: prev.payments.map((p) => {
            if (p.id !== paymentId) return p;
            return {
              ...p,
              status: domainStatus,
              gateway: nextGatewayPatch ?? p.gateway,
              method: nextMethodPatch ?? p.method,
              gatewayPaymentId: noteStr || p.gatewayPaymentId,
              metadata: {
                ...(p.metadata ?? {}),
                ...(methodStr ? { deskMethod: methodStr } : {}),
                ...(noteStr ? { transactionNote: noteStr } : {}),
              },
              paidAt:
                domainStatus === "captured" ? p.paidAt ?? nowIso : p.paidAt,
              refundedAt:
                domainStatus === "refunded" ? nowIso : p.refundedAt,
              updatedAt: nowIso,
            };
          }),
          bookings: prev.bookings.map((b) => {
            if (
              b.paymentId !== paymentId &&
              b.id !== targetPayment?.bookingId
            ) {
              return b;
            }
            const shouldPromote =
              domainStatus === "captured" &&
              (b.status === "pending_payment" ||
                b.status === "pending_confirmation");
            return {
              ...b,
              paymentStatus: domainStatus,
              status: shouldPromote ? "confirmed" : b.status,
              updatedAt: nowIso,
            };
          }),
        };
      });

      void fetch("/api/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId,
          status: apiStatus,
          ...(methodStr ? { method: methodStr } : {}),
          ...(noteStr ? { transactionNote: noteStr } : {}),
        }),
      }).catch(() => undefined);

      return true;
    },
    []
  );

  const restoreDeskBackup = useCallback((payload: DeskBackupPayload) => {
    const restoredData: AppDataState = {
      services: payload.services,
      availabilityRules: payload.availabilityRules,
      overrides: payload.overrides,
      blockedRanges: payload.blockedRanges,
      bookings: payload.bookings,
      inquiries: payload.inquiries,
      clients: payload.clients,
      payments: payload.payments,
      kathaEvents: payload.kathaEvents,
      devoteeReflections: payload.devoteeReflections,
      mediaItems: payload.mediaItems,
    };

    commitStoreState(() => restoredData);

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          APP_STORE_STORAGE_KEY,
          JSON.stringify(restoredData)
        );
      } catch {
        // Ignore storage quota or private-mode access errors.
      }
    }
  }, []);

  const resetDemoData = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(APP_STORE_STORAGE_KEY);
      } catch {
        // Ignore storage errors.
      }
    }
    cachedClientSnapshot = {
      ...createInitialDataState(),
      isHydrated: true,
      dataSource: "demo",
      locale: readStoredLocale(),
    };
    notifyListeners();
  }, []);

  const setLocale = useCallback((next: DevotionalLocale) => {
    const effectiveLocale: DevotionalLocale = ENABLE_MULTI_LANGUAGE_SWITCHER
      ? next
      : "en";
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, effectiveLocale);
      } catch {
        // Ignore storage errors.
      }
    }
    const current = getClientSnapshot();
    cachedClientSnapshot = {
      ...current,
      locale: effectiveLocale,
    };
    notifyListeners();
  }, []);

  const value = useMemo<AppStoreContextValue>(
    () => ({
      ...snapshot,
      createFixedSlotBooking,
      updateBookingStatus,
      updateBookingMeetingUrl,
      updateBookingGuidanceSummary,
      rescheduleBooking,
      setBookingRescheduleRequest,
      resolveBookingReschedule,
      createServiceInquiry,
      updateInquiryStatus,
      updateInquiryCoordination,
      decideInquirySchedule,
      upsertService,
      toggleServiceActive,
      deleteService,
      updateAvailabilityRule,
      addBlockedRange,
      removeBlockedRange,
      upsertDateOverride,
      removeDateOverride,
      upsertKathaEvent,
      deleteKathaEvent,
      upsertDevoteeReflection,
      deleteDevoteeReflection,
      upsertMediaItem,
      deleteMediaItem,
      syncOfficialMediaLibrary,
      setLocale,
      preferredCurrency,
      setPreferredCurrency,
      updatePaymentStatus,
      ingestServerBooking,
      ingestServerInquiry,
      syncAdminStateFromServer,
      restoreDeskBackup,
      resetDemoData,
    }),
    [
      snapshot,
      preferredCurrency,
      setPreferredCurrency,
      createFixedSlotBooking,
      updateBookingStatus,
      updateBookingMeetingUrl,
      updateBookingGuidanceSummary,
      rescheduleBooking,
      setBookingRescheduleRequest,
      resolveBookingReschedule,
      createServiceInquiry,
      updateInquiryStatus,
      updateInquiryCoordination,
      decideInquirySchedule,
      upsertService,
      toggleServiceActive,
      deleteService,
      updateAvailabilityRule,
      addBlockedRange,
      removeBlockedRange,
      upsertDateOverride,
      removeDateOverride,
      upsertKathaEvent,
      deleteKathaEvent,
      upsertDevoteeReflection,
      deleteDevoteeReflection,
      upsertMediaItem,
      deleteMediaItem,
      syncOfficialMediaLibrary,
      setLocale,
      updatePaymentStatus,
      ingestServerBooking,
      ingestServerInquiry,
      syncAdminStateFromServer,
      restoreDeskBackup,
      resetDemoData,
    ]
  );

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return ctx;
}
