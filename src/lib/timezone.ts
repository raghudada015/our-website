/**
 * Timezone Utilities Module
 *
 * Anchors Pujya Shree Raghu Dada's daily schedule in IST (Asia/Kolkata)
 * and converts fixed consultation & Pooja slots cleanly into any visitor's
 * local IANA timezone using standard Intl.DateTimeFormat APIs.
 */

import type {
  ISODateString,
  ISODateTimeString,
  IanaTimezone,
  TimeOfDay,
  TimezoneOption,
} from "./types";

export const ANCHOR_TIMEZONE: IanaTimezone = "Asia/Kolkata";

const INDIA_TIMEZONES = new Set<string>(["Asia/Kolkata", "Asia/Calcutta"]);

const COMMON_SHORT_LABELS: Record<string, string> = {
  "Asia/Kolkata": "IST",
  "Asia/Calcutta": "IST",
  "America/New_York": "ET",
  "America/Toronto": "ET",
  "America/Chicago": "CT",
  "America/Denver": "MT",
  "America/Los_Angeles": "PT",
  "America/Vancouver": "PT",
  "Europe/London": "UK",
  "Europe/Berlin": "CET",
  "Europe/Paris": "CET",
  "Asia/Dubai": "GST",
  "Asia/Singapore": "SGT",
  "Australia/Sydney": "AEST",
  "Australia/Melbourne": "AEST",
};

/**
 * Curated list of common India & global NRI timezones for manual fallback selection.
 */
export const SUPPORTED_TIMEZONES: TimezoneOption[] = [
  {
    iana: "Asia/Kolkata",
    label: "India Standard Time (IST)",
    shortCode: "IST",
    regionGroup: "India",
  },
  {
    iana: "America/New_York",
    label: "Eastern Time — USA (New York)",
    shortCode: "ET",
    regionGroup: "North America",
  },
  {
    iana: "America/Toronto",
    label: "Eastern Time — Canada (Toronto)",
    shortCode: "ET",
    regionGroup: "North America",
  },
  {
    iana: "America/Chicago",
    label: "Central Time — USA & Canada (Chicago)",
    shortCode: "CT",
    regionGroup: "North America",
  },
  {
    iana: "America/Los_Angeles",
    label: "Pacific Time — USA & Canada (Los Angeles)",
    shortCode: "PT",
    regionGroup: "North America",
  },
  {
    iana: "Europe/London",
    label: "United Kingdom (London)",
    shortCode: "GMT/BST",
    regionGroup: "Europe & UK",
  },
  {
    iana: "Asia/Dubai",
    label: "Gulf Standard Time — UAE (Dubai)",
    shortCode: "GST",
    regionGroup: "Middle East",
  },
  {
    iana: "Australia/Sydney",
    label: "Australian Eastern Time (Sydney)",
    shortCode: "AEST/AEDT",
    regionGroup: "Asia Pacific",
  },
];

export interface DualTimezoneSlotFormat {
  istFormatted: string;
  visitorFormatted: string;
  istDateISO: ISODateString;
  visitorDateISO: ISODateString;
  istDateLabel: string;
  visitorDateLabel: string;
  dayShiftLabel: "" | "Next day" | "Previous day";
  isSameZone: boolean;
  startTimeUtc: ISODateTimeString;
  endTimeUtc: ISODateTimeString;
}

export function isIndiaTimezone(timezone: IanaTimezone): boolean {
  return INDIA_TIMEZONES.has(timezone);
}

/**
 * Returns a concise timezone abbreviation (e.g. "IST", "EST", "BST", "GST")
 * evaluated at referenceDate so DST-observing regions show accurate codes.
 */
export function getTimezoneShortCode(
  timezone: IanaTimezone,
  referenceDate: Date = new Date()
): string {
  if (isIndiaTimezone(timezone)) {
    return "IST";
  }

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "short",
    }).formatToParts(referenceDate);

    const tzPart = parts.find((part) => part.type === "timeZoneName")?.value;
    if (tzPart && tzPart.length <= 6 && !tzPart.startsWith("GMT")) {
      return tzPart;
    }
  } catch {
    // Fall back to curated mapping below if runtime rejects an uncommon IANA zone.
  }

  return (
    COMMON_SHORT_LABELS[timezone] ??
    timezone.split("/").pop()?.replace(/_/g, " ") ??
    "IST"
  );
}

