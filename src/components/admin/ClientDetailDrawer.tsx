"use client";

import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { formatMoney } from "@/lib/currency";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "@/lib/timezone";
import type {
  BookingStatus,
  Client,
  DeliveryMode,
  DevoteeLanguage,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

export type ClientProfile = Client;

interface ClientDetailDrawerProps {
  client: ClientProfile | null;
  onClose: () => void;
}

const LANGUAGE_LABELS: Record<DevoteeLanguage, string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
};

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person",
  in_person_residence: "In-Person",
  on_site_katha: "On-Site Katha",
};

const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: "Pending Payment",
  pending_confirmation: "Pending",
  confirmed: "Confirmed",
  rescheduled: "Rescheduled",
  completed: "Completed",
  cancelled_by_client: "Cancelled",
  cancelled_by_admin: "Cancelled",
  no_show: "No Show",
};

const INQUIRY_INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General",
};

const INQUIRY_STATUS_LABELS: Record<ServiceInquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  finalized: "Finalized",
  archived: "Archived",
};

function normalizeDigits(phone: string | undefined): string {
  return (phone ?? "").replace(/\D/g, "");
}

function phonesMatch(a: string | undefined, b: string | undefined): boolean {
  const digitsA = normalizeDigits(a);
  const digitsB = normalizeDigits(b);
  if (digitsA.length < 7 || digitsB.length < 7) return false;
  if (digitsA === digitsB) return true;
  return digitsA.slice(-10) === digitsB.slice(-10);
}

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

