"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  classifyBookingHoldStatus,
  isAbandonedCheckoutHold,
  type CheckoutHoldClassification,
} from "@/lib/bookingHoldStatus";
import { formatMoney } from "@/lib/currency";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type { Booking, BookingStatus, DeliveryMode, Payment } from "@/lib/types";
import { BookingDetailDrawer } from "./BookingDetailDrawer";
import { NewDeskBookingDrawer } from "./NewDeskBookingDrawer";

type StatusFilter =
  | "all"
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled";

type ModeFilter = "all" | "online" | "in_person";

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

function matchesStatusFilter(
  booking: Booking,
  filter: StatusFilter
): boolean {
  if (filter === "all") return true;
  if (filter === "confirmed") {
    return booking.status === "confirmed" || booking.status === "rescheduled";
  }
  if (filter === "pending") {
    return (
      booking.status === "pending_payment" ||
      booking.status === "pending_confirmation"
    );
  }
  if (filter === "completed") {
    return booking.status === "completed";
  }
  return (
    booking.status === "cancelled_by_client" ||
    booking.status === "cancelled_by_admin" ||
    booking.status === "no_show"
  );
}

function matchesModeFilter(booking: Booking, filter: ModeFilter): boolean {
  if (filter === "all") return true;
  const isOnline =
    booking.deliveryMode === "online_video" ||
    booking.deliveryMode === "online_audio";
  return filter === "online" ? isOnline : !isOnline;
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

function getBookingStatusBadge(
  booking: Booking,
  holdStatus: CheckoutHoldClassification
): { label: string; className: string } {
  if (holdStatus === "active_hold") {
    const expiryLabel = booking.holdExpiresAt
      ? ` • Until ${formatIstClock(booking.holdExpiresAt)} IST`
      : "";
    return {
      label: `Active Hold (Checkout)${expiryLabel}`,
      className:
        "border border-marigold/60 bg-marigold/15 text-[#7A5012]",
    };
  }

  if (holdStatus === "expired_hold") {
    return {
      label: "Expired Hold (Unpaid)",
      className: "border border-border-strong/60 bg-[#EAE2D3] text-umber",
    };
  }

  if (holdStatus === "cancelled_hold") {
    return {
      label: "Abandoned Checkout",
      className: "border border-kumkum/35 bg-kumkum/10 text-kumkum",
    };
  }

  if (booking.status === "confirmed" || booking.status === "rescheduled") {
    return {
      label: STATUS_LABELS[booking.status],
      className: "border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 text-[#1B4332]",
    };
  }

  return {
    label: STATUS_LABELS[booking.status],
    className: "border border-marigold/50 bg-parchment text-kumkum",
  };
}

export function BookingsManager() {
  const { bookings, clients, payments } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [showAbandonedHolds, setShowAbandonedHolds] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null
  );
  const [isNewDrawerOpen, setIsNewDrawerOpen] = useState(false);

  const nowMs =
    typeof clientSessionTimestamp === "number" ? clientSessionTimestamp : null;

  const paymentByBookingId = useMemo(() => {
    const map = new Map<string, Payment>();
    for (const payment of payments) {
      map.set(payment.bookingId, payment);
    }
    return map;
  }, [payments]);

  const enrichedConsultationBookings = useMemo(() => {
    return bookings
      .filter((booking) => booking.serviceKind === "consultation")
      .sort((a, b) => a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc))
      .map((booking) => {
        const linkedPayment = paymentByBookingId.get(booking.id);
        const holdStatus = classifyBookingHoldStatus(
          booking,
          linkedPayment,
          nowMs
        );
        const isAbandoned = isAbandonedCheckoutHold(holdStatus);
        return { booking, linkedPayment, holdStatus, isAbandoned };
      });
  }, [bookings, paymentByBookingId, nowMs]);

  const clientById = useMemo(() => {
    const map = new Map<string, (typeof clients)[number]>();
    for (const client of clients) {
      map.set(client.id, client);
    }
    return map;
  }, [clients]);

  const abandonedCount = useMemo(
    () =>
      enrichedConsultationBookings.filter((entry) => entry.isAbandoned).length,
    [enrichedConsultationBookings]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: 0,
      confirmed: 0,
      pending: 0,
      completed: 0,
      cancelled: 0,
    };

    for (const { booking, isAbandoned } of enrichedConsultationBookings) {
      const includeInNonCancelled = showAbandonedHolds || !isAbandoned;
      if (includeInNonCancelled) {
        counts.all += 1;
      }
      if (matchesStatusFilter(booking, "confirmed")) counts.confirmed += 1;
      if (includeInNonCancelled && matchesStatusFilter(booking, "pending")) {
        counts.pending += 1;
      }
      if (matchesStatusFilter(booking, "completed")) counts.completed += 1;
      if (matchesStatusFilter(booking, "cancelled")) counts.cancelled += 1;
    }

    return counts;
  }, [enrichedConsultationBookings, showAbandonedHolds]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedConsultationBookings.filter(({ booking, isAbandoned }) => {
      if (
        !showAbandonedHolds &&
        statusFilter !== "cancelled" &&
        isAbandoned
      ) {
        return false;
      }
      if (!matchesStatusFilter(booking, statusFilter)) return false;
      if (!matchesModeFilter(booking, modeFilter)) return false;
      if (!q) return true;

      return (
        booking.clientNameSnapshot.toLowerCase().includes(q) ||
        booking.bookingReference.toLowerCase().includes(q) ||
        booking.clientPhoneSnapshot.toLowerCase().includes(q) ||
        booking.serviceTitleSnapshot.toLowerCase().includes(q)
      );
    });
  }, [
    enrichedConsultationBookings,
    showAbandonedHolds,
    statusFilter,
    modeFilter,
    searchQuery,
  ]);

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setModeFilter("all");
  };

  const STATUS_TABS: ReadonlyArray<{ id: StatusFilter; label: string }> = [
    { id: "all", label: "All" },
    { id: "confirmed", label: "Confirmed" },
    { id: "pending", label: "Pending" },
    { id: "completed", label: "Completed" },
    { id: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Fixed-Slot Consultations
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Astrology &amp; Vastu Bookings
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <span className="inline-flex rounded-full border border-border-subtle bg-parchment px-3.5 py-1 text-xs font-semibold text-ink">
            Active List: {statusCounts.all}
          </span>
          <button
            type="button"
            onClick={() => setIsNewDrawerOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
          >
            + Log Desk Booking
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-4 rounded-2xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-8">
            <label htmlFor="bookings-search" className="sr-only">
              Search bookings by client name, reference, phone, or consultation
            </label>
            <input
              id="bookings-search"
              type="search"
              placeholder="Search by devotee name, ref (RD-...), phone, or consultation..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="bookings-mode-filter" className="sr-only">
              Filter by consultation mode
            </label>
            <select
              id="bookings-mode-filter"
              value={modeFilter}
              onChange={(event) =>
                setModeFilter(event.target.value as ModeFilter)
              }
              className="min-h-[44px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
            >
              <option value="all">All Modes</option>
              <option value="online">Online Video</option>
              <option value="in_person">In-Person</option>
            </select>
          </div>
        </div>

        {/* Status Filter Pills + Abandoned Hold Visibility Control */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="overflow-x-auto pb-1">
            <div
              role="group"
              aria-label="Filter bookings by status"
              className="inline-flex flex-nowrap items-center gap-2 sm:flex-wrap"
            >
              {STATUS_TABS.map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? "border-kumkum bg-kumkum text-ivory"
                        : "border-border-subtle bg-ivory text-ink hover:border-marigold"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? "bg-ivory/20 text-ivory"
                          : "bg-parchment text-umber"
                      }`}
                    >
                      {statusCounts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {abandonedCount > 0 && statusFilter !== "cancelled" ? (
            <button
              type="button"
              onClick={() => setShowAbandonedHolds((prev) => !prev)}
              className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                showAbandonedHolds
                  ? "border-marigold bg-marigold/15 text-ink"
                  : "border-border-subtle bg-ivory text-umber hover:border-marigold"
              }`}
            >
              {showAbandonedHolds
                ? `Showing Abandoned Holds (${abandonedCount})`
                : `Hidden: ${abandonedCount} Expired / Unpaid Hold${
                    abandonedCount === 1 ? "" : "s"
                  }`}
            </button>
          ) : null}
        </div>
      </div>

      {/* Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-parchment/50 p-8 text-center">
          <p className="font-display text-2xl font-semibold text-ink">
            No matching bookings found
          </p>
          <p className="mt-1.5 text-sm text-umber">
            Adjust your search query or status filter to view other
            consultations.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-ivory px-6 py-2 text-sm font-semibold text-kumkum hover:border-marigold"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< md) */}
          <div className="space-y-3 md:hidden">
            {filteredBookings.map(({ booking, holdStatus }) => {
              const client = clientById.get(booking.clientId);
              const istDate = formatReadableDateInTimezone(
                new Date(booking.slot.startTimeUtc),
                ANCHOR_TIMEZONE
              );
              const istTime = `${formatIstClock(
                booking.slot.startTimeUtc
              )} – ${formatIstClock(booking.slot.endTimeUtc)} IST`;
              const statusBadge = getBookingStatusBadge(booking, holdStatus);

              return (
                <article
                  key={booking.id}
                  className="space-y-3 rounded-2xl border border-border-subtle bg-ivory p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-kumkum">
                      {booking.bookingReference}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {booking.rescheduleRequest ? (
                        <span className="rounded-full border border-[#C88A2B] bg-[#F3ECE1] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A1C1C]">
                          Reschedule Requested
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-ink">
                      {booking.clientNameSnapshot}
                    </p>
                    <p className="text-xs text-umber">
                      {client
                        ? [client.city, client.country].filter(Boolean).join(", ")
                        : booking.clientPhoneSnapshot}
                    </p>
                  </div>

                  <div className="border-t border-border-subtle pt-2.5 text-sm">
                    <p className="font-medium text-ink">
                      {booking.serviceTitleSnapshot}
                    </p>
                    <p className="mt-1 text-xs text-umber">
                      {istDate} • {istTime}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-umber">
                        {MODE_LABELS[booking.deliveryMode]}
                      </span>
                      <span className="font-semibold text-kumkum">
                        {formatMoney(booking.quotedAmount)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedBookingId(booking.id)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment/70 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
                  >
                    <span>View Details &amp; Intake</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </article>
              );
            })}
          </div>

          {/* Desktop Operational Table (md+) */}
          <div className="hidden overflow-hidden rounded-2xl border border-border-subtle bg-ivory md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-border-subtle bg-parchment/80 text-[11px] font-semibold uppercase tracking-wider text-umber">
                  <tr>
                    <th className="px-4 py-3.5">Ref &amp; Status</th>
                    <th className="px-4 py-3.5">Devotee &amp; Location</th>
                    <th className="px-4 py-3.5">Consultation &amp; Mode</th>
                    <th className="px-4 py-3.5">Schedule (IST)</th>
                    <th className="px-4 py-3.5 text-right">Fee</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredBookings.map(({ booking, holdStatus }) => {
                    const client = clientById.get(booking.clientId);
                    const istDate = formatReadableDateInTimezone(
                      new Date(booking.slot.startTimeUtc),
                      ANCHOR_TIMEZONE
                    );
                    const istTime = `${formatIstClock(
                      booking.slot.startTimeUtc
                    )} – ${formatIstClock(booking.slot.endTimeUtc)} IST`;
                    const statusBadge = getBookingStatusBadge(
                      booking,
                      holdStatus
                    );

                    return (
                      <tr
                        key={booking.id}
                        className="transition-colors hover:bg-parchment/35"
                      >
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-mono text-xs font-semibold text-kumkum">
                            {booking.bookingReference}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
                            >
                              {statusBadge.label}
                            </span>
                            {booking.rescheduleRequest ? (
                              <span className="inline-flex rounded-full border border-[#C88A2B] bg-[#F3ECE1] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A1C1C]">
                                Reschedule Requested
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-semibold text-ink">
                            {booking.clientNameSnapshot}
                          </p>
                          <p className="mt-0.5 text-xs text-umber">
                            {client
                              ? [client.city, client.country]
                                  .filter(Boolean)
                                  .join(", ")
                              : booking.clientPhoneSnapshot}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="max-w-[230px] font-medium text-ink">
                            {booking.serviceTitleSnapshot}
                          </p>
                          <p className="mt-0.5 text-xs text-umber">
                            {MODE_LABELS[booking.deliveryMode]}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-medium text-ink">{istDate}</p>
                          <p className="mt-0.5 text-xs text-umber">
                            {istTime}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 text-right align-top font-semibold text-kumkum">
                          {formatMoney(booking.quotedAmount)}
                        </td>

                        <td className="px-4 py-3.5 text-right align-top">
                          <button
                            type="button"
                            onClick={() => setSelectedBookingId(booking.id)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-parchment/70 px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Detail Slide-Over Drawer */}
      <BookingDetailDrawer
        bookingId={selectedBookingId}
        onClose={() => setSelectedBookingId(null)}
      />

      {/* Manual Desk Booking Drawer */}
      <NewDeskBookingDrawer
        isOpen={isNewDrawerOpen}
        onClose={() => setIsNewDrawerOpen(false)}
      />
    </div>
  );
}
