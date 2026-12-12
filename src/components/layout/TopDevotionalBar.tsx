"use client";

import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import { usePreferences, type DisplayCurrency } from "./PreferencesProvider";

const COUNTRY_QUICK_REGIONS: ReadonlyArray<{
  code: CountryFlagCode;
  label: string;
  currency: DisplayCurrency;
  timezone: string;
}> = [
  { code: "IN", label: "India (IST • ₹)", currency: "INR", timezone: "Asia/Kolkata" },
  { code: "US", label: "USA (EST • $)", currency: "USD", timezone: "America/New_York" },
  { code: "UK", label: "UK / London (GMT • £)", currency: "GBP", timezone: "Europe/London" },
  { code: "CA", label: "Canada (EST • $)", currency: "USD", timezone: "America/Toronto" },
  { code: "AU", label: "Australia (AEST • $)", currency: "USD", timezone: "Australia/Sydney" },
  { code: "AE", label: "UAE (GST • $)", currency: "USD", timezone: "Asia/Dubai" },
  { code: "SG", label: "Singapore (SGT • $)", currency: "USD", timezone: "Asia/Singapore" },
  { code: "NZ", label: "New Zealand (NZST • $)", currency: "USD", timezone: "Pacific/Auckland" },
  { code: "DE", label: "Europe / Germany (CET • $)", currency: "USD", timezone: "Europe/Berlin" },
  { code: "KE", label: "Kenya / East Africa (EAT • $)", currency: "USD", timezone: "Africa/Nairobi" },
];

export function TopDevotionalBar() {
  const { setCurrency, timezone, setTimezone, timezoneShort } =
    usePreferences();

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
            className="hidden text-marigold 2xl:inline"
          >
            •
          </span>
          <span className="hidden text-[13px] italic tracking-wide text-umber 2xl:inline">
            Radhe Radhe • Jay Dwarkadhish
          </span>
        </div>

        {/* Global Country Flags & Active Timezone */}
        <div className="ml-auto flex max-w-full items-center gap-2 overflow-x-auto sm:gap-2.5">
          <div
            role="group"
            aria-label="Select country region"
            className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-ivory/90 px-2 py-0.5 shadow-[var(--shadow-subtle)]"
          >
            {COUNTRY_QUICK_REGIONS.map((region) => {
              const isSelected = timezone === region.timezone;
              return (
                <button
                  key={region.code}
                  type="button"
                  title={region.label}
                  aria-label={region.label}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setCurrency(region.currency);
                    setTimezone(region.timezone);
                  }}
                  className={`inline-flex h-5 shrink-0 cursor-pointer items-center gap-1 rounded-full px-1.5 text-[10px] font-semibold transition-colors ${
                    isSelected
                      ? "bg-kumkum text-ivory"
                      : "text-umber hover:bg-parchment hover:text-ink"
                  }`}
                >
                  <CountryFlag
                    code={region.code}
                    className="h-3 w-4 shrink-0 rounded-[2px] border border-black/10"
                  />
                  <span>{region.code}</span>
                </button>
              );
            })}
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-subtle bg-ivory/90 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-umber"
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
        </div>
      </div>
    </div>
  );
}
