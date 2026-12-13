"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { parseTimeToMinutes } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { TimeWindow } from "@/lib/types";
import { AdminMutationBanner } from "./AdminMutationBanner";

export function DateOverridesSection() {
  const { overrides, upsertDateOverride, removeDateOverride } = useAppStore();

  const [dateISO, setDateISO] = useState("");
  const [isFullDayClosed, setIsFullDayClosed] = useState(true);
  const [customWindows, setCustomWindows] = useState<TimeWindow[]>([
    { startTime: "17:00", endTime: "21:00" },
  ]);
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyDateISO, setBusyDateISO] = useState<string | null>(null);

  const sortedOverrides = useMemo(
    () => [...overrides].sort((a, b) => a.date.localeCompare(b.date)),
    [overrides]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    setErrorMsg(null);
    setSavedMsg(null);

    if (!dateISO) {
      setErrorMsg("Please select an IST date to override.");
      return;
    }

    if (!isFullDayClosed) {
      if (customWindows.length === 0) {
        setErrorMsg("Add at least one custom IST window.");
        return;
      }

      for (let i = 0; i < customWindows.length; i += 1) {
        const win = customWindows[i];
        try {
          if (
            parseTimeToMinutes(win.endTime) <= parseTimeToMinutes(win.startTime)
          ) {
            setErrorMsg(
              `Custom Window ${i + 1}: End time must be later than start time.`
            );
            return;
          }
        } catch {
          setErrorMsg(`Custom Window ${i + 1}: Enter valid HH:mm IST times.`);
          return;
        }
      }
    }

    setIsSaving(true);
    const result = await upsertDateOverride({
      id: `ovr-${dateISO}`,
      date: dateISO,
      anchorTimezone: ANCHOR_TIMEZONE,
      reason:
        reason.trim() ||
        (isFullDayClosed
          ? "Single-date desk closure"
          : "Custom IST consultation hours"),
      isUnavailable: isFullDayClosed,
      customWindows: isFullDayClosed ? undefined : customWindows,
    });
    setIsSaving(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ?? "Unable to save date override to Supabase. Retry."
      );
      return;
    }

    const savedDateLabel = dateISO;
    setDateISO("");
    setReason("");
    setSavedMsg(`Date override for ${savedDateLabel} saved.`);
  };

  const handleRemoveOverride = async (targetDateISO: string) => {
    setErrorMsg(null);
    setSavedMsg(null);
    setBusyDateISO(targetDateISO);
    const result = await removeDateOverride(targetDateISO);
    setBusyDateISO(null);
    if (!result.ok) {
      setErrorMsg(
        result.error ?? `Unable to remove date override for ${targetDateISO}.`
      );
      return;
    }
    setSavedMsg(`Removed override for ${targetDateISO}.`);
  };

  return (
    <section
      aria-labelledby="date-overrides-heading"
      className="space-y-5 rounded-2xl border border-border-subtle bg-parchment/60 p-5 md:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
          Single-Date Adjustments
        </p>
        <h2
          id="date-overrides-heading"
          className="mt-1 font-display text-2xl font-semibold text-ink"
        >
          Specific Date Overrides
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
          Override a single IST date — close a morning for a Pooja, or open
          extra evening hours on a weekend.
        </p>
      </div>

      <AdminMutationBanner
        successMessage={savedMsg}
        errorMessage={errorMsg}
        onDismissSuccess={() => setSavedMsg(null)}
        onDismissError={() => setErrorMsg(null)}
      />

      {/* Add / Update Override Form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="space-y-4 rounded-2xl border border-border-subtle bg-ivory p-5"
      >

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="override-date"
              className="block text-sm font-semibold text-ink"
            >
              Date (IST) <span className="text-kumkum">*</span>
            </label>
            <input
              id="override-date"
              type="date"
              required
              value={dateISO}
              onChange={(e) => {
                setDateISO(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-kumkum focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="override-reason"
              className="block text-sm font-semibold text-ink"
            >
              Note / Reason{" "}
              <span className="text-xs font-normal text-umber">(Optional)</span>
            </label>
            <input
              id="override-reason"
              type="text"
              placeholder="E.g., Ekadashi — Evening Slots Only"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="block text-sm font-semibold text-ink">
            Override Mode
          </span>
          <div
            role="radiogroup"
            aria-label="Date override mode"
            className="mt-2 flex flex-wrap gap-2.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={isFullDayClosed}
              onClick={() => {
                setIsFullDayClosed(true);
                setErrorMsg(null);
              }}
              className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                isFullDayClosed
                  ? "border-kumkum bg-kumkum text-ivory"
                  : "border-border-strong bg-parchment/55 text-ink hover:border-marigold"
              }`}
            >
              Full Day Closed
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={!isFullDayClosed}
              onClick={() => {
                setIsFullDayClosed(false);
                setErrorMsg(null);
              }}
              className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                !isFullDayClosed
                  ? "border-kumkum bg-kumkum text-ivory"
                  : "border-border-strong bg-parchment/55 text-ink hover:border-marigold"
              }`}
            >
              Custom IST Window(s)
            </button>
          </div>
        </div>

        {!isFullDayClosed ? (
          <div className="space-y-2.5 rounded-xl border border-border-subtle bg-parchment/45 p-4">
            {customWindows.map((win, index) => (
              <div
                key={`ovr-win-${index}`}
                className="flex flex-wrap items-center gap-2.5"
              >
                <input
                  type="time"
                  aria-label={`Custom window ${index + 1} start IST`}
                  value={win.startTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomWindows((prev) =>
                      prev.map((item, idx) =>
                        idx === index ? { ...item, startTime: val } : item
                      )
                    );
                  }}
                  className="min-h-[44px] rounded-xl border border-border-strong bg-ivory px-3 py-1.5 text-base text-ink focus:border-kumkum focus:outline-none"
                />
                <span className="text-xs font-medium text-umber">to</span>
                <input
                  type="time"
                  aria-label={`Custom window ${index + 1} end IST`}
                  value={win.endTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomWindows((prev) =>
                      prev.map((item, idx) =>
                        idx === index ? { ...item, endTime: val } : item
                      )
                    );
                  }}
                  className="min-h-[44px] rounded-xl border border-border-strong bg-ivory px-3 py-1.5 text-base text-ink focus:border-kumkum focus:outline-none"
                />
                <span className="text-xs font-medium text-umber">IST</span>

                {customWindows.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCustomWindows((prev) =>
                        prev.filter((_, idx) => idx !== index)
                      )
                    }
                    className="min-h-[44px] rounded-full border border-border-subtle bg-ivory px-3 py-1 text-xs font-semibold text-kumkum"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setCustomWindows((prev) => [
                  ...prev,
                  { startTime: "09:00", endTime: "12:00" },
                ])
              }
              className="inline-flex min-h-[44px] items-center rounded-full border border-border-subtle bg-ivory px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
            >
              + Add Window
            </button>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            {isSaving ? "Saving..." : "Save Override"}
          </button>
        </div>
      </form>

      {/* Saved Single-Date Overrides List */}
      <div className="rounded-2xl border border-border-subtle bg-ivory p-5">
        <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <h3 className="font-display text-xl font-semibold text-ink">
            Saved Date Overrides
          </h3>
          <span className="text-xs font-semibold text-umber">
            {sortedOverrides.length} active
          </span>
        </div>

        {sortedOverrides.length === 0 ? (
          <p className="py-5 text-sm text-umber">
            No single-date overrides added.
          </p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {sortedOverrides.map((override) => {
              const dateLabel = formatReadableDateInTimezone(
                istDateTimeToUtc(override.date, "12:00"),
                ANCHOR_TIMEZONE
              );

              return (
                <li
                  key={override.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">
                        {dateLabel}
                      </span>
                      <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                        {override.isUnavailable
                          ? "Full Day Closed"
                          : (override.customWindows ?? [])
                              .map((w) => `${w.startTime}–${w.endTime} IST`)
                              .join(", ")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-umber">
                      {override.reason}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleRemoveOverride(override.date)}
                    disabled={busyDateISO === override.date}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-border-strong bg-parchment/60 px-4 py-1.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-ivory disabled:opacity-50"
                  >
                    {busyDateISO === override.date ? "Removing..." : "Remove"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