/**
 * Converts a calendar date + HH:mm clock time in IST (+05:30, no DST) into a UTC Date.
 */
export function istDateTimeToUtc(
  dateISO: ISODateString,
  timeIST: TimeOfDay
): Date {
  const normalizedTime = timeIST.length === 5 ? `${timeIST}:00` : timeIST;
  const parsed = new Date(`${dateISO}T${normalizedTime}+05:30`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid IST date/time input: ${dateISO} ${timeIST}`);
  }
  return parsed;
}

/**
 * Formats a UTC Date as YYYY-MM-DD in the target IANA timezone.
 */
export function formatDateISOInTimezone(
  date: Date,
  timeZone: IanaTimezone
): ISODateString {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);

    const year = parts.find((p) => p.type === "year")?.value ?? "2026";
    const month = parts.find((p) => p.type === "month")?.value ?? "01";
    const day = parts.find((p) => p.type === "day")?.value ?? "01";
    return `${year}-${month}-${day}`;
  } catch {
    return formatDateISOInTimezone(date, ANCHOR_TIMEZONE);
  }
}

/**
 * Formats a UTC Date as a readable short calendar label (e.g., "Tue, 15 Dec 2026").
 */
export function formatReadableDateInTimezone(
  date: Date,
  timeZone: IanaTimezone
): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return formatReadableDateInTimezone(date, ANCHOR_TIMEZONE);
  }
}

function formatClock12h(date: Date, timeZone: IanaTimezone): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
      .format(date)
      .replace(/\s+/g, " ")
      .trim();
  } catch {
    return formatClock12h(date, ANCHOR_TIMEZONE);
  }
}

/**
 * Formats a fixed IST slot into both IST ("07:30 PM – 08:15 PM IST") and the
 * visitor's local timezone ("09:00 AM – 09:45 AM EST"), indicating whether both
 * fall in the same timezone and whether the visitor's date shifts across midnight.
 */
export function formatSlotInTimezones(
  dateISO: ISODateString,
  startTimeIST: TimeOfDay,
  endTimeIST: TimeOfDay,
  visitorTimeZone: IanaTimezone
): DualTimezoneSlotFormat {
  const startUtc = istDateTimeToUtc(dateISO, startTimeIST);
  let endUtc = istDateTimeToUtc(dateISO, endTimeIST);
  if (endUtc.getTime() <= startUtc.getTime()) {
    endUtc = new Date(endUtc.getTime() + 86_400_000);
  }

  const targetTz = visitorTimeZone || ANCHOR_TIMEZONE;

  const istStart = formatClock12h(startUtc, ANCHOR_TIMEZONE);
  const istEnd = formatClock12h(endUtc, ANCHOR_TIMEZONE);
  const istFormatted = `${istStart} – ${istEnd} IST`;

  const istDateISO = formatDateISOInTimezone(startUtc, ANCHOR_TIMEZONE);
  const istDateLabel = formatReadableDateInTimezone(startUtc, ANCHOR_TIMEZONE);

  const visitorStart = formatClock12h(startUtc, targetTz);
  const visitorEnd = formatClock12h(endUtc, targetTz);
  const visitorShortCode = getTimezoneShortCode(targetTz, startUtc);
  const visitorFormatted = `${visitorStart} – ${visitorEnd} ${visitorShortCode}`;

  const visitorDateISO = formatDateISOInTimezone(startUtc, targetTz);
  const visitorDateLabel = formatReadableDateInTimezone(startUtc, targetTz);

  const isSameZone =
    isIndiaTimezone(targetTz) ||
    (istDateISO === visitorDateISO &&
      istStart === visitorStart &&
      istEnd === visitorEnd);

  let dayShiftLabel: "" | "Next day" | "Previous day" = "";
  if (visitorDateISO > istDateISO) {
    dayShiftLabel = "Next day";
  } else if (visitorDateISO < istDateISO) {
    dayShiftLabel = "Previous day";
  }

  return {
    istFormatted,
    visitorFormatted,
    istDateISO,
    visitorDateISO,
    istDateLabel,
    visitorDateLabel,
    dayShiftLabel,
    isSameZone,
    startTimeUtc: startUtc.toISOString(),
    endTimeUtc: endUtc.toISOString(),
  };
}
