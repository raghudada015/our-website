"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ShareReflectionForm } from "@/components/home/ShareReflectionForm";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { SessionPrepCard } from "@/components/booking/SessionPrepCard";
import { SacredVoucherCard } from "@/components/ui/SacredVoucherCard";
import { downloadBookingIcs } from "@/lib/calendarIcs";
import {
  clearSavedSacredReferences,
  loadSavedSacredReferences,
  recordSavedSacredReference,
  type SavedSacredReference,
} from "@/lib/devoteeMemory";
import { SACRED_COPY } from "@/lib/i18n";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  addDaysToDateISO,
  generateSlotsForDate,
  minutesToTime,
  parseTimeToMinutes,
} from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
  formatSlotInTimezones,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "@/lib/timezone";
import type {
  Booking,
  BookingRescheduleRequest,
  ReflectionOfferingCategory,
  Service,
  ServiceInquiry,
  ServiceInquiryIntent,
} from "@/lib/types";

type LookupResult =
  | { kind: "booking"; booking: Booking; service: Service | null }
  | { kind: "inquiry"; inquiry: ServiceInquiry };

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General Inquiry",
};

function matchesLocalContact(
  contactInput: string,
  storedEmail: string,
  storedPhone: string
): boolean {
  const trimmed = contactInput.trim();
  if (!trimmed) return false;
  if (trimmed.includes("@")) {
    return trimmed.toLowerCase() === storedEmail.trim().toLowerCase();
  }
  const inDigits = trimmed.replace(/\D/g, "");
  const stDigits = storedPhone.replace(/\D/g, "");
  if (inDigits.length < 7 || stDigits.length < 7) return false;
  if (inDigits === stDigits) return true;
  if (inDigits.length >= 8 && stDigits.length >= 8) {
    return inDigits.slice(-8) === stDigits.slice(-8);
  }
  return false;
}

function formatClockRange(
  startUtc: string,
  endUtc: string,
  tz: string
): string {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const start = fmt.format(new Date(startUtc)).replace(/\s+/g, " ").trim();
  const end = fmt.format(new Date(endUtc)).replace(/\s+/g, " ").trim();
  const code = getTimezoneShortCode(tz, new Date(startUtc));
  return `${start} – ${end} ${code}`;
}

