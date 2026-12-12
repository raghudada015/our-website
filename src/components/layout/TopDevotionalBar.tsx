"use client";

import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import { useAppStore } from "./AppStoreProvider";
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
  const { currency, setCurrency, timezone, setTimezone, timezoneShort } =
    usePreferences();
  const { preferredCurrency, setPreferredCurrency } = useAppStore();

  const activeCurrency = preferredCurrency || currency;

  const selectMobileRegion = (
    nextCurrency: DisplayCurrency,
    nextTimezone: string
  ) => {
    setCurrency(nextCurrency);
    setPreferredCurrency(nextCurrency);
    setTimezone(nextTimezone);
  };

  return (
    <div className="no-print border-b border-[var(--gold-hairline)] bg-parchment/90 text-xs text-ink">
      <div className="mx-auto max-w-7xl px-3 py-1.5 sm:px-6 lg:px-8">
        {/* Compact Single-Line Mobile Bar (< md) */}
        <div className="flex items-center justify-between gap-2 md:hidden">
          <p className="min-w-0 truncate font-serif text-[12px] font-semibold tracking-wide text-kumkum">
            Radhe Radhe <span aria-hidden="true" className="text-marigold">•</span> Jay Dwarkadhish
          </p>

          <div
            role="group"
            aria-label="Mobile region and currency selector"
            className="inline-flex shrink-0 items-center rounded-full border border-[#C59B27]/45 bg-ivory/95 p-0.5 tabular-nums shadow-[var(--shadow-subtle)]"
          >
            <button
              type="button"
              onClick={() => selectMobileRegion("INR", "Asia/Kolkata")}
              aria-pressed={activeCurrency === "INR"}
              className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10px] font-bold transition-colors ${
                activeCurrency === "INR"
                  ? "bg-kumkum text-ivory"
                  : "text-umber hover:text-ink"
              }`}
            >
              <CountryFlag code="IN" className="h-2.5 w-3.5 shrink-0 rounded-[1px]" />
              <span>INR ₹</span>
            </button>

            <button
              type="button"
              onClick={() => selectMobileRegion("USD", "America/New_York")}
              aria-pressed={activeCurrency === "USD"}
              className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10px] font-bold transition-colors ${
                activeCurrency === "USD"
                  ? "bg-kumkum text-ivory"
                  : "text-umber hover:text-ink"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3 w-3 shrink-0"
              >
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
                <path
                  d="M8 2C9.6 3.8 10.4 5.8 10.4 8C10.4 10.2 9.6 12.2 8 14M8 2C6.4 3.8 5.6 5.8 5.6 8C5.6 10.2 6.4 12.2 8 14M2.4 8H13.6"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
              </svg>
              <span>NRI $</span>
            </button>

            <button
              type="button"
              onClick={() => selectMobileRegion("GBP", "Europe/London")}
              aria-pressed={activeCurrency === "GBP"}
              className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10px] font-bold transition-colors ${
                activeCurrency === "GBP"
                  ? "bg-kumkum text-ivory"
                  : "text-umber hover:text-ink"
              }`}
            >
              <CountryFlag code="UK" className="h-2.5 w-3.5 shrink-0 rounded-[1px]" />
              <span>GBP £</span>
            </button>
          </div>
        </div>

        {/* Full Desktop Devotional & Country/Timezone Bar (md+) */}
        <div className="hidden items-center justify-between gap-x-4 md:flex">
          {/* Sacred Devotional Header */}
          <div className="flex items-center gap-x-2.5 font-serif">
            <span
              lang="sa"
              className="text-sm font-semibold tracking-wide text-kumkum"
            >
              || कृष्ण प्रेममयी राधा राधा प्रेममयो हरीः ||
            </span>
            <span aria-hidden="true" className="hidden text-marigold 2xl:inline">
              •
            </span>
            <span className="hidden text-[13px] italic tracking-wide text-umber 2xl:inline">
              Radhe Radhe • Jay Dwarkadhish
            </span>
          </div>

          {/* Global Country Flags & Active Timezone */}
          <div className="ml-auto flex items-center gap-2.5">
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
                    onClick={() => selectMobileRegion(region.currency, region.timezone)}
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
    </div>
  );
}
