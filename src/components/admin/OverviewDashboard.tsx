"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { formatMoney } from "@/lib/currency";
import { buildBookingReminderWhatsAppUrl } from "@/lib/deskWhatsapp";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  BookingStatus,
  DeliveryMode,
  ServiceInquiryIntent,
} from "@/lib/types";
import type { AdminTabId } from "./AdminShell";
import { DailyDeskPrintSheet } from "./DailyDeskPrintSheet";
import { MorningDeskBriefingCard } from "./MorningDeskBriefingCard";
import { SystemReadinessCard } from "./SystemReadinessCard";
import { UnifiedDeskCalendar } from "./UnifiedDeskCalendar";

interface OverviewDashboardProps {
  onNavigateTab: (tab: AdminTabId) => void;
  onInspectBooking?: (bookingId: string) => void;
  onInspectInquiry?: (inquiryId: string) => void;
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

const INQUIRY_INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja",
  "e-pooja": "Live E-Pooja",
  katha: "Bhagwat Katha",
  general: "General",
};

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

export function OverviewDashboard({
  onNavigateTab,
  onInspectBooking,
  onInspectInquiry,
}: OverviewDashboardProps) {
  const {
    bookings,
    inquiries,
    payments,
    blockedRanges,
    clients,
    services,
    resetDemoData,
  } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  const [confirmReset, setConfirmReset] = useState(false);

  const todayIstISO = useMemo(() => {
    if (!clientSessionTimestamp) return "2026-12-09";
    return formatDateISOInTimezone(
      new Date(clientSessionTimestamp),
      ANCHOR_TIMEZONE
    );
  }, [clientSessionTimestamp]);

  const todayIstReadable = useMemo(() => {
    if (!clientSessionTimestamp) return "IST Schedule";
    return formatReadableDateInTimezone(
      new Date(clientSessionTimestamp),
      ANCHOR_TIMEZONE
    );
  }, [clientSessionTimestamp]);

  const upcomingConsultations = useMemo(() => {
    return bookings
      .filter(
        (booking) =>
          booking.serviceKind === "consultation" &&
          (booking.status === "confirmed" ||
            booking.status === "pending_confirmation" ||
            booking.status === "pending_payment" ||
            booking.status === "rescheduled")
      )
      .sort((a, b) =>
        a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc)
      );
  }, [bookings]);

  const newInquiriesCount = useMemo(
    () => inquiries.filter((inq) => inq.status === "new").length,
    [inquiries]
  );

  const recentInquiries = useMemo(
    () =>
      [...inquiries]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [inquiries]
  );

  const revenueTotals = useMemo(() => {
    let inrMinor = 0;
    let usdMinor = 0;

    for (const payment of payments) {
      if (payment.status !== "captured") continue;
      if (payment.amount.currency === "INR") {
        inrMinor += payment.amount.amountMinor;
      } else if (payment.amount.currency === "USD") {
        usdMinor += payment.amount.amountMinor;
      }
    }

    return {
      inrFormatted: formatMoney({ amountMinor: inrMinor, currency: "INR" }),
      usdFormatted: formatMoney({ amountMinor: usdMinor, currency: "USD" }),
    };
  }, [payments]);

  const upcomingBlocks = useMemo(
    () =>
      blockedRanges
        .filter((range) => range.endDate >= todayIstISO)
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [blockedRanges, todayIstISO]
  );

  return (
    <>
      <div className="no-print space-y-6">
        {/* Top Action Strip */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-parchment/75 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Radhe Radhe • Desk Command Center
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Daily Operations Overview
          </h1>
          <p className="mt-1 text-xs font-medium text-umber sm:text-sm">
            IST Schedule Anchor: {todayIstReadable}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              document
                .getElementById("unified-calendar-heading")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:text-sm"
          >
            + Add Event / Block Time
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-kumkum/50 bg-ivory p-1">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-full bg-kumkum px-3.5 py-1 text-xs font-semibold text-ivory"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-full px-3 py-1 text-xs font-semibold text-umber hover:text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold sm:text-sm"
            >
              Reset Demo Data
            </button>
          )}
        </div>
      </div>

      <MorningDeskBriefingCard selectedDateISO={todayIstISO} />

      <UnifiedDeskCalendar
        todayIstISO={todayIstISO}
        onInspectBooking={onInspectBooking}
        onInspectInquiry={onInspectInquiry}
      />

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Upcoming Consultations
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-kumkum">
            {upcomingConsultations.length}
          </p>
          <p className="mt-1 text-xs text-umber">Astrology &amp; Vastu slots</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            New Pooja &amp; Katha
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-kumkum">
            {newInquiriesCount}
          </p>
          <p className="mt-1 text-xs text-umber">Inquiries awaiting callback</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Total Collected
          </p>
          <p className="mt-2 font-display text-xl font-semibold text-ink sm:text-2xl">
            {revenueTotals.inrFormatted}
          </p>
          <p className="mt-0.5 font-display text-lg font-semibold text-marigold">
            + {revenueTotals.usdFormatted}
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Active Date Blocks
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">
            {upcomingBlocks.length}
          </p>
          <p className="mt-1 text-xs text-umber">Katha &amp; festival ranges</p>
        </div>
      </div>

      {/* 2-Column Operations Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Upcoming Fixed-Slot Consultations */}
        <section
          aria-labelledby="overview-bookings-heading"
          className="rounded-2xl border border-border-subtle bg-parchment/50 p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
            <div>
              <h2
                id="overview-bookings-heading"
                className="font-display text-2xl font-semibold text-ink"
              >
                Today&apos;s Schedule &amp; Upcoming Consultations
              </h2>
              <p className="text-xs text-umber">
                Next scheduled Astrology &amp; Vastu sessions in IST
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 text-xs font-semibold text-ink transition-colors hover:border-marigold"
              >
                Print Today&apos;s Sheet
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("bookings")}
                className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4"
              >
                Manage All →
              </button>
            </div>
          </div>

          {upcomingConsultations.length === 0 ? (
            <p className="py-8 text-center text-sm text-umber">
              No upcoming fixed-slot consultations right now.
            </p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {upcomingConsultations.slice(0, 5).map((booking) => {
                const istDate = formatReadableDateInTimezone(
                  new Date(booking.slot.startTimeUtc),
                  ANCHOR_TIMEZONE
                );
                const istTime = `${formatIstClock(
                  booking.slot.startTimeUtc
                )} – ${formatIstClock(booking.slot.endTimeUtc)} IST`;
                const reminderHref = buildBookingReminderWhatsAppUrl({
                  booking,
                  serviceTitle: booking.serviceTitleSnapshot,
                });

                return (
                  <li
                    key={booking.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">
                          {booking.clientNameSnapshot}
                        </span>
                        <span className="rounded-full border border-border-subtle bg-ivory px-2 py-0.5 text-[11px] font-medium text-umber">
                          {MODE_LABELS[booking.deliveryMode]}
                        </span>
                        <span className="rounded-full border border-marigold/50 bg-ivory px-2 py-0.5 text-[11px] font-semibold text-kumkum">
                          {STATUS_LABELS[booking.status]}
                        </span>
                        {booking.rescheduleRequest ? (
                          <span className="rounded-full border border-[#C88A2B] bg-[#F3ECE1] px-2 py-0.5 text-[11px] font-semibold text-[#7A1C1C]">
                            Reschedule Requested
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-1 truncate text-sm text-umber">
                        {booking.serviceTitleSnapshot}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-ink">
                        {istDate} • {istTime}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {reminderHref ? (
                        <a
                          href={reminderHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-kumkum/45 bg-ivory px-3.5 py-1.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-kumkum hover:text-ivory"
                        >
                          WhatsApp Reminder ↗
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onNavigateTab("bookings")}
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-1.5 text-xs font-semibold text-kumkum transition-colors hover:border-marigold"
                      >
                        Manage →
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Recent Inquiries & Blocked Ranges */}
        <div className="space-y-6 lg:col-span-5">
          {/* Recent Pooja & Katha Inquiries */}
          <section
            aria-labelledby="overview-inquiries-heading"
            className="rounded-2xl border border-border-subtle bg-parchment/50 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
              <h2
                id="overview-inquiries-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                Recent Pooja &amp; Katha Inquiries
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("inquiries")}
                className="inline-flex min-h-[44px] items-center px-1 text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4"
              >
                Open Inquiries →
              </button>
            </div>

            <ul className="divide-y divide-border-subtle">
              {recentInquiries.map((inquiry) => {
                const digitsOnly = inquiry.phoneWhatsApp.replace(/\D/g, "");
                const whatsappHref = `https://wa.me/${digitsOnly}?text=${encodeURIComponent(
                  `Radhe Radhe ${inquiry.fullName}! Reaching out from Pujya Shree Raghu Dada's Seva Desk regarding your inquiry (${inquiry.inquiryReference}).`
                )}`;

                return (
                  <li key={inquiry.id} className="py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                        {INQUIRY_INTENT_LABELS[inquiry.intent]}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-umber">
                        {inquiry.status}
                      </span>
                    </div>

                    <p className="mt-2 font-semibold text-ink">
                      {inquiry.fullName}
                    </p>
                    <p className="text-xs text-umber">
                      {inquiry.city}, {inquiry.country}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-full border border-border-strong bg-ivory px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
                      >
                        WhatsApp ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigateTab("inquiries")}
                        className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-kumkum hover:underline"
                      >
                        Review →
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Upcoming Blocked Dates / Katha Schedule */}
          <section
            aria-labelledby="overview-blocks-heading"
            className="rounded-2xl border border-border-subtle bg-parchment/50 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
              <h2
                id="overview-blocks-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                Upcoming Katha &amp; Date Blocks
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("inquiries")}
                className="inline-flex min-h-[44px] items-center px-1 text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4"
              >
                Inquiries &amp; Kathas →
              </button>
            </div>

            {upcomingBlocks.length === 0 ? (
              <p className="py-5 text-sm text-umber">
                No blocked Katha or holiday ranges scheduled.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {upcomingBlocks.map((range) => (
                  <li key={range.id} className="py-3.5">
                    <p className="text-sm font-semibold text-ink">
                      {range.title}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-kumkum">
                      {range.startDate} to {range.endDate}
                    </p>
                    {range.kathaLocation ? (
                      <p className="mt-0.5 text-xs text-umber">
                        Location: {range.kathaLocation}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <SystemReadinessCard />
      </div>

      <DailyDeskPrintSheet
        dateISO={todayIstISO}
        dateReadable={todayIstReadable}
        bookings={bookings}
        clients={clients}
        services={services}
      />
    </>
  );
}
