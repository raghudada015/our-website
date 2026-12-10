"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";

export function GlobalScheduleCurrencyBar() {
  const { preferredCurrency, setPreferredCurrency } = useAppStore();
  const { timeZone, timezoneShort } = usePreferences();

  return (
    <div className="bg-ivory py-5 border-b border-border-subtle">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F3ECE1] border border-border-subtle p-4 md:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Left — Detected Timezone & IST Anchor */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                Detected Local Timezone
              </span>
              <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 font-mono text-xs font-semibold text-ink">
                {timeZone} ({timezoneShort})
              </span>
            </div>
            <p className="text-xs leading-relaxed text-umber sm:text-sm">
              All Astrology &amp; Vastu times auto-convert from IST (India
              Standard Time) to your local clock.
            </p>
          </div>

          {/* Right — Segmented Currency Switcher (INR / USD / GBP) */}
          <div
            role="group"
            aria-label="Select Astrology and Vastu display currency"
            className="inline-flex w-full sm:w-auto items-center border border-border-subtle bg-[#FAF6F0] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => setPreferredCurrency("INR")}
              aria-pressed={preferredCurrency === "INR"}
              className={`min-h-[44px] flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                preferredCurrency === "INR"
                  ? "bg-[#7A1C1C] text-[#FAF6F0]"
                  : "text-umber hover:text-ink"
              }`}
            >
              India (INR ₹)
            </button>
            <button
              type="button"
              onClick={() => setPreferredCurrency("USD")}
              aria-pressed={preferredCurrency === "USD"}
              className={`min-h-[44px] flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                preferredCurrency === "USD"
                  ? "bg-[#7A1C1C] text-[#FAF6F0]"
                  : "text-umber hover:text-ink"
              }`}
            >
              USA / Global (USD $)
            </button>
            <button
              type="button"
              onClick={() => setPreferredCurrency("GBP")}
              aria-pressed={preferredCurrency === "GBP"}
              className={`min-h-[44px] flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                preferredCurrency === "GBP"
                  ? "bg-[#7A1C1C] text-[#FAF6F0]"
                  : "text-umber hover:text-ink"
              }`}
            >
              UK (GBP £)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
