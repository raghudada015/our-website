"use client";

import { formatMoney } from "@/lib/currency";
import { siteConfig } from "@/lib/siteConfig";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "@/lib/timezone";
import type {
  Booking,
  BookingStatus,
  DeliveryMode,
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";

export type SacredVoucherCardProps =
  | {
      kind: "booking";
      booking: Booking;
      serviceTitle?: string;
      paymentRef?: string;
      visitorTimeZone?: string;
      onDownloadIcs?: () => void;
    }
  | {
      kind: "inquiry";
      inquiry: ServiceInquiry;
    };

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video (Google Meet / WhatsApp)",
  online_audio: "Online Audio Consultation",
  in_person_temple: "In-Person Consultation",
  in_person_residence: "In-Person Residence / Site Visit",
  on_site_katha: "On-Site Event",
};

const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: "Paid • Confirmed",
  rescheduled: "Rescheduled",
  pending_confirmation: "Pending Desk Review",
  pending_payment: "Pending Payment",
  completed: "Completed",
  cancelled_by_client: "Cancelled",
  cancelled_by_admin: "Cancelled",
  no_show: "Missed",
};

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General Inquiry",
};

const INQUIRY_STATUS_LABELS: Record<ServiceInquiryStatus, string> = {
  new: "Request Received",
  contacted: "Desk Reviewing",
  finalized: "Muhurat & Dakshina Finalized",
  archived: "Archived",
};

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