function ClientDetailDrawerBody({
  client,
  onClose,
}: {
  client: ClientProfile;
  onClose: () => void;
}) {
  const { bookings, inquiries, payments, services } = useAppStore();

  useDrawerBehavior(true, onClose);

  const serviceById = useMemo(() => {
    const map = new Map<string, (typeof services)[number]>();
    for (const s of services) {
      map.set(s.id, s);
    }
    return map;
  }, [services]);

  const matchedBookings = useMemo(() => {
    const emailLower = client.email.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (b.serviceKind !== "consultation") return false;
        if (b.clientId === client.id) return true;
        if (
          emailLower &&
          b.clientEmailSnapshot.trim().toLowerCase() === emailLower
        ) {
          return true;
        }
        return (
          phonesMatch(b.clientPhoneSnapshot, client.phoneE164) ||
          phonesMatch(b.clientPhoneSnapshot, client.whatsappE164)
        );
      })
      .sort((a, b) => b.slot.startTimeUtc.localeCompare(a.slot.startTimeUtc));
  }, [bookings, client]);

  const matchedInquiries = useMemo(() => {
    const emailLower = client.email.trim().toLowerCase();
    return inquiries
      .filter((inq) => {
        if (emailLower && inq.email.trim().toLowerCase() === emailLower) {
          return true;
        }
        return (
          phonesMatch(inq.phoneWhatsApp, client.phoneE164) ||
          phonesMatch(inq.phoneWhatsApp, client.whatsappE164)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [inquiries, client]);

  const totalPaidDisplay = useMemo(() => {
    const bookingIds = new Set(matchedBookings.map((b) => b.id));
    const matchedPayments = payments.filter(
      (p) =>
        (p.clientId === client.id || bookingIds.has(p.bookingId)) &&
        p.status === "captured"
    );

    let inrMinor = 0;
    let usdMinor = 0;
    const paidBookingIds = new Set<string>();

    for (const payment of matchedPayments) {
      paidBookingIds.add(payment.bookingId);
      if (payment.amount.currency === "USD") {
        usdMinor += payment.amount.amountMinor;
      } else {
        inrMinor += payment.amount.amountMinor;
      }
    }

    for (const booking of matchedBookings) {
      if (
        booking.paymentStatus === "captured" &&
        !paidBookingIds.has(booking.id)
      ) {
        if (booking.quotedAmount.currency === "USD") {
          usdMinor += booking.quotedAmount.amountMinor;
        } else {
          inrMinor += booking.quotedAmount.amountMinor;
        }
      }
    }

    const parts: string[] = [];
    if (inrMinor > 0) {
      parts.push(formatMoney({ amountMinor: inrMinor, currency: "INR" }));
    }
    if (usdMinor > 0) {
      parts.push(formatMoney({ amountMinor: usdMinor, currency: "USD" }));
    }
    return parts.length > 0 ? parts.join(" + ") : "₹0";
  }, [matchedBookings, payments, client.id]);

  const primaryPhone = client.whatsappE164 || client.phoneE164;
  const phoneDigits = normalizeDigits(primaryPhone);
  const whatsappText = encodeURIComponent(
    `Radhe Radhe ${client.fullName} ji, greetings from ${ACHARYA_PROFILE.name}'s desk.`
  );
  const whatsappHref = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${whatsappText}`
    : `${ACHARYA_PROFILE.whatsappUrl}?text=${whatsappText}`;

  const locationLabel = [client.city, client.country]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-detail-heading"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-subtle bg-[#FAF6F0]">
        {/* Sticky Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border-subtle bg-[#FAF6F0] px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
              DEVOTEE FAMILY RECORD
            </p>
            <p className="mt-0.5 text-xs text-umber">
              Unified Consultations &amp; Sacred Inquiries
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close devotee profile drawer"
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-parchment px-4 text-xs font-semibold text-ink transition-colors hover:border-marigold"
          >
            Close
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Header & Contact Summary Card */}
          <section className="bg-[#F3ECE1] border border-border-subtle p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                  DEVOTEE FAMILY RECORD
                </p>
                <h2
                  id="client-detail-heading"
                  className="mt-1 font-display text-2xl font-semibold text-ink"
                >
                  {client.fullName}
                </h2>
                <p className="mt-0.5 text-sm text-umber">
                  {locationLabel || client.country}
                </p>
              </div>

              <span className="inline-flex items-center border border-border-subtle bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-ink">
                {LANGUAGE_LABELS[client.preferredLanguage] ?? "English"}
              </span>
            </div>

            <div className="space-y-1 border-t border-border-subtle pt-3 text-xs text-umber sm:text-sm">
              <p>
                <span className="font-medium text-ink">WhatsApp / Phone:</span>{" "}
                {primaryPhone}
              </p>
              <p>
                <span className="font-medium text-ink">Email:</span>{" "}
                {client.email || "Not recorded"}
              </p>
            </div>

            <div className="pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
              >
                <span>Message on WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>

          {/* Summary Metrics Row */}
          <section
            aria-label="Devotee activity metrics"
            className="grid grid-cols-3 gap-3"
          >
            <div className="border border-border-subtle bg-[#F3ECE1]/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-umber">
                Consultations
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
                {matchedBookings.length}
              </p>
            </div>

            <div className="border border-border-subtle bg-[#F3ECE1]/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-umber">
                Sacred Inquiries
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
                {matchedInquiries.length}
              </p>
            </div>

            <div className="border border-border-subtle bg-[#F3ECE1]/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-umber">
                Total Paid
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-kumkum sm:text-xl">
                {totalPaidDisplay}
              </p>
            </div>
          </section>

          {/* Section A — Astrology & Vastu Consultations */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
              <h3 className="font-display text-lg font-semibold text-ink">
                Astrology &amp; Vastu Consultations
              </h3>
              <span className="text-xs font-medium text-umber">
                {matchedBookings.length}
              </span>
            </div>

            {matchedBookings.length === 0 ? (
              <div className="border border-border-subtle bg-[#F3ECE1]/45 p-4 text-xs text-umber">
                No fixed-slot Astrology or Vastu consultations recorded yet.
              </div>
            ) : (
              <ul className="space-y-3">
                {matchedBookings.map((booking) => {
                  const srv = serviceById.get(booking.serviceId);
                  const serviceTitle =
                    srv?.title ?? booking.serviceTitleSnapshot;
                  const istDate = formatReadableDateInTimezone(
                    new Date(booking.slot.startTimeUtc),
                    ANCHOR_TIMEZONE
                  );
                  const istTime = formatClockRange(
                    booking.slot.startTimeUtc,
                    booking.slot.endTimeUtc,
                    ANCHOR_TIMEZONE
                  );
                  const showDual = !isIndiaTimezone(booking.slot.clientTimezone);
                  const localTime = showDual
                    ? formatClockRange(
                        booking.slot.startTimeUtc,
                        booking.slot.endTimeUtc,
                        booking.slot.clientTimezone
                      )
                    : null;
                  const isPaid = booking.paymentStatus === "captured";

                  return (
                    <li
                      key={booking.id}
                      className="border border-border-subtle bg-[#FAF6F0] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-kumkum">
                          {booking.bookingReference}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="border border-border-subtle bg-[#F3ECE1] px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                            {BOOKING_STATUS_LABELS[booking.status]}
                          </span>
                          <span
                            className={`border px-2.5 py-0.5 text-[11px] font-semibold ${
                              isPaid
                                ? "border-marigold/60 bg-marigold/15 text-ink"
                                : "border-border-subtle bg-[#F3ECE1] text-umber"
                            }`}
                          >
                            {isPaid ? "Paid" : "Pending"} •{" "}
                            {formatMoney(booking.quotedAmount)}
                          </span>
                        </div>
                      </div>

                      <p className="font-medium text-ink">{serviceTitle}</p>

                      <div className="text-xs text-umber space-y-0.5">
                        <p>
                          {MODE_LABELS[booking.deliveryMode]} • {istDate} •{" "}
                          {istTime}
                        </p>
                        {localTime ? (
                          <p>
                            Local ({booking.slot.clientTimezone}): {localTime}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Section B — Pooja, Live NRI E-Pooja & Bhagwat Katha Inquiries */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
              <h3 className="font-display text-lg font-semibold text-ink">
                Pooja, Live NRI E-Pooja &amp; Katha Inquiries
              </h3>
              <span className="text-xs font-medium text-umber">
                {matchedInquiries.length}
              </span>
            </div>

            {matchedInquiries.length === 0 ? (
              <div className="border border-border-subtle bg-[#F3ECE1]/45 p-4 text-xs text-umber">
                No Pooja, Live NRI E-Pooja, or Bhagwat Katha inquiries linked
                yet.
              </div>
            ) : (
              <ul className="space-y-3">
                {matchedInquiries.map((inquiry) => (
                  <li
                    key={inquiry.id}
                    className="border border-border-subtle bg-[#FAF6F0] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-kumkum">
                        {inquiry.inquiryReference}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="border border-border-subtle bg-[#F3ECE1] px-2.5 py-0.5 text-[11px] font-medium text-ink">
                          {INQUIRY_INTENT_LABELS[inquiry.intent]}
                        </span>
                        <span className="border border-marigold/50 bg-[#F3ECE1] px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                          {INQUIRY_STATUS_LABELS[inquiry.status]}
                        </span>
                      </div>
                    </div>

                    <p className="font-medium text-ink">
                      {inquiry.serviceTitle ||
                        INQUIRY_INTENT_LABELS[inquiry.intent]}
                    </p>

                    {inquiry.preferredDateOrMonth ? (
                      <p className="text-xs text-umber">
                        Preferred Window: {inquiry.preferredDateOrMonth}
                      </p>
                    ) : null}

                    <p className="text-xs leading-relaxed text-umber">
                      {inquiry.familyGotraOrNotes}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export function ClientDetailDrawer({
  client,
  onClose,
}: ClientDetailDrawerProps) {
  if (!client) return null;

  return (
    <ClientDetailDrawerBody
      key={client.id}
      client={client}
      onClose={onClose}
    />
  );
}
