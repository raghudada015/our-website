"use client";

import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { formatMoney } from "@/lib/currency";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  BookingStatus,
  Client,
  DeliveryMode,
  DevoteeLanguage,
  PaymentGateway,
  PaymentMethod,
  PaymentStatus,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

interface ClientHistoryDrawerProps {
  clientId: string | null;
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
  in_person_residence: "On-Site / In-Person",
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

const GATEWAY_LABELS: Record<PaymentGateway, string> = {
  razorpay: "Razorpay",
  stripe: "Stripe",
  bank_transfer: "Bank Transfer",
  upi_manual: "UPI Desk",
  cash_dakshina: "Desk Receipt",
};

const METHOD_LABELS: Record<PaymentMethod, string> = {
  upi: "UPI",
  card: "Card",
  netbanking: "NetBanking",
  wallet: "Wallet",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  wire_transfer: "Wire Transfer",
  cash: "Cash",
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending: "Pending",
  authorized: "Authorized",
  captured: "Paid",
  failed: "Failed",
  refund_pending: "Refund Pending",
  refunded: "Refunded",
  partially_refunded: "Partially Refunded",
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

function formatIstClock(utcIso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(utcIso))
    .replace(/\s+/g, " ")
    .trim();
}

function ClientHistoryDrawerBody({
  client,
  onClose,
}: {
  client: Client;
  onClose: () => void;
}) {
  const { bookings, inquiries, payments } = useAppStore();

  useDrawerBehavior(true, onClose);

  const normalizedClientEmail = client.email.trim().toLowerCase();

  const consultationBookings = useMemo(() => {
    return bookings
      .filter((b) => {
        if (b.serviceKind !== "consultation") return false;
        if (b.clientId === client.id) return true;
        if (b.clientEmailSnapshot.trim().toLowerCase() === normalizedClientEmail) {
          return true;
        }
        return (
          phonesMatch(b.clientPhoneSnapshot, client.phoneE164) ||
          phonesMatch(b.clientPhoneSnapshot, client.whatsappE164)
        );
      })
      .sort((a, b) => b.slot.startTimeUtc.localeCompare(a.slot.startTimeUtc));
  }, [bookings, client.id, client.phoneE164, client.whatsappE164, normalizedClientEmail]);

  const matchedBookingIds = useMemo(
    () => new Set(consultationBookings.map((b) => b.id)),
    [consultationBookings]
  );

  const bookingById = useMemo(() => {
    const map = new Map<string, (typeof bookings)[number]>();
    for (const b of bookings) {
      map.set(b.id, b);
    }
    return map;
  }, [bookings]);

  const devoteeInquiries = useMemo(() => {
    return inquiries
      .filter((inq) => {
        if (inq.email.trim().toLowerCase() === normalizedClientEmail) {
          return true;
        }
        return (
          phonesMatch(inq.phoneWhatsApp, client.phoneE164) ||
          phonesMatch(inq.phoneWhatsApp, client.whatsappE164)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [inquiries, client.phoneE164, client.whatsappE164, normalizedClientEmail]);

  const devoteePayments = useMemo(() => {
    return payments
      .filter((payment) => {
        const linkedBooking = bookingById.get(payment.bookingId);
        // Payments Ledger strictly tracks fixed-slot Astrology & Vastu consultations
        if (linkedBooking && linkedBooking.serviceKind !== "consultation") {
          return false;
        }
        return (
          payment.clientId === client.id ||
          matchedBookingIds.has(payment.bookingId)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [payments, bookingById, client.id, matchedBookingIds]);

  const primaryPhone = client.whatsappE164 || client.phoneE164;
  const whatsappDigits = normalizeDigits(primaryPhone);
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Radhe Radhe ${client.fullName}, writing from Pujya Shree Raghu Dada's Seva Desk.`
  )}`;

  const locationLabel = [client.city, client.country].filter(Boolean).join(", ");

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-history-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-border-subtle bg-[#FAF6F0]">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border-subtle bg-parchment px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={
                  client.region === "india"
                    ? "rounded-full border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-umber"
                    : "rounded-full border border-marigold/60 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink"
                }
              >
                {client.region === "india" ? "India" : "Global / NRI"}
              </span>
              {locationLabel ? (
                <span className="truncate text-xs text-umber">
                  {locationLabel}
                </span>
              ) : null}
            </div>
            <h2
              id="client-history-title"
              className="mt-1 truncate font-display text-lg font-semibold text-ink sm:text-xl"
            >
              {client.fullName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close devotee history drawer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-[#FAF6F0] px-4 text-sm font-semibold text-ink transition-colors hover:border-marigold"
          >
            Close
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* Contact & Quick Actions Card */}
          <section className="rounded-xl border border-border-subtle bg-parchment p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              Devotee Contact &amp; Preferences
            </p>

            <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-umber">Email</dt>
                <dd className="mt-0.5 break-all font-medium text-ink">
                  {client.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-umber">WhatsApp / Phone</dt>
                <dd className="mt-0.5 font-medium text-ink">{primaryPhone}</dd>
              </div>
              <div>
                <dt className="text-xs text-umber">Preferred Language</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {LANGUAGE_LABELS[client.preferredLanguage] ?? "English"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-umber">Timezone &amp; Currency</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {client.preferredTimezone} ({client.preferredCurrency})
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-border-subtle pt-4 sm:flex-row">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-kumkum bg-kumkum px-4 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-kumkum/90"
              >
                WhatsApp Devotee ↗
              </a>
              <a
                href={`mailto:${client.email}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-subtle bg-[#FAF6F0] px-5 text-sm font-semibold text-ink transition-colors hover:border-marigold"
              >
                Email
              </a>
            </div>
          </section>

          {/* 1. Astrology & Vastu Consultations */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-ink">
                Astrology &amp; Vastu Consultations
              </h3>
              <span className="text-xs font-medium text-umber">
                {consultationBookings.length} total
              </span>
            </div>

            {consultationBookings.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-subtle bg-parchment/40 p-4 text-xs text-umber">
                No fixed-slot Astrology or Vastu consultations recorded for this
                devotee yet.
              </p>
            ) : (
              <div className="space-y-3">
                {consultationBookings.map((booking) => {
                  const dateLabel = formatReadableDateInTimezone(
                    new Date(booking.slot.startTimeUtc),
                    ANCHOR_TIMEZONE
                  );
                  const istClock = formatIstClock(booking.slot.startTimeUtc);

                  return (
                    <article
                      key={booking.id}
                      className="rounded-xl border border-border-subtle bg-[#FAF6F0] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-kumkum">
                          {booking.bookingReference}
                        </span>
                        <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          {BOOKING_STATUS_LABELS[booking.status]}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-base font-semibold text-ink">
                        {booking.serviceTitleSnapshot}
                      </h4>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-umber">
                        <span>
                          {dateLabel} • {istClock} IST (
                          {MODE_LABELS[booking.deliveryMode]})
                        </span>
                        <span className="font-semibold text-ink">
                          {formatMoney(booking.quotedAmount)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Pooja & Katha Inquiries */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-ink">
                Pooja &amp; Katha Inquiries
              </h3>
              <span className="text-xs font-medium text-umber">
                {devoteeInquiries.length} total
              </span>
            </div>

            {devoteeInquiries.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-subtle bg-parchment/40 p-4 text-xs text-umber">
                No Pooja, Live NRI E-Pooja, or Shrimad Bhagwat Katha inquiries
                linked to this devotee.
              </p>
            ) : (
              <div className="space-y-3">
                {devoteeInquiries.map((inq) => (
                  <article
                    key={inq.id}
                    className="rounded-xl border border-border-subtle bg-[#FAF6F0] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-kumkum">
                          {inq.inquiryReference}
                        </span>
                        <span className="rounded-full border border-marigold/50 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          {INQUIRY_INTENT_LABELS[inq.intent]}
                        </span>
                      </div>
                      <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-umber">
                        {INQUIRY_STATUS_LABELS[inq.status]}
                      </span>
                    </div>

                    <h4 className="mt-2 font-display text-base font-semibold text-ink">
                      {inq.serviceTitle || INQUIRY_INTENT_LABELS[inq.intent]}
                    </h4>

                    {inq.preferredDateOrMonth ? (
                      <p className="mt-1 text-xs text-umber">
                        Preferred Timing: {inq.preferredDateOrMonth}
                      </p>
                    ) : null}

                    {inq.adminNotes ? (
                      <p className="mt-2 rounded-lg border border-border-subtle bg-parchment/60 px-3 py-2 text-xs text-ink">
                        <span className="font-semibold text-umber">
                          Desk Notes:{" "}
                        </span>
                        {inq.adminNotes}
                      </p>
                    ) : (
                      <p className="mt-2 line-clamp-2 text-xs text-umber">
                        {inq.familyGotraOrNotes}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 3. Payment Receipts */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-ink">
                Payment Receipts
              </h3>
              <span className="text-xs font-medium text-umber">
                {devoteePayments.length} total
              </span>
            </div>

            {devoteePayments.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-subtle bg-parchment/40 p-4 text-xs text-umber">
                No online consultation payment receipts on file for this
                devotee.
              </p>
            ) : (
              <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-[#FAF6F0]">
                {devoteePayments.map((payment) => {
                  const refCode =
                    payment.receiptNumber || payment.id.toUpperCase();
                  const methodText = [
                    GATEWAY_LABELS[payment.gateway],
                    payment.method ? METHOD_LABELS[payment.method] : null,
                  ]
                    .filter(Boolean)
                    .join(" • ");

                  return (
                    <div
                      key={payment.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-ink">
                          {refCode}
                        </p>
                        <p className="mt-0.5 text-xs text-umber">
                          Booking {payment.bookingReference} • {methodText}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink">
                          {formatMoney(payment.amount)}
                        </p>
                        <span className="text-[11px] font-medium text-umber">
                          {PAYMENT_STATUS_LABELS[payment.status]}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export function ClientHistoryDrawer({
  clientId,
  onClose,
}: ClientHistoryDrawerProps) {
  const { clients } = useAppStore();

  const client = useMemo(
    () => (clientId ? clients.find((c) => c.id === clientId) ?? null : null),
    [clientId, clients]
  );

  if (!client) {
    return null;
  }

  return (
    <ClientHistoryDrawerBody
      key={client.id}
      client={client}
      onClose={onClose}
    />
  );
}
