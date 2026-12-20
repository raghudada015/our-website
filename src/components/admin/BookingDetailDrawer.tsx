"use client";

import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { downloadBookingIcs } from "@/lib/calendarIcs";
import { formatMoney } from "@/lib/currency";
import {
  buildBookingGuidanceWhatsAppUrl,
  buildBookingReminderWhatsAppUrl,
  buildBookingRescheduleWhatsAppUrl,
} from "@/lib/deskWhatsapp";
import {
  buildReviewCollectUrl,
  buildReviewRequestWhatsAppUrl,
  inferReflectionCategoryFromService,
} from "@/lib/reviewLinks";
import { minutesToTime, parseTimeToMinutes } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  formatSlotInTimezones,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "@/lib/timezone";
import type {
  Booking,
  BookingStatus,
  Client,
  DeliveryMode,
  DevoteeLanguage,
  Payment,
  PaymentStatus,
  Service,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";
import { RescheduleBookingModal } from "./RescheduleBookingModal";

interface BookingDetailDrawerProps {
  bookingId: string | null;
  onClose: () => void;
}

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person",
  in_person_residence: "In-Person",
  on_site_katha: "On-Site",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: "Pending Payment",
  pending_confirmation: "Pending",
  confirmed: "Confirmed",
  rescheduled: "Rescheduled",
  completed: "Completed",
  cancelled_by_client: "Cancelled",
  cancelled_by_admin: "Cancelled",
  no_show: "No Show",
};

const LANGUAGE_LABELS: Record<DevoteeLanguage, string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
};

function formatClockRange(
  startUtc: string,
  endUtc: string,
  timeZone: string
): string {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const start = fmt.format(new Date(startUtc)).replace(/\s+/g, " ").trim();
  const end = fmt.format(new Date(endUtc)).replace(/\s+/g, " ").trim();
  const code = getTimezoneShortCode(timeZone, new Date(startUtc));
  return `${start} – ${end} ${code}`;
}

function getDrawerPaymentPill(status: PaymentStatus): {
  label: string;
  classes: string;
} {
  if (status === "captured") {
    return {
      label: "Paid",
      classes: "border-marigold/60 bg-marigold/15 text-ink",
    };
  }
  if (status === "refunded" || status === "partially_refunded") {
    return {
      label: "Refunded",
      classes: "border-kumkum/35 bg-kumkum/10 text-kumkum",
    };
  }
  if (status === "failed") {
    return {
      label: "Failed",
      classes: "border-kumkum/40 bg-kumkum/10 text-kumkum",
    };
  }
  return {
    label: "Pending",
    classes: "border-border-subtle bg-ivory text-umber",
  };
}

