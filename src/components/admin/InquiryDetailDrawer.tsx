"use client";

import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  buildInquiryFollowUpWhatsAppUrl,
  buildInquiryMuhuratWhatsAppUrl,
} from "@/lib/deskWhatsapp";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  KathaLanguage,
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

interface InquiryDetailDrawerProps {
  inquiryId: string | null;
  onClose: () => void;
  onJumpToCalendar?: () => void;
}

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General",
};

const STATUS_OPTIONS: ReadonlyArray<{
  id: ServiceInquiryStatus;
  label: string;
}> = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "finalized", label: "Finalized" },
  { id: "archived", label: "Archived" },
];

const STATUS_LABELS: Record<ServiceInquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  finalized: "Finalized",
  archived: "Archived",
};

function InquiryDrawerBody({
  inquiry,
  onClose,
  onJumpToCalendar,
}: {
  inquiry: ServiceInquiry;
  onClose: () => void;
  onJumpToCalendar?: () => void;
}) {
  const { updateInquiryStatus, updateInquiryCoordination, decideInquirySchedule } =
    useAppStore();

  const [statusDraft, setStatusDraft] = useState<ServiceInquiryStatus>(
    inquiry.status
  );
  const [notesDraft, setNotesDraft] = useState(inquiry.adminNotes ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  const [muhuratDraft, setMuhuratDraft] = useState(
    inquiry.confirmedMuhuratLabel ?? ""
  );
  const [streamUrlDraft, setStreamUrlDraft] = useState(
    inquiry.ceremonyStreamUrl ?? ""
  );
  const [guidanceDraft, setGuidanceDraft] = useState(
    inquiry.devoteeGuidanceNote ?? ""
  );
  const [coordFeedback, setCoordFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSavingCoord, setIsSavingCoord] = useState(false);

  const [decisionStartDate, setDecisionStartDate] = useState(
    inquiry.decidedStartDateISO || "2026-12-20"
  );
  const [decisionEndDate, setDecisionEndDate] = useState(
    inquiry.decidedEndDateISO || inquiry.decidedStartDateISO || "2026-12-20"
  );
  const [decisionMode, setDecisionMode] = useState<"all-day" | "timed">(
    inquiry.intent === "katha" ? "all-day" : "timed"
  );
  const [decisionStartTime, setDecisionStartTime] = useState("09:30");
  const [decisionEndTime, setDecisionEndTime] = useState("12:30");
  const [decisionTitle, setDecisionTitle] = useState(
    `${inquiry.serviceTitle || INTENT_LABELS[inquiry.intent]} — ${inquiry.fullName}`
  );
  const [publishPublicKatha, setPublishPublicKatha] = useState(false);
  const [decisionVenue, setDecisionVenue] = useState(
    `${inquiry.city}, ${inquiry.country}`
  );
  const [decisionLanguage, setDecisionLanguage] =
    useState<KathaLanguage>("Gujarati & Hindi");
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);
  const [decisionFeedback, setDecisionFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useDrawerBehavior(true, onClose);

  const submittedDate = formatReadableDateInTimezone(
    new Date(inquiry.createdAt),
    ANCHOR_TIMEZONE
  );

  const offeringLabel =
    inquiry.serviceTitle || INTENT_LABELS[inquiry.intent];

  const whatsappHref = buildInquiryFollowUpWhatsAppUrl({ inquiry });
  const muhuratWhatsappHref = buildInquiryMuhuratWhatsAppUrl({ inquiry });

  const parsedNoteSegments = inquiry.familyGotraOrNotes
    .split("|")
    .map((segment) => segment.trim())
    .filter(Boolean);

  const handleSave = () => {
    updateInquiryStatus(inquiry.id, statusDraft, notesDraft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSaveCoordination = async () => {
    setCoordFeedback(null);

    const muhuratClean = muhuratDraft.trim();
    const guidanceClean = guidanceDraft.trim();
    const streamClean = streamUrlDraft.trim();

    if (muhuratClean.length > 180) {
      setCoordFeedback({
        type: "error",
        text: "Finalized Muhurat must be 180 characters or fewer.",
      });
      return;
    }

    if (guidanceClean.length > 1500) {
      setCoordFeedback({
        type: "error",
        text: "Family Samagri & Preparation Guidance must be 1,500 characters or fewer.",
      });
      return;
    }

    if (streamClean !== "") {
      if (streamClean.length > 300 || !streamClean.startsWith("https://")) {
        setCoordFeedback({
          type: "error",
          text: "Live E-Pooja / Satsang URL must start with https:// and be 300 characters or fewer.",
        });
        return;
      }
      try {
        const parsed = new URL(streamClean);
        if (parsed.protocol !== "https:") {
          setCoordFeedback({
            type: "error",
            text: "Live E-Pooja / Satsang URL must use https://.",
          });
          return;
        }
      } catch {
        setCoordFeedback({
          type: "error",
          text: "Please enter a valid https:// link or leave blank.",
        });
        return;
      }
    }

    setIsSavingCoord(true);
    const ok = await updateInquiryCoordination(inquiry.id, {
      confirmedMuhuratLabel: muhuratClean,
      devoteeGuidanceNote: guidanceClean,
      ceremonyStreamUrl: streamClean,
    });
    setIsSavingCoord(false);

    if (!ok) {
      setCoordFeedback({
        type: "error",
        text: "Unable to save ceremony details. Check inputs and desk session.",
      });
      return;
    }

    setMuhuratDraft(muhuratClean);
    setGuidanceDraft(guidanceClean);
    setStreamUrlDraft(streamClean);
    setCoordFeedback({
      type: "success",
      text: "Ceremony details saved ✓",
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <button
        type="button"
        aria-label="Close inquiry details"
        onClick={onClose}
        className="fixed inset-0 bg-ink/40"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-subtle bg-ivory">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border-subtle bg-parchment/90 px-5 py-4 backdrop-blur-md">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold tracking-wider text-kumkum">
                {inquiry.inquiryReference}
              </span>
              <span className="rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                {INTENT_LABELS[inquiry.intent]}
              </span>
              <span className="rounded-full border border-marigold/60 bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                {STATUS_LABELS[inquiry.status]}
              </span>
            </div>
            <h2
              id="inquiry-drawer-title"
              className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl"
            >
              {inquiry.fullName}
            </h2>
            <p className="mt-0.5 text-xs text-umber">
              Submitted {submittedDate} (IST)
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry details drawer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
          >
            Close
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Devotee & Contact Card */}
          <section className="rounded-2xl border border-border-subtle bg-parchment p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              Devotee Contact
            </p>

            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-umber">Full Name</dt>
                <dd className="text-right font-semibold text-ink">
                  {inquiry.fullName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-umber">WhatsApp / Phone</dt>
                <dd className="text-right font-medium text-ink">
                  {inquiry.phoneWhatsApp}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-umber">Email</dt>
                <dd className="text-right font-medium text-ink">
                  {inquiry.email}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-umber">City &amp; Country</dt>
                <dd className="text-right font-medium text-ink">
                  {inquiry.city}
                  {inquiry.country && inquiry.country !== inquiry.city
                    ? `, ${inquiry.country}`
                    : ""}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2.5">
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-5 py-2 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                >
                  <span>Connect on WhatsApp</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <p className="border border-border-subtle bg-ivory px-3 py-2 text-center text-xs text-umber">
                  Valid WhatsApp phone number not provided.
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${inquiry.phoneWhatsApp}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-3 py-2 text-xs font-semibold text-ink hover:border-marigold"
                >
                  Call Devotee
                </a>
                <a
                  href={`mailto:${inquiry.email}?subject=${encodeURIComponent(
                    `Radhe Radhe — Regarding Your Inquiry (${inquiry.inquiryReference})`
                  )}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-3 py-2 text-xs font-semibold text-ink hover:border-marigold"
                >
                  Email
                </a>
              </div>
            </div>
          </section>

          {/* Ritual / Event Requirements Card */}
          <section className="space-y-3 rounded-2xl border border-border-subtle bg-ivory p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
              Ritual / Event Requirements
            </p>

            <div>
              <p className="text-xs text-umber">Requested Offering / Format</p>
              <p className="mt-0.5 font-display text-lg font-semibold text-ink">
                {offeringLabel}
              </p>
            </div>

            {inquiry.preferredDateOrMonth ? (
              <div className="border-t border-border-subtle pt-3">
                <p className="text-xs text-umber">Preferred Date / Month</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {inquiry.preferredDateOrMonth}
                </p>
              </div>
            ) : null}

            <div className="border-t border-border-subtle pt-3">
              <p className="text-xs text-umber">
                Gotra, Samagri &amp; Family Notes
              </p>
              <div className="mt-1.5 space-y-1.5 text-sm leading-relaxed text-ink">
                {parsedNoteSegments.map((segment, idx) => (
                  <p key={`${idx}-${segment.slice(0, 16)}`}>{segment}</p>
                ))}
              </div>
            </div>
          </section>

          {/* Pipeline Status & Desk Finalization Notes */}
          <section className="rounded-2xl border border-border-subtle bg-parchment/55 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              Pipeline Status &amp; Finalization
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STATUS_OPTIONS.map((opt) => {
                const isSelected = statusDraft === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setStatusDraft(opt.id);
                      if (savedNotice) setSavedNotice(false);
                    }}
                    className={`min-h-[44px] rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-kumkum bg-kumkum text-ivory"
                        : "border-border-strong bg-ivory text-ink hover:border-marigold"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <label
                htmlFor="inquiry-desk-notes"
                className="block text-sm font-semibold text-ink"
              >
                Desk Notes (Finalized Muhurat, Samagri Plan &amp; Agreed Dakshina)
              </label>
              <textarea
                id="inquiry-desk-notes"
                rows={4}
                placeholder="Record finalized Muhurat window, Samagri arrangement, and mutually decided Dakshina..."
                value={notesDraft}
                onChange={(event) => {
                  setNotesDraft(event.target.value);
                  if (savedNotice) setSavedNotice(false);
                }}
                className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />

              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                >
                  Save Status &amp; Notes
                </button>

                {savedNotice ? (
                  <span className="text-xs font-semibold text-kumkum">
                    Saved ✓
                  </span>
                ) : null}
              </div>
            </div>

            {/* Panditji Decision & Unified Calendar Sync */}
            <div className="mt-5 space-y-3 rounded-xl border border-marigold/70 bg-ivory p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-kumkum">
                  Panditji&apos;s Decision &amp; Calendar Lock
                </p>
                {inquiry.decidedStartDateISO || inquiry.linkedBlockedRangeId ? (
                  <span className="inline-flex items-center rounded-full border border-[#2D6A4F]/35 bg-[#2D6A4F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                    Added to Calendar ✓
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-medium text-umber">
                    Awaiting Panditji Decision
                  </span>
                )}
              </div>

              <p className="text-xs leading-relaxed text-umber">
                Inquiries never block public slots automatically. Choose exact
                dates below only if Panditji decides to perform this ritual or
                Katha—approving adds it to the Unified &amp; Google Calendar and
                blocks conflicting /book slots.
              </p>

              <div>
                <label
                  htmlFor="inquiry-decision-title"
                  className="block text-xs font-semibold text-ink"
                >
                  Calendar Event Title
                </label>
                <input
                  id="inquiry-decision-title"
                  type="text"
                  value={decisionTitle}
                  onChange={(e) => setDecisionTitle(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={decisionMode === "all-day"}
                  onClick={() => setDecisionMode("all-day")}
                  className={`min-h-[44px] rounded-lg border px-3 text-xs font-semibold ${
                    decisionMode === "all-day"
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-strong bg-parchment/60 text-ink"
                  }`}
                >
                  Full Day / Multi-Day
                </button>
                <button
                  type="button"
                  aria-pressed={decisionMode === "timed"}
                  onClick={() => {
                    setDecisionMode("timed");
                    setDecisionEndDate(decisionStartDate);
                  }}
                  className={`min-h-[44px] rounded-lg border px-3 text-xs font-semibold ${
                    decisionMode === "timed"
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-strong bg-parchment/60 text-ink"
                  }`}
                >
                  Specific IST Hours
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-decision-start"
                    className="block text-xs font-semibold text-ink"
                  >
                    Start Date (IST)
                  </label>
                  <input
                    id="inquiry-decision-start"
                    type="date"
                    value={decisionStartDate}
                    onChange={(e) => {
                      const next = e.target.value;
                      setDecisionStartDate(next);
                      if (decisionMode === "timed" || decisionEndDate < next) {
                        setDecisionEndDate(next);
                      }
                    }}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                  />
                </div>

                {decisionMode === "all-day" ? (
                  <div>
                    <label
                      htmlFor="inquiry-decision-end"
                      className="block text-xs font-semibold text-ink"
                    >
                      End Date (Inclusive)
                    </label>
                    <input
                      id="inquiry-decision-end"
                      type="date"
                      min={decisionStartDate}
                      value={decisionEndDate}
                      onChange={(e) => setDecisionEndDate(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label
                        htmlFor="inquiry-decision-start-time"
                        className="block text-xs font-semibold text-ink"
                      >
                        From (IST)
                      </label>
                      <input
                        id="inquiry-decision-start-time"
                        type="time"
                        value={decisionStartTime}
                        onChange={(e) => setDecisionStartTime(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-2.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inquiry-decision-end-time"
                        className="block text-xs font-semibold text-ink"
                      >
                        Until (IST)
                      </label>
                      <input
                        id="inquiry-decision-end-time"
                        type="time"
                        value={decisionEndTime}
                        onChange={(e) => setDecisionEndTime(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-2.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {inquiry.intent === "katha" ? (
                <div className="space-y-2 border-t border-border-subtle pt-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={publishPublicKatha}
                      onChange={(e) => setPublishPublicKatha(e.target.checked)}
                      className="h-4 w-4 accent-[#7A1C1C]"
                    />
                    <span>Also publish announcement on Public /katha page</span>
                  </label>

                  {publishPublicKatha ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={decisionVenue}
                        onChange={(e) => setDecisionVenue(e.target.value)}
                        placeholder="Venue / Mandal Name"
                        className="min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink"
                      />
                      <select
                        value={decisionLanguage}
                        onChange={(e) =>
                          setDecisionLanguage(e.target.value as KathaLanguage)
                        }
                        className="min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink"
                      >
                        <option value="Gujarati & Hindi">Gujarati &amp; Hindi</option>
                        <option value="Gujarati">Gujarati</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {decisionFeedback ? (
                <p
                  role={decisionFeedback.type === "error" ? "alert" : "status"}
                  className={`text-xs font-medium ${
                    decisionFeedback.type === "error"
                      ? "text-kumkum"
                      : "text-[#1B4332]"
                  }`}
                >
                  {decisionFeedback.text}
                </p>
              ) : null}

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={isSubmittingDecision}
                  onClick={async () => {
                    setDecisionFeedback(null);
                    setIsSubmittingDecision(true);
                    const res = await decideInquirySchedule({
                      inquiryId: inquiry.id,
                      decision: "approve",
                      startDateISO: decisionStartDate,
                      endDateISO:
                        decisionMode === "all-day"
                          ? decisionEndDate
                          : decisionStartDate,
                      partialDayWindow:
                        decisionMode === "timed"
                          ? {
                              startTime: decisionStartTime,
                              endTime: decisionEndTime,
                            }
                          : undefined,
                      calendarTitle: decisionTitle,
                      confirmedMuhuratLabel: muhuratDraft.trim() || undefined,
                      devoteeGuidanceNote: guidanceDraft.trim() || undefined,
                      adminNotes: notesDraft,
                      publishPublicKatha:
                        inquiry.intent === "katha" && publishPublicKatha
                          ? {
                              enabled: true,
                              venueName: decisionVenue,
                              language: decisionLanguage,
                            }
                          : undefined,
                    });
                    setIsSubmittingDecision(false);
                    if (!res.ok) {
                      setDecisionFeedback({
                        type: "error",
                        text: res.error || "Unable to schedule inquiry.",
                      });
                    } else {
                      setStatusDraft("finalized");
                      setDecisionFeedback({
                        type: "success",
                        text: "Approved & locked onto Unified Calendar ✓",
                      });
                    }
                  }}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-kumkum-hover disabled:opacity-60"
                >
                  {isSubmittingDecision
                    ? "Saving Decision..."
                    : "Approve & Block on Calendar ✓"}
                </button>

                <button
                  type="button"
                  disabled={isSubmittingDecision}
                  onClick={async () => {
                    setDecisionFeedback(null);
                    setIsSubmittingDecision(true);
                    const res = await decideInquirySchedule({
                      inquiryId: inquiry.id,
                      decision: "decline",
                      adminNotes: notesDraft,
                    });
                    setIsSubmittingDecision(false);
                    if (!res.ok) {
                      setDecisionFeedback({
                        type: "error",
                        text: res.error || "Unable to decline inquiry.",
                      });
                    } else {
                      setStatusDraft("archived");
                      setDecisionFeedback({
                        type: "success",
                        text: "Marked Not Available & unlocked any held dates.",
                      });
                    }
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-border-strong bg-parchment px-4 py-2 text-xs font-semibold text-umber transition-colors hover:border-kumkum hover:text-kumkum disabled:opacity-60"
                >
                  Not Available / Decline
                </button>
              </div>

              {onJumpToCalendar ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToCalendar();
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-parchment/70 px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-marigold"
                >
                  <span>View in Overview Unified Calendar</span>
                  <span aria-hidden="true">→</span>
                </button>
              ) : null}
            </div>
          </section>

          {/* Devotee-Facing Muhurat, Samagri & Live E-Pooja Details */}
          <section className="space-y-3 border border-border-subtle bg-[#F3ECE1] p-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                Devotee Muhurat, Samagri &amp; Live E-Pooja Details
              </p>
              <p className="text-xs leading-relaxed text-umber">
                Visible to the devotee on /track and formatted for WhatsApp
                sharing. Keep internal desk notes private above.
              </p>
            </div>

            <div>
              <label
                htmlFor="inquiry-muhurat-label"
                className="block text-sm font-semibold text-ink"
              >
                Finalized Muhurat &amp; IST Timing
              </label>
              <input
                id="inquiry-muhurat-label"
                type="text"
                maxLength={180}
                value={muhuratDraft}
                onChange={(event) => {
                  setMuhuratDraft(event.target.value);
                  if (coordFeedback) setCoordFeedback(null);
                }}
                placeholder="e.g., Sunday, 21 Dec 2026 • 9:30 AM – 11:30 AM IST"
                className="mt-1.5 min-h-[44px] w-full border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-stream-url"
                className="block text-sm font-semibold text-ink"
              >
                Live E-Pooja / Satsang Room Link (Optional)
              </label>
              <input
                id="inquiry-stream-url"
                type="url"
                maxLength={300}
                value={streamUrlDraft}
                onChange={(event) => {
                  setStreamUrlDraft(event.target.value);
                  if (coordFeedback) setCoordFeedback(null);
                }}
                placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                className="mt-1.5 min-h-[44px] w-full border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="inquiry-guidance-note"
                  className="block text-sm font-semibold text-ink"
                >
                  Family Samagri &amp; Preparation Guidance
                </label>
                <span className="text-[11px] font-medium text-umber">
                  {guidanceDraft.length} / 1500
                </span>
              </div>
              <textarea
                id="inquiry-guidance-note"
                rows={4}
                maxLength={1500}
                value={guidanceDraft}
                onChange={(event) => {
                  setGuidanceDraft(event.target.value);
                  if (coordFeedback) setCoordFeedback(null);
                }}
                placeholder="e.g., Sankalpa items, flowers, kalash, or Live NRI E-Pooja camera placement..."
                className="mt-1.5 min-h-[100px] w-full border border-border-strong bg-ivory px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>

            {coordFeedback ? (
              <p
                role={coordFeedback.type === "error" ? "alert" : "status"}
                className={`text-xs font-medium ${
                  coordFeedback.type === "error" ? "text-kumkum" : "text-ink"
                }`}
              >
                {coordFeedback.text}
              </p>
            ) : null}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={isSavingCoord}
                onClick={() => void handleSaveCoordination()}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-[#611515] disabled:opacity-60"
              >
                {isSavingCoord ? "Saving Details..." : "Save Ceremony Details"}
              </button>

              {muhuratWhatsappHref ? (
                <a
                  href={muhuratWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum/45 bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment"
                >
                  Share Muhurat &amp; Samagri on WhatsApp ↗
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center border border-border-subtle bg-ivory/60 px-4 py-2 text-xs font-semibold text-umber/60"
                >
                  Share Muhurat &amp; Samagri on WhatsApp ↗
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export function InquiryDetailDrawer({
  inquiryId,
  onClose,
  onJumpToCalendar,
}: InquiryDetailDrawerProps) {
  const { inquiries } = useAppStore();

  if (!inquiryId) return null;

  const inquiry = inquiries.find((item) => item.id === inquiryId) ?? null;
  if (!inquiry) return null;

  return (
    <InquiryDrawerBody
      key={inquiry.id}
      inquiry={inquiry}
      onClose={onClose}
      onJumpToCalendar={onJumpToCalendar}
    />
  );
}
