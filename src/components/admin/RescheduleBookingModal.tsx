"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  generateSlotsForDate,
  getAvailableDatesSummary,
} from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { Booking, ComputedSlot, ISODateString } from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

interface RescheduleBookingModalProps {
  booking: Booking;
  onClose: () => void;
  onRescheduled?: (updated: Booking) => void;
}

function getDateTileParts(dateISO: ISODateString): {
  weekday: string;
  day: string;
  month: string;
} {
  const istMidday = istDateTimeToUtc(dateISO, "12:00");
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ANCHOR_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(istMidday);

  return {
    weekday: parts.find((p) => p.type === "weekday")?.value ?? "",
    day: parts.find((p) => p.type === "day")?.value ?? "",
    month: parts.find((p) => p.type === "month")?.value ?? "",
  };
}

function formatIstClock(utcIso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(utcIso))
    .replace(/\s+/g, " ")
    .trim();
}

export function RescheduleBookingModal({
  booking,
  onClose,
  onRescheduled,
}: RescheduleBookingModalProps) {
  const {
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    services,
    rescheduleBooking,
  } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  const [selectedDateISO, setSelectedDateISO] = useState<ISODateString | null>(
    null
  );
  const [selectedSlot, setSelectedSlot] = useState<ComputedSlot | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useDrawerBehavior(true, onClose);

  const service = useMemo(
    () => services.find((item) => item.id === booking.serviceId) ?? null,
    [services, booking.serviceId]
  );

  const otherBookings = useMemo(
    () => bookings.filter((item) => item.id !== booking.id),
    [bookings, booking.id]
  );

  const nowDate = useMemo(
    () => (clientSessionTimestamp ? new Date(clientSessionTimestamp) : null),
    [clientSessionTimestamp]
  );

  const startDateISO = useMemo(
    () =>
      nowDate
        ? formatDateISOInTimezone(nowDate, ANCHOR_TIMEZONE)
        : "2026-12-09",
    [nowDate]
  );

  const dateSummaries = useMemo(() => {
    if (!service) return [];
    return getAvailableDatesSummary({
      startDateISO,
      daysCount: 14,
      service,
      visitorTimeZone: ANCHOR_TIMEZONE,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: otherBookings,
      deliveryMode: booking.deliveryMode,
      now: nowDate ?? new Date(0),
    });
  }, [
    service,
    startDateISO,
    availabilityRules,
    overrides,
    blockedRanges,
    otherBookings,
    booking.deliveryMode,
    nowDate,
  ]);

  const firstOpenDate = useMemo(
    () =>
      dateSummaries.find(
        (d) => d.dateISO === booking.slot.dateAnchor && d.availableCount > 0
      ) ??
      dateSummaries.find((d) => d.availableCount > 0) ??
      dateSummaries[0],
    [dateSummaries, booking.slot.dateAnchor]
  );

  const effectiveDateISO = useMemo(() => {
    if (
      selectedDateISO &&
      dateSummaries.some((d) => d.dateISO === selectedDateISO)
    ) {
      return selectedDateISO;
    }
    return firstOpenDate?.dateISO ?? startDateISO;
  }, [selectedDateISO, dateSummaries, firstOpenDate, startDateISO]);

  const dateSlotsResult = useMemo(() => {
    if (!service) {
      return {
        dateISO: effectiveDateISO,
        isBlocked: true,
        unavailableReason: "Service record not found.",
        slots: [],
      };
    }

    return generateSlotsForDate({
      dateISO: effectiveDateISO,
      service,
      visitorTimeZone: ANCHOR_TIMEZONE,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: otherBookings,
      deliveryMode: booking.deliveryMode,
      now: nowDate ?? new Date(0),
    });
  }, [
    service,
    effectiveDateISO,
    availabilityRules,
    overrides,
    blockedRanges,
    otherBookings,
    booking.deliveryMode,
    nowDate,
  ]);

  const visibleSlots = useMemo(
    () => dateSlotsResult.slots.filter((s) => s.conflictReason !== "past"),
    [dateSlotsResult.slots]
  );

  const currentIstDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const currentIstTime = `${formatIstClock(
    booking.slot.startTimeUtc
  )} – ${formatIstClock(booking.slot.endTimeUtc)} IST`;

  const handleConfirmReschedule = () => {
    if (!selectedSlot) return;
    setErrorMsg(null);

    const startTimeIST = selectedSlot.startTimeIST ?? "09:00";
    const endTimeIST = selectedSlot.endTimeIST ?? "09:45";

    const result = rescheduleBooking(
      booking.id,
      selectedSlot.anchorDate,
      startTimeIST,
      endTimeIST
    );

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    onRescheduled?.(result.booking);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-modal-title"
      className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4"
    >
      <button
        type="button"
        aria-label="Close reschedule modal backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-ink/50"
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border-subtle bg-ivory sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle bg-parchment/75 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
              {booking.bookingReference} • {booking.clientNameSnapshot}
            </p>
            <h2
              id="reschedule-modal-title"
              className="mt-0.5 font-display text-2xl font-semibold text-ink"
            >
              Reschedule Consultation Slot
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reschedule consultation modal"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
          >
            Close
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="space-y-5 overflow-y-auto p-5">
          {/* Current Slot Reference */}
          <div className="rounded-xl border border-border-subtle bg-parchment/70 p-3.5 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-umber">
              Currently Scheduled (IST)
            </p>
            <p className="mt-0.5 font-semibold text-ink">
              {currentIstDate} • {currentIstTime}
            </p>
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-xl border border-kumkum bg-parchment p-3.5 text-sm font-medium text-kumkum"
            >
              {errorMsg}
            </div>
          ) : null}

          {/* 14-Day Horizontal Date Strip */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-umber">
              1. Pick New IST Date
            </p>
            <div className="mt-2.5 overflow-x-auto pb-2">
              <div className="flex snap-x snap-mandatory gap-2">
                {dateSummaries.map((summary) => {
                  const parts = getDateTileParts(summary.dateISO);
                  const isSelected = summary.dateISO === effectiveDateISO;
                  return (
                    <button
                      key={summary.dateISO}
                      type="button"
                      onClick={() => {
                        setSelectedDateISO(summary.dateISO);
                        setSelectedSlot(null);
                        setErrorMsg(null);
                      }}
                      className={`flex min-h-[76px] min-w-[72px] shrink-0 snap-start flex-col items-center justify-between rounded-xl border px-2 py-2 text-center transition-colors ${
                        isSelected
                          ? "border-kumkum bg-kumkum text-ivory"
                          : summary.isBlocked || summary.availableCount === 0
                            ? "border-border-subtle bg-parchment/55 text-umber"
                            : "border-border-subtle bg-ivory text-ink hover:border-marigold"
                      }`}
                    >
                      <span className="text-[10px] font-medium uppercase">
                        {parts.weekday}
                      </span>
                      <span className="font-display text-xl font-semibold leading-none">
                        {parts.day}
                      </span>
                      <span className="text-[10px]">{parts.month}</span>
                      <span
                        className={`text-[10px] font-semibold ${
                          isSelected ? "text-marigold" : "text-kumkum"
                        }`}
                      >
                        {summary.isBlocked
                          ? "Blocked"
                          : summary.availableCount === 0
                            ? "Full"
                            : `${summary.availableCount} open`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* IST Slot Grid */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-umber">
              2. Pick Open IST Time Slot
            </p>

            {dateSlotsResult.isBlocked ? (
              <p className="mt-3 rounded-xl border border-border-subtle bg-parchment/60 p-4 text-sm text-umber">
                {dateSlotsResult.unavailableReason ??
                  "This date is blocked on the schedule."}
              </p>
            ) : visibleSlots.length === 0 ? (
              <p className="mt-3 rounded-xl border border-border-subtle bg-parchment/60 p-4 text-sm text-umber">
                No remaining slots available on this date.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {visibleSlots.map((slot) => {
                  const isSelected = selectedSlot?.slotId === slot.slotId;
                  const istStart =
                    slot.anchorTimeLabel.split("–")[0]?.trim() ??
                    slot.anchorTimeLabel;

                  return (
                    <button
                      key={slot.slotId}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setErrorMsg(null);
                      }}
                      className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors ${
                        !slot.isAvailable
                          ? "cursor-not-allowed border-border-subtle bg-parchment/70 text-umber/70"
                          : isSelected
                            ? "border-kumkum bg-kumkum text-ivory ring-2 ring-marigold/60"
                            : "border-border-subtle bg-ivory text-ink hover:border-marigold"
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        {istStart} IST
                      </span>
                      {!slot.isAvailable ? (
                        <span className="text-[10px] font-medium">Booked</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-border-subtle bg-parchment/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-2 text-sm font-semibold text-ink hover:border-marigold"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!selectedSlot}
            onClick={handleConfirmReschedule}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-parchment disabled:text-umber/60"
          >
            <span>Confirm New IST Slot</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
