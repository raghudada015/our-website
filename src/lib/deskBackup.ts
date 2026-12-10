/**
 * Admin Desk Backup Serializer, Validator & Business-Rule Sanitizer
 * Platform: Pujya Shree Raghu Dada
 *
 * Ensures client-side JSON restores verify schema integrity and enforce the
 * zero-fixed-pricing invariant on Pooja, Live NRI E-Pooja, and Katha services.
 */

import { ANCHOR_TIMEZONE, formatDateISOInTimezone } from "./timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  Client,
  DateAvailabilityOverride,
  DevoteeReflection,
  KathaEvent,
  Payment,
  SacredMediaItem,
  Service,
  ServiceInquiry,
} from "./types";

export const MAX_DESK_BACKUP_BYTES = 2 * 1024 * 1024;

export interface DeskBackupPayload {
  exportedAtISO?: string;
  exportedAtIST?: string;
  services: Service[];
  availabilityRules: AvailabilityRule[];
  overrides: DateAvailabilityOverride[];
  blockedRanges: BlockedDateRange[];
  bookings: Booking[];
  inquiries: ServiceInquiry[];
  payments: Payment[];
  clients: Client[];
  kathaEvents: KathaEvent[];
  devoteeReflections: DevoteeReflection[];
  mediaItems: SacredMediaItem[];
}

export type DeskBackupParseResult =
  | {
      ok: true;
      payload: DeskBackupPayload;
      summary: {
        exportedAtLabel: string;
        counts: Record<string, number>;
      };
    }
  | {
      ok: false;
      error: string;
    };

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function hasNonEmptyId(value: unknown): value is Record<string, unknown> & {
  id: string;
} {
  return (
    isPlainRecord(value) &&
    typeof value.id === "string" &&
    value.id.trim().length > 0
  );
}

function validateOptionalArray<T>(
  rawValue: unknown,
  fieldName: string,
  requireId: boolean
): { ok: true; items: T[] } | { ok: false; error: string } {
  if (rawValue === undefined) {
    return { ok: true, items: [] };
  }
  if (!Array.isArray(rawValue)) {
    return {
      ok: false,
      error: `Invalid backup format: "${fieldName}" must be an array.`,
    };
  }
  for (let i = 0; i < rawValue.length; i += 1) {
    const item = rawValue[i];
    if (!isPlainRecord(item)) {
      return {
        ok: false,
        error: `Invalid entry in "${fieldName}" at index ${i}.`,
      };
    }
    if (requireId && !hasNonEmptyId(item)) {
      return {
        ok: false,
        error: `Missing valid "id" in "${fieldName}" at index ${i}.`,
      };
    }
  }
  return { ok: true, items: rawValue as T[] };
}

function sanitizeImportedService(raw: Service): Service {
  const candidate = { ...raw } as Service & {
    priceINR?: unknown;
    priceUSD?: unknown;
  };

  if ("priceINR" in candidate) {
    delete candidate.priceINR;
  }
  if ("priceUSD" in candidate) {
    delete candidate.priceUSD;
  }

  const isInquiryTrack =
    candidate.bookingMode === "connect-inquiry" ||
    candidate.kind === "pooja_vidhi" ||
    candidate.kind === "katha_inquiry";

  if (isInquiryTrack) {
    return {
      ...candidate,
      bookingMode: "connect-inquiry",
      pricing: null,
    };
  }

  return candidate;
}

