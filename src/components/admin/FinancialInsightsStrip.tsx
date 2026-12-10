"use client";

import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  exportConsultationsLedgerCsv,
  exportSacredInquiriesCsv,
} from "@/lib/csvExport";
import { formatMoney } from "@/lib/currency";

export function FinancialInsightsStrip() {
  const { bookings, payments, services, inquiries, clients } = useAppStore();

  const metrics = useMemo(() => {
    const bookingById = new Map(bookings.map((b) => [b.id, b]));
    const consultationPayments = payments.filter((p) => {
      const linked = bookingById.get(p.bookingId);
      return !linked || linked.serviceKind === "consultation";
    });

    let inrPaidMinor = 0;
    let inrPaidCount = 0;
    let usdPaidMinor = 0;
    let usdPaidCount = 0;
    let pendingCount = 0;
    let pendingInrCount = 0;
    let pendingUsdCount = 0;

    for (const payment of consultationPayments) {
      if (payment.status === "captured") {
        if (payment.amount.currency === "INR") {
          inrPaidMinor += payment.amount.amountMinor;
          inrPaidCount += 1;
        } else if (payment.amount.currency === "USD") {
          usdPaidMinor += payment.amount.amountMinor;
          usdPaidCount += 1;
        }
      } else if (payment.status === "pending" || payment.status === "unpaid") {
        pendingCount += 1;
        if (payment.amount.currency === "USD") {
          pendingUsdCount += 1;
        } else {
          pendingInrCount += 1;
        }
      }
    }

    let indiaClients = 0;
    let nriClients = 0;
    for (const client of clients) {
      if (client.region === "india") indiaClients += 1;
      else nriClients += 1;
    }

    const activeInquiries = inquiries.filter(
      (inq) => inq.status === "new" || inq.status === "contacted"
    ).length;

    return {
      inrPaidFormatted: formatMoney({
        amountMinor: inrPaidMinor,
        currency: "INR",
      }),
      inrPaidCount,
      usdPaidFormatted: formatMoney({
        amountMinor: usdPaidMinor,
        currency: "USD",
      }),
      usdPaidCount,
      pendingCount,
      pendingInrCount,
      pendingUsdCount,
      indiaClients,
      nriClients,
      activeInquiries,
    };
  }, [bookings, payments, clients, inquiries]);

  return (
    <section
      aria-labelledby="financial-insights-heading"
      className="bg-[#FAF6F0] border border-border-subtle p-5 md:p-6 space-y-5"
    >
      {/* Header & CSV Export Toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold">
            ACCOUNTING &amp; GLOBAL REACH
          </p>
          <h2
            id="financial-insights-heading"
            className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl"
          >
            Collections Summary &amp; CSV Registers
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-umber">
            INR and USD consultation collections remain cleanly separated; Pooja
            and Katha inquiries export separately with zero fixed fee columns.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              exportConsultationsLedgerCsv({
                bookings,
                payments,
                services,
                clients,
              })
            }
            className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum hover:text-ivory"
          >
            Export Consultations Ledger (.csv)
          </button>

          <button
            type="button"
            onClick={() => exportSacredInquiriesCsv({ inquiries })}
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-parchment px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
          >
            Export Inquiries Register (.csv)
          </button>
        </div>
      </div>

      {/* 4-Card Breakdown Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-border-subtle bg-[#F3ECE1]/70 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Domestic Collections (INR)
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-kumkum">
            {metrics.inrPaidFormatted}
          </p>
          <p className="mt-1 text-xs text-umber">
            {metrics.inrPaidCount} paid consultation
            {metrics.inrPaidCount === 1 ? "" : "s"}
          </p>
        </div>

        <div className="border border-border-subtle bg-[#F3ECE1]/70 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Global NRI Collections (USD)
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink">
            {metrics.usdPaidFormatted}
          </p>
          <p className="mt-1 text-xs text-umber">
            {metrics.usdPaidCount} paid consultation
            {metrics.usdPaidCount === 1 ? "" : "s"}
          </p>
        </div>

        <div className="border border-border-subtle bg-[#FAF6F0] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Pending Reconciliation
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink">
            {metrics.pendingCount}
          </p>
          <p className="mt-1 text-xs text-umber">
            {metrics.pendingCount === 0
              ? "All consultation fees reconciled"
              : `${metrics.pendingInrCount} INR • ${metrics.pendingUsdCount} USD awaiting confirmation`}
          </p>
        </div>

        <div className="border border-border-subtle bg-[#FAF6F0] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
            Devotee Reach (India vs. NRI)
          </p>
          <p className="mt-2 font-display text-xl font-semibold text-ink">
            {metrics.indiaClients} India • {metrics.nriClients} NRI
          </p>
          <p className="mt-1 text-xs text-umber">
            {metrics.activeInquiries} active Pooja / Katha inquir
            {metrics.activeInquiries === 1 ? "y" : "ies"}
          </p>
        </div>
      </div>
    </section>
  );
}
