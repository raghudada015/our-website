"use client";

import { Fragment, useMemo, useRef, useState } from "react";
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
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  Payment,
  PaymentGateway,
  PaymentMethod,
  PaymentStatus,
} from "@/lib/types";
import { FinancialInsightsStrip } from "./FinancialInsightsStrip";

type CurrencyFilter = "all" | "INR" | "USD";
type LedgerStatusFilter = "all" | "paid" | "pending" | "refunded" | "abandoned";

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

function isPaidStatus(status: PaymentStatus): boolean {
  return status === "captured";
}

function isRefundedStatus(status: PaymentStatus): boolean {
  return status === "refunded" || status === "partially_refunded";
}

function getStatusDisplay(
  status: PaymentStatus,
  holdStatus: CheckoutHoldClassification
): {
  label: string;
  badgeClass: string;
} {
  if (status === "captured") {
    return {
      label: "Paid",
      badgeClass: "border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 text-[#1B4332]",
    };
  }
  if (status === "refunded" || status === "partially_refunded") {
    return {
      label: status === "partially_refunded" ? "Part Refunded" : "Refunded",
      badgeClass: "border border-kumkum/35 bg-kumkum/10 text-kumkum",
    };
  }
  if (holdStatus === "expired_hold") {
    return {
      label: "Expired Hold",
      badgeClass: "border border-border-strong/60 bg-[#EAE2D3] text-umber",
    };
  }
  if (status === "failed" || holdStatus === "cancelled_hold") {
    return {
      label: "Failed / Abandoned",
      badgeClass: "border border-kumkum/35 bg-kumkum/10 text-kumkum",
    };
  }
  if (holdStatus === "active_hold") {
    return {
      label: "Active 10m Hold",
      badgeClass: "border border-marigold/60 bg-marigold/15 text-[#7A5012]",
    };
  }
  return {
    label: "Pending",
    badgeClass: "border border-border-subtle bg-parchment text-umber",
  };
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

function CopyableGatewayIdPill({
  label,
  value,
  isCopied,
  onCopy,
}: {
  label: string;
  value: string;
  isCopied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-border-subtle bg-parchment/75 px-2 py-0.5 font-mono text-[11px] text-ink">
      <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-umber">
        {label}
      </span>
      <span className="truncate">{value}</span>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy ${label} ${value}`}
        className="shrink-0 rounded px-1 py-0.5 font-sans text-[10px] font-semibold text-kumkum transition-colors hover:bg-kumkum/10"
      >
        {isCopied ? "Copied ✓" : "Copy"}
      </button>
    </div>
  );
}

export function PaymentsLedgerView() {
  const { payments, bookings, clients, updatePaymentStatus } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  const [searchQuery, setSearchQuery] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>("all");
  const [statusFilter, setStatusFilter] = useState<LedgerStatusFilter>("all");
  const [showAbandonedHolds, setShowAbandonedHolds] = useState(false);
  const [copiedIdKey, setCopiedIdKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeAction, setActiveAction] = useState<{
    paymentId: string;
    mode: "mark_paid" | "mark_refunded";
  } | null>(null);
  const [methodDraft, setMethodDraft] = useState("Desk / UPI Transfer");
  const [utrDraft, setUtrDraft] = useState("");
  const [isReconciling, setIsReconciling] = useState(false);
  const [reconcileNotice, setReconcileNotice] = useState<string | null>(null);

  const nowMs =
    typeof clientSessionTimestamp === "number" ? clientSessionTimestamp : null;

  const handleCopyGatewayId = (key: string, value: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopiedIdKey(key);
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = setTimeout(() => {
          setCopiedIdKey(null);
        }, 2000);
      })
      .catch(() => {
        setCopiedIdKey(null);
      });
  };

  const openMarkPaid = (paymentId: string) => {
    setReconcileNotice(null);
    setMethodDraft("Desk / UPI Transfer");
    setUtrDraft("");
    setActiveAction({ paymentId, mode: "mark_paid" });
  };

  const openMarkRefunded = (paymentId: string) => {
    setReconcileNotice(null);
    setUtrDraft("");
    setActiveAction({ paymentId, mode: "mark_refunded" });
  };

  const handleConfirmReconcile = async () => {
    if (!activeAction) return;
    setIsReconciling(true);
    setReconcileNotice(null);

    const ok = await updatePaymentStatus(
      activeAction.paymentId,
      activeAction.mode === "mark_paid" ? "paid" : "refunded",
      activeAction.mode === "mark_paid"
        ? {
            method: methodDraft,
            transactionNote: utrDraft.trim() || undefined,
          }
        : utrDraft.trim()
          ? { transactionNote: utrDraft.trim() }
          : undefined
    );

    setIsReconciling(false);
    if (ok) {
      setReconcileNotice(
        activeAction.mode === "mark_paid"
          ? "Payment marked as Paid and any pending consultation booking was promoted to Confirmed."
          : "Payment marked as Refunded."
      );
      setActiveAction(null);
      setUtrDraft("");
    } else {
      setReconcileNotice("Unable to update payment status. Please try again.");
    }
  };

  const bookingById = useMemo(() => {
    const map = new Map<string, (typeof bookings)[number]>();
    for (const booking of bookings) {
      map.set(booking.id, booking);
    }
    return map;
  }, [bookings]);

  const clientById = useMemo(() => {
    const map = new Map<string, (typeof clients)[number]>();
    for (const client of clients) {
      map.set(client.id, client);
    }
    return map;
  }, [clients]);

  // Business Rule: Online payments in the ledger belong strictly to fixed-slot
  // Astrology & Vastu consultations (never Pooja or Bhagwat Katha).
  const consultationPayments = useMemo(() => {
    return payments
      .filter((payment) => {
        const linked = bookingById.get(payment.bookingId);
        return !linked || linked.serviceKind === "consultation";
      })
      .sort((a, b) =>
        (b.paidAt ?? b.createdAt).localeCompare(a.paidAt ?? a.createdAt)
      );
  }, [payments, bookingById]);

  const enrichedRows = useMemo(() => {
    return consultationPayments.map((payment: Payment) => {
      const booking = bookingById.get(payment.bookingId);
      const client = clientById.get(payment.clientId);
      const devoteeName =
        booking?.clientNameSnapshot ?? client?.fullName ?? "Devotee";
      const paymentRef = payment.receiptNumber || payment.id.toUpperCase();
      const methodLabel = [
        GATEWAY_LABELS[payment.gateway] ?? payment.gateway,
        payment.method ? METHOD_LABELS[payment.method] ?? payment.method : null,
      ]
        .filter(Boolean)
        .join(" • ");
      const timestampIso = payment.paidAt ?? payment.createdAt;
      const dateDisplay = formatReadableDateInTimezone(
        new Date(timestampIso),
        ANCHOR_TIMEZONE
      );
      const holdStatus = classifyBookingHoldStatus(booking, payment, nowMs);
      const isAbandoned =
        payment.status === "failed" || isAbandonedCheckoutHold(holdStatus);
      const orderId = payment.gatewayOrderId ?? booking?.razorpayOrderId;
      const gatewayPaymentId = payment.gatewayPaymentId;

      return {
        payment,
        booking,
        devoteeName,
        paymentRef,
        methodLabel,
        timestampIso,
        dateDisplay,
        holdStatus,
        isAbandoned,
        orderId,
        gatewayPaymentId,
      };
    });
  }, [consultationPayments, bookingById, clientById, nowMs]);

  const kpis = useMemo(() => {
    let inrMinor = 0;
    let usdMinor = 0;
    let paidCount = 0;
    let nonPaidCount = 0;
    let abandonedCount = 0;

    for (const row of enrichedRows) {
      const { payment, isAbandoned } = row;
      if (isPaidStatus(payment.status)) {
        paidCount += 1;
        if (payment.amount.currency === "INR") {
          inrMinor += payment.amount.amountMinor;
        } else if (payment.amount.currency === "USD") {
          usdMinor += payment.amount.amountMinor;
        }
      } else if (isAbandoned) {
        abandonedCount += 1;
      } else {
        nonPaidCount += 1;
      }
    }

    return {
      inrFormatted: formatMoney({ amountMinor: inrMinor, currency: "INR" }),
      usdFormatted: formatMoney({ amountMinor: usdMinor, currency: "USD" }),
      paidCount,
      nonPaidCount,
      abandonedCount,
    };
  }, [enrichedRows]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return enrichedRows.filter((row) => {
      if (
        currencyFilter !== "all" &&
        row.payment.amount.currency !== currencyFilter
      ) {
        return false;
      }

      if (statusFilter === "all" && !showAbandonedHolds && row.isAbandoned) {
        return false;
      }
      if (statusFilter === "paid" && !isPaidStatus(row.payment.status)) {
        return false;
      }
      if (
        statusFilter === "pending" &&
        (isPaidStatus(row.payment.status) ||
          isRefundedStatus(row.payment.status) ||
          row.isAbandoned)
      ) {
        return false;
      }
      if (statusFilter === "refunded" && !isRefundedStatus(row.payment.status)) {
        return false;
      }
      if (statusFilter === "abandoned" && !row.isAbandoned) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        row.paymentRef,
        row.payment.bookingReference,
        row.devoteeName,
        row.methodLabel,
        row.payment.gateway,
        row.payment.method ?? "",
        row.orderId ?? "",
        row.gatewayPaymentId ?? "",
        row.booking?.serviceTitleSnapshot ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [
    enrichedRows,
    searchQuery,
    currencyFilter,
    statusFilter,
    showAbandonedHolds,
  ]);

  const handleExportCsv = () => {
    const headers = [
      "Payment Ref",
      "Booking Ref",
      "Devotee Name",
      "Service",
      "Method / Gateway",
      "Razorpay Order ID",
      "Razorpay Payment ID",
      "Currency",
      "Amount",
      "Status",
      "Date (IST)",
    ];

    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...filteredRows.map((row) => {
        const statusInfo = getStatusDisplay(row.payment.status, row.holdStatus);
        const amountStr = formatMoney(row.payment.amount);
        return [
          row.paymentRef,
          row.payment.bookingReference,
          row.devoteeName,
          row.booking?.serviceTitleSnapshot ?? "Vedic Consultation",
          row.methodLabel,
          row.orderId ?? "",
          row.gatewayPaymentId ?? "",
          row.payment.amount.currency,
          amountStr,
          statusInfo.label,
          row.dateDisplay,
        ]
          .map(escapeCsvCell)
          .join(",");
      }),
    ];

    const csvContent = lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const todayIst = formatDateISOInTimezone(new Date(), ANCHOR_TIMEZONE);
    const link = document.createElement("a");
    link.href = url;
    link.download = `raghudada-payments-${todayIst}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    currencyFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="space-y-6">
      <FinancialInsightsStrip />

      {/* Dual-Currency Revenue KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-parchment/70 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Collected in INR
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-kumkum sm:text-3xl">
            {kpis.inrFormatted}
          </p>
          <p className="mt-1 text-xs text-umber">Domestic consultations</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-parchment/70 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Collected in USD
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {kpis.usdFormatted}
          </p>
          <p className="mt-1 text-xs text-umber">Global / NRI consultations</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-[#FAF6F0] p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Paid Transactions
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {kpis.paidCount}
          </p>
          <p className="mt-1 text-xs text-umber">Captured online fees</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-[#FAF6F0] p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Active Holds / Refunds
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {kpis.nonPaidCount}
          </p>
          <p className="mt-1 text-xs text-umber">
            {kpis.abandonedCount > 0
              ? `${kpis.abandonedCount} expired / failed hidden`
              : "Requires review or settled"}
          </p>
        </div>
      </div>

      {/* Filter & Export Toolbar */}
      <div className="space-y-3 rounded-2xl border border-border-subtle bg-parchment/50 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <label htmlFor="payments-search" className="sr-only">
              Search payments
            </label>
            <input
              id="payments-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search receipt ref, RD booking ref, devotee name, order_... or pay_..."
              className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-[#FAF6F0] px-4 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-kumkum/45 bg-[#FAF6F0] px-4 text-sm font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-kumkum hover:text-[#FAF6F0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export CSV
          </button>
        </div>

        {/* Scrollable Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-umber">
              Currency:
            </span>
            {(["all", "INR", "USD"] as const).map((curr) => {
              const active = currencyFilter === curr;
              return (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrencyFilter(curr)}
                  className={
                    active
                      ? "min-h-[44px] shrink-0 rounded-full border border-kumkum bg-kumkum px-3.5 text-xs font-semibold text-[#FAF6F0]"
                      : "min-h-[44px] shrink-0 rounded-full border border-border-subtle bg-[#FAF6F0] px-3.5 text-xs font-medium text-umber hover:border-marigold hover:text-ink"
                  }
                >
                  {curr === "all" ? "All" : curr}
                </button>
              );
            })}

            <span
              className="mx-1 h-4 w-px shrink-0 bg-border-subtle"
              aria-hidden="true"
            />

            <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-umber">
              Status:
            </span>
            {(
              [
                { id: "all", label: "All" },
                { id: "paid", label: "Paid" },
                { id: "pending", label: "Pending" },
                { id: "refunded", label: "Refunded" },
                { id: "abandoned", label: "Failed / Expired" },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={
                    active
                      ? "min-h-[44px] shrink-0 rounded-full border border-kumkum bg-kumkum px-3.5 text-xs font-semibold text-[#FAF6F0]"
                      : "min-h-[44px] shrink-0 rounded-full border border-border-subtle bg-[#FAF6F0] px-3.5 text-xs font-medium text-umber hover:border-marigold hover:text-ink"
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {kpis.abandonedCount > 0 && statusFilter === "all" ? (
              <button
                type="button"
                onClick={() => setShowAbandonedHolds((prev) => !prev)}
                className={`inline-flex min-h-[38px] items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  showAbandonedHolds
                    ? "border-marigold bg-marigold/15 text-ink"
                    : "border-border-subtle bg-[#FAF6F0] text-umber hover:border-marigold"
                }`}
              >
                {showAbandonedHolds
                  ? `Showing Failed / Expired (${kpis.abandonedCount})`
                  : `Show Failed / Expired (${kpis.abandonedCount})`}
              </button>
            ) : null}

            <p className="text-xs text-umber">
              Showing {filteredRows.length} consultation transaction
              {filteredRows.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </div>

      {reconcileNotice ? (
        <div
          role="status"
          className="border border-marigold/50 bg-parchment px-4 py-3 text-xs font-medium text-ink"
        >
          {reconcileNotice}
        </div>
      ) : null}

      {/* Empty State vs. Responsive Payments List */}
      {filteredRows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-[#FAF6F0] p-8 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            No matching consultation transactions
          </p>
          <p className="mt-1 text-sm text-umber">
            Try clearing search keywords or switching currency/status filters.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCurrencyFilter("all");
                setStatusFilter("all");
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-kumkum bg-kumkum px-5 text-sm font-semibold text-[#FAF6F0]"
            >
              Clear Filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< md) */}
          <div className="space-y-3 md:hidden">
            {filteredRows.map((row) => {
              const statusInfo = getStatusDisplay(
                row.payment.status,
                row.holdStatus
              );
              const isPaid = isPaidStatus(row.payment.status);
              const isRefunded = isRefundedStatus(row.payment.status);
              const isPending =
                !isPaid && !isRefunded && !row.isAbandoned;
              const isPanelOpen = activeAction?.paymentId === row.payment.id;

              return (
                <article
                  key={row.payment.id}
                  className="space-y-3 rounded-xl border border-border-subtle bg-[#FAF6F0] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-kumkum">
                      {row.paymentRef}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badgeClass}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>
                  {(row.orderId?.startsWith("order_demo_") ||
                    row.orderId?.startsWith("order_seed_") ||
                    row.gatewayPaymentId?.startsWith("pay_demo_") ||
                    row.gatewayPaymentId?.startsWith("pay_seed_")) ? (
                    <span className="inline-block rounded-full border border-[#C59B27]/50 bg-[#FBF3DC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7A5012]">
                      Sample / Test Record (No Real Bank Money)
                    </span>
                  ) : null}

                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-display text-lg font-semibold text-ink">
                      {row.devoteeName}
                    </p>
                    <p className="text-lg font-semibold text-kumkum">
                      {formatMoney(row.payment.amount)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2 text-xs text-umber">
                    <span>
                      Ref {row.payment.bookingReference} •{" "}
                      {row.payment.metadata?.deskMethod || row.methodLabel}
                    </span>
                    <span>{row.dateDisplay}</span>
                  </div>

                  {row.orderId || row.gatewayPaymentId ? (
                    <div className="flex flex-wrap gap-1.5">
                      {row.orderId ? (
                        <CopyableGatewayIdPill
                          label="Order"
                          value={row.orderId}
                          isCopied={
                            copiedIdKey === `m-ord-${row.payment.id}`
                          }
                          onCopy={() =>
                            handleCopyGatewayId(
                              `m-ord-${row.payment.id}`,
                              row.orderId!
                            )
                          }
                        />
                      ) : null}
                      {row.gatewayPaymentId ? (
                        <CopyableGatewayIdPill
                          label="Pay"
                          value={row.gatewayPaymentId}
                          isCopied={
                            copiedIdKey === `m-pay-${row.payment.id}`
                          }
                          onCopy={() =>
                            handleCopyGatewayId(
                              `m-pay-${row.payment.id}`,
                              row.gatewayPaymentId!
                            )
                          }
                        />
                      ) : null}
                    </div>
                  ) : null}

                  {isPending || isPaid ? (
                    <div className="border-t border-border-subtle pt-2.5">
                      {!isPanelOpen ? (
                        <div className="flex flex-wrap gap-2">
                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => openMarkPaid(row.payment.id)}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-4 text-xs font-semibold text-ivory"
                            >
                              Mark Paid
                            </button>
                          ) : null}
                          {isPaid ? (
                            <button
                              type="button"
                              onClick={() => openMarkRefunded(row.payment.id)}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-border-subtle bg-parchment/70 px-4 text-xs font-semibold text-kumkum hover:border-kumkum"
                            >
                              Mark Refunded
                            </button>
                          ) : null}
                        </div>
                      ) : activeAction?.mode === "mark_paid" ? (
                        <div className="space-y-2.5 border border-border-subtle bg-parchment/60 p-3">
                          <p className="text-xs font-semibold text-ink">
                            Confirm Desk Payment Receipt
                          </p>
                          <select
                            aria-label="Payment method"
                            value={methodDraft}
                            onChange={(e) => setMethodDraft(e.target.value)}
                            className="min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3 text-base text-ink focus:border-kumkum focus:outline-none"
                          >
                            <option value="Desk / UPI Transfer">
                              Desk / UPI Transfer
                            </option>
                            <option value="Desk / NEFT Bank Transfer">
                              Desk / NEFT Bank Transfer
                            </option>
                            <option value="Desk / Cash">Desk / Cash</option>
                          </select>
                          <input
                            type="text"
                            value={utrDraft}
                            onChange={(e) => setUtrDraft(e.target.value)}
                            placeholder="Optional UTR / Receipt Ref"
                            className="min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3 text-base text-ink focus:border-kumkum focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={isReconciling}
                              onClick={() => void handleConfirmReconcile()}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-3 text-xs font-semibold text-ivory disabled:opacity-55"
                            >
                              {isReconciling ? "Saving..." : "Confirm Paid"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveAction(null)}
                              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3 text-xs font-semibold text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5 border border-kumkum/30 bg-kumkum/5 p-3">
                          <p className="text-xs font-medium text-kumkum">
                            {row.booking?.status === "completed"
                              ? "Session is marked Completed — confirm refund without altering session history?"
                              : "Confirm marking this receipt as Refunded?"}
                          </p>
                          <input
                            type="text"
                            value={utrDraft}
                            onChange={(e) => setUtrDraft(e.target.value)}
                            placeholder="Optional refund UTR / note"
                            className="min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3 text-base text-ink focus:border-kumkum focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={isReconciling}
                              onClick={() => void handleConfirmReconcile()}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-3 text-xs font-semibold text-ivory disabled:opacity-55"
                            >
                              {isReconciling ? "Saving..." : "Confirm Refund"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveAction(null)}
                              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3 text-xs font-semibold text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Desktop Hairline-Divided Table (md+) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-border-subtle bg-[#FAF6F0] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-parchment/75 text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                  <th className="px-4 py-3.5">Payment Ref</th>
                  <th className="px-4 py-3.5">Booking Ref</th>
                  <th className="px-4 py-3.5">Devotee</th>
                  <th className="px-4 py-3.5">Method &amp; Razorpay IDs</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-4 py-3.5 text-right">Reconcile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredRows.map((row) => {
                  const statusInfo = getStatusDisplay(
                    row.payment.status,
                    row.holdStatus
                  );
                  const isPaid = isPaidStatus(row.payment.status);
                  const isRefunded = isRefundedStatus(row.payment.status);
                  const isPending =
                    !isPaid && !isRefunded && !row.isAbandoned;
                  const isPanelOpen = activeAction?.paymentId === row.payment.id;

                  return (
                    <Fragment key={row.payment.id}>
                      <tr className="transition-colors hover:bg-parchment/35">
                        <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs font-semibold text-kumkum">
                          {row.paymentRef}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs text-umber">
                          {row.payment.bookingReference}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-medium text-ink">{row.devoteeName}</p>
                          {row.booking?.serviceTitleSnapshot ? (
                            <p className="max-w-[220px] truncate text-xs text-umber">
                              {row.booking.serviceTitleSnapshot}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-umber">
                          <p className="whitespace-nowrap font-medium text-ink">
                            {row.payment.metadata?.deskMethod || row.methodLabel}
                          </p>
                          {row.orderId || row.gatewayPaymentId ? (
                            <div className="mt-1.5 flex flex-col items-start gap-1">
                              {row.orderId ? (
                                <CopyableGatewayIdPill
                                  label="Order"
                                  value={row.orderId}
                                  isCopied={
                                    copiedIdKey === `d-ord-${row.payment.id}`
                                  }
                                  onCopy={() =>
                                    handleCopyGatewayId(
                                      `d-ord-${row.payment.id}`,
                                      row.orderId!
                                    )
                                  }
                                />
                              ) : null}
                              {row.gatewayPaymentId ? (
                                <CopyableGatewayIdPill
                                  label="Pay"
                                  value={row.gatewayPaymentId}
                                  isCopied={
                                    copiedIdKey === `d-pay-${row.payment.id}`
                                  }
                                  onCopy={() =>
                                    handleCopyGatewayId(
                                      `d-pay-${row.payment.id}`,
                                      row.gatewayPaymentId!
                                    )
                                  }
                                />
                              ) : null}
                            </div>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-umber">
                          {row.dateDisplay}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 align-top">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                          {(row.orderId?.startsWith("order_demo_") ||
                            row.orderId?.startsWith("order_seed_") ||
                            row.gatewayPaymentId?.startsWith("pay_demo_") ||
                            row.gatewayPaymentId?.startsWith("pay_seed_")) ? (
                            <span className="mt-1 block w-fit rounded-full border border-[#C59B27]/50 bg-[#FBF3DC] px-2 py-0.5 text-[10px] font-semibold text-[#7A5012]">
                              Sample / Test Record
                            </span>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right align-top font-semibold text-ink">
                          {formatMoney(row.payment.amount)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => openMarkPaid(row.payment.id)}
                              className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-3.5 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
                            >
                              Mark Paid
                            </button>
                          ) : isPaid ? (
                            <button
                              type="button"
                              onClick={() => openMarkRefunded(row.payment.id)}
                              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-parchment/70 px-3 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum"
                            >
                              Mark Refunded
                            </button>
                          ) : (
                            <span className="text-xs text-umber">—</span>
                          )}
                        </td>
                      </tr>

                      {isPanelOpen ? (
                        <tr className="bg-parchment/60">
                          <td colSpan={8} className="px-4 py-3">
                            {activeAction?.mode === "mark_paid" ? (
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span className="text-xs font-semibold text-ink">
                                    Reconcile {row.paymentRef}:
                                  </span>
                                  <select
                                    aria-label="Desk payment method"
                                    value={methodDraft}
                                    onChange={(e) =>
                                      setMethodDraft(e.target.value)
                                    }
                                    className="min-h-[44px] border border-border-subtle bg-[#FAF6F0] px-3 text-base text-ink focus:border-kumkum focus:outline-none sm:text-sm"
                                  >
                                    <option value="Desk / UPI Transfer">
                                      Desk / UPI Transfer
                                    </option>
                                    <option value="Desk / NEFT Bank Transfer">
                                      Desk / NEFT Bank Transfer
                                    </option>
                                    <option value="Desk / Cash">Desk / Cash</option>
                                  </select>
                                  <input
                                    type="text"
                                    value={utrDraft}
                                    onChange={(e) => setUtrDraft(e.target.value)}
                                    placeholder="Optional UTR / Receipt Ref"
                                    className="min-h-[44px] w-56 border border-border-subtle bg-[#FAF6F0] px-3 text-base text-ink focus:border-kumkum focus:outline-none sm:text-sm"
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setActiveAction(null)}
                                    className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 text-xs font-semibold text-ink"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isReconciling}
                                    onClick={() => void handleConfirmReconcile()}
                                    className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 text-xs font-semibold text-ivory hover:bg-[#611515] disabled:opacity-55"
                                  >
                                    {isReconciling ? "Saving..." : "Confirm Paid"}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span className="text-xs font-medium text-kumkum">
                                    {row.booking?.status === "completed"
                                      ? "Session is marked Completed — confirm refund without altering session history:"
                                      : `Confirm marking ${row.paymentRef} as Refunded:`}
                                  </span>
                                  <input
                                    type="text"
                                    value={utrDraft}
                                    onChange={(e) => setUtrDraft(e.target.value)}
                                    placeholder="Optional refund UTR / note"
                                    className="min-h-[44px] w-56 border border-border-subtle bg-[#FAF6F0] px-3 text-base text-ink focus:border-kumkum focus:outline-none sm:text-sm"
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setActiveAction(null)}
                                    className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 text-xs font-semibold text-ink"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isReconciling}
                                    onClick={() => void handleConfirmReconcile()}
                                    className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 text-xs font-semibold text-ivory hover:bg-[#611515] disabled:opacity-55"
                                  >
                                    {isReconciling
                                      ? "Saving..."
                                      : "Confirm Refund"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
