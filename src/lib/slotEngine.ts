/**
 * Fixed-Slot Availability Engine
 * Platform: Pujya Shree Raghu Dada
 *
 * Pure, deterministic TypeScript slot generator anchored on IST (Asia/Kolkata).
 * Applies strictly to fixed-slot services (Astrology & Vastu Consultations).
 * Inquiry-first offerings (Pooja, Live E-Pooja, Bhagwat Katha) return an empty
 * slot list with an explanatory inquiry message.
 */

import { isFixedSlotService } from "./currency";
import {
  ANCHOR_TIMEZONE,
  formatSlotInTimezones,
  istDateTimeToUtc,
} from "./timezone";
import type {
  AvailabilityRule,
  BlockReasonType,
  BlockedDateRange,
  Booking,
  BookingStatus,
  ComputedSlot,
  DateAvailabilityOverride,
  DayOfWeek,
  DeliveryMode,
  ISODateString,
  IanaTimezone,
  Service,
  ServiceKind,
  TimeOfDay,
  TimeWindow,
} from "./types";

const DEFAULT_BUFFER_MINUTES = 15;
const DEFAULT_MIN_LEAD_MINUTES = 120;

const RELEASED_BOOKING_STATUSES = new Set<BookingStatus>([
  "cancelled_by_client",
  "cancelled_by_admin",
  "no_show",
]);

export interface IstTimeWindow {
  startTimeIST: TimeOfDay;
  endTimeIST: TimeOfDay;
}

export interface DateScheduleStatus {
  isBlocked: boolean;
  reason?: string;
  blockReasonType?: BlockReasonType;
  windows: IstTimeWindow[];
}

export interface GenerateSlotsForDateInput {
  dateISO: ISODateString;
  service: Service;
  visitorTimeZone: IanaTimezone;
  availabilityRules: AvailabilityRule[];
  overrides: DateAvailabilityOverride[];
  blockedRanges: BlockedDateRange[];
  existingBookings: Booking[];
  bufferMinutes?: number;
  minLeadMinutes?: number;
  deliveryMode?: DeliveryMode;
  now?: Date;
}

export interface GeneratedDateSlotsResult {
  dateISO: ISODateString;
  isBlocked: boolean;
  unavailableReason?: string;
  slots: ComputedSlot[];
}

export interface AvailableDatesSummaryInput {
  startDateISO: ISODateString;
  daysCount: number;
  service: Service;
  visitorTimeZone: IanaTimezone;
  availabilityRules: AvailabilityRule[];
  overrides: DateAvailabilityOverride[];
  blockedRanges: BlockedDateRange[];
  existingBookings: Booking[];
  bufferMinutes?: number;
  minLeadMinutes?: number;
  deliveryMode?: DeliveryMode;
  now?: Date;
}

export interface DateAvailabilitySummary {
  dateISO: ISODateString;
  dayLabel: string;
  availableCount: number;
  isBlocked: boolean;
  blockedReason?: string;
}

// ---------------------------------------------------------------------------
// Pure Time & Calendar Helpers (Zero Browser Dependencies)
// ---------------------------------------------------------------------------

/**
 * Converts an "HH:mm" clock string into integer minutes since midnight (0..1439).
 */
export function parseTimeToMinutes(time: TimeOfDay): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) {
    throw new Error(`Invalid HH:mm time string: "${time}"`);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(`Out-of-range HH:mm time string: "${time}"`);
  }

  return hours * 60 + minutes;
}

/**
 * Converts minutes since midnight into a zero-padded "HH:mm" string.
 */
export function minutesToTime(totalMinutes: number): TimeOfDay {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Computes the weekday (0 = Sunday .. 6 = Saturday) for an IST YYYY-MM-DD date.
 */
function getDayOfWeekForDateISO(dateISO: ISODateString): DayOfWeek {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateISO);
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD date string: "${dateISO}"`);
  }

  const utcNoon = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0)
  );
  return utcNoon.getUTCDay() as DayOfWeek;
}

/**
 * Adds a signed day offset to a YYYY-MM-DD date using pure UTC calendar arithmetic.
 */
export function addDaysToDateISO(
  dateISO: ISODateString,
  daysOffset: number
): ISODateString {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateISO);
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD date string: "${dateISO}"`);
  }

  const shifted = new Date(
    Date.UTC(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]) + daysOffset
    )
  );
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDaySummaryLabel(dateISO: ISODateString): string {
  const istMidday = istDateTimeToUtc(dateISO, "12:00");
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: ANCHOR_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(istMidday);
}

