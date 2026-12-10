"use client";

import { usePreferences } from "./PreferencesProvider";

export function TopDevotionalBar() {
  const { currency, setCurrency, timezone, timezoneShort } = usePreferences();

  return (
    <div className="no-print border-b border-border-subtle bg-parchment/90 text-xs text-ink">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-1.5 sm:px-6 lg:px-8">
        {/* Sacred Devotional Header */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-serif">
          <span
            lang="sa"
            className="text-[13px] font-semibold tracking-wide text-kumkum sm:text-sm"
          >
            || कृष्ण प्रेममयी राधा राधा प्रेममयो हरीः ||
          </span>
          <span
            aria-hidden="true"
            className="hidden text-marigold sm:inline"
          >
            •
          </span>
          <span className="hidden text-[13px] italic tracking-wide text-umber sm:inline">
            Radhe Radhe • Jay Dwarkadhish
          </span>
        </div>

        {/* Regional Timezone & Currency Switcher */}
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-ivory/85 px-2.5 py-0.5 text-[11px] font-medium text-umber"
            title={`Active schedule display timezone: ${timezone}. Slots & pricing adapt automatically to your region.`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-3.5 w-3.5 text-marigold"
            >
              <circle
                cx="10"
                cy="10"
                r="7.25"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M10 2.75C12 4.8 13 7.3 13 10C13 12.7 12 15.2 10 17.25M10 2.75C8 4.8 7 7.3 7 10C7 12.7 8 15.2 10 17.25M3.25 10H16.75"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </svg>
            <span className="text-ink">{timezoneShort}</span>
          </span>

          <div
            role="group"
            aria-label="Display currency"
            className="inline-flex items-center rounded-full border border-border-subtle bg-ivory/90 p-0.5 shadow-[var(--shadow-subtle)]"
          >
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              aria-pressed={currency === "INR"}
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                currency === "INR"
                  ? "bg-kumkum text-ivory"
                  : "text-umber hover:text-ink"
              }`}
            >
              INR ₹
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              aria-pressed={currency === "USD"}
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                currency === "USD"
                  ? "bg-kumkum text-ivory"
                  : "text-umber hover:text-ink"
              }`}
            >
              USD $
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
