"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { AdminMutationBanner } from "./AdminMutationBanner";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type {
  KathaEvent,
  KathaEventStatus,
  KathaLanguage,
  KathaOccasionType,
} from "@/lib/types";

const OCCASION_OPTIONS: ReadonlyArray<KathaOccasionType> = [
  "Shrimad Bhagwat Katha",
  "Shri Ram Katha",
  "Sacred Mahotsav",
  "Global NRI Satsang",
];

const LANGUAGE_OPTIONS: ReadonlyArray<KathaLanguage> = [
  "Gujarati & Hindi",
  "Gujarati",
  "Hindi",
];

const STATUS_OPTIONS: ReadonlyArray<{ id: KathaEventStatus; label: string }> = [
  { id: "upcoming", label: "Upcoming" },
  { id: "live-now", label: "Live Now" },
  { id: "completed", label: "Completed" },
];

const STATUS_ORDER: Record<KathaEventStatus, number> = {
  "live-now": 0,
  upcoming: 1,
  completed: 2,
};

const DEFAULT_YOUTUBE_URL = ACHARYA_PROFILE.socials.youtube;

interface KathaFormState {
  id: string | null;
  title: string;
  occasionType: KathaOccasionType;
  city: string;
  stateOrCountry: string;
  venueName: string;
  startDateISO: string;
  endDateISO: string;
  dailyTimingIST: string;
  language: KathaLanguage;
  hostCommittee: string;
  youtubeLiveUrl: string;
  status: KathaEventStatus;
  isPublished: boolean;
  autoBlockConsultationDates: boolean;
}

function createEmptyFormState(): KathaFormState {
  return {
    id: null,
    title: "",
    occasionType: "Shrimad Bhagwat Katha",
    city: "",
    stateOrCountry: "",
    venueName: "",
    startDateISO: "",
    endDateISO: "",
    dailyTimingIST: "3:00 PM – 6:30 PM IST",
    language: "Gujarati & Hindi",
    hostCommittee: "",
    youtubeLiveUrl: DEFAULT_YOUTUBE_URL,
    status: "upcoming",
    isPublished: true,
    autoBlockConsultationDates: true,
  };
}

function formatKathaDateRange(startDateISO: string, endDateISO: string): string {
  try {
    const startLabel = formatReadableDateInTimezone(
      istDateTimeToUtc(startDateISO, "12:00"),
      ANCHOR_TIMEZONE
    );
    if (!endDateISO || startDateISO === endDateISO) return startLabel;
    const endLabel = formatReadableDateInTimezone(
      istDateTimeToUtc(endDateISO, "12:00"),
      ANCHOR_TIMEZONE
    );
    return `${startLabel} – ${endLabel}`;
  } catch {
    return endDateISO && endDateISO !== startDateISO
      ? `${startDateISO} – ${endDateISO}`
      : startDateISO;
  }
}