function ConfirmedReschedulePanel({
  booking,
  service,
  contactIdentifier,
  visitorTimeZone,
  whatsappRescheduleUrl,
  onSubmitted,
}: {
  booking: Booking;
  service: Service | null;
  contactIdentifier: string;
  visitorTimeZone: string;
  whatsappRescheduleUrl: string;
  onSubmitted: (req: BookingRescheduleRequest) => void;
}) {
  const {
    services,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    setBookingRescheduleRequest,
  } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  const resolvedService =
    service ?? services.find((s) => s.id === booking.serviceId) ?? null;

  const nowDate = clientSessionTimestamp
    ? new Date(clientSessionTimestamp)
    : new Date("2026-12-10T04:00:00Z");
  const todayIstISO = formatDateISOInTimezone(nowDate, ANCHOR_TIMEZONE);
  const defaultDateISO = addDaysToDateISO(todayIstISO, 1);

  const [isOpen, setIsOpen] = useState(false);
  const [targetDateISO, setTargetDateISO] = useState(defaultDateISO);
  const [selectedStartIST, setSelectedStartIST] = useState<string>("");
  const [reasonDraft, setReasonDraft] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const scheduledStartMs = Date.parse(booking.slot.startTimeUtc);
  const currentTimeMs = clientSessionTimestamp ?? nowDate.getTime();
  const meetsTwelveHourRule =
    !Number.isNaN(scheduledStartMs) &&
    scheduledStartMs - currentTimeMs >= 12 * 60 * 60 * 1000;

  if (booking.rescheduleRequest) {
    const req = booking.rescheduleRequest;
    const durationMinutes =
      resolvedService?.durationMinutes || booking.slot.durationMinutes || 45;
    const reqEndIST = minutesToTime(
      parseTimeToMinutes(req.requestedStartTimeIST) + durationMinutes
    );
    const formattedReq = formatSlotInTimezones(
      req.requestedDateISO,
      req.requestedStartTimeIST,
      reqEndIST,
      visitorTimeZone
    );

    return (
      <div className="no-print space-y-1.5 rounded-2xl border border-[#C59B27]/55 bg-[#F2E9DC] p-4 sm:p-5">
        <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
          Reschedule Request Pending Desk Review
        </p>
        <p className="text-sm font-semibold text-[#231B15]">
          Requested IST: {formattedReq.istDateLabel} •{" "}
          {formattedReq.istFormatted}
        </p>
        {!formattedReq.isSameZone ? (
          <p className="text-xs text-[#5C4E44]">
            Your Local Time ({visitorTimeZone}):{" "}
            {formattedReq.visitorDateLabel} • {formattedReq.visitorFormatted}
          </p>
        ) : null}
        {req.reason ? (
          <p className="text-xs text-[#5C4E44]">Note: {req.reason}</p>
        ) : null}
        <p className="pt-1 text-xs leading-relaxed text-[#5C4E44]">
          Your time-change request is awaiting confirmation from Pujya Shree
          Raghu Dada&apos;s desk.
        </p>
      </div>
    );
  }

  const slotResult =
    isOpen && resolvedService && targetDateISO
      ? generateSlotsForDate({
          dateISO: targetDateISO,
          service: resolvedService,
          visitorTimeZone,
          availabilityRules,
          overrides,
          blockedRanges,
          existingBookings: bookings.filter((b) => b.id !== booking.id),
          bufferMinutes: resolvedService.bufferAfterMinutes ?? 15,
          deliveryMode: booking.deliveryMode,
          now: nowDate,
        })
      : null;

  const openSlots = slotResult?.slots.filter((s) => s.isAvailable) ?? [];

  const handleSubmitReschedule = async () => {
    setSubmitError(null);

    if (!meetsTwelveHourRule) {
      setSubmitError(
        `Online reschedule requests require at least 12 hours' prior notice. For urgent changes, please message our desk on WhatsApp (${ACHARYA_PROFILE.kathaContactDisplay}).`
      );
      return;
    }

    if (!targetDateISO || !selectedStartIST) {
      setSubmitError("Please choose a date and an open time slot.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/lookup/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef: booking.bookingReference,
          contactIdentifier: contactIdentifier.trim(),
          requestedDateISO: targetDateISO,
          requestedStartTimeIST: selectedStartIST,
          reason: reasonDraft.trim() || undefined,
        }),
      });

      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        notFoundOnServer?: boolean;
        rescheduleRequest?: BookingRescheduleRequest;
      };

      if (!response.ok || !json.ok) {
        setSubmitError(
          json.error || "Unable to submit reschedule request right now."
        );
        setIsSubmitting(false);
        return;
      }

      const finalReq: BookingRescheduleRequest =
        json.rescheduleRequest ?? {
          requestedDateISO: targetDateISO,
          requestedStartTimeIST: selectedStartIST,
          ...(reasonDraft.trim() ? { reason: reasonDraft.trim() } : {}),
          requestedAtISO: new Date().toISOString(),
        };

      setBookingRescheduleRequest(booking.id, finalReq);
      onSubmitted(finalReq);
      setIsOpen(false);
    } catch {
      setSubmitError(
        "Network error while submitting request. Please try again or contact WhatsApp Desk."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="no-print space-y-4">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C59B27]/35 bg-parchment/75 p-5 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-umber sm:text-sm">
          Need to adjust this slot? Confirmed consultations can request a time
          change online at least 12 hours before the scheduled IST start time.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={() => {
              setIsOpen(true);
              setSubmitError(null);
            }}
            className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:text-sm"
          >
            Request Time Change
          </button>
          <a
            href={whatsappRescheduleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-kumkum/45 bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment sm:text-sm"
          >
            <span>WhatsApp Desk</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reschedule-modal-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#C59B27]/60 bg-[#FAF6F0] p-5 shadow-[var(--shadow-elevated)] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-4">
              <div>
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-marigold"
                >
                  Reschedule Consultation
                </p>
                <h3
                  id="reschedule-modal-heading"
                  className="mt-1 font-display text-2xl font-semibold text-ink"
                >
                  Choose a New Date &amp; Time
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close reschedule modal"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-parchment text-xl font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {!meetsTwelveHourRule ? (
                <div
                  role="alert"
                  className="rounded-xl border border-kumkum/45 bg-[#F1E8DC] px-4 py-3 text-xs leading-relaxed text-kumkum sm:text-sm"
                >
                  This consultation is within 12 hours of its scheduled IST time.
                  For urgent changes, please reach our desk directly on WhatsApp (
                  {ACHARYA_PROFILE.kathaContactDisplay}).
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="reschedule-date-picker"
                  className="block text-sm font-semibold text-ink"
                >
                  Preferred New Date (IST Schedule)
                </label>
                <input
                  id="reschedule-date-picker"
                  type="date"
                  min={todayIstISO}
                  value={targetDateISO}
                  onChange={(event) => {
                    setTargetDateISO(event.target.value);
                    setSelectedStartIST("");
                    setSubmitError(null);
                  }}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none sm:max-w-xs"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-ink">
                  Available Open Slots
                </p>
                {openSlots.length === 0 ? (
                  <p className="rounded-xl border border-border-subtle bg-[#F1E8DC] px-4 py-3 text-xs text-umber sm:text-sm">
                    {slotResult?.unavailableReason ||
                      "No open slots found for this date. Please select another date."}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {openSlots.map((slot) => {
                      const slotTime = slot.startTimeIST ?? "";
                      const isSelected = selectedStartIST === slotTime;
                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedStartIST(slotTime);
                            setSubmitError(null);
                          }}
                          className={`flex min-h-[50px] cursor-pointer flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors ${
                            isSelected
                              ? "border-kumkum bg-kumkum text-ivory"
                              : "border-[#C59B27]/40 bg-ivory text-ink hover:border-marigold"
                          }`}
                        >
                          <span className="text-xs font-semibold tabular-nums sm:text-sm">
                            {slot.anchorTimeLabel}
                          </span>
                          {!slot.isSameZone ? (
                            <span
                              className={`text-[11px] tabular-nums ${
                                isSelected ? "text-ivory/85" : "text-umber"
                              }`}
                            >
                              Local: {slot.clientTimeLabel}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="reschedule-reason-input"
                  className="block text-sm font-semibold text-ink"
                >
                  Reason / Note for Desk (Optional)
                </label>
                <input
                  id="reschedule-reason-input"
                  type="text"
                  maxLength={240}
                  value={reasonDraft}
                  onChange={(event) => setReasonDraft(event.target.value)}
                  placeholder="e.g., Family schedule conflict in EST timezone"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                />
              </div>

              {submitError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-kumkum/45 bg-parchment px-4 py-3 text-xs font-medium text-kumkum sm:text-sm"
                >
                  {submitError}
                </div>
              ) : null}

              <div className="flex flex-col-reverse gap-2.5 border-t border-border-subtle pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-2 text-sm font-semibold text-ink hover:border-marigold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting || !meetsTwelveHourRule}
                  onClick={() => void handleSubmitReschedule()}
                  className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Submitting Request..."
                    : "Submit Reschedule Request →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function BookingLookupClient() {
  const searchParams = useSearchParams();
  const { bookings, inquiries, services, locale } = useAppStore();
  const { timeZone } = usePreferences();
  const trackCopy = SACRED_COPY[locale].trackPage;

  const [referenceId, setReferenceId] = useState("");
  const [contactIdentifier, setContactIdentifier] = useState("");
  const [savedRefs, setSavedRefs] = useState<SavedSacredReference[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [isReflectionOpen, setIsReflectionOpen] = useState(false);
  const hasInitializedRef = useRef(false);

  const rememberFoundBooking = useCallback(
    (
      foundBooking: Booking,
      foundService: Service | null,
      contactUsed: string
    ) => {
      const startIstClock = new Intl.DateTimeFormat("en-US", {
        timeZone: ANCHOR_TIMEZONE,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
        .format(new Date(foundBooking.slot.startTimeUtc))
        .replace(/\s+/g, " ")
        .trim();

      recordSavedSacredReference({
        referenceId: foundBooking.bookingReference,
        kind: "booking",
        title: foundService?.title ?? foundBooking.serviceTitleSnapshot,
        contactIdentifier: contactUsed,
        dateLabel: `${foundBooking.slot.dateAnchor} • ${startIstClock} IST`,
      });
      setSavedRefs(loadSavedSacredReferences());
    },
    []
  );

  const rememberFoundInquiry = useCallback(
    (foundInquiry: ServiceInquiry, contactUsed: string) => {
      recordSavedSacredReference({
        referenceId: foundInquiry.inquiryReference,
        kind: "inquiry",
        title:
          foundInquiry.serviceTitle || INTENT_LABELS[foundInquiry.intent],
        contactIdentifier: contactUsed,
        dateLabel:
          foundInquiry.preferredDateOrMonth || "Desk Coordination",
      });
      setSavedRefs(loadSavedSacredReferences());
    },
    []
  );

  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    const queryRef = searchParams.get("ref")?.trim().toUpperCase() ?? "";
    const timer = window.setTimeout(() => {
      setSavedRefs(loadSavedSacredReferences());
      if (queryRef) {
        setReferenceId((prev) => prev || queryRef);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [searchParams]);

  const runLookup = async (rawRef: string, rawContact: string) => {
    setErrorMsg(null);
    setResult(null);
    setIsReflectionOpen(false);

    const refUpper = rawRef.trim().toUpperCase();
    const contactClean = rawContact.trim();

    if (!refUpper || !contactClean) {
      setErrorMsg(
        "Please enter both your Reference ID and registered Email or WhatsApp number."
      );
      return;
    }

    setIsSearching(true);

    try {
      const response = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceId: refUpper,
          contactIdentifier: contactClean,
        }),
      });

      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        source?: "supabase" | "demo";
        notFoundOnServer?: boolean;
        kind?: "booking" | "inquiry";
        booking?: Booking;
        service?: Service | null;
        inquiry?: ServiceInquiry;
      };

      if (!response.ok || !json.ok) {
        setErrorMsg(
          json.error ||
            "No matching consultation or inquiry was found for that Reference ID and Email/Phone."
        );
        setIsSearching(false);
        return;
      }

      if (json.kind === "booking" && json.booking) {
        rememberFoundBooking(json.booking, json.service ?? null, contactClean);
        setResult({
          kind: "booking",
          booking: json.booking,
          service: json.service ?? null,
        });
        setIsSearching(false);
        return;
      }

      if (json.kind === "inquiry" && json.inquiry) {
        rememberFoundInquiry(json.inquiry, contactClean);
        setResult({
          kind: "inquiry",
          inquiry: json.inquiry,
        });
        setIsSearching(false);
        return;
      }

      if (json.notFoundOnServer) {
        if (refUpper.startsWith("RD-")) {
          const localBooking = bookings.find(
            (b) =>
              b.serviceKind === "consultation" &&
              b.bookingReference.toUpperCase() === refUpper &&
              matchesLocalContact(
                contactClean,
                b.clientEmailSnapshot,
                b.clientPhoneSnapshot
              )
          );
          if (localBooking) {
            const localService =
              services.find((s) => s.id === localBooking.serviceId) ?? null;
            const isOnlineConsultation =
              localBooking.serviceKind === "consultation" &&
              (localBooking.deliveryMode === "online_video" ||
                localBooking.deliveryMode === "online_audio");
            const resolvedUrl = isOnlineConsultation
              ? (localBooking.meetingUrl ?? localBooking.meetingLink)
              : undefined;
            const resolvedGuidance =
              localBooking.serviceKind === "consultation" &&
              typeof localBooking.devoteeGuidanceSummary === "string" &&
              localBooking.devoteeGuidanceSummary.trim()
                ? localBooking.devoteeGuidanceSummary.trim()
                : undefined;
            rememberFoundBooking(localBooking, localService, contactClean);
            setResult({
              kind: "booking",
              booking: {
                ...localBooking,
                meetingUrl: resolvedUrl,
                meetingLink: resolvedUrl,
                devoteeGuidanceSummary: resolvedGuidance,
                rescheduleRequest: localBooking.rescheduleRequest,
                adminNotes: undefined,
                consultationIntake: undefined,
              },
              service: localService,
            });
            setIsSearching(false);
            return;
          }
        } else if (refUpper.startsWith("INQ-")) {
          const localInquiry = inquiries.find(
            (inq) =>
              inq.inquiryReference.toUpperCase() === refUpper &&
              matchesLocalContact(contactClean, inq.email, inq.phoneWhatsApp)
          );
          if (localInquiry) {
            rememberFoundInquiry(localInquiry, contactClean);
            setResult({
              kind: "inquiry",
              inquiry: {
                ...localInquiry,
                adminNotes: undefined,
              },
            });
            setIsSearching(false);
            return;
          }
        }
      }

      setErrorMsg(
        "No matching consultation or inquiry was found for that Reference ID and Email/Phone."
      );
    } catch {
      setErrorMsg(
        "Unable to check status right now. Please try again or reach our WhatsApp Desk."
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await runLookup(referenceId, contactIdentifier);
  };

  const handleSelectSavedRef = (entry: SavedSacredReference) => {
    setReferenceId(entry.referenceId);
    setContactIdentifier(entry.contactIdentifier);
    void runLookup(entry.referenceId, entry.contactIdentifier);
  };

  const handleClearSavedRefs = () => {
    clearSavedSacredReferences();
    setSavedRefs([]);
  };

  return (
    <div className="space-y-8">
      {/* Lookup Form Card (hidden on print) */}
      <section
        aria-labelledby="lookup-heading"
        className="no-print temple-card-ivory gold-shimmer-border rounded-3xl p-5 sm:p-8"
      >
        <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
          {trackCopy.eyebrow}
        </p>
        <h1
          id="lookup-heading"
          className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-snug md:text-4xl"
        >
          {trackCopy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5C534A] sm:text-base">
          {trackCopy.subtitle}
        </p>

        {savedRefs.length > 0 ? (
          <div className="mt-5 space-y-2.5 rounded-xl border border-border-subtle bg-[#F3ECE1] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-umber">
                Recent References on This Device
              </p>
              <button
                type="button"
                onClick={handleClearSavedRefs}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-strong bg-[#FAF6F0] px-3 text-xs font-semibold text-umber transition-colors hover:border-kumkum hover:text-kumkum"
              >
                Clear
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {savedRefs.map((item) => (
                <button
                  key={item.referenceId}
                  type="button"
                  onClick={() => handleSelectSavedRef(item)}
                  className="inline-flex min-h-[44px] max-w-full flex-col justify-center rounded-lg border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-left transition-colors hover:border-[#7A1C1C]"
                >
                  <span className="truncate text-xs font-semibold text-ink sm:text-sm">
                    <span className="font-mono text-kumkum">
                      {item.referenceId}
                    </span>{" "}
                    • {item.title}
                  </span>
                  {item.dateLabel ? (
                    <span className="truncate text-[11px] text-umber">
                      {item.dateLabel}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lookup-ref"
                className="block text-sm font-semibold text-ink"
              >
                Reference ID <span className="text-kumkum">*</span>
              </label>
              <input
                id="lookup-ref"
                type="text"
                autoCapitalize="characters"
                value={referenceId}
                onChange={(e) => {
                  setReferenceId(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="RD-2026-1041 or INQ-2026-301"
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-border-strong bg-ivory px-4 py-3 font-mono text-base font-medium uppercase tracking-wide text-ink placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lookup-contact"
                className="block text-sm font-semibold text-ink"
              >
                Registered Email or WhatsApp Number{" "}
                <span className="text-kumkum">*</span>
              </label>
              <input
                id="lookup-contact"
                type="text"
                value={contactIdentifier}
                onChange={(e) => {
                  setContactIdentifier(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="devotee@email.com or +91 98765 43210"
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-border-strong bg-ivory px-4 py-3 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-xl border border-kumkum bg-ivory px-4 py-3 text-xs font-medium text-kumkum sm:text-sm"
            >
              {errorMsg}
            </div>
          ) : null}

          <div className="pt-1">
            <button
              type="submit"
              disabled={isSearching}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-wait disabled:opacity-80 sm:w-auto"
            >
              <span>{isSearching ? "Verifying Record..." : "Find My Record"}</span>
              {!isSearching ? <span aria-hidden="true">→</span> : null}
            </button>
          </div>
        </form>
      </section>

      {/* Result State A — Verified Consultation Voucher & Reschedule Helper */}
      {result?.kind === "booking"
        ? (() => {
            const b = result.booking;
            const istDate = formatReadableDateInTimezone(
              new Date(b.slot.startTimeUtc),
              ANCHOR_TIMEZONE
            );
            const istTime = formatClockRange(
              b.slot.startTimeUtc,
              b.slot.endTimeUtc,
              ANCHOR_TIMEZONE
            );
            const rescheduleMessage = encodeURIComponent(
              `Radhe Radhe! I would like to request rescheduling for my consultation (${b.bookingReference}), currently scheduled on ${istDate} at ${istTime}.`
            );
            const whatsappRescheduleUrl = `${ACHARYA_PROFILE.whatsappUrl}?text=${rescheduleMessage}`;
            const showPrepCard =
              b.status === "confirmed" ||
              b.status === "rescheduled" ||
              b.status === "pending_confirmation" ||
              b.status === "pending_payment";
            const prepCategory =
              result.service?.category ??
              (b.serviceTitleSnapshot.toLowerCase().includes("vastu")
                ? "muhurat_vastu"
                : "vedic_astrology");
            const startClockIST = new Intl.DateTimeFormat("en-US", {
              timeZone: ANCHOR_TIMEZONE,
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
              .format(new Date(b.slot.startTimeUtc))
              .replace(/\s+/g, " ")
              .trim();
            const isConfirmedOnlineConsultation =
              b.serviceKind === "consultation" &&
              (b.deliveryMode === "online_video" ||
                b.deliveryMode === "online_audio") &&
              (b.status === "confirmed" || b.status === "rescheduled");
            const activeMeetingUrl = (
              b.meetingUrl ??
              b.meetingLink ??
              ""
            ).trim();
            const hasValidMeetingUrl = activeMeetingUrl.startsWith("https://");
            const guidanceSummary =
              b.serviceKind === "consultation" &&
              typeof b.devoteeGuidanceSummary === "string"
                ? b.devoteeGuidanceSummary.trim()
                : "";

            return (
              <div className="space-y-5">
                {/* Clear Record Status Banner */}
                <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C59B27]/45 bg-[#F1E8DC] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-kumkum">
                      {b.bookingReference}
                    </span>
                    <span className="text-xs text-umber">• {b.clientNameSnapshot}</span>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
                      b.status === "confirmed" || b.status === "completed"
                        ? "border border-[#C59B27] bg-kumkum text-ivory"
                        : b.status === "rescheduled" ||
                            b.status === "pending_confirmation"
                          ? "border border-[#C59B27]/60 bg-ivory text-kumkum"
                          : "border border-border-strong bg-parchment text-umber"
                    }`}
                  >
                    {b.status === "confirmed"
                      ? "Confirmed Slot"
                      : b.status === "rescheduled"
                        ? "Rescheduled"
                        : b.status === "pending_confirmation"
                          ? "Pending Desk Review"
                          : b.status === "completed"
                            ? "Completed"
                            : "Cancelled"}
                  </span>
                </div>

                <SacredVoucherCard
                  kind="booking"
                  booking={b}
                  serviceTitle={result.service?.title ?? b.serviceTitleSnapshot}
                  paymentRef={b.paymentId}
                  visitorTimeZone={b.slot.clientTimezone || timeZone}
                  onDownloadIcs={() => downloadBookingIcs(b, result.service)}
                />

                {guidanceSummary ? (
                  <section
                    aria-labelledby="post-session-guidance-heading"
                    className="space-y-2.5 rounded-2xl border border-[#C88A2B] bg-[#FAF6F0] p-5 md:p-6"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C88A2B]">
                      POST-SESSION GUIDANCE &amp; REMEDIES
                    </p>
                    <h2
                      id="post-session-guidance-heading"
                      className="font-display text-2xl font-semibold text-[#231B15]"
                    >
                      Sacred Notes from Pujya Shree Raghu Dada&apos;s Desk
                    </h2>
                    <div className="whitespace-pre-line text-sm leading-relaxed text-[#231B15] md:text-base">
                      {guidanceSummary}
                    </div>
                  </section>
                ) : null}

                {isConfirmedOnlineConsultation ? (
                  hasValidMeetingUrl ? (
                    <div className="no-print flex flex-col gap-3 rounded-2xl border border-[#C59B27] bg-[#F1E8DC] p-5 shadow-[var(--shadow-subtle)] sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-kumkum">
                          Google Meet / Video Room Ready
                        </p>
                        <p className="text-sm text-[#231B15]">
                          Join 5 minutes before your scheduled slot using your
                          private consultation link below.
                        </p>
                      </div>
                      <a
                        href={activeMeetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-kumkum-hover"
                      >
                        Join Google Meet ↗
                      </a>
                    </div>
                  ) : (
                    <div className="no-print rounded-2xl border border-[#C59B27]/40 bg-[#F3ECE1] px-4 py-3.5 text-sm text-[#5C4E44]">
                      Your private Google Meet / Video link will be shared by the
                      desk 1–2 hours before the session via WhatsApp &amp; Email.
                    </div>
                  )
                ) : null}

                {showPrepCard ? (
                  <SessionPrepCard
                    bookingRef={b.bookingReference}
                    devoteeName={b.clientNameSnapshot}
                    serviceTitle={
                      result.service?.title ?? b.serviceTitleSnapshot
                    }
                    category={prepCategory}
                    dateISO={b.slot.dateAnchor}
                    startTimeIST={startClockIST}
                  />
                ) : null}

                {b.status === "confirmed" ? (
                  <ConfirmedReschedulePanel
                    key={b.id}
                    booking={b}
                    service={result.service}
                    contactIdentifier={contactIdentifier}
                    visitorTimeZone={b.slot.clientTimezone || timeZone}
                    whatsappRescheduleUrl={whatsappRescheduleUrl}
                    onSubmitted={(req) =>
                      setResult({
                        kind: "booking",
                        booking: { ...b, rescheduleRequest: req },
                        service: result.service,
                      })
                    }
                  />
                ) : (
                  <div className="no-print flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-parchment/70 p-5 sm:flex-row sm:items-center">
                    <p className="text-xs leading-relaxed text-umber sm:text-sm">
                      Need to adjust this slot? Fixed-slot consultations can be
                      rescheduled free of charge with at least 12 hours&apos;
                      prior notice.
                    </p>
                    <a
                      href={whatsappRescheduleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-kumkum/45 bg-ivory px-5 py-2.5 text-sm font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment"
                    >
                      <span>Request Reschedule on WhatsApp</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                )}

                {/* Collapsible Devotee Reflection Submission */}
                <div className="no-print temple-card-ivory gold-shimmer-border space-y-4 rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                        Devotee Gratitude
                      </p>
                      <p className="mt-0.5 text-sm text-[#5C534A]">
                        Would you like to share a short reflection about your
                        consultation?
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-expanded={isReflectionOpen}
                      onClick={() => setIsReflectionOpen((prev) => !prev)}
                      className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/55 bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#9E3B24] hover:text-[#9E3B24] sm:w-auto sm:text-sm"
                    >
                      {isReflectionOpen
                        ? "Hide Reflection Form"
                        : "Share Your Experience"}
                    </button>
                  </div>

                  {isReflectionOpen ? (
                    <ShareReflectionForm
                      key={b.bookingReference}
                      defaultName={b.clientNameSnapshot}
                      defaultCountry={
                        isIndiaTimezone(b.slot.clientTimezone) ? "India" : ""
                      }
                      defaultCategory={
                        prepCategory === "muhurat_vastu"
                          ? "Vastu Shastra"
                          : "Astrology & Kundli"
                      }
                      referenceId={b.bookingReference}
                    />
                  ) : null}
                </div>
              </div>
            );
          })()
        : null}

      {/* Result State B — Verified Pooja / Katha Voucher & 3-Step Pipeline */}
      {result?.kind === "inquiry"
        ? (() => {
            const inq = result.inquiry;
            const st = inq.status;
            const step2Done = st === "contacted" || st === "finalized";
            const step3Done = st === "finalized";

            const steps = [
              {
                num: "01",
                label: "Request Received",
                active: true,
              },
              {
                num: "02",
                label: "Desk Reviewing & Connecting",
                active: step2Done,
              },
              {
                num: "03",
                label: "Muhurat & Dakshina Finalized",
                active: step3Done,
              },
            ] as const;

            const followUpUrl = `${ACHARYA_PROFILE.whatsappUrl}?text=${encodeURIComponent(
              `Radhe Radhe! Checking in on my inquiry (${inq.inquiryReference}) for ${
                inq.serviceTitle || INTENT_LABELS[inq.intent]
              }.`
            )}`;
            const confirmedMuhurat = (inq.confirmedMuhuratLabel ?? "").trim();
            const ceremonyGuidance = (inq.devoteeGuidanceNote ?? "").trim();
            const streamUrl = (inq.ceremonyStreamUrl ?? "").trim();
            const hasValidStreamUrl = streamUrl.startsWith("https://");
            const hasCeremonyCoordination = Boolean(
              confirmedMuhurat || ceremonyGuidance || hasValidStreamUrl
            );

            return (
              <div className="space-y-5">
                <SacredVoucherCard kind="inquiry" inquiry={inq} />

                {hasCeremonyCoordination ? (
                  <section
                    aria-labelledby="inquiry-muhurat-guidance-heading"
                    className="temple-card-ivory gold-shimmer-border space-y-3 rounded-2xl p-5 md:p-6"
                  >
                    <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                      Finalized Muhurat &amp; Sacred Arrangements
                    </p>
                    <h2
                      id="inquiry-muhurat-guidance-heading"
                      className="font-display text-2xl font-semibold text-[#231B15]"
                    >
                      Ceremony Schedule &amp; Samagri Guidance
                    </h2>

                    {confirmedMuhurat ? (
                      <div className="rounded-xl border border-[#C59B27]/40 bg-[#F2E9DC] px-4 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E3B24]">
                          Finalized Muhurat &amp; IST Timing
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#231B15] md:text-base">
                          {confirmedMuhurat}
                        </p>
                      </div>
                    ) : null}

                    {ceremonyGuidance ? (
                      <div className="whitespace-pre-line text-sm leading-relaxed text-[#231B15] md:text-base">
                        {ceremonyGuidance}
                      </div>
                    ) : null}

                    {hasValidStreamUrl ? (
                      <div className="pt-1">
                        <a
                          href={streamUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#9E3B24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A] sm:w-auto"
                        >
                          Join Live E-Pooja / Satsang Room ↗
                        </a>
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {/* 3-Step Pipeline Tracker */}
                <section
                  aria-label="Sacred inquiry progress"
                  className="no-print space-y-4 rounded-2xl border border-border-subtle bg-ivory p-6"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
                    Coordination Progress
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {steps.map((step) => (
                      <div
                        key={step.num}
                        className={`rounded-xl border p-4 ${
                          step.active
                            ? "border-marigold bg-parchment"
                            : "border-border-subtle bg-ivory opacity-65"
                        }`}
                      >
                        <p className="font-display text-lg font-semibold text-kumkum">
                          {step.num}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {step.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  {st === "archived" ? (
                    <p className="text-xs text-umber">
                      This inquiry is currently archived. Message our desk
                      anytime to reopen planning.
                    </p>
                  ) : null}

                  <a
                    href={followUpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:w-auto"
                  >
                    <span>Connect with Desk on WhatsApp</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </section>

                {/* Collapsible Devotee Reflection Submission */}
                <div className="no-print temple-card-ivory gold-shimmer-border space-y-4 rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                        Devotee Gratitude
                      </p>
                      <p className="mt-0.5 text-sm text-[#5C534A]">
                        Share a brief blessing or reflection from your ceremony
                        or Katha coordination.
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-expanded={isReflectionOpen}
                      onClick={() => setIsReflectionOpen((prev) => !prev)}
                      className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/55 bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#9E3B24] hover:text-[#9E3B24] sm:w-auto sm:text-sm"
                    >
                      {isReflectionOpen
                        ? "Hide Reflection Form"
                        : "Share Your Experience"}
                    </button>
                  </div>

                  {isReflectionOpen ? (
                    <ShareReflectionForm
                      key={inq.inquiryReference}
                      defaultName={inq.fullName}
                      defaultCity={inq.city}
                      defaultCountry={inq.country}
                      defaultCategory={
                        (inq.intent === "katha"
                          ? "Shrimad Bhagwat Katha"
                          : "Live NRI E-Pooja") as ReflectionOfferingCategory
                      }
                      referenceId={inq.inquiryReference}
                    />
                  ) : null}
                </div>
              </div>
            );
          })()
        : null}
    </div>
  );
}