function BookingDrawerBody({
  booking,
  client,
  service,
  linkedPayment,
  onClose,
}: {
  booking: Booking;
  client: Client | null;
  service: Service | null;
  linkedPayment: Payment | null;
  onClose: () => void;
}) {
  const {
    updateBookingStatus,
    updateBookingMeetingUrl,
    updateBookingGuidanceSummary,
    resolveBookingReschedule,
    updatePaymentStatus,
  } = useAppStore();

  const savedMeetingUrl = (booking.meetingUrl ?? booking.meetingLink ?? "").trim();
  const savedGuidanceSummary = (booking.devoteeGuidanceSummary ?? "").trim();
  const isConsultation = booking.serviceKind === "consultation";
  const isOnlineConsultation =
    isConsultation &&
    (booking.deliveryMode === "online_video" ||
      booking.deliveryMode === "online_audio");

  const [notesDraft, setNotesDraft] = useState(booking.adminNotes ?? "");
  const [notesSaved, setNotesSaved] = useState(false);
  const [guidanceDraft, setGuidanceDraft] = useState(savedGuidanceSummary);
  const [guidanceFeedback, setGuidanceFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSavingGuidance, setIsSavingGuidance] = useState(false);
  const [meetingUrlDraft, setMeetingUrlDraft] = useState(savedMeetingUrl);
  const [meetingUrlFeedback, setMeetingUrlFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSavingMeetingUrl, setIsSavingMeetingUrl] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);
  const [isResolvingReschedule, setIsResolvingReschedule] = useState(false);
  const [rescheduleReviewError, setRescheduleReviewError] = useState<
    string | null
  >(null);
  const [copiedReviewLink, setCopiedReviewLink] = useState(false);

  useDrawerBehavior(true, onClose, { disableEscape: rescheduleOpen });

  const isCancelled =
    booking.status === "cancelled_by_admin" ||
    booking.status === "cancelled_by_client";

  const istDateLabel = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const istTimeRange = formatClockRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    ANCHOR_TIMEZONE
  );

  const showDualTimezone = !isIndiaTimezone(booking.slot.clientTimezone);
  const clientDateLabel = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    booking.slot.clientTimezone
  );
  const clientTimeRange = formatClockRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    booking.slot.clientTimezone
  );

  const serviceTitle = service?.title ?? booking.serviceTitleSnapshot;
  const reminderWhatsAppUrl = buildBookingReminderWhatsAppUrl({
    booking,
    serviceTitle,
  });
  const rescheduleWhatsAppUrl = buildBookingRescheduleWhatsAppUrl({
    booking,
    serviceTitle,
  });
  const guidanceWhatsAppUrl = buildBookingGuidanceWhatsAppUrl({
    booking,
    serviceTitle,
  });
  const reflectionCategory = inferReflectionCategoryFromService(service);
  const personalizedReviewUrl = buildReviewCollectUrl({
    name: booking.clientNameSnapshot,
    city: client?.city,
    country: client?.country,
    category: reflectionCategory,
    referenceId: booking.bookingReference,
  });
  const reviewWhatsAppUrl = buildReviewRequestWhatsAppUrl({
    phoneWhatsApp: booking.clientPhoneSnapshot,
    fullName: booking.clientNameSnapshot,
    city: client?.city,
    country: client?.country,
    category: reflectionCategory,
    referenceId: booking.bookingReference,
  });

  const handleCopyPersonalizedReviewUrl = async () => {
    try {
      await navigator.clipboard.writeText(personalizedReviewUrl);
      setCopiedReviewLink(true);
      window.setTimeout(() => setCopiedReviewLink(false), 2500);
    } catch {
      setCopiedReviewLink(false);
    }
  };

  const isVastu =
    service?.category === "muhurat_vastu" ||
    (!booking.consultationIntake && Boolean(booking.specialRequests));

  const handleSaveNotes = () => {
    updateBookingStatus(booking.id, booking.status, notesDraft);
    setNotesSaved(true);
    window.setTimeout(() => setNotesSaved(false), 2500);
  };

  const handleSaveMeetingUrl = async () => {
    const trimmed = meetingUrlDraft.trim();
    setMeetingUrlFeedback(null);

    if (trimmed !== "") {
      if (trimmed.length > 300 || !trimmed.startsWith("https://")) {
        setMeetingUrlFeedback({
          type: "error",
          text: "Please enter a valid https:// Zoom or Google Meet URL (max 300 chars).",
        });
        return;
      }
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "https:") {
          setMeetingUrlFeedback({
            type: "error",
            text: "Video consultation link must use https://.",
          });
          return;
        }
      } catch {
        setMeetingUrlFeedback({
          type: "error",
          text: "Please enter a valid https:// URL or leave blank to clear.",
        });
        return;
      }
    }

    setIsSavingMeetingUrl(true);
    const ok = await updateBookingMeetingUrl(booking.id, trimmed);
    setIsSavingMeetingUrl(false);

    if (!ok) {
      setMeetingUrlFeedback({
        type: "error",
        text: "Unable to save video link. Check the URL and desk session.",
      });
      return;
    }

    setMeetingUrlDraft(trimmed);
    setMeetingUrlFeedback({
      type: "success",
      text: trimmed ? "Video link saved ✓" : "Video link cleared ✓",
    });
  };

  const handleSaveGuidanceSummary = async () => {
    setGuidanceFeedback(null);
    const cleaned = guidanceDraft.trim();

    if (cleaned.length > 1500) {
      setGuidanceFeedback({
        type: "error",
        text: "Guidance summary must be 1,500 characters or fewer.",
      });
      return;
    }

    setIsSavingGuidance(true);
    const ok = await updateBookingGuidanceSummary(booking.id, cleaned);
    setIsSavingGuidance(false);

    if (!ok) {
      setGuidanceFeedback({
        type: "error",
        text: "Unable to save guidance summary. Please verify your desk session.",
      });
      return;
    }

    setGuidanceDraft(cleaned);
    setGuidanceFeedback({
      type: "success",
      text: cleaned
        ? "Guidance summary saved ✓"
        : "Guidance summary cleared ✓",
    });
  };

  const effectivePaymentStatus = linkedPayment?.status ?? booking.paymentStatus;
  const paymentPill = getDrawerPaymentPill(effectivePaymentStatus);
  const isPaymentPending =
    linkedPayment !== null &&
    (linkedPayment.status === "pending" || linkedPayment.status === "unpaid");

  const handleMarkPaymentPaid = async () => {
    if (!linkedPayment) return;
    setIsMarkingPaid(true);
    await updatePaymentStatus(linkedPayment.id, "paid", {
      method: "Desk / UPI Transfer",
    });
    setIsMarkingPaid(false);
  };

  const handleResolveReschedule = async (decision: "approve" | "dismiss") => {
    setRescheduleReviewError(null);
    setIsResolvingReschedule(true);
    const res = await resolveBookingReschedule(booking.id, decision);
    setIsResolvingReschedule(false);
    if (!res.ok) {
      setRescheduleReviewError(
        res.error || "Unable to update reschedule request."
      );
    }
  };

  const pendingReschedulePreview = booking.rescheduleRequest
    ? (() => {
        const durationMinutes =
          service?.durationMinutes || booking.slot.durationMinutes || 45;
        const endIST = minutesToTime(
          parseTimeToMinutes(booking.rescheduleRequest.requestedStartTimeIST) +
            durationMinutes
        );
        return formatSlotInTimezones(
          booking.rescheduleRequest.requestedDateISO,
          booking.rescheduleRequest.requestedStartTimeIST,
          endIST,
          booking.slot.clientTimezone || ANCHOR_TIMEZONE
        );
      })()
    : null;

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-booking-title"
        className="fixed inset-0 z-50 flex justify-end"
      >
        <button
          type="button"
          aria-label="Close booking details"
          onClick={onClose}
          className="fixed inset-0 bg-ink/40"
        />

        <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-subtle bg-ivory">
          {/* Sticky Header */}
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border-subtle bg-parchment/90 px-5 py-4 backdrop-blur-md">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold tracking-wider text-kumkum">
                  {booking.bookingReference}
                </span>
                <span className="rounded-full border border-marigold/60 bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                  {STATUS_LABELS[booking.status]}
                </span>
                <span className="rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-umber">
                  {MODE_LABELS[booking.deliveryMode]}
                </span>
              </div>
              <h2
                id="drawer-booking-title"
                className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl"
              >
                {booking.serviceTitleSnapshot}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-kumkum">
                {paymentPill.label}: {formatMoney(booking.quotedAmount)}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking details drawer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
            >
              Close
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {booking.rescheduleRequest && pendingReschedulePreview ? (
              <section className="space-y-3 border border-[#C88A2B] bg-[#F3ECE1] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A1C1C]">
                    Reschedule Request Review
                  </p>
                  <span className="border border-[#C88A2B] bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A1C1C]">
                    Pending Desk Action
                  </span>
                </div>

                <div className="space-y-1 text-sm text-[#231B15]">
                  <p className="font-semibold">
                    Requested IST: {pendingReschedulePreview.istDateLabel} •{" "}
                    {pendingReschedulePreview.istFormatted}
                  </p>
                  {!pendingReschedulePreview.isSameZone ? (
                    <p className="text-xs text-[#5C4E44]">
                      Client Local ({booking.slot.clientTimezone}):{" "}
                      {pendingReschedulePreview.visitorDateLabel} •{" "}
                      {pendingReschedulePreview.visitorFormatted}
                    </p>
                  ) : null}
                  {booking.rescheduleRequest.reason ? (
                    <p className="pt-1 text-xs leading-relaxed text-[#5C4E44]">
                      Note: &ldquo;{booking.rescheduleRequest.reason}&rdquo;
                    </p>
                  ) : null}
                </div>

                {rescheduleReviewError ? (
                  <p
                    role="alert"
                    className="border border-kumkum/40 bg-ivory px-3 py-2 text-xs font-medium text-kumkum"
                  >
                    {rescheduleReviewError}
                  </p>
                ) : null}

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    disabled={isResolvingReschedule}
                    onClick={() => void handleResolveReschedule("approve")}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-[#7A1C1C] bg-[#7A1C1C] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#611515] disabled:opacity-60"
                  >
                    {isResolvingReschedule
                      ? "Processing..."
                      : "Approve & Move Slot"}
                  </button>
                  <button
                    type="button"
                    disabled={isResolvingReschedule}
                    onClick={() => void handleResolveReschedule("dismiss")}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum disabled:opacity-60"
                  >
                    Decline Request
                  </button>
                </div>
              </section>
            ) : null}

            {/* Schedule & Timezone Card */}
            <section className="rounded-2xl border border-border-subtle bg-parchment p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                Schedule &amp; Timezone
              </p>
              <p className="mt-1.5 text-sm font-semibold text-ink">
                {istDateLabel} • {istTimeRange}
              </p>
              {showDualTimezone ? (
                <p className="mt-0.5 text-xs text-umber">
                  Client Local ({booking.slot.clientTimezone}):{" "}
                  <strong className="font-medium text-ink">
                    {clientDateLabel} • {clientTimeRange}
                  </strong>
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={isCancelled}
                  onClick={() => setRescheduleOpen(true)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-kumkum bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reschedule Slot
                </button>
                <button
                  type="button"
                  onClick={() => downloadBookingIcs(booking, service)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
                >
                  Download .ics
                </button>
              </div>

              {/* Linked Payment Summary & Reconciliation */}
              <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                    Linked Payment
                  </p>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${paymentPill.classes}`}
                  >
                    {paymentPill.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-umber">
                  <span>
                    Ref:{" "}
                    <strong className="font-mono text-ink">
                      {linkedPayment?.receiptNumber ||
                        booking.paymentId ||
                        "Not linked"}
                    </strong>
                  </span>
                  <span>
                    Method:{" "}
                    <strong className="text-ink">
                      {linkedPayment?.metadata?.deskMethod ||
                        (linkedPayment?.method
                          ? `${linkedPayment.gateway} • ${linkedPayment.method}`
                          : linkedPayment?.gateway || "Desk / Online")}
                    </strong>
                  </span>
                </div>

                {linkedPayment?.gatewayPaymentId ? (
                  <p className="font-mono text-[11px] text-umber">
                    UTR / Txn ID: {linkedPayment.gatewayPaymentId}
                  </p>
                ) : null}

                {isPaymentPending ? (
                  <button
                    type="button"
                    disabled={isMarkingPaid}
                    onClick={() => void handleMarkPaymentPaid()}
                    className="inline-flex min-h-[44px] w-full items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515] disabled:opacity-55"
                  >
                    {isMarkingPaid ? "Reconciling Payment..." : "Mark Payment Paid"}
                  </button>
                ) : null}
              </div>
            </section>

            {isOnlineConsultation ? (
              <section className="space-y-2.5 border border-border-subtle bg-[#F3ECE1] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="drawer-meeting-url"
                    className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold"
                  >
                    Video Consultation Link (Zoom / Google Meet)
                  </label>
                  {savedMeetingUrl.startsWith("https://") ? (
                    <span className="border border-[#C88A2B]/60 bg-ivory px-2 py-0.5 text-[11px] font-medium text-ink">
                      Attached
                    </span>
                  ) : null}
                </div>

                <input
                  id="drawer-meeting-url"
                  type="url"
                  value={meetingUrlDraft}
                  onChange={(event) => {
                    setMeetingUrlDraft(event.target.value);
                    if (meetingUrlFeedback) setMeetingUrlFeedback(null);
                  }}
                  placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                  className="min-h-[44px] w-full border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                />

                {meetingUrlFeedback ? (
                  <p
                    role={meetingUrlFeedback.type === "error" ? "alert" : "status"}
                    className={`text-xs font-medium ${
                      meetingUrlFeedback.type === "error"
                        ? "text-kumkum"
                        : "text-ink"
                    }`}
                  >
                    {meetingUrlFeedback.text}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSavingMeetingUrl}
                    onClick={() => void handleSaveMeetingUrl()}
                    className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-[#611515] disabled:opacity-60"
                  >
                    {isSavingMeetingUrl ? "Saving Link..." : "Save Video Link"}
                  </button>

                  {savedMeetingUrl.startsWith("https://") ? (
                    <a
                      href={savedMeetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
                    >
                      Open Room ↗
                    </a>
                  ) : null}
                </div>
              </section>
            ) : null}

            {/* Devotee & Intake Details Card */}
            <section className="rounded-2xl border border-border-subtle bg-parchment/55 p-5">
              <div className="border-b border-border-subtle pb-4 space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                    Devotee Details
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                    {booking.clientNameSnapshot}
                  </h3>
                </div>

                {/* Desk WhatsApp Communication Strip */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
                    Desk WhatsApp Communication
                  </p>
                  {reminderWhatsAppUrl && rescheduleWhatsAppUrl ? (
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <a
                        href={reminderWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-kumkum bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum hover:text-ivory"
                      >
                        <span>Send Session Reminder ↗</span>
                      </a>
                      <a
                        href={rescheduleWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-border-subtle bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
                      >
                        <span>Share Updated Schedule ↗</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-xs text-umber">
                      Valid WhatsApp phone number not on file for direct outreach.
                    </p>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <a
                      href={reviewWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-[#C59B27]/60 bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum"
                    >
                      <span>Ask for Review on WhatsApp ↗</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyPersonalizedReviewUrl()}
                      className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center border border-border-subtle bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
                    >
                      {copiedReviewLink
                        ? "Review Link Copied ✓"
                        : "Copy Devotee Review Link"}
                    </button>
                  </div>
                </div>
              </div>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-umber">Email</dt>
                  <dd className="text-right font-medium text-ink">
                    {booking.clientEmailSnapshot}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-umber">WhatsApp / Phone</dt>
                  <dd className="text-right font-medium text-ink">
                    {booking.clientPhoneSnapshot}
                  </dd>
                </div>
                {client ? (
                  <>
                    <div className="flex justify-between gap-4">
                      <dt className="text-umber">Location</dt>
                      <dd className="text-right font-medium text-ink">
                        {[client.city, client.country].filter(Boolean).join(", ")}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-umber">Preferred Language</dt>
                      <dd className="text-right font-medium text-ink">
                        {LANGUAGE_LABELS[client.preferredLanguage]}
                      </dd>
                    </div>
                  </>
                ) : null}
              </dl>

              {/* Dynamic Intake Block */}
              <div className="mt-5 rounded-xl border border-border-subtle bg-ivory p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                  {isVastu
                    ? "Property & Vastu Intake"
                    : "Janma Kundli Intake"}
                </p>

                {isVastu ? (
                  <div className="mt-2.5 space-y-2 text-sm text-umber">
                    {client?.defaultAddress ? (
                      <p>
                        <strong className="font-semibold text-ink">
                          Property:
                        </strong>{" "}
                        {client.defaultAddress.line1} —{" "}
                        {client.defaultAddress.city}
                      </p>
                    ) : null}
                    {booking.specialRequests ? (
                      <p className="leading-relaxed text-ink">
                        {booking.specialRequests}
                      </p>
                    ) : (
                      <p className="text-xs text-umber">
                        No extra property notes submitted.
                      </p>
                    )}
                  </div>
                ) : booking.consultationIntake ? (
                  <div className="mt-2.5 space-y-2 text-sm">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <span className="text-xs text-umber">Date of Birth:</span>
                        <p className="font-semibold text-ink">
                          {booking.consultationIntake.birthDetails.dateOfBirth}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-umber">Birth Time:</span>
                        <p className="font-semibold text-ink">
                          {booking.consultationIntake.birthDetails.isBirthTimeExact
                            ? booking.consultationIntake.birthDetails.timeOfBirth ||
                              "—"
                            : "Approximate / Unknown"}
                        </p>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-xs text-umber">
                          Place of Birth:
                        </span>
                        <p className="font-semibold text-ink">
                          {booking.consultationIntake.birthDetails.placeOfBirth}
                        </p>
                      </div>
                    </div>

                    {booking.specialRequests ? (
                      <div className="border-t border-border-subtle pt-2.5 text-xs leading-relaxed text-ink">
                        {booking.specialRequests}
                      </div>
                    ) : null}

                    {booking.consultationIntake.primaryQuestions ? (
                      <div className="border-t border-border-subtle pt-2.5">
                        <span className="text-xs font-semibold text-umber">
                          Client Questions:
                        </span>
                        <p className="mt-0.5 text-sm leading-relaxed text-ink">
                          {booking.consultationIntake.primaryQuestions}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-umber">
                    No birth intake details attached.
                  </p>
                )}
              </div>
            </section>

            {/* Status & Pandit's Private Notes */}
            <section className="rounded-2xl border border-border-subtle bg-parchment/55 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                Desk Status &amp; Notes
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmCancel(false);
                    updateBookingStatus(booking.id, "confirmed", notesDraft);
                  }}
                  className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    booking.status === "confirmed"
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-strong bg-ivory text-ink hover:border-marigold"
                  }`}
                >
                  Confirmed
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmCancel(false);
                    updateBookingStatus(booking.id, "completed", notesDraft);
                  }}
                  className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    booking.status === "completed"
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-strong bg-ivory text-ink hover:border-marigold"
                  }`}
                >
                  Completed
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isCancelled
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-strong bg-ivory text-kumkum hover:border-kumkum"
                  }`}
                >
                  Cancelled
                </button>
              </div>

              {confirmCancel && !isCancelled ? (
                <div className="mt-3 rounded-xl border border-kumkum bg-ivory p-3.5 text-xs">
                  <p className="font-semibold text-ink">
                    Release this slot and mark booking as cancelled?
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(
                          booking.id,
                          "cancelled_by_admin",
                          notesDraft
                        );
                        setConfirmCancel(false);
                      }}
                      className="min-h-[44px] rounded-full bg-kumkum px-4 py-1.5 font-semibold text-ivory"
                    >
                      Confirm Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(false)}
                      className="min-h-[44px] rounded-full border border-border-strong bg-parchment px-4 py-1.5 font-semibold text-ink"
                    >
                      Keep Slot
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="mt-4">
                <label
                  htmlFor="drawer-pandit-notes"
                  className="block text-sm font-semibold text-ink"
                >
                  Pandit&apos;s Private Consultation Notes
                </label>
                <textarea
                  id="drawer-pandit-notes"
                  rows={3}
                  placeholder="Private Kundli observations, remedies suggested, or follow-up notes..."
                  value={notesDraft}
                  onChange={(event) => {
                    setNotesDraft(event.target.value);
                    if (notesSaved) setNotesSaved(false);
                  }}
                  className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                />

                <div className="mt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                  >
                    Save Notes
                  </button>

                  {notesSaved ? (
                    <span className="text-xs font-semibold text-kumkum">
                      Saved ✓
                    </span>
                  ) : null}
                </div>
              </div>
            </section>

            {/* Devotee-Facing Post-Session Guidance & Remedy Summary */}
            {isConsultation ? (
              <section className="space-y-3 border border-border-subtle bg-[#F3ECE1] p-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="drawer-devotee-guidance"
                      className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold"
                    >
                      Devotee Guidance &amp; Remedy (Upay) Summary
                    </label>
                    <span className="text-[11px] font-medium text-umber">
                      {guidanceDraft.length} / 1500
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-umber">
                    Visible to the devotee on /track and ready to share via
                    WhatsApp. Keep private desk notes in the internal box above.
                  </p>
                </div>

                <textarea
                  id="drawer-devotee-guidance"
                  rows={4}
                  maxLength={1500}
                  value={guidanceDraft}
                  onChange={(event) => {
                    setGuidanceDraft(event.target.value);
                    if (guidanceFeedback) setGuidanceFeedback(null);
                  }}
                  placeholder="e.g., Auspicious Muhurat dates, daily Sankalpa / mantra japa, or non-demolition Vastu direction guidance..."
                  className="min-h-[110px] w-full border border-border-strong bg-ivory px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                />

                {guidanceFeedback ? (
                  <p
                    role={guidanceFeedback.type === "error" ? "alert" : "status"}
                    className={`text-xs font-medium ${
                      guidanceFeedback.type === "error"
                        ? "text-kumkum"
                        : "text-ink"
                    }`}
                  >
                    {guidanceFeedback.text}
                  </p>
                ) : null}

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    disabled={isSavingGuidance}
                    onClick={() => void handleSaveGuidanceSummary()}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-[#611515] disabled:opacity-60"
                  >
                    {isSavingGuidance
                      ? "Saving Guidance..."
                      : "Save Guidance Summary"}
                  </button>

                  {savedGuidanceSummary && guidanceWhatsAppUrl ? (
                    <a
                      href={guidanceWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum/45 bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment"
                    >
                      Share Guidance on WhatsApp ↗
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center border border-border-subtle bg-ivory/60 px-4 py-2 text-xs font-semibold text-umber/60"
                    >
                      Share Guidance on WhatsApp ↗
                    </button>
                  )}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>

      {rescheduleOpen ? (
        <RescheduleBookingModal
          booking={booking}
          onClose={() => setRescheduleOpen(false)}
        />
      ) : null}
    </>
  );
}

export function BookingDetailDrawer({
  bookingId,
  onClose,
}: BookingDetailDrawerProps) {
  const { bookings, clients, services, payments } = useAppStore();

  if (!bookingId) return null;

  const booking = bookings.find((b) => b.id === bookingId) ?? null;
  if (!booking) return null;

  const client = clients.find((c) => c.id === booking.clientId) ?? null;
  const service = services.find((s) => s.id === booking.serviceId) ?? null;
  const linkedPayment =
    payments.find(
      (p) => p.id === booking.paymentId || p.bookingId === booking.id
    ) ?? null;

  return (
    <BookingDrawerBody
      key={booking.id}
      booking={booking}
      client={client}
      service={service}
      linkedPayment={linkedPayment}
      onClose={onClose}
    />
  );
}