export function KathaScheduleManager() {
  const {
    kathaEvents,
    blockedRanges,
    bookings,
    upsertKathaEvent,
    deleteKathaEvent,
    addBlockedRange,
  } = useAppStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formState, setFormState] = useState<KathaFormState>(() =>
    createEmptyFormState()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);

  const sortedEvents = useMemo(() => {
    return [...kathaEvents].sort((a, b) => {
      const rankDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (rankDiff !== 0) return rankDiff;
      if (a.status === "completed") {
        return b.startDateISO.localeCompare(a.startDateISO);
      }
      return a.startDateISO.localeCompare(b.startDateISO);
    });
  }, [kathaEvents]);

  const handleToggleAdd = () => {
    setFormError(null);
    setFeedbackMsg(null);
    if (isFormOpen && formState.id === null) {
      setIsFormOpen(false);
      return;
    }
    setFormState(createEmptyFormState());
    setIsFormOpen(true);
  };

  const handleEditEvent = (event: KathaEvent) => {
    setFormError(null);
    setFeedbackMsg(null);
    const isAlreadyBlocked = blockedRanges.some(
      (range) =>
        range.startDate <= event.startDateISO &&
        range.endDate >= event.endDateISO
    );
    setFormState({
      id: event.id,
      title: event.title,
      occasionType: event.occasionType,
      city: event.city,
      stateOrCountry: event.stateOrCountry,
      venueName: event.venueName,
      startDateISO: event.startDateISO,
      endDateISO: event.endDateISO,
      dailyTimingIST: event.dailyTimingIST,
      language: event.language,
      hostCommittee: event.hostCommittee ?? "",
      youtubeLiveUrl: event.youtubeLiveUrl || DEFAULT_YOUTUBE_URL,
      status: event.status,
      isPublished: event.isPublished,
      autoBlockConsultationDates: isAlreadyBlocked,
    });
    setIsFormOpen(true);
  };

  const handleCancelForm = () => {
    setIsFormOpen(false);
    setFormError(null);
    setFormState(createEmptyFormState());
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setActionError(null);
    setFeedbackMsg(null);

    const title = formState.title.trim();
    const city = formState.city.trim();
    const stateOrCountry = formState.stateOrCountry.trim();
    const venueName = formState.venueName.trim();
    const dailyTimingIST = formState.dailyTimingIST.trim();
    const startDateISO = formState.startDateISO;
    const endDateISO = formState.endDateISO;

    if (
      !title ||
      !city ||
      !stateOrCountry ||
      !venueName ||
      !startDateISO ||
      !endDateISO ||
      !dailyTimingIST
    ) {
      setFormError(
        "Please fill in title, venue, city, state/country, dates, and daily IST timing."
      );
      return;
    }

    if (endDateISO < startDateISO) {
      setFormError("End date cannot be earlier than start date.");
      return;
    }

    const nextEvent: KathaEvent = {
      id: formState.id ?? `katha-${Date.now().toString(36)}`,
      title,
      occasionType: formState.occasionType,
      city,
      stateOrCountry,
      venueName,
      startDateISO,
      endDateISO,
      dailyTimingIST,
      language: formState.language,
      hostCommittee: formState.hostCommittee.trim() || undefined,
      youtubeLiveUrl: formState.youtubeLiveUrl.trim() || DEFAULT_YOUTUBE_URL,
      status: formState.status,
      isPublished: formState.isPublished,
    };

    setIsSaving(true);
    const result = await upsertKathaEvent(nextEvent);
    if (!result.ok) {
      setIsSaving(false);
      setFormError(
        result.error ?? "Unable to save Katha announcement to Supabase."
      );
      return;
    }

    const isAlreadyBlocked = blockedRanges.some(
      (range) =>
        range.startDate <= nextEvent.startDateISO &&
        range.endDate >= nextEvent.endDateISO
    );

    let blockStatusNote = "";
    if (
      formState.autoBlockConsultationDates &&
      nextEvent.isPublished &&
      !isAlreadyBlocked
    ) {
      const reasonLabel = `${nextEvent.occasionType} — ${nextEvent.city}`;
      const blockResult = await addBlockedRange({
        title: reasonLabel,
        reasonType: "bhagwat_katha",
        startDate: nextEvent.startDateISO,
        endDate: nextEvent.endDateISO,
        anchorTimezone: ANCHOR_TIMEZONE,
        kathaLocation: `${nextEvent.city}, ${nextEvent.stateOrCountry}`,
        affectedServiceKinds: "all",
        isPublicOnCalendar: true,
        notes: `${reasonLabel} (${nextEvent.venueName})`,
      });
      if (!blockResult.ok) {
        setActionError(
          blockResult.error ??
            `Saved "${nextEvent.title}", but could not auto-block /book consultation dates.`
        );
      } else {
        blockStatusNote = " & auto-blocked consultation slots on /book";
      }
    }

    setIsSaving(false);
    setIsFormOpen(false);
    setFormState(createEmptyFormState());
    setFeedbackMsg(
      formState.id
        ? `Updated "${nextEvent.title}" in Katha Yatra Calendar${blockStatusNote}.`
        : `Published "${nextEvent.title}" to Katha Yatra Calendar${blockStatusNote}.`
    );
  };

  const handleDelete = async (event: KathaEvent) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyEventId(event.id);
    const result = await deleteKathaEvent(event.id);
    setBusyEventId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to remove "${event.title}" from Supabase.`
      );
      return;
    }
    if (formState.id === event.id) {
      setIsFormOpen(false);
      setFormState(createEmptyFormState());
    }
    setFeedbackMsg(`Removed "${event.title}" from Katha announcements.`);
  };

  const handleGoLive = async (targetEvent: KathaEvent) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyEventId(targetEvent.id);

    for (const existing of kathaEvents) {
      if (existing.id !== targetEvent.id && existing.status === "live-now") {
        const demoteResult = await upsertKathaEvent({
          ...existing,
          status: "upcoming",
        });
        if (!demoteResult.ok) {
          setBusyEventId(null);
          setActionError(
            demoteResult.error ??
              `Could not switch previous live Katha "${existing.title}".`
          );
          return;
        }
      }
    }

    const promoteResult = await upsertKathaEvent({
      ...targetEvent,
      status: "live-now",
      isPublished: true,
    });
    setBusyEventId(null);
    if (!promoteResult.ok) {
      setActionError(
        promoteResult.error ?? `Failed to mark "${targetEvent.title}" live.`
      );
      return;
    }
    setFeedbackMsg(
      `"${targetEvent.title}" is now LIVE ON SITE across the top broadcast ribbon.`
    );
  };

  const handleEndLive = async (targetEvent: KathaEvent) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyEventId(targetEvent.id);
    const result = await upsertKathaEvent({
      ...targetEvent,
      status: "completed",
    });
    setBusyEventId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to mark "${targetEvent.title}" completed.`
      );
      return;
    }
    setFeedbackMsg(
      `Ended live status for "${targetEvent.title}" and marked as Completed.`
    );
  };

  const handleBlockDatesForEvent = async (event: KathaEvent) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyEventId(event.id);
    const reasonLabel = `${event.occasionType} — ${event.city}`;
    const result = await addBlockedRange({
      title: reasonLabel,
      reasonType: "bhagwat_katha",
      startDate: event.startDateISO,
      endDate: event.endDateISO,
      anchorTimezone: ANCHOR_TIMEZONE,
      kathaLocation: `${event.city}, ${event.stateOrCountry}`,
      affectedServiceKinds: "all",
      isPublicOnCalendar: true,
      notes: reasonLabel,
    });
    setBusyEventId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Could not block dates for "${event.title}".`
      );
      return;
    }
    setFeedbackMsg(
      `Consultations blocked for "${event.title}" (${formatKathaDateRange(
        event.startDateISO,
        event.endDateISO
      )}).`
    );
  };

  return (
    <section
      aria-labelledby="katha-schedule-manager-heading"
      className="border border-border-subtle bg-[#FAF6F0] p-5 md:p-6 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-marigold">
            PUBLIC ANNOUNCEMENTS • NO TICKET FEES
          </p>
          <h2
            id="katha-schedule-manager-heading"
            className="mt-1 font-display text-xl font-semibold text-ink"
          >
            Public Katha &amp; Sacred Utsav Announcements
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-umber">
            Manage upcoming, live YouTube, and completed Shrimad Bhagwat Katha
            announcements displayed on the Home and Media pages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAdd}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
        >
          {isFormOpen && formState.id === null
            ? "Close Form"
            : "+ Add Katha Event"}
        </button>
      </div>

      <AdminMutationBanner
        successMessage={feedbackMsg}
        errorMessage={actionError}
        onDismissSuccess={() => setFeedbackMsg(null)}
        onDismissError={() => setActionError(null)}
      />

      {isFormOpen ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="border border-border-subtle bg-parchment/75 p-4 md:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <h3 className="font-display text-base font-semibold text-ink">
              {formState.id ? "Edit Katha Announcement" : "New Katha Announcement"}
            </h3>
            <button
              type="button"
              onClick={handleCancelForm}
              className="inline-flex min-h-[44px] items-center justify-center px-3 text-xs font-medium text-umber underline underline-offset-4 hover:text-ink"
            >
              Cancel
            </button>
          </div>

          {formError ? (
            <div
              role="alert"
              className="border border-kumkum/35 bg-kumkum/10 px-3.5 py-2.5 text-xs text-kumkum"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="katha-title"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Katha / Utsav Title *
              </label>
              <input
                id="katha-title"
                type="text"
                required
                value={formState.title}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Shrimad Bhagwat Saptah Gyan Yagna"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-occasion"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Occasion Type *
              </label>
              <select
                id="katha-occasion"
                value={formState.occasionType}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    occasionType: e.target.value as KathaOccasionType,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              >
                {OCCASION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="katha-language"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Language *
              </label>
              <select
                id="katha-language"
                value={formState.language}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    language: e.target.value as KathaLanguage,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="katha-city"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                City *
              </label>
              <input
                id="katha-city"
                type="text"
                required
                value={formState.city}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, city: e.target.value }))
                }
                placeholder="e.g., Surat"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-state-country"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                State / Country *
              </label>
              <input
                id="katha-state-country"
                type="text"
                required
                value={formState.stateOrCountry}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    stateOrCountry: e.target.value,
                  }))
                }
                placeholder="e.g., Gujarat, India"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="katha-venue"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Venue / Mandir / Katha Ground *
              </label>
              <input
                id="katha-venue"
                type="text"
                required
                value={formState.venueName}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    venueName: e.target.value,
                  }))
                }
                placeholder="e.g., Shri Dwarkadhish Dham Sanskar Bhavan, Adajan"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-start-date"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Start Date *
              </label>
              <input
                id="katha-start-date"
                type="date"
                required
                value={formState.startDateISO}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    startDateISO: e.target.value,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-end-date"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                End Date *
              </label>
              <input
                id="katha-end-date"
                type="date"
                required
                value={formState.endDateISO}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    endDateISO: e.target.value,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-timing"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Daily Timing (IST) *
              </label>
              <input
                id="katha-timing"
                type="text"
                required
                value={formState.dailyTimingIST}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    dailyTimingIST: e.target.value,
                  }))
                }
                placeholder="e.g., 3:00 PM – 6:30 PM IST"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-status"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Event Status *
              </label>
              <select
                id="katha-status"
                value={formState.status}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    status: e.target.value as KathaEventStatus,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="katha-host"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Host Committee (Optional)
              </label>
              <input
                id="katha-host"
                type="text"
                value={formState.hostCommittee}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    hostCommittee: e.target.value,
                  }))
                }
                placeholder="e.g., Shree Radhe Krishna Parivar"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="katha-youtube"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                YouTube Live URL (Optional)
              </label>
              <input
                id="katha-youtube"
                type="url"
                value={formState.youtubeLiveUrl}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    youtubeLiveUrl: e.target.value,
                  }))
                }
                placeholder={DEFAULT_YOUTUBE_URL}
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2">
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={formState.isPublished}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      isPublished: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-kumkum"
                />
                <span>
                  Publish to Katha Yatra Calendar (Home,{" "}
                  <span className="font-mono text-xs">/services</span> &amp;{" "}
                  <span className="font-mono text-xs">/katha</span>)
                </span>
              </label>

              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2.5 text-xs font-medium text-umber sm:text-sm">
                <input
                  type="checkbox"
                  checked={formState.autoBlockConsultationDates}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      autoBlockConsultationDates: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-kumkum"
                />
                <span>
                  Auto-block{" "}
                  <span className="font-mono text-xs text-ink">/book</span>{" "}
                  consultation slots for these Katha dates
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCancelForm}
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink hover:border-marigold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory hover:bg-[#611515] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <span
                    aria-hidden="true"
                    className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-ivory/35 border-t-ivory"
                  />
                ) : null}
                {isSaving
                  ? "Saving..."
                  : formState.id
                    ? "Save & Sync Katha"
                    : "Publish to Katha Yatra Calendar"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {sortedEvents.length === 0 ? (
        <div className="border border-dashed border-border-subtle bg-parchment/50 p-6 text-center text-sm text-umber">
          No Katha announcements configured yet. Use{" "}
          <span className="font-semibold text-ink">+ Add Katha Event</span>{" "}
          above to share upcoming Saptah dates.
        </div>
      ) : (
        <ul className="space-y-3">
          {sortedEvents.map((event) => {
            const statusClasses =
              event.status === "live-now"
                ? "border-kumkum bg-kumkum text-ivory"
                : event.status === "upcoming"
                  ? "border-marigold/60 bg-parchment text-[#7A5012]"
                  : "border-border-subtle bg-parchment/60 text-umber";

            const statusLabel =
              event.status === "live-now"
                ? "Live Now"
                : event.status === "upcoming"
                  ? "Upcoming"
                  : "Completed";

            const isActiveEvent =
              event.status === "upcoming" || event.status === "live-now";

            const isCoveredByBlock = blockedRanges.some(
              (range) =>
                !range.partialDayWindow &&
                range.startDate <= event.startDateISO &&
                range.endDate >= event.endDateISO
            );

            const conflictingConfirmedCount = isActiveEvent
              ? bookings.filter(
                  (booking) =>
                    booking.serviceKind === "consultation" &&
                    booking.status === "confirmed" &&
                    booking.slot.dateAnchor >= event.startDateISO &&
                    booking.slot.dateAnchor <= event.endDateISO
                ).length
              : 0;

            return (
              <li
                key={event.id}
                className="flex flex-col gap-4 border border-border-subtle bg-parchment/55 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${statusClasses}`}
                    >
                      {statusLabel}
                    </span>
                    <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-umber">
                      {event.occasionType}
                    </span>
                    <span
                      className={`border px-2.5 py-0.5 text-[11px] font-medium ${
                        event.isPublished
                          ? "border-[#2D6A4F]/30 bg-[#2D6A4F]/10 text-[#1B4332]"
                          : "border-border-subtle bg-[#FAF6F0] text-umber"
                      }`}
                    >
                      {event.isPublished ? "Published" : "Hidden Draft"}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-ink">
                    {event.title}
                  </h3>

                  <p className="text-xs leading-relaxed text-umber sm:text-sm">
                    <span className="font-medium text-ink">
                      {formatKathaDateRange(
                        event.startDateISO,
                        event.endDateISO
                      )}
                    </span>{" "}
                    • {event.dailyTimingIST} • {event.language}
                  </p>

                  <p className="text-xs text-umber">
                    {event.venueName} — {event.city}, {event.stateOrCountry}
                  </p>

                  {event.hostCommittee ? (
                    <p className="text-xs text-umber">
                      Host: {event.hostCommittee}
                    </p>
                  ) : null}

                  {isActiveEvent ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1.5">
                      {isCoveredByBlock ? (
                        <span className="inline-flex items-center border border-[#C88A2B] bg-[#F3ECE1] px-2.5 py-1 text-xs font-medium text-ink">
                          Consultations Blocked for Katha Yatra
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleBlockDatesForEvent(event)}
                          disabled={busyEventId === event.id}
                          className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum hover:text-ivory disabled:opacity-50"
                        >
                          {busyEventId === event.id
                            ? "Updating..."
                            : "Block Consultation Slots for Dates"}
                        </button>
                      )}
                    </div>
                  ) : null}

                  {conflictingConfirmedCount > 0 ? (
                    <p className="border border-kumkum/35 bg-[#FAF6F0] px-3 py-1.5 text-xs font-medium text-kumkum">
                      {conflictingConfirmedCount} confirmed consultation(s) fall
                      within these Katha dates — please coordinate a
                      reschedule with those devotees.
                    </p>
                  ) : null}

                  {/* Quick Live Broadcast Toggle */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {event.status === "live-now" ? (
                      <>
                        <span className="inline-flex min-h-[44px] items-center border border-[#7A1C1C] bg-[#7A1C1C] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF6F0]">
                          LIVE NOW ON SITE
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleEndLive(event)}
                          disabled={busyEventId === event.id}
                          className="inline-flex min-h-[44px] items-center justify-center border border-border-strong bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum disabled:opacity-50"
                        >
                          {busyEventId === event.id
                            ? "Updating..."
                            : "End Live / Mark Completed"}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleGoLive(event)}
                        disabled={busyEventId === event.id}
                        className="inline-flex min-h-[44px] items-center justify-center border border-[#C88A2B] bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-[#F3ECE1] hover:text-kumkum disabled:opacity-50"
                      >
                        {busyEventId === event.id
                          ? "Updating..."
                          : "Go Live on Site"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditEvent(event)}
                    disabled={busyEventId === event.id}
                    className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(event)}
                    disabled={busyEventId === event.id}
                    className="inline-flex min-h-[44px] items-center justify-center border border-kumkum/30 bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum/10 disabled:opacity-50"
                  >
                    {busyEventId === event.id ? "Working..." : "Delete"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
