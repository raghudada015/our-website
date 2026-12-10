"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { isFixedSlotService } from "@/lib/currency";
import { SERVICES_SEED } from "@/lib/mockData";
import {
  addDaysToDateISO,
  generateSlotsForDate,
  getDateStatus,
} from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  DateAvailabilityOverride,
  Service,
} from "@/lib/types";

type DayTileStatus = "open" | "custom" | "blocked" | "closed";

interface DayPreviewTile {
  dateISO: string;
  shortDateLabel: string;
  status: DayTileStatus;
  statusLabel: string;
  openCount: number;
  bookedCount: number;
}

const STATUS_BADGE_CLASSES: Record<DayTileStatus, string> = {
  open: "border-[#2D6A4F]/35 bg-[#2D6A4F]/10 text-[#1B4332]",
  custom: "border-[#C88A2B] bg-[#F3ECE1] text-[#7A5012]",
  blocked: "border-[#7A1C1C]/45 bg-[#7A1C1C]/10 text-[#7A1C1C]",
  closed: "border-border-subtle bg-parchment/70 text-umber",
};

const TILE_SURFACE_CLASSES: Record<DayTileStatus, string> = {
  open: "bg-[#FAF6F0]",
  custom: "bg-[#F3ECE1]/65",
  blocked: "bg-[#F3ECE1]",
  closed: "bg-parchment/40",
};

function formatShortIstDayLabel(dateISO: string): string {
  const istMidday = istDateTimeToUtc(dateISO, "12:00");
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: ANCHOR_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  })
    .format(istMidday)
    .replace(",", "");
}

function buildMonthPreview(params: {
  nowDate: Date;
  availabilityRules: AvailabilityRule[];
  overrides: DateAvailabilityOverride[];
  blockedRanges: BlockedDateRange[];
  bookings: Booking[];
  services: Service[];
}): DayPreviewTile[] {
  const {
    nowDate,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    services,
  } = params;

  const anchorService =
    services.find((s) => s.isActive && isFixedSlotService(s)) ??
    SERVICES_SEED.find((s) => isFixedSlotService(s)) ??
    SERVICES_SEED[0];

  const todayIstISO = formatDateISOInTimezone(nowDate, ANCHOR_TIMEZONE);
  const tiles: DayPreviewTile[] = [];

  for (let offset = 0; offset < 30; offset += 1) {
    const dateISO = addDaysToDateISO(todayIstISO, offset);

    const dateStatus = getDateStatus(
      dateISO,
      availabilityRules,
      overrides,
      blockedRanges,
      { serviceKind: "consultation" }
    );

    const hasOpenOverride = overrides.some(
      (item) => item.date === dateISO && !item.isUnavailable
    );

    let status: DayTileStatus = "open";
    let statusLabel = "Open";

    if (dateStatus.isBlocked) {
      status = "blocked";
      statusLabel = "Blocked";
    } else if (dateStatus.windows.length === 0) {
      status = "closed";
      statusLabel = "Weekly Off";
    } else if (hasOpenOverride) {
      status = "custom";
      statusLabel = "Custom Hours";
    }

    const generated = generateSlotsForDate({
      dateISO,
      service: anchorService,
      visitorTimeZone: ANCHOR_TIMEZONE,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: bookings,
      bufferMinutes: anchorService.bufferAfterMinutes ?? 15,
      now: nowDate,
    });

    const openCount = generated.slots.filter((slot) => slot.isAvailable).length;

    const bookedCount = bookings.filter(
      (booking) =>
        booking.serviceKind === "consultation" &&
        booking.slot.dateAnchor === dateISO &&
        (booking.status === "confirmed" || booking.status === "rescheduled")
    ).length;

    tiles.push({
      dateISO,
      shortDateLabel: formatShortIstDayLabel(dateISO),
      status,
      statusLabel,
      openCount,
      bookedCount,
    });
  }

  return tiles;
}

export function AvailabilityMonthPreview() {
  const {
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    services,
  } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  const nowDate = clientSessionTimestamp
    ? new Date(clientSessionTimestamp)
    : new Date("2026-12-10T04:00:00Z");

  const dayTiles = buildMonthPreview({
    nowDate,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    services,
  });

  return (
    <section
      aria-labelledby="month-availability-preview-heading"
      className="space-y-4 border border-border-subtle bg-[#FAF6F0] p-5 md:p-6"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
            30-DAY IST SCHEDULE OUTLOOK
          </p>
          <h2
            id="month-availability-preview-heading"
            className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl"
          >
            Upcoming Desk Availability Overview
          </h2>
        </div>

        {/* Compact Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span className="border border-[#2D6A4F]/35 bg-[#2D6A4F]/10 px-2.5 py-0.5 text-[#1B4332]">
            Open
          </span>
          <span className="border border-[#C88A2B] bg-[#F3ECE1] px-2.5 py-0.5 text-[#7A5012]">
            Custom Hours
          </span>
          <span className="border border-[#7A1C1C]/45 bg-[#7A1C1C]/10 px-2.5 py-0.5 text-[#7A1C1C]">
            Katha / Blocked
          </span>
          <span className="border border-border-subtle bg-parchment/70 px-2.5 py-0.5 text-umber">
            Weekly Off
          </span>
        </div>
      </div>

      {/* 30-Day Responsive Tile Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:grid-cols-6">
        {dayTiles.map((tile) => (
          <div
            key={tile.dateISO}
            className={`flex min-h-[68px] flex-col justify-between border border-border-subtle p-2.5 ${
              TILE_SURFACE_CLASSES[tile.status]
            }`}
          >
            <div className="flex items-start justify-between gap-1.5">
              <p className="text-xs font-semibold leading-tight text-ink">
                {tile.shortDateLabel}
              </p>
              <span
                className={`inline-flex shrink-0 border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                  STATUS_BADGE_CLASSES[tile.status]
                }`}
              >
                {tile.statusLabel}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1 text-[11px]">
              <span className="font-medium text-umber">
                {tile.openCount} open
              </span>
              {tile.bookedCount > 0 ? (
                <span className="font-semibold text-kumkum">
                  {tile.bookedCount} booked
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