function windowMatchesFilters(
  window: TimeWindow,
  serviceKind?: ServiceKind,
  deliveryMode?: DeliveryMode
): boolean {
  if (
    serviceKind &&
    window.allowedServiceKinds &&
    window.allowedServiceKinds.length > 0 &&
    !window.allowedServiceKinds.includes(serviceKind)
  ) {
    return false;
  }

  if (
    deliveryMode &&
    window.allowedDeliveryModes &&
    window.allowedDeliveryModes.length > 0 &&
    !window.allowedDeliveryModes.includes(deliveryMode)
  ) {
    return false;
  }

  return true;
}

function subtractBlockedWindow(
  windows: IstTimeWindow[],
  blockedStart: TimeOfDay,
  blockedEnd: TimeOfDay
): IstTimeWindow[] {
  const blkStartMin = parseTimeToMinutes(blockedStart);
  const blkEndMin = parseTimeToMinutes(blockedEnd);
  if (blkEndMin <= blkStartMin) {
    return windows;
  }

  const result: IstTimeWindow[] = [];

  for (const win of windows) {
    const winStartMin = parseTimeToMinutes(win.startTimeIST);
    const winEndMin = parseTimeToMinutes(win.endTimeIST);

    if (blkEndMin <= winStartMin || blkStartMin >= winEndMin) {
      result.push(win);
      continue;
    }

    if (blkStartMin > winStartMin) {
      result.push({
        startTimeIST: win.startTimeIST,
        endTimeIST: minutesToTime(blkStartMin),
      });
    }

    if (blkEndMin < winEndMin) {
      result.push({
        startTimeIST: minutesToTime(blkEndMin),
        endTimeIST: win.endTimeIST,
      });
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// 1. Date Schedule Status
// ---------------------------------------------------------------------------

/**
 * Resolves whether an IST date is blocked (e.g., Katha tour or temple utsav),
 * overridden by a specific DateAvailabilityOverride, or governed by the weekly
 * AvailabilityRule windows.
 */
export function getDateStatus(
  dateISO: ISODateString,
  rules: AvailabilityRule[],
  overrides: DateAvailabilityOverride[],
  blockedRanges: BlockedDateRange[],
  options?: { serviceKind?: ServiceKind; deliveryMode?: DeliveryMode }
): DateScheduleStatus {
  const matchingBlocks = blockedRanges.filter((range) => {
    const inDateRange = range.startDate <= dateISO && dateISO <= range.endDate;
    if (!inDateRange) return false;

    if (
      range.affectedServiceKinds !== "all" &&
      options?.serviceKind &&
      !range.affectedServiceKinds.includes(options.serviceKind)
    ) {
      return false;
    }

    return true;
  });

  const fullDayBlock = matchingBlocks.find((range) => !range.partialDayWindow);
  if (fullDayBlock) {
    return {
      isBlocked: true,
      reason: fullDayBlock.title || fullDayBlock.notes || "Unavailable",
      blockReasonType: fullDayBlock.reasonType,
      windows: [],
    };
  }

  let resolvedWindows: IstTimeWindow[] = [];
  let overrideReason: string | undefined;

  const dateOverride = overrides.find((item) => item.date === dateISO);
  if (dateOverride) {
    if (dateOverride.isUnavailable) {
      return {
        isBlocked: true,
        reason: dateOverride.reason || "Unavailable on this date",
        windows: [],
      };
    }

    overrideReason = dateOverride.reason;
    resolvedWindows = (dateOverride.customWindows ?? [])
      .filter((win) =>
        windowMatchesFilters(win, options?.serviceKind, options?.deliveryMode)
      )
      .map((win) => ({
        startTimeIST: win.startTime,
        endTimeIST: win.endTime,
      }));
  } else {
    const dayOfWeek = getDayOfWeekForDateISO(dateISO);
    const activeRules = rules.filter((rule) => {
      if (!rule.isActive || rule.dayOfWeek !== dayOfWeek) return false;
      if (rule.effectiveFrom && dateISO < rule.effectiveFrom) return false;
      if (rule.effectiveUntil && dateISO > rule.effectiveUntil) return false;
      return true;
    });

    resolvedWindows = activeRules.flatMap((rule) =>
      rule.windows
        .filter((win) =>
          windowMatchesFilters(win, options?.serviceKind, options?.deliveryMode)
        )
        .map((win) => ({
          startTimeIST: win.startTime,
          endTimeIST: win.endTime,
        }))
    );
  }

  for (const partialBlock of matchingBlocks) {
    if (partialBlock.partialDayWindow) {
      resolvedWindows = subtractBlockedWindow(
        resolvedWindows,
        partialBlock.partialDayWindow.startTime,
        partialBlock.partialDayWindow.endTime
      );
    }
  }

  return {
    isBlocked: false,
    reason: overrideReason,
    windows: resolvedWindows,
  };
}

// ---------------------------------------------------------------------------
// 2. Conflict Detection (Zero Double-Bookings)
// ---------------------------------------------------------------------------

/**
 * Checks whether a candidate IST time slot overlaps any active (non-cancelled)
 * booking, enforcing the required buffer before and after existing sessions.
 */
export function hasSlotConflict(
  dateISO: ISODateString,
  startTimeIST: TimeOfDay,
  endTimeIST: TimeOfDay,
  existingBookings: Booking[],
  bufferMinutes: number = DEFAULT_BUFFER_MINUTES,
  excludeBookingId?: string
): boolean {
  const candidateStart = istDateTimeToUtc(dateISO, startTimeIST).getTime();
  let candidateEnd = istDateTimeToUtc(dateISO, endTimeIST).getTime();
  if (candidateEnd <= candidateStart) {
    candidateEnd += 86_400_000;
  }

  const bufferMs = Math.max(0, bufferMinutes) * 60_000;

  for (const booking of existingBookings) {
    if (excludeBookingId && booking.id === excludeBookingId) {
      continue;
    }
    if (RELEASED_BOOKING_STATUSES.has(booking.status)) {
      continue;
    }

    const existingStart = Date.parse(booking.slot.startTimeUtc);
    const existingEnd = Date.parse(booking.slot.endTimeUtc);
    if (Number.isNaN(existingStart) || Number.isNaN(existingEnd)) {
      continue;
    }

    if (
      candidateStart < existingEnd + bufferMs &&
      candidateEnd + bufferMs > existingStart
    ) {
      return true;
    }
  }

  return false;
}

// ---------------------------------------------------------------------------
// 3. Slot Generation for a Single Date
// ---------------------------------------------------------------------------

/**
 * Generates fixed-duration consultation slots for a single IST calendar date
 * and formats each slot in both IST and the visitor's local timezone.
 */
export function generateSlotsForDate(
  params: GenerateSlotsForDateInput
): GeneratedDateSlotsResult {
  const {
    dateISO,
    service,
    visitorTimeZone,
    availabilityRules,
    overrides,
    blockedRanges,
    existingBookings,
    bufferMinutes = service.bufferAfterMinutes ?? DEFAULT_BUFFER_MINUTES,
    minLeadMinutes = DEFAULT_MIN_LEAD_MINUTES,
    deliveryMode,
    now = new Date(),
  } = params;

  if (!isFixedSlotService(service) || service.durationMinutes <= 0) {
    return {
      dateISO,
      isBlocked: true,
      unavailableReason:
        "This offering requires direct coordination with our Seva Desk to finalize Muhurat, Samagri, and Dakshina.",
      slots: [],
    };
  }

  const dateStatus = getDateStatus(
    dateISO,
    availabilityRules,
    overrides,
    blockedRanges,
    {
      serviceKind: service.kind,
      deliveryMode,
    }
  );

  if (dateStatus.isBlocked) {
    return {
      dateISO,
      isBlocked: true,
      unavailableReason: dateStatus.reason ?? "Unavailable on this date",
      slots: [],
    };
  }

  if (dateStatus.windows.length === 0) {
    return {
      dateISO,
      isBlocked: false,
      unavailableReason: "No consultation hours scheduled for this date.",
      slots: [],
    };
  }

  const duration = service.durationMinutes;
  const safeBuffer = Math.max(0, bufferMinutes);
  const stepMinutes = duration + safeBuffer;
  const minAllowedStartMs = now.getTime() + Math.max(0, minLeadMinutes) * 60_000;

  const slots: ComputedSlot[] = [];
  const seenSlotIds = new Set<string>();

  for (const window of dateStatus.windows) {
    const startMin = parseTimeToMinutes(window.startTimeIST);
    const endMin = parseTimeToMinutes(window.endTimeIST);

    for (
      let cursor = startMin;
      cursor + duration <= endMin;
      cursor += stepMinutes
    ) {
      const startTimeIST = minutesToTime(cursor);
      const endTimeIST = minutesToTime(cursor + duration);
      const slotId = `${dateISO}_${startTimeIST}_${service.id}`;

      if (seenSlotIds.has(slotId)) {
        continue;
      }
      seenSlotIds.add(slotId);

      const formatted = formatSlotInTimezones(
        dateISO,
        startTimeIST,
        endTimeIST,
        visitorTimeZone
      );

      const slotStartMs = Date.parse(formatted.startTimeUtc);
      const isPastOrTooSoon = slotStartMs < minAllowedStartMs;
      const isBooked = hasSlotConflict(
        dateISO,
        startTimeIST,
        endTimeIST,
        existingBookings,
        safeBuffer
      );

      let isAvailable = true;
      let unavailableReason: ComputedSlot["unavailableReason"];
      let conflictReason: ComputedSlot["conflictReason"];

      if (isPastOrTooSoon) {
        isAvailable = false;
        unavailableReason = "past_lead_time";
        conflictReason = "past";
      } else if (isBooked) {
        isAvailable = false;
        unavailableReason = "booked";
        conflictReason = "booked";
      }

      slots.push({
        slotId,
        startTimeUtc: formatted.startTimeUtc,
        endTimeUtc: formatted.endTimeUtc,
        anchorDate: formatted.istDateISO,
        anchorTimeLabel: formatted.istFormatted,
        clientDate: formatted.visitorDateISO,
        clientTimeLabel: formatted.visitorFormatted,
        startTimeIST,
        endTimeIST,
        istDateLabel: formatted.istDateLabel,
        visitorDateLabel: formatted.visitorDateLabel,
        dayShiftLabel: formatted.dayShiftLabel,
        isSameZone: formatted.isSameZone,
        isAvailable,
        unavailableReason,
        conflictReason,
      });
    }
  }

  return {
    dateISO,
    isBlocked: false,
    slots,
  };
}

// ---------------------------------------------------------------------------
// 4. Multi-Day Calendar Availability Summary
// ---------------------------------------------------------------------------

/**
 * Computes a lightweight multi-day summary indicating open slot counts,
 * Katha/festival blocked dates, and sold-out days for the booking calendar strip.
 */
export function getAvailableDatesSummary(
  params: AvailableDatesSummaryInput
): DateAvailabilitySummary[] {
  const {
    startDateISO,
    daysCount,
    service,
    visitorTimeZone,
    availabilityRules,
    overrides,
    blockedRanges,
    existingBookings,
    bufferMinutes,
    minLeadMinutes,
    deliveryMode,
    now = new Date(),
  } = params;

  const safeCount = Math.max(0, Math.floor(daysCount));
  const summary: DateAvailabilitySummary[] = [];

  for (let offset = 0; offset < safeCount; offset += 1) {
    const dateISO = addDaysToDateISO(startDateISO, offset);
    const result = generateSlotsForDate({
      dateISO,
      service,
      visitorTimeZone,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings,
      bufferMinutes,
      minLeadMinutes,
      deliveryMode,
      now,
    });

    const availableCount = result.slots.filter((slot) => slot.isAvailable).length;

    summary.push({
      dateISO,
      dayLabel: formatDaySummaryLabel(dateISO),
      availableCount,
      isBlocked: result.isBlocked,
      blockedReason: result.isBlocked ? result.unavailableReason : undefined,
    });
  }

  return summary;
}
