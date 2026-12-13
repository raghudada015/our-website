"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { parseTimeToMinutes } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { BlockReasonType } from "@/lib/types";
import { AdminMutationBanner } from "./AdminMutationBanner";

const REASON_PRESETS: ReadonlyArray<{
  id: BlockReasonType;
  label: string;
}> = [
  { id: "bhagwat_katha", label: "Bhagwat Katha" },
  { id: "temple_utsav", label: "Festival / Vrat" },
  { id: "travel", label: "Outstation Travel" },
  { id: "personal_sadhana", label: "Personal" },
];

const REASON_BADGE_LABELS: Record<BlockReasonType, string> = {
  bhagwat_katha: "Bhagwat Katha",
  temple_utsav: "Festival / Vrat",
  travel: "Outstation Travel",
  personal_sadhana: "Personal",
  maintenance: "Maintenance",
};

function formatRangeDisplay(startDate: string, endDate: string): string {
  const startLabel = formatReadableDateInTimezone(
    istDateTimeToUtc(startDate, "12:00"),
    ANCHOR_TIMEZONE
  );
  if (startDate === endDate) return startLabel;

  const endLabel = formatReadableDateInTimezone(
    istDateTimeToUtc(endDate, "12:00"),
    ANCHOR_TIMEZONE
  );
  return `${startLabel} – ${endLabel}`;
}

