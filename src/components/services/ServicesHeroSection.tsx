"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import { formatServicePriceLabel } from "@/lib/currency";
import {
  getConsultationFeeRangeLabel,
  getFlagshipServices,
} from "@/lib/serviceHelpers";

export function ServicesHeroSection() {
  const { services, preferredCurrency, setPreferredCurrency } = useAppStore();
  const { currency, setCurrency, timezoneShort } = usePreferences();

  const activeCurrency = preferredCurrency || currency;
  const isIndiaCurrency = activeCurrency === "INR";

  const { flagshipKundli, flagshipVastu } = getFlagshipServices(services);
  const feeRangeLabel = getConsultationFeeRangeLabel(services, activeCurrency);
  const trackParts = [
    flagshipKundli
      ? `${formatServicePriceLabel(flagshipKundli, activeCurrency)} ${flagshipKundli.title.split("/")[0]?.trim()}`
      : null,
    flagshipVastu
      ? `${formatServicePriceLabel(flagshipVastu, activeCurrency)} ${flagshipVastu.title.split(" ")[0]?.trim()}`
      : null,
  ].filter(Boolean);
  const liveTrackText =
    trackParts.length > 0
      ? trackParts.join(" • ")
      : feeRangeLabel || "Consultation Pricing Synced Live";

  const selectRegionCurrency = (next: "INR" | "USD") => {
    setPreferredCurrency(next);
    setCurrency(next);
  };

  return (
    <section aria-labelledby="services-hero-heading">
      <EditorialBackground
        variant="temple-obsidian"
        showSwissGrid
        className="border-b border-[#C59B27]/35 py-10 md:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                SACRED OFFERINGS &amp; CLEAR FEES
              </p>
              <h1
                id="services-hero-heading"
                className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#FAF6F0] sm:text-4xl lg:text-[2.75rem]"
              >
                Choose Your Guidance or Ceremony
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#D8CBB8] sm:text-base">
                Transparent consultation slots synced to your local clock, or
                direct desk coordination for Yagnas, Pujas &amp; Katha.
              </p>
            </div>

            {/* Interactive Currency Switcher (India ₹ | NRI $) */}
            <div className="flex flex-col items-start gap-2 md:items-end">
              <div
                role="tablist"
                aria-label="Select region currency"
                className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/55 bg-[#120A07]/85 p-1 shadow-[var(--shadow-temple-dark)]"
              >
                <SacredTabPill
                  layoutId="services-hero-currency-pill"
                  isActive={isIndiaCurrency}
                  onClick={() => selectRegionCurrency("INR")}
                  activeBgClassName="border border-[#F0D278]/70 bg-[#9E3B24] shadow-sm"
                  inactiveClassName="border border-transparent bg-transparent text-[#D8CBB8] hover:text-[#FAF6F0]"
                  activeTextClassName="text-[#FAF6F0]"
                  className="min-h-[40px] px-4 py-1.5 text-xs font-semibold sm:text-sm"
                >
                  <CountryFlag
                    code="IN"
                    className="h-3 w-4 shrink-0 rounded-[2px] border border-white/15"
                  />
                  <span>India ₹</span>
                </SacredTabPill>

                <SacredTabPill
                  layoutId="services-hero-currency-pill"
                  isActive={!isIndiaCurrency}
                  onClick={() => selectRegionCurrency("USD")}
                  activeBgClassName="border border-[#F0D278]/70 bg-[#9E3B24] shadow-sm"
                  inactiveClassName="border border-transparent bg-transparent text-[#D8CBB8] hover:text-[#FAF6F0]"
                  activeTextClassName="text-[#FAF6F0]"
                  className="min-h-[40px] px-4 py-1.5 text-xs font-semibold sm:text-sm"
                >
                  <svg
                    viewBox="0 0 18 18"
                    fill="none"
                    className="h-3.5 w-3.5 shrink-0 text-[#F0D278]"
                    aria-hidden="true"
                  >
                    <circle
                      cx="9"
                      cy="9"
                      r="6.75"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M9 2.25C10.9 4.2 11.8 6.45 11.8 9C11.8 11.55 10.9 13.8 9 15.75M9 2.25C7.1 4.2 6.2 6.45 6.2 9C6.2 11.55 7.1 13.8 9 15.75M2.5 9H15.5"
                      stroke="currentColor"
                      strokeWidth="1.15"
                    />
                  </svg>
                  <span>NRI $</span>
                </SacredTabPill>
              </div>

              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium tabular-sacred text-[#E8C973]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#F0D278]"
                />
                <span>
                  {isIndiaCurrency
                    ? `India Track: ${liveTrackText} • Anchor IST`
                    : `Overseas NRI: ${liveTrackText} • Syncs to ${timezoneShort}`}
                </span>
              </p>
            </div>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