export function SacredVoucherCard(props: SacredVoucherCardProps) {
  const siteHost = siteConfig.siteUrl.replace(/^https?:\/\//, "");

  if (props.kind === "booking") {
    const { booking, serviceTitle, paymentRef, visitorTimeZone, onDownloadIcs } =
      props;
    const resolvedTitle = serviceTitle || booking.serviceTitleSnapshot;
    const localTz = visitorTimeZone || booking.slot.clientTimezone || ANCHOR_TIMEZONE;
    const showDual = !isIndiaTimezone(localTz);
    const startDate = new Date(booking.slot.startTimeUtc);

    const istDate = formatReadableDateInTimezone(startDate, ANCHOR_TIMEZONE);
    const istTime = formatTimeRange(
      booking.slot.startTimeUtc,
      booking.slot.endTimeUtc,
      ANCHOR_TIMEZONE
    );
    const localDate = formatReadableDateInTimezone(startDate, localTz);
    const localTime = formatTimeRange(
      booking.slot.startTimeUtc,
      booking.slot.endTimeUtc,
      localTz
    );

    const paidAmount = formatMoney(booking.quotedAmount);
    const resolvedPayRef = paymentRef || booking.paymentId || "Verified";

    const familyShareText = encodeURIComponent(
      [
        `Radhe Radhe! Consultation confirmed with ${siteConfig.brandName}.`,
        `Reference: ${booking.bookingReference}`,
        `Service: ${resolvedTitle} (${MODE_LABELS[booking.deliveryMode]})`,
        `IST Time: ${istDate} • ${istTime}`,
        showDual ? `Local Time: ${localDate} • ${localTime}` : "",
        `Desk Contact: ${siteConfig.deskPhoneDisplay}`,
      ]
        .filter(Boolean)
        .join("\n")
    );

    return (
      <article
        aria-label={`Official Consultation Voucher ${booking.bookingReference}`}
        className="print-voucher overflow-hidden rounded-2xl border border-marigold/65 bg-[#FAF6F0]"
      >
        {/* Top Header Band */}
        <div className="flex flex-col justify-between gap-3 border-b border-border-subtle bg-parchment px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold">
              Radhe Radhe • Jay Dwarkadhish
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
              {siteConfig.brandName}
            </h2>
            <p className="text-xs font-medium text-umber">
              Official Sacred Desk Record
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            <span className="rounded-full border border-kumkum/40 bg-[#FAF6F0] px-3 py-1 font-mono text-xs font-semibold text-kumkum">
              {booking.bookingReference}
            </span>
            <span className="rounded-full border border-marigold/50 bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-ink">
              {BOOKING_STATUS_LABELS[booking.status]}
            </span>
          </div>
        </div>

        {/* Body Grid */}
        <div className="space-y-4 bg-[#FAF6F0] p-5 md:p-6">
          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-umber">
                Devotee Name
              </dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {booking.clientNameSnapshot}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-umber">
                Contact on Record
              </dt>
              <dd className="mt-0.5 break-all font-medium text-ink">
                {booking.clientPhoneSnapshot} • {booking.clientEmailSnapshot}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-umber">
                Consultation Offering
              </dt>
              <dd className="mt-0.5 font-semibold text-ink">{resolvedTitle}</dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-umber">
                Session Mode
              </dt>
              <dd className="mt-0.5 font-medium text-ink">
                {MODE_LABELS[booking.deliveryMode]}
                {booking.quotedAmount.currency === "INR"
                  ? " • India Consultation"
                  : ` • ${booking.slot.durationMinutes}-Minute Call`}
              </dd>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-border-subtle bg-parchment/70 p-3.5">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-marigold">
                Confirmed Appointment Schedule
              </dt>
              <dd className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <span className="block text-xs text-umber">
                    India Standard Time (IST)
                  </span>
                  <span className="font-semibold text-ink">
                    {istDate} • {istTime}
                  </span>
                </div>
                {showDual ? (
                  <div>
                    <span className="block text-xs text-umber">
                      Local Time ({localTz.replace(/_/g, " ")})
                    </span>
                    <span className="font-semibold text-kumkum">
                      {localDate} • {localTime}
                    </span>
                  </div>
                ) : null}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-umber">
                Consultation Fee Paid
              </dt>
              <dd className="mt-0.5 font-display text-xl font-semibold text-kumkum">
                {paidAmount}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-umber">
                Payment Receipt Ref
              </dt>
              <dd className="mt-0.5 font-mono text-xs font-semibold text-ink sm:text-sm">
                {resolvedPayRef}
              </dd>
            </div>
          </dl>

          {/* Desk Footer Note */}
          <div className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-umber">
            Official Seva &amp; Katha Desk: {siteConfig.deskPhoneDisplay} (WhatsApp /
            Call) • {siteHost} • Reschedules require 12 hours&apos; prior notice.
          </div>

          {/* Action Bar (hidden when printing) */}
          <div className="no-print flex flex-col flex-wrap gap-3 border-t border-border-subtle pt-4 sm:flex-row">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:text-sm"
            >
              Print / Save PDF Receipt
            </button>

            <a
              href={`https://wa.me/?text=${familyShareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-kumkum/45 bg-parchment px-5 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-ivory sm:text-sm"
            >
              <span>Share with Family on WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>

            {onDownloadIcs ? (
              <button
                type="button"
                onClick={onDownloadIcs}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold sm:text-sm"
              >
                Download .ics
              </button>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  // Mode B — Pooja, Live NRI E-Pooja & Shrimad Bhagwat Katha Acknowledgement
  const { inquiry } = props;
  const intentLabel = INTENT_LABELS[inquiry.intent] ?? "Sacred Request";
  const offeringTitle = inquiry.serviceTitle || intentLabel;
  const locationLabel = [inquiry.city, inquiry.country]
    .filter(Boolean)
    .join(", ");

  const familyShareInquiryText = encodeURIComponent(
    [
      `Radhe Radhe! Sacred ceremony inquiry submitted to ${siteConfig.brandName}'s Seva Desk.`,
      `Reference: ${inquiry.inquiryReference}`,
      `Ceremony / Program: ${offeringTitle}`,
      inquiry.preferredDateOrMonth
        ? `Preferred Dates: ${inquiry.preferredDateOrMonth}`
        : "",
      `Desk Contact: ${siteConfig.deskPhoneDisplay}`,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <article
      aria-label={`Official Sacred Inquiry Slip ${inquiry.inquiryReference}`}
      className="print-voucher overflow-hidden rounded-2xl border border-marigold/65 bg-[#FAF6F0]"
    >
      {/* Top Header Band */}
      <div className="flex flex-col justify-between gap-3 border-b border-border-subtle bg-parchment px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold">
            Radhe Radhe • Jay Dwarkadhish
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
            {siteConfig.brandName}
          </h2>
          <p className="text-xs font-medium text-umber">
            Official Sacred Desk Record
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <span className="rounded-full border border-kumkum/40 bg-[#FAF6F0] px-3 py-1 font-mono text-xs font-semibold text-kumkum">
            {inquiry.inquiryReference}
          </span>
          <span className="rounded-full border border-marigold/50 bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-ink">
            {INQUIRY_STATUS_LABELS[inquiry.status]}
          </span>
        </div>
      </div>

      {/* Body Grid */}
      <div className="space-y-4 bg-[#FAF6F0] p-5 md:p-6">
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-umber">
              Devotee / Host Name
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {inquiry.fullName}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-umber">
              Location
            </dt>
            <dd className="mt-0.5 font-medium text-ink">
              {locationLabel || inquiry.country}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-umber">
              Requested Ceremony / Katha
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">{offeringTitle}</dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-umber">
              Track / Category
            </dt>
            <dd className="mt-0.5 font-medium text-ink">{intentLabel}</dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-umber">
              Preferred Date / Month
            </dt>
            <dd className="mt-0.5 font-medium text-ink">
              {inquiry.preferredDateOrMonth || "To be decided with Desk"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-umber">
              Dakshina &amp; Muhurat
            </dt>
            <dd className="mt-0.5 font-semibold text-kumkum">
              Finalized via Desk ({siteConfig.deskPhoneDisplay})
            </dd>
          </div>
        </dl>

        {/* Desk Footer Note */}
        <div className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-umber">
          Official Seva &amp; Katha Desk: {siteConfig.deskPhoneDisplay} (WhatsApp /
          Call) • {siteHost} • Muhurat, Samagri, and Dakshina are coordinated
          personally with your family.
        </div>

        {/* Action Bar */}
        <div className="no-print flex flex-col flex-wrap gap-3 border-t border-border-subtle pt-4 sm:flex-row">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:text-sm"
          >
            Print / Save PDF Acknowledgement
          </button>

          <a
            href={`https://wa.me/?text=${familyShareInquiryText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-kumkum/45 bg-parchment px-5 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-ivory sm:text-sm"
          >
            <span>Share with Family on WhatsApp</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  );
}