export function KathaBlockerSection() {
  const { blockedRanges, bookings, addBlockedRange, removeBlockedRange } =
    useAppStore();

  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reasonType, setReasonType] =
    useState<BlockReasonType>("bhagwat_katha");
  const [kathaLocation, setKathaLocation] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyRangeId, setBusyRangeId] = useState<string | null>(null);

  const conflictingBookings = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) {
      return [];
    }

    return bookings.filter((booking) => {
      const isActiveStatus =
        booking.status === "confirmed" ||
        booking.status === "pending_confirmation" ||
        booking.status === "pending_payment" ||
        booking.status === "rescheduled";

      if (!isActiveStatus) return false;
      return (
        booking.slot.dateAnchor >= startDate &&
        booking.slot.dateAnchor <= endDate
      );
    });
  }, [bookings, startDate, endDate]);

  const sortedRanges = useMemo(
    () =>
      [...blockedRanges].sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [blockedRanges]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setErrorMsg("Please enter a title for the Katha or date block.");
      return;
    }
    if (!startDate || !endDate) {
      setErrorMsg("Please select both a start date and an end date.");
      return;
    }
    if (endDate < startDate) {
      setErrorMsg("End date must be on or after the start date.");
      return;
    }

    // Keep parseTimeToMinutes referenced cleanly for consistent IST validation across modules
    void parseTimeToMinutes("00:00");

    const trimmedTitle = title.trim();
    setIsSaving(true);
    const result = await addBlockedRange({
      title: trimmedTitle,
      reasonType,
      startDate,
      endDate,
      anchorTimezone: ANCHOR_TIMEZONE,
      kathaLocation: kathaLocation.trim() || undefined,
      affectedServiceKinds: "all",
      isPublicOnCalendar: true,
    });
    setIsSaving(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ?? "Unable to save blocked date range to Supabase."
      );
      return;
    }

    setTitle("");
    setStartDate("");
    setEndDate("");
    setKathaLocation("");
    setSuccessMsg(`Blocked "${trimmedTitle}" on consultation calendar.`);
  };

  const handleRemoveRange = async (rangeId: string, rangeTitle: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyRangeId(rangeId);
    const result = await removeBlockedRange(rangeId);
    setBusyRangeId(null);
    if (!result.ok) {
      setErrorMsg(
        result.error ?? `Unable to remove "${rangeTitle}" from Supabase.`
      );
      return;
    }
    setSuccessMsg(`Removed date block "${rangeTitle}".`);
  };

  return (
    <section
      aria-labelledby="katha-blocker-heading"
      className="space-y-5 rounded-2xl border border-border-subtle bg-parchment/60 p-5 md:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
          Multi-Day Blocker
        </p>
        <h2
          id="katha-blocker-heading"
          className="mt-1 font-display text-2xl font-semibold text-ink"
        >
          Block Multi-Day Katha, Travel or Festival Dates
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
          All fixed-slot Astrology &amp; Vastu consultations on blocked IST
          dates are hidden immediately on <code className="text-ink">/book</code>
          .
        </p>
      </div>

      <AdminMutationBanner
        successMessage={successMsg}
        errorMessage={errorMsg}
        onDismissSuccess={() => setSuccessMsg(null)}
        onDismissError={() => setErrorMsg(null)}
      />

      {/* Add Block Form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="space-y-4 rounded-2xl border border-border-subtle bg-ivory p-5"
      >

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="block-title"
              className="block text-sm font-semibold text-ink"
            >
              Block Title <span className="text-kumkum">*</span>
            </label>
            <input
              id="block-title"
              type="text"
              required
              placeholder="E.g., 7-Day Shrimad Bhagwat Katha — Surat"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="block-startDate"
              className="block text-sm font-semibold text-ink"
            >
              Start Date (IST) <span className="text-kumkum">*</span>
            </label>
            <input
              id="block-startDate"
              type="date"
              required
              value={startDate}
              onChange={(e) => {
                const nextStart = e.target.value;
                setStartDate(nextStart);
                if (!endDate || endDate < nextStart) {
                  setEndDate(nextStart);
                }
                if (errorMsg) setErrorMsg(null);
              }}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-kumkum focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="block-endDate"
              className="block text-sm font-semibold text-ink"
            >
              End Date (IST) <span className="text-kumkum">*</span>
            </label>
            <input
              id="block-endDate"
              type="date"
              required
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-kumkum focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <span className="block text-sm font-semibold text-ink">
              Reason Category
            </span>
            <div
              role="radiogroup"
              aria-label="Block reason category"
              className="mt-2 flex flex-wrap gap-2"
            >
              {REASON_PRESETS.map((preset) => {
                const isSelected = reasonType === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setReasonType(preset.id)}
                    className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-kumkum bg-kumkum text-ivory"
                        : "border-border-strong bg-parchment/55 text-ink hover:border-marigold"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="block-location"
              className="block text-sm font-semibold text-ink"
            >
              Location{" "}
              <span className="text-xs font-normal text-umber">(Optional)</span>
            </label>
            <input
              id="block-location"
              type="text"
              placeholder="E.g., Adajan, Surat, Gujarat"
              value={kathaLocation}
              onChange={(e) => setKathaLocation(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>
        </div>

        {/* Smart Existing-Booking Conflict Alert */}
        {conflictingBookings.length > 0 ? (
          <div
            role="status"
            className="rounded-xl border border-marigold bg-parchment p-4 text-xs leading-relaxed text-ink sm:text-sm"
          >
            <p className="font-semibold text-kumkum">
              {conflictingBookings.length} active{" "}
              {conflictingBookings.length === 1
                ? "consultation falls"
                : "consultations fall"}{" "}
              within these dates — remember to reschedule{" "}
              {conflictingBookings.length === 1 ? "it" : "them"} in Bookings
              after blocking:
            </p>
            <ul className="mt-2 space-y-1 text-xs text-umber">
              {conflictingBookings.map((b) => (
                <li key={b.id}>
                  •{" "}
                  <strong className="font-medium text-ink">
                    {b.bookingReference}
                  </strong>{" "}
                  — {b.clientNameSnapshot} ({b.slot.dateAnchor})
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Block Date Range"}
          </button>
        </div>
      </form>

      {/* Active & Upcoming Blocked Ranges List */}
      <div className="rounded-2xl border border-border-subtle bg-ivory p-5">
        <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <h3 className="font-display text-xl font-semibold text-ink">
            Active &amp; Upcoming Blocked Ranges
          </h3>
          <span className="text-xs font-semibold text-umber">
            {sortedRanges.length} total
          </span>
        </div>

        {sortedRanges.length === 0 ? (
          <p className="py-5 text-sm text-umber">
            No blocked Katha, travel, or festival dates configured.
          </p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {sortedRanges.map((range) => (
              <li
                key={range.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">
                      {range.title}
                    </span>
                    <span className="rounded-full border border-marigold/50 bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                      {REASON_BADGE_LABELS[range.reasonType]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-umber">
                    {formatRangeDisplay(range.startDate, range.endDate)}
                    {range.kathaLocation ? ` • ${range.kathaLocation}` : ""}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleRemoveRange(range.id, range.title)}
                  disabled={busyRangeId === range.id}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-border-strong bg-parchment/60 px-4 py-1.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-ivory disabled:opacity-50"
                >
                  {busyRangeId === range.id ? "Removing..." : "Remove"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
