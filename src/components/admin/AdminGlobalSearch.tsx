"use client";

import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { formatMoney } from "@/lib/currency";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  Booking,
  BookingStatus,
  Client,
  DevoteeLanguage,
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

export interface AdminGlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBooking: (booking: Booking) => void;
  onSelectInquiry: (inquiry: ServiceInquiry) => void;
  onSelectClient: (client: Client) => void;
}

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
  katha: "Bhagwat Katha",
  general: "General",
};

const INQUIRY_STATUS_LABELS: Record<ServiceInquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  finalized: "Finalized",
  archived: "Archived",
};

const LANGUAGE_LABELS: Record<DevoteeLanguage, string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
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

function matchesSearch(
  queryLower: string,
  queryDigits: string,
  textValues: Array<string | undefined>,
  phoneValues: Array<string | undefined> = []
): boolean {
  for (const val of textValues) {
    if (val && val.toLowerCase().includes(queryLower)) {
      return true;
    }
  }
  if (queryDigits.length >= 2) {
    for (const phone of phoneValues) {
      const digits = (phone ?? "").replace(/\D/g, "");
      if (digits && digits.includes(queryDigits)) {
        return true;
      }
    }
  }
  return false;
}

export function AdminGlobalSearch({
  isOpen,
  onClose,
  onSelectBooking,
  onSelectInquiry,
  onSelectClient,
}: AdminGlobalSearchProps) {
  const { bookings, inquiries, clients, services } = useAppStore();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useDrawerBehavior(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const trimmedQuery = query.trim();
  const queryLower = trimmedQuery.toLowerCase();
  const queryDigits = trimmedQuery.replace(/\D/g, "");

  const consultationBookings = bookings.filter(
    (b) => b.serviceKind === "consultation"
  );

  const serviceTitleById = new Map<string, string>();
  for (const srv of services) {
    serviceTitleById.set(srv.id, srv.title);
  }

  const matchedBookings = trimmedQuery
    ? consultationBookings
        .filter((b) =>
          matchesSearch(
            queryLower,
            queryDigits,
            [
              b.bookingReference,
              b.clientNameSnapshot,
              b.clientEmailSnapshot,
              b.clientPhoneSnapshot,
              serviceTitleById.get(b.serviceId) ?? b.serviceTitleSnapshot,
              b.slot.dateAnchor,
            ],
            [b.clientPhoneSnapshot]
          )
        )
        .slice(0, 8)
    : [];

  const matchedInquiries = trimmedQuery
    ? inquiries
        .filter((inq) =>
          matchesSearch(
            queryLower,
            queryDigits,
            [
              inq.inquiryReference,
              inq.fullName,
              inq.email,
              inq.phoneWhatsApp,
              inq.city,
              inq.country,
              inq.serviceTitle,
              inq.preferredDateOrMonth,
              inq.confirmedMuhuratLabel,
            ],
            [inq.phoneWhatsApp]
          )
        )
        .slice(0, 8)
    : [];

  const matchedClients = trimmedQuery
    ? clients
        .filter((client) =>
          matchesSearch(
            queryLower,
            queryDigits,
            [
              client.fullName,
              client.email,
              client.phoneE164,
              client.whatsappE164,
              client.city,
              client.country,
            ],
            [client.phoneE164, client.whatsappE164]
          )
        )
        .slice(0, 8)
    : [];

  // Default quick-jump items when query is empty (up to 5 recent/upcoming records)
  const quickShortcuts: Array<
    | { kind: "booking"; booking: Booking }
    | { kind: "inquiry"; inquiry: ServiceInquiry }
  > = [];

  if (!trimmedQuery) {
    const activeConsultations = [...consultationBookings]
      .sort((a, b) => a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc))
      .slice(0, 3);
    const latestInquiries = [...inquiries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 2);

    for (const b of activeConsultations) {
      quickShortcuts.push({ kind: "booking", booking: b });
    }
    for (const inq of latestInquiries) {
      if (quickShortcuts.length < 5) {
        quickShortcuts.push({ kind: "inquiry", inquiry: inq });
      }
    }
  }

  const totalMatches =
    matchedBookings.length + matchedInquiries.length + matchedClients.length;

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin instant desk search"
      className="no-print fixed inset-0 z-50 px-3 sm:px-4"
    >
      <button
        type="button"
        aria-label="Close instant search"
        onClick={handleClose}
        className="fixed inset-0 bg-ink/40"
      />

      <div className="relative z-10 mx-auto mt-12 w-full max-w-2xl overflow-hidden border border-border-subtle bg-[#FAF6F0] sm:mt-20">
        {/* Search Header */}
        <div className="flex items-center gap-2 border-b border-border-subtle bg-[#F3ECE1] p-4 sm:gap-3">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 shrink-0 text-umber"
            aria-hidden="true"
          >
            <circle
              cx="9"
              cy="9"
              r="6"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <path
              d="M13.5 13.5L17.5 17.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>

          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search devotee name, WhatsApp digits, city, RD-... or INQ-..."
            aria-label="Search devotee name, WhatsApp digits, city, RD or INQ reference"
            className="min-h-[44px] min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-umber/65 focus:outline-none"
          />

          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-border-subtle bg-[#FAF6F0] px-2.5 text-xs font-semibold text-umber hover:text-ink"
            >
              Clear
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-border-strong bg-[#FAF6F0] px-3.5 text-xs font-semibold text-ink hover:border-marigold"
          >
            Close
          </button>
        </div>

        {/* Real-Time Grouped Results */}
        <div className="max-h-[65vh] divide-y divide-border-subtle overflow-y-auto">
          {!trimmedQuery ? (
            <div>
              <div className="bg-parchment/45 px-4 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                  Quick-Jump Shortcuts ({quickShortcuts.length})
                </p>
              </div>
              <div className="divide-y divide-border-subtle">
                {quickShortcuts.map((shortcut) => {
                  if (shortcut.kind === "booking") {
                    const b = shortcut.booking;
                    const serviceTitle =
                      serviceTitleById.get(b.serviceId) ??
                      b.serviceTitleSnapshot;
                    const istDate = formatReadableDateInTimezone(
                      new Date(b.slot.startTimeUtc),
                      ANCHOR_TIMEZONE
                    );
                    const istTime = formatIstClock(b.slot.startTimeUtc);

                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          handleClose();
                          onSelectBooking(b);
                        }}
                        className="flex min-h-[56px] w-full flex-col justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-parchment/55 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-kumkum">
                              {b.bookingReference}
                            </span>
                            <span className="text-sm font-semibold text-ink">
                              {b.clientNameSnapshot}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-umber">
                            {serviceTitle} • {istDate}, {istTime} IST
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs font-semibold text-kumkum">
                            {formatMoney(b.quotedAmount)}
                          </span>
                          <span className="border border-marigold/50 bg-[#F3ECE1] px-2 py-0.5 text-[11px] font-semibold text-ink">
                            {BOOKING_STATUS_LABELS[b.status]}
                          </span>
                        </div>
                      </button>
                    );
                  }

                  const inq = shortcut.inquiry;
                  return (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => {
                        handleClose();
                        onSelectInquiry(inq);
                      }}
                      className="flex min-h-[56px] w-full flex-col justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-parchment/55 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-kumkum">
                            {inq.inquiryReference}
                          </span>
                          <span className="text-sm font-semibold text-ink">
                            {inq.fullName}
                          </span>
                          <span className="border border-border-subtle bg-parchment px-2 py-0.5 text-[10px] font-semibold text-umber">
                            {INQUIRY_INTENT_LABELS[inq.intent]}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-umber">
                          {inq.serviceTitle || INQUIRY_INTENT_LABELS[inq.intent]}
                          {inq.confirmedMuhuratLabel || inq.preferredDateOrMonth
                            ? ` • ${
                                inq.confirmedMuhuratLabel ||
                                inq.preferredDateOrMonth
                              }`
                            : ""}
                        </p>
                      </div>

                      <span className="shrink-0 self-start border border-border-subtle bg-[#F3ECE1] px-2 py-0.5 text-[11px] font-semibold text-ink sm:self-center">
                        {INQUIRY_STATUS_LABELS[inq.status]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : totalMatches === 0 ? (
            <div className="space-y-3 p-8 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                No matching consultations, inquiries, or devotees
              </p>
              <p className="text-xs text-umber sm:text-sm">
                Try searching a full name, last 4–6 WhatsApp digits, city,{" "}
                <code className="font-mono text-kumkum">RD-...</code>, or{" "}
                <code className="font-mono text-kumkum">INQ-...</code>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="inline-flex min-h-[44px] items-center justify-center border border-border-strong bg-parchment px-4 text-xs font-semibold text-ink hover:border-kumkum"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <>
              {matchedBookings.length > 0 ? (
                <div>
                  <div className="bg-parchment/45 px-4 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                      Consultations (RD-...) • {matchedBookings.length}
                    </p>
                  </div>
                  <div className="divide-y divide-border-subtle">
                    {matchedBookings.map((b) => {
                      const serviceTitle =
                        serviceTitleById.get(b.serviceId) ??
                        b.serviceTitleSnapshot;
                      const istDate = formatReadableDateInTimezone(
                        new Date(b.slot.startTimeUtc),
                        ANCHOR_TIMEZONE
                      );
                      const istTime = formatIstClock(b.slot.startTimeUtc);

                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            handleClose();
                            onSelectBooking(b);
                          }}
                          className="flex min-h-[56px] w-full flex-col justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-parchment/55 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-kumkum">
                                {b.bookingReference}
                              </span>
                              <span className="text-sm font-semibold text-ink">
                                {b.clientNameSnapshot}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-umber">
                              {serviceTitle} • {istDate}, {istTime} IST
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-xs font-semibold text-kumkum">
                              {formatMoney(b.quotedAmount)}
                            </span>
                            <span className="border border-marigold/50 bg-[#F3ECE1] px-2 py-0.5 text-[11px] font-semibold text-ink">
                              {BOOKING_STATUS_LABELS[b.status]}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {matchedInquiries.length > 0 ? (
                <div>
                  <div className="bg-parchment/45 px-4 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                      Sacred Inquiries (INQ-...) • {matchedInquiries.length}
                    </p>
                  </div>
                  <div className="divide-y divide-border-subtle">
                    {matchedInquiries.map((inq) => (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => {
                          handleClose();
                          onSelectInquiry(inq);
                        }}
                        className="flex min-h-[56px] w-full flex-col justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-parchment/55 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-kumkum">
                              {inq.inquiryReference}
                            </span>
                            <span className="text-sm font-semibold text-ink">
                              {inq.fullName}
                            </span>
                            <span className="border border-border-subtle bg-parchment px-2 py-0.5 text-[10px] font-semibold text-umber">
                              {INQUIRY_INTENT_LABELS[inq.intent]}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-umber">
                            {inq.serviceTitle ||
                              INQUIRY_INTENT_LABELS[inq.intent]}
                            {inq.confirmedMuhuratLabel ||
                            inq.preferredDateOrMonth
                              ? ` • ${
                                  inq.confirmedMuhuratLabel ||
                                  inq.preferredDateOrMonth
                                }`
                              : ""}
                          </p>
                        </div>

                        <span className="shrink-0 self-start border border-border-subtle bg-[#F3ECE1] px-2 py-0.5 text-[11px] font-semibold text-ink sm:self-center">
                          {INQUIRY_STATUS_LABELS[inq.status]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {matchedClients.length > 0 ? (
                <div>
                  <div className="bg-parchment/45 px-4 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                      Devotee Families • {matchedClients.length}
                    </p>
                  </div>
                  <div className="divide-y divide-border-subtle">
                    {matchedClients.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => {
                          handleClose();
                          onSelectClient(client);
                        }}
                        className="flex min-h-[56px] w-full flex-col justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-parchment/55 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">
                            {client.fullName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-umber">
                            {[client.city, client.country]
                              .filter(Boolean)
                              .join(", ")}{" "}
                            • {client.whatsappE164 || client.phoneE164}
                          </p>
                        </div>

                        <span className="shrink-0 self-start border border-border-subtle bg-[#F3ECE1] px-2.5 py-0.5 text-[11px] font-medium text-ink sm:self-center">
                          {LANGUAGE_LABELS[client.preferredLanguage]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
