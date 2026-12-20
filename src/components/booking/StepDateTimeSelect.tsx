"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  generateSlotsForDate,
  getAvailableDatesSummary,
  type DateAvailabilitySummary,
} from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  SUPPORTED_TIMEZONES,
  formatDateISOInTimezone,
  getTimezoneShortCode,
  isIndiaTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type {
  ComputedSlot,
  DeliveryMode,
  ISODateString,
  IanaTimezone,
  Service,
} from "@/lib/types";

interface StepDateTimeSelectProps {
  service: Service;
  selectedMode: DeliveryMode | null;
  selectedDateISO: ISODateString | null;
  selectedSlot: ComputedSlot | null;
  onSelectDate: (dateISO: ISODateString) => void;
  onSelectSlot: (slot: ComputedSlot) => void;
}

type DayPeriod = "Morning" | "Afternoon" | "Evening";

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

function getVisitorLocalHour(
  utcIso: string,
  timeZone: IanaTimezone
): number {
  try {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      hour12: false,
    }).format(new Date(utcIso));
    const hour = Number(formatted);
    return Number.isNaN(hour) ? 12 : hour % 24;
  } catch {
    return 12;
  }
}

function getDayPeriod(hour: number): DayPeriod {
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

function extractStartLabel(rangeLabel: string): string {
  const parts = rangeLabel.split("–");
  return parts[0]?.trim() ?? rangeLabel;
}

export function StepDateTimeSelect({
  service,
  selectedMode,
  selectedDateISO,
  selectedSlot,
  onSelectDate,
  onSelectSlot,
}: StepDateTimeSelectProps) {
  const {
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    dataSource,
  } = useAppStore();
  const {
    timeZone,
    setTimeZone,
    detectedTimezone,
    isHydrated,
    clientSessionTimestamp,
  } = usePreferences();

  const serverSlotRequestKey = `${service.id}|${selectedMode ?? ""}|${timeZone}|${selectedDateISO ?? ""}`;
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [settledRequestKey, setSettledRequestKey] = useState<string | null>(
    null
  );
  const [serverSlotError, setServerSlotError] = useState<string | null>(null);
  const [serverSlotsState, setServerSlotsState] = useState<{
    requestKey: string;
    source: "supabase" | "demo";
    selectedDateISO: ISODateString;
    datesSummary: DateAvailabilitySummary[];
    isBlocked: boolean;
    unavailableReason: string | null;
    slots: ComputedSlot[];
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let activeController = new AbortController();
    const key = serverSlotRequestKey;

    const loadSlotsFromServer = (signal: AbortSignal, isBackground: boolean) => {
      const query = new URLSearchParams({
        serviceId: service.id,
        tz: timeZone,
      });
      if (selectedMode) {
        query.set("mode", selectedMode);
      }
      if (selectedDateISO) {
        query.set("date", selectedDateISO);
      }

      fetch(`/api/slots?${query.toString()}`, {
        cache: "no-store",
        signal,
      })
        .then(async (res) => {
          const json = (await res.json().catch(() => null)) as {
            ok?: boolean;
            error?: string;
            source?: "supabase" | "demo";
            selectedDateISO?: ISODateString;
            datesSummary?: DateAvailabilitySummary[];
            isBlocked?: boolean;
            unavailableReason?: string | null;
            slots?: ComputedSlot[];
          } | null;

          if (!res.ok) {
            return {
              failedStatus: res.status,
              errorMessage:
                json?.error ||
                "Live slot scheduling could not be verified with the server.",
            };
          }
          return { json };
        })
        .then((payload) => {
          if (cancelled) return;
          if ("failedStatus" in payload) {
            setServerSlotError(payload.errorMessage ?? null);
            if (!isBackground) {
              setSettledRequestKey(key);
            }
            return;
          }

          const json = payload.json;
          if (json?.ok && json.source === "supabase") {
            setServerSlotError(null);
            setServerSlotsState({
              requestKey: key,
              source: json.source,
              selectedDateISO: json.selectedDateISO ?? selectedDateISO ?? "",
              datesSummary: json.datesSummary ?? [],
              isBlocked: Boolean(json.isBlocked),
              unavailableReason: json.unavailableReason ?? null,
              slots: json.slots ?? [],
            });
          } else if (json?.ok) {
            setServerSlotError(null);
          }
          if (!isBackground) {
            setSettledRequestKey(key);
          }
        })
        .catch(() => {
          // Offline / demo gracefully falls back to local slotEngine computation
          if (!cancelled && !isBackground) {
            setSettledRequestKey(key);
          }
        })
        .finally(() => {
          if (!cancelled && !isBackground) {
            setIsManualRefreshing(false);
          }
        });
    };

    loadSlotsFromServer(activeController.signal, false);

    const handleWindowFocus = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      activeController.abort();
      activeController = new AbortController();
      loadSlotsFromServer(activeController.signal, true);
    };

    window.addEventListener("focus", handleWindowFocus);

    return () => {
      cancelled = true;
      activeController.abort();
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [
    serverSlotRequestKey,
    service.id,
    selectedMode,
    timeZone,
    selectedDateISO,
    refreshNonce,
  ]);

  const handleManualRefresh = () => {
    setIsManualRefreshing(true);
    setRefreshNonce((prev) => prev + 1);
  };

  const timezoneOptions = useMemo(() => {
    const base = [...SUPPORTED_TIMEZONES];
    const seen = new Set(base.map((item) => item.iana));

    if (detectedTimezone && !seen.has(detectedTimezone)) {
      seen.add(detectedTimezone);
      base.unshift({
        iana: detectedTimezone,
        label: `Detected (${detectedTimezone.replace(/_/g, " ")})`,
        shortCode: getTimezoneShortCode(detectedTimezone),
        regionGroup: isIndiaTimezone(detectedTimezone)
          ? "India"
          : "North America",
      });
    }

    if (timeZone && !seen.has(timeZone)) {
      base.unshift({
        iana: timeZone,
        label: timeZone.replace(/_/g, " "),
        shortCode: getTimezoneShortCode(timeZone),
        regionGroup: isIndiaTimezone(timeZone) ? "India" : "North America",
      });
    }

    return base;
  }, [detectedTimezone, timeZone]);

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

  const activeServerSlots =
    serverSlotsState &&
    serverSlotsState.requestKey === serverSlotRequestKey &&
    (dataSource === "supabase" || serverSlotsState.source === "supabase")
      ? serverSlotsState
      : null;

  const isLoadingServerSlots =
    isManualRefreshing ||
    (settledRequestKey !== serverSlotRequestKey &&
      serverSlotsState?.requestKey !== serverSlotRequestKey);

  const localDateSummaries = useMemo(
    () =>
      getAvailableDatesSummary({
        startDateISO,
        daysCount: 14,
        service,
        visitorTimeZone: timeZone,
        availabilityRules,
        overrides,
        blockedRanges,
        existingBookings: bookings,
        deliveryMode: selectedMode ?? undefined,
        now: nowDate ?? new Date(0),
      }),
    [
      startDateISO,
      service,
      timeZone,
      availabilityRules,
      overrides,
      blockedRanges,
      bookings,
      selectedMode,
      nowDate,
    ]
  );

  const dateSummaries = useMemo(
    () => activeServerSlots?.datesSummary ?? localDateSummaries,
    [activeServerSlots, localDateSummaries]
  );

  const firstOpenDate = useMemo(
    () => dateSummaries.find((d) => d.availableCount > 0) ?? dateSummaries[0],
    [dateSummaries]
  );

  const effectiveDateISO = useMemo(() => {
    if (
      selectedDateISO &&
      dateSummaries.some((item) => item.dateISO === selectedDateISO)
    ) {
      return selectedDateISO;
    }
    return activeServerSlots?.selectedDateISO || firstOpenDate?.dateISO || startDateISO;
  }, [
    selectedDateISO,
    dateSummaries,
    activeServerSlots,
    firstOpenDate,
    startDateISO,
  ]);

  const localDateResult = useMemo(
    () =>
      generateSlotsForDate({
        dateISO: effectiveDateISO,
        service,
        visitorTimeZone: timeZone,
        availabilityRules,
        overrides,
        blockedRanges,
        existingBookings: bookings,
        deliveryMode: selectedMode ?? undefined,
        now: nowDate ?? new Date(0),
      }),
    [
      effectiveDateISO,
      service,
      timeZone,
      availabilityRules,
      overrides,
      blockedRanges,
      bookings,
      selectedMode,
      nowDate,
    ]
  );

  const dateResult = useMemo(() => {
    if (activeServerSlots) {
      return {
        dateISO: effectiveDateISO,
        isBlocked: activeServerSlots.isBlocked,
        unavailableReason: activeServerSlots.unavailableReason ?? undefined,
        slots: activeServerSlots.slots,
      };
    }
    return localDateResult;
  }, [activeServerSlots, effectiveDateISO, localDateResult]);

  const visibleSlots = useMemo(
    () => dateResult.slots.filter((slot) => slot.conflictReason !== "past"),
    [dateResult.slots]
  );

  const groupedSlots = useMemo(() => {
    const groups: Record<DayPeriod, ComputedSlot[]> = {
      Morning: [],
      Afternoon: [],
      Evening: [],
    };

    for (const slot of visibleSlots) {
      const istHour = getVisitorLocalHour(slot.startTimeUtc, ANCHOR_TIMEZONE);
      groups[getDayPeriod(istHour)].push(slot);
    }

    return groups;
  }, [visibleSlots]);

  const nextAvailableDate = useMemo(() => {
    const afterCurrent = dateSummaries.find(
      (item) => item.dateISO > effectiveDateISO && item.availableCount > 0
    );
    return afterCurrent ?? firstOpenDate ?? null;
  }, [dateSummaries, effectiveDateISO, firstOpenDate]);

  const activeSummary = useMemo(
    () => dateSummaries.find((item) => item.dateISO === effectiveDateISO),
    [dateSummaries, effectiveDateISO]
  );

  const hasAnyAvailableInDay = visibleSlots.some((slot) => slot.isAvailable);
  const showIstSyncBadge = !isIndiaTimezone(timeZone);

  if (!isHydrated) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-6 text-center">
        <p className="font-serif text-base font-semibold text-ink">
          Loading open consultation slots…
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Timezone Bar */}
      <div className="temple-card-ivory gold-shimmer-border flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
            Step 02 • Date &amp; Fixed Time
          </p>
          <p className="mt-1 text-sm font-medium text-[#1E1B18]">
            All consultation hours follow IST (India Standard Time)
          </p>
          {showIstSyncBadge ? (
            <p className="mt-0.5 text-xs text-[#5C534A]">
              Primary slots in IST • Showing secondary local conversion below
            </p>
          ) : null}
        </div>

        <div className="w-full sm:w-auto sm:min-w-[260px]">
          <label htmlFor="booking-timezone-select" className="sr-only">
            Select your display timezone
          </label>
          <select
            id="booking-timezone-select"
            value={timeZone}
            onChange={(event) => {
              setTimeZone(event.target.value);
            }}
            className="min-h-[48px] w-full rounded-xl border border-[#CEBFA8] bg-[#FAF6F0] px-3.5 py-2 text-base font-medium text-[#1E1B18] focus:border-[#9E3B24] focus:outline-none"
          >
            {timezoneOptions.map((option) => (
              <option key={option.iana} value={option.iana}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 14-Day Horizontal Date Strip */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Select Date
          </h2>
          <span className="text-xs text-umber">Next 14 days (IST schedule)</span>
        </div>

        <div className="-mx-4 mt-3 overflow-x-auto px-4 pr-8 pb-2 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
          <div
            role="radiogroup"
            aria-label="Available consultation dates"
            className="flex snap-x snap-mandatory gap-2.5"
          >
            {dateSummaries.map((summary) => {
              const parts = getDateTileParts(summary.dateISO);
              const isSelected = summary.dateISO === effectiveDateISO;
              const isKatha =
                summary.isBlocked &&
                summary.blockedReason?.toLowerCase().includes("katha");

              let statusText = `${summary.availableCount} ${
                summary.availableCount === 1 ? "slot" : "slots"
              }`;
              if (summary.isBlocked) {
                statusText = isKatha ? "Katha" : "Closed";
              } else if (summary.availableCount === 0) {
                statusText = "Full";
              }

              return (
                <button
                  key={summary.dateISO}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectDate(summary.dateISO)}
                  className={`flex min-h-[84px] min-w-[78px] shrink-0 snap-start cursor-pointer flex-col items-center justify-between rounded-2xl border px-2.5 py-2.5 text-center transition-colors ${
                    isSelected
                      ? "border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                      : summary.isBlocked || summary.availableCount === 0
                        ? "border-border-subtle bg-parchment/55 text-umber hover:border-border-strong"
                        : "border-[#C59B27]/40 bg-[#FAF6F0] text-[#1E1B18] hover:border-[#9E3B24]"
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium uppercase tracking-wider ${
                      isSelected ? "text-ivory/85" : "text-umber"
                    }`}
                  >
                    {parts.weekday}
                  </span>

                  <span
                    className={`font-display text-2xl font-semibold leading-none ${
                      isSelected ? "text-ivory" : "text-ink"
                    }`}
                  >
                    {parts.day}
                  </span>

                  <span
                    className={`text-[11px] ${
                      isSelected ? "text-ivory/80" : "text-umber"
                    }`}
                  >
                    {parts.month}
                  </span>

                  <span
                    className={`mt-1 inline-flex items-center gap-1 text-[10px] font-semibold ${
                      isSelected
                        ? "text-marigold"
                        : summary.availableCount > 0 && !summary.isBlocked
                          ? "text-kumkum"
                          : "text-umber/80"
                    }`}
                  >
                    {summary.availableCount > 0 && !summary.isBlocked ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-marigold"
                      />
                    ) : null}
                    <span>{statusText}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grouped Time Slot Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Select Available Time
            </h2>
            {activeSummary ? (
              <p className="mt-0.5 text-xs font-medium text-umber">
                {activeSummary.dayLabel} (IST)
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isManualRefreshing}
            aria-label="Refresh available consultation slots"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-[#9E3B24] hover:text-[#9E3B24] disabled:cursor-wait disabled:opacity-70"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className={`h-3.5 w-3.5 text-[#9E3B24] ${
                isManualRefreshing ? "animate-spin" : ""
              }`}
            >
              <path
                d="M20 11A8 8 0 0 0 6.3 5.3L4 7.5M4 3.5V7.5H8M4 13A8 8 0 0 0 17.7 18.7L20 16.5M20 20.5V16.5H16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{isManualRefreshing ? "Refreshing…" : "Refresh Slots"}</span>
          </button>
        </div>

        {serverSlotError ? (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-kumkum bg-[#FDF2EE] px-4 py-3 text-xs leading-relaxed text-ink"
          >
            <p className="font-semibold text-kumkum">
              Live Slot Sync Unavailable ({serverSlotError})
            </p>
            <p className="mt-0.5 text-umber">
              Please click Refresh Slots or message our WhatsApp Seva Desk (+91
              63555 80770) before completing checkout.
            </p>
          </div>
        ) : null}

        {selectedSlot &&
        !isLoadingServerSlots &&
        dateResult.slots.some(
          (slot) => slot.slotId === selectedSlot.slotId && !slot.isAvailable
        ) ? (
          <div
            role="status"
            className="mt-3 rounded-xl border border-[#C59B27]/75 bg-[#FBF3DC] px-4 py-2.5 text-xs font-medium text-[#1E1B18]"
          >
            Your previously highlighted slot was just reserved. Please select
            another open time below.
          </div>
        ) : null}

        {isLoadingServerSlots ? (
          <div
            aria-busy="true"
            aria-label="Loading live consultation slots"
            className="mt-4 space-y-3"
          >
            <p className="text-xs font-medium text-umber">
              Checking live IST availability and sacred calendar holds…
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="flex h-[60px] animate-pulse flex-col items-center justify-center gap-1.5 rounded-xl border border-[#C59B27]/25 bg-parchment/70 px-3"
                >
                  <span className="h-3.5 w-16 rounded-full bg-[#D8CBB8]/80" />
                  <span className="h-2.5 w-20 rounded-full bg-[#D8CBB8]/60" />
                </div>
              ))}
            </div>
          </div>
        ) : dateResult.isBlocked ? (
          <div className="mt-4 rounded-2xl border border-border-subtle bg-parchment/75 p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kumkum">
              Schedule Notice
            </p>
            <p className="mt-2 font-display text-xl font-semibold text-ink">
              {dateResult.unavailableReason ?? "Unavailable on this date"}
            </p>
            <p className="mt-1.5 text-sm text-umber">
              Please select another open date for your consultation.
            </p>
            {nextAvailableDate &&
            nextAvailableDate.availableCount > 0 &&
            nextAvailableDate.dateISO !== effectiveDateISO ? (
              <button
                type="button"
                onClick={() => onSelectDate(nextAvailableDate.dateISO)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-kumkum bg-ivory px-5 py-2 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment"
              >
                <span>Jump to Next Available Date</span>
                <span aria-hidden="true">→</span>
              </button>
            ) : null}
          </div>
        ) : !hasAnyAvailableInDay ? (
          <div className="mt-4 rounded-2xl border border-border-subtle bg-parchment/75 p-6 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              No Open Slots Remaining on This Date
            </p>
            <p className="mt-1.5 text-sm text-umber">
              All consultation slots for this day are booked or past the
              2-hour advance notice window.
            </p>
            {nextAvailableDate &&
            nextAvailableDate.availableCount > 0 &&
            nextAvailableDate.dateISO !== effectiveDateISO ? (
              <button
                type="button"
                onClick={() => onSelectDate(nextAvailableDate.dateISO)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-kumkum bg-ivory px-5 py-2 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment"
              >
                <span>Jump to Next Available Date</span>
                <span aria-hidden="true">→</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 space-y-6">
            {(["Morning", "Afternoon", "Evening"] as const).map((period) => {
              const periodSlots = groupedSlots[period];
              if (periodSlots.length === 0) return null;

              return (
                <div key={period}>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-umber">
                    {period}
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {periodSlots.map((slot) => {
                      const isSelected =
                        selectedSlot?.slotId === slot.slotId;
                      const visitorStart = extractStartLabel(
                        slot.clientTimeLabel
                      );
                      const istStart = `${extractStartLabel(
                        slot.anchorTimeLabel
                      )} IST`;
                      const visitorTzCode =
                        slot.clientTimeLabel
                          .match(/\b(?:AM|PM)\s+(.+)$/i)?.[1]
                          ?.trim() ?? "";
                      const dayShiftTag =
                        slot.dayShiftLabel === "Next day"
                          ? " (+1d)"
                          : slot.dayShiftLabel === "Previous day"
                            ? " (-1d)"
                            : "";
                      const visitorConversionLabel = `Local: ${visitorStart}${
                        visitorTzCode ? ` ${visitorTzCode}` : ""
                      }${dayShiftTag}`;

                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          disabled={!slot.isAvailable}
                          aria-pressed={isSelected}
                          onClick={() => {
                            if (slot.isAvailable) {
                              onSelectSlot(slot);
                            }
                          }}
                          className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all sm:px-3 ${
                            !slot.isAvailable
                              ? "cursor-not-allowed border-border-subtle bg-parchment/70 text-umber/70"
                              : isSelected
                                ? "border-kumkum bg-kumkum text-ivory shadow-xs ring-2 ring-[#C59B27]/70"
                                : "border-[#C59B27]/35 bg-ivory text-ink hover:border-marigold"
                          }`}
                        >
                          <span className="text-sm font-semibold tabular-nums">
                            {istStart}
                          </span>

                          {!slot.isAvailable ? (
                            <span className="mt-0.5 text-[11px] font-medium text-umber">
                              Booked
                            </span>
                          ) : (
                            <span
                              className={`mt-0.5 text-[11px] tabular-nums ${
                                isSelected ? "text-ivory/85" : "text-umber"
                              }`}
                            >
                              {slot.isSameZone
                                ? "IST Confirmed"
                                : visitorConversionLabel}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
