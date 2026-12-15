"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SacredVoucherCard } from "@/components/ui/SacredVoucherCard";
import { downloadBookingIcs } from "@/lib/calendarIcs";
import { recordSavedSacredReference } from "@/lib/devoteeMemory";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "@/lib/timezone";
import type { Booking, Payment, Service } from "@/lib/types";
import { SessionPrepCard } from "./SessionPrepCard";

interface BookingConfirmationViewProps {
  booking: Booking;
  payment: Payment | null;
  service: Service | null;
}

type CopyTarget = "meet" | "track" | null;

function formatTimeRange(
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

export function BookingConfirmationView({
  booking,
  payment,
  service,
}: BookingConfirmationViewProps) {
  const startDate = new Date(booking.slot.startTimeUtc);
  const istDateLabel = formatReadableDateInTimezone(startDate, ANCHOR_TIMEZONE);
  const clientDateLabel = formatReadableDateInTimezone(
    startDate,
    booking.slot.clientTimezone
  );
  const clientTimeLabel = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    booking.slot.clientTimezone
  );
  const istTimeLabel = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    ANCHOR_TIMEZONE
  );
  const showDualTime = !isIndiaTimezone(booking.slot.clientTimezone);

  const isVastu = service?.category === "muhurat_vastu";
  const startTimeIST = new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(startDate)
    .replace(/\s+/g, " ")
    .trim();

  const resolvedServiceTitle = service?.title ?? booking.serviceTitleSnapshot;
  const canonicalTrackPath = `/track?ref=${encodeURIComponent(
    booking.bookingReference
  )}`;
  const meetingHref = (booking.meetingUrl ?? booking.meetingLink ?? "").trim();
  const isOnlineConsultation =
    booking.deliveryMode === "online_video" ||
    booking.deliveryMode === "online_audio";
  const showGoogleMeetRoomCard = isOnlineConsultation && Boolean(meetingHref);

  const [copiedTarget, setCopiedTarget] = useState<CopyTarget>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    recordSavedSacredReference({
      referenceId: booking.bookingReference,
      kind: "booking",
      title: resolvedServiceTitle,
      contactIdentifier:
        booking.clientEmailSnapshot || booking.clientPhoneSnapshot,
      dateLabel: `${booking.slot.dateAnchor} • ${startTimeIST} IST`,
    });
  }, [
    booking.bookingReference,
    booking.clientEmailSnapshot,
    booking.clientPhoneSnapshot,
    booking.slot.dateAnchor,
    resolvedServiceTitle,
    startTimeIST,
  ]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyText(text: string, target: Exclude<CopyTarget, null>) {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedTarget(null);
      }, 2500);
    } catch {
      setCopiedTarget(null);
    }
  }

  const whatsappConfirmText = encodeURIComponent(
    [
      "Radhe Radhe! My consultation is confirmed.",
      `Booking Ref: ${booking.bookingReference}`,
      `Service: ${resolvedServiceTitle}`,
      `Date & Time (IST): ${istDateLabel}, ${istTimeLabel}${
        showDualTime ? ` (Local: ${clientDateLabel}, ${clientTimeLabel})` : ""
      }`,
      `Name: ${booking.clientNameSnapshot}`,
      meetingHref ? `Google Meet: ${meetingHref}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  );
  const whatsappDeskHref = `${ACHARYA_PROFILE.whatsappUrl}?text=${whatsappConfirmText}`;
  const shareVoucherWhatsappHref = `https://wa.me/?text=${encodeURIComponent(
    [
      `Radhe Radhe — Sacred Consultation Voucher (${booking.bookingReference})`,
      `Offering: ${resolvedServiceTitle}`,
      `Date & Time (IST): ${istDateLabel}, ${istTimeLabel}${
        showDualTime ? ` (Local: ${clientDateLabel}, ${clientTimeLabel})` : ""
      }`,
      `Track Booking: ${
        typeof window !== "undefined"
          ? `${window.location.origin}${canonicalTrackPath}`
          : canonicalTrackPath
      }`,
    ].join("\n")
  )}`;

  const isInPerson =
    booking.deliveryMode === "in_person_temple" ||
    booking.deliveryMode === "in_person_residence";
  const isAudioCall = booking.deliveryMode === "online_audio";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Sacred Confirmation Header */}
      <div className="no-print text-center">
        <div
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-marigold/65 bg-parchment text-kumkum"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
            <path
              d="M5 12.5L9.5 17L19 7.5"
              stroke="#C88A2B"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="mt-4 font-serif text-xs font-semibold uppercase tracking-[0.2em] text-marigold sm:text-sm">
          Radhe Radhe • Your Consultation Is Confirmed
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Booking Confirmed
        </h1>
      </div>

      {/* Prominent Sacred Video Room (Google Meet) Card */}
      {showGoogleMeetRoomCard ? (
        <section
          aria-labelledby="sacred-meet-room-heading"
          className="no-print temple-card-dark rounded-2xl border border-[#C59B27]/55 p-6 text-[#FAF6F0]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#E7C664]">
                Sacred Video Room (Google Meet)
              </p>
              <h2
                id="sacred-meet-room-heading"
                className="mt-1.5 font-display text-2xl font-semibold text-[#FAF6F0]"
              >
                Your Private Consultation Room Is Ready
              </h2>
              <p className="mt-1.5 text-xs text-[#D8CBB8] sm:text-sm">
                {istDateLabel} • {istTimeLabel}
                {showDualTime
                  ? ` (Local: ${clientDateLabel} • ${clientTimeLabel})`
                  : ""}
              </p>
              <p className="mt-2.5 truncate rounded-lg border border-[#C59B27]/35 bg-[#120C09]/80 px-3 py-2 font-mono text-xs text-[#F0D278]">
                {meetingHref}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={meetingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822F1C] sm:w-auto"
            >
              <span>Join / Test Google Meet</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopyText(meetingHref, "meet")}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#C59B27]/55 bg-[#281712] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#F0D278] sm:w-auto"
            >
              {copiedTarget === "meet" ? "Copied ✓" : "Copy Link"}
            </button>

            <button
              type="button"
              onClick={() => downloadBookingIcs(booking, service)}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#C59B27]/35 bg-transparent px-5 py-2.5 text-sm font-semibold text-[#E7C664] transition-colors hover:border-[#F0D278] hover:text-[#FAF6F0] sm:w-auto"
            >
              Add to Calendar (.ics)
            </button>
          </div>
        </section>
      ) : null}

      {/* Centerpiece Printable Voucher & Receipt */}
      <SacredVoucherCard
        kind="booking"
        booking={booking}
        serviceTitle={resolvedServiceTitle}
        paymentRef={payment?.receiptNumber ?? booking.paymentId}
        visitorTimeZone={booking.slot.clientTimezone}
        onDownloadIcs={() => downloadBookingIcs(booking, service)}
      />

      {/* Direct Status Link Strip */}
      <div className="no-print flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-[#F3ECE1] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Direct Status Link
          </p>
          <Link
            href={canonicalTrackPath}
            className="mt-0.5 block truncate font-mono text-xs font-medium text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover sm:text-sm"
          >
            /track?ref={booking.bookingReference}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined") {
              void handleCopyText(
                `${window.location.origin}${canonicalTrackPath}`,
                "track"
              );
            }
          }}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-border-strong bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40 sm:text-sm"
        >
          {copiedTarget === "track" ? "Copied ✓" : "Copy Track Link"}
        </button>
      </div>

      {/* Google Meet / Call Joining Instructions */}
      <section
        aria-labelledby="join-instructions-heading"
        className="no-print rounded-2xl border border-[#C59B27]/45 bg-[#FAF6F0] p-6"
      >
        <p
          style={{ fontFamily: "var(--font-ceremonial)" }}
          className="text-[11px] font-bold uppercase tracking-[0.18em] text-marigold"
        >
          {isInPerson
            ? "In-Person Visit Instructions"
            : isAudioCall
              ? "Voice Call Instructions"
              : "Google Meet & Video Call Instructions"}
        </p>
        <h2
          id="join-instructions-heading"
          className="mt-1 font-display text-2xl font-semibold text-ink"
        >
          How to Join Your Consultation
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-[#F1E8DC]/60 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-kumkum">
              01 • 15 Mins Prior
            </p>
            <p className="mt-1 text-xs leading-relaxed text-umber">
              {isInPerson
                ? "Arrive 10 minutes ahead at our Adajan, Surat consultation desk with your RD reference."
                : showGoogleMeetRoomCard
                  ? "Use your Sacred Video Room (Google Meet) link above; join 5 minutes before start time."
                  : "Your private Google Meet link & WhatsApp reminder arrive 15 minutes before start time."}
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-[#F1E8DC]/60 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-kumkum">
              02 • Direct Session
            </p>
            <p className="mt-1 text-xs leading-relaxed text-umber">
              {isInPerson
                ? "Have printed birth charts or property floor plans ready for review."
                : isAudioCall
                  ? `Expect a call or WhatsApp Audio ring at ${booking.clientPhoneSnapshot}.`
                  : "Join Google Meet via one tap from phone or laptop in a quiet room."}
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-[#F1E8DC]/60 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-kumkum">
              03 • Desk Support
            </p>
            <p className="mt-1 text-xs leading-relaxed text-umber">
              Share floor plans or rescheduling requests via{" "}
              <strong className="font-semibold text-ink">
                {ACHARYA_PROFILE.kathaContactDisplay}
              </strong>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Pre-Session Preparation Checklist */}
      <SessionPrepCard
        bookingRef={booking.bookingReference}
        devoteeName={booking.clientNameSnapshot}
        serviceTitle={service?.title ?? booking.serviceTitleSnapshot}
        category={service?.category ?? "vedic_astrology"}
        dateISO={booking.slot.dateAnchor}
        startTimeIST={startTimeIST}
      />

      {/* Next Steps Checklist */}
      <section
        aria-labelledby="next-steps-heading"
        className="no-print rounded-2xl border border-border-subtle bg-parchment/75 p-6 md:p-8"
      >
        <h2
          id="next-steps-heading"
          className="font-display text-2xl font-semibold text-ink"
        >
          Next Steps Before Your Session
        </h2>
        <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-umber sm:text-sm">
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
            />
            <span>
              {showGoogleMeetRoomCard
                ? "Your Google Meet room above and sacred voucher are confirmed for "
                : "Your Google Meet / video link and reminder will be shared to "}
              <strong className="font-medium text-ink">
                {booking.clientPhoneSnapshot}
              </strong>{" "}
              and{" "}
              <strong className="font-medium text-ink">
                {booking.clientEmailSnapshot}
              </strong>
              .
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
            />
            <span>
              {isVastu
                ? "Have a floor plan PDF or photo? Send it directly on our WhatsApp desk (+91 63555 80770) right now so Pujya Shree Raghu Dada can review it beforehand."
                : "Keep your birth details and up to three focused questions ready so you get the most clarity from your session."}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
            />
            <span>
              If you ever need to reschedule, message our desk at least 12 hours
              prior at {ACHARYA_PROFILE.kathaContactDisplay}.
            </span>
          </li>
        </ul>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={whatsappDeskHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:w-auto"
          >
            <span>Message Seva Desk on WhatsApp</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href={shareVoucherWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-[#C59B27]/55 bg-ivory px-6 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment sm:w-auto"
          >
            <span>Share Voucher on WhatsApp</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      {/* Footer Navigation Links */}
      <div className="no-print flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center px-4 text-sm font-semibold text-kumkum underline decoration-marigold/70 underline-offset-4 hover:text-kumkum-hover"
        >
          Return to Home
        </Link>
        <span aria-hidden="true" className="text-border-strong">
          •
        </span>
        <Link
          href="/services"
          className="inline-flex min-h-[44px] items-center px-4 text-sm font-semibold text-umber underline decoration-border-strong underline-offset-4 hover:text-ink"
        >
          Explore Services
        </Link>
      </div>
    </div>
  );
}
