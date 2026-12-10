"use client";

import { useState } from "react";
import { ClientsDirectoryView } from "./ClientsDirectoryView";
import { PaymentsLedgerView } from "./PaymentsLedgerView";

type SubView = "payments" | "clients";

export function PaymentsClientsManager() {
  const [activeView, setActiveView] = useState<SubView>("payments");

  return (
    <div className="space-y-6">
      {/* Header & Segmented Switcher */}
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Finance &amp; Devotee Records
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Payments &amp; Devotee Directory
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-umber">
            Review captured INR &amp; USD receipts from fixed-slot Astrology
            &amp; Vastu consultations, or inspect any devotee&apos;s unified
            consultations and Pooja/Katha history.
          </p>
        </div>

        {/* 2-Tab Segmented Switcher */}
        <div
          role="tablist"
          aria-label="Payments and Devotee Directory views"
          className="inline-flex w-full rounded-xl border border-border-subtle bg-parchment p-1 sm:w-auto"
        >
          {(
            [
              { id: "payments" as const, label: "Payments Ledger" },
              { id: "clients" as const, label: "Devotee Directory" },
            ] as const
          ).map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveView(tab.id)}
                className={
                  active
                    ? "min-h-[44px] flex-1 rounded-lg bg-kumkum px-4 text-xs font-semibold text-[#FAF6F0] transition-colors sm:flex-none sm:text-sm"
                    : "min-h-[44px] flex-1 rounded-lg px-4 text-xs font-medium text-umber transition-colors hover:text-ink sm:flex-none sm:text-sm"
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Sub-View */}
      {activeView === "payments" ? (
        <PaymentsLedgerView />
      ) : (
        <ClientsDirectoryView />
      )}
    </div>
  );
}