function formatExportedAtLabel(root: Record<string, unknown>): string {
  if (typeof root.exportedAtIST === "string" && root.exportedAtIST.trim()) {
    return root.exportedAtIST.trim();
  }
  if (typeof root.exportedAtISO === "string" && root.exportedAtISO.trim()) {
    const parsed = new Date(root.exportedAtISO.trim());
    if (!Number.isNaN(parsed.getTime())) {
      const datePart = formatDateISOInTimezone(parsed, ANCHOR_TIMEZONE);
      const timePart = new Intl.DateTimeFormat("en-IN", {
        timeZone: ANCHOR_TIMEZONE,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(parsed);
      return `${datePart} ${timePart} IST`;
    }
  }
  return "Timestamp not recorded";
}

export function parseAndValidateDeskBackup(
  rawJsonText: string
): DeskBackupParseResult {
  if (!rawJsonText || !rawJsonText.trim()) {
    return { ok: false, error: "Selected backup file is empty." };
  }

  if (new Blob([rawJsonText]).size > MAX_DESK_BACKUP_BYTES) {
    return {
      ok: false,
      error: "Backup file exceeds the 2 MB maximum size limit.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    return {
      ok: false,
      error: "Unable to parse JSON. Please select a valid .json desk backup file.",
    };
  }

  if (!isPlainRecord(parsed)) {
    return {
      ok: false,
      error: "Invalid backup structure: root JSON value must be an object.",
    };
  }

  // Core required collections
  if (!Array.isArray(parsed.services)) {
    return {
      ok: false,
      error: 'Invalid backup file: missing required "services" array.',
    };
  }
  if (!Array.isArray(parsed.bookings)) {
    return {
      ok: false,
      error: 'Invalid backup file: missing required "bookings" array.',
    };
  }
  if (!Array.isArray(parsed.inquiries)) {
    return {
      ok: false,
      error: 'Invalid backup file: missing required "inquiries" array.',
    };
  }

  const servicesCheck = validateOptionalArray<Service>(
    parsed.services,
    "services",
    true
  );
  if (!servicesCheck.ok) return servicesCheck;

  const bookingsCheck = validateOptionalArray<Booking>(
    parsed.bookings,
    "bookings",
    true
  );
  if (!bookingsCheck.ok) return bookingsCheck;

  const inquiriesCheck = validateOptionalArray<ServiceInquiry>(
    parsed.inquiries,
    "inquiries",
    true
  );
  if (!inquiriesCheck.ok) return inquiriesCheck;

  const rulesCheck = validateOptionalArray<AvailabilityRule>(
    parsed.availabilityRules,
    "availabilityRules",
    true
  );
  if (!rulesCheck.ok) return rulesCheck;

  const overridesCheck = validateOptionalArray<DateAvailabilityOverride>(
    parsed.overrides,
    "overrides",
    false
  );
  if (!overridesCheck.ok) return overridesCheck;

  const blockedCheck = validateOptionalArray<BlockedDateRange>(
    parsed.blockedRanges,
    "blockedRanges",
    true
  );
  if (!blockedCheck.ok) return blockedCheck;

  const paymentsCheck = validateOptionalArray<Payment>(
    parsed.payments,
    "payments",
    true
  );
  if (!paymentsCheck.ok) return paymentsCheck;

  const clientsCheck = validateOptionalArray<Client>(
    parsed.clients,
    "clients",
    true
  );
  if (!clientsCheck.ok) return clientsCheck;

  const kathaCheck = validateOptionalArray<KathaEvent>(
    parsed.kathaEvents,
    "kathaEvents",
    true
  );
  if (!kathaCheck.ok) return kathaCheck;

  const reflectionsCheck = validateOptionalArray<DevoteeReflection>(
    parsed.devoteeReflections,
    "devoteeReflections",
    true
  );
  if (!reflectionsCheck.ok) return reflectionsCheck;

  const mediaCheck = validateOptionalArray<SacredMediaItem>(
    parsed.mediaItems,
    "mediaItems",
    true
  );
  if (!mediaCheck.ok) return mediaCheck;

  const sanitizedServices = servicesCheck.items.map(sanitizeImportedService);

  const payload: DeskBackupPayload = {
    exportedAtISO:
      typeof parsed.exportedAtISO === "string"
        ? parsed.exportedAtISO
        : undefined,
    exportedAtIST:
      typeof parsed.exportedAtIST === "string"
        ? parsed.exportedAtIST
        : undefined,
    services: sanitizedServices,
    availabilityRules: rulesCheck.items,
    overrides: overridesCheck.items,
    blockedRanges: blockedCheck.items,
    bookings: bookingsCheck.items,
    inquiries: inquiriesCheck.items,
    payments: paymentsCheck.items,
    clients: clientsCheck.items,
    kathaEvents: kathaCheck.items,
    devoteeReflections: reflectionsCheck.items,
    mediaItems: mediaCheck.items,
  };

  return {
    ok: true,
    payload,
    summary: {
      exportedAtLabel: formatExportedAtLabel(parsed),
      counts: {
        Services: sanitizedServices.length,
        Consultations: bookingsCheck.items.length,
        "Sacred Inquiries": inquiriesCheck.items.length,
        "Katha Events": kathaCheck.items.length,
        Reflections: reflectionsCheck.items.length,
        "Media Items": mediaCheck.items.length,
      },
    },
  };
}
