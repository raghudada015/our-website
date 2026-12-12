"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import {
  EditorialBackground,
  NorthIndianKundliWatermark,
} from "@/components/ui/EditorialBackground";
import {
  MobileCarouselDots,
  Reveal,
  SacredTabPill,
  SpotlightCard,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import {
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
} from "@/components/ui/SacredIllustrations";
import { formatServicePriceLabel } from "@/lib/currency";

const NRI_COUNTRIES: ReadonlyArray<{ code: CountryFlagCode; name: string }> = [
  { code: "US", name: "USA" },
  { code: "UK", name: "UK" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "AE", name: "UAE" },
];

export function FourPillarsSection({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { services, preferredCurrency, setPreferredCurrency } = useAppStore();
  const { currency, setCurrency, timezoneShort } = usePreferences();

  const activeCurrency = preferredCurrency || currency;
  const isOverseasMode = activeCurrency === "USD" || activeCurrency === "GBP";

  const switchRegionMode = (next: "INR" | "USD" | "GBP") => {
    setPreferredCurrency(next);
    setCurrency(next);
  };

  const priceFor = (slug: string, fallbackInr = "₹501") => {
    const matched = services.find((s) => s.slug === slug);
    if (matched) {
      return formatServicePriceLabel(matched, activeCurrency);
    }
    if (activeCurrency === "INR") return fallbackInr;
    if (activeCurrency === "GBP") return "£20";
    return "$25";
  };

  const DISCIPLINES = [
    {
      id: "horoscope",
      badge: "હોરોસ્કોપ",
      title: "Janma Kundli",
      href: "/book?service=complete-janma-kundli-life-guidance",
      priceLabel: priceFor("complete-janma-kundli-life-guidance"),
      bullets: [
        "Birth Chart & Dasha Study",
        isOverseasMode ? "15-Min Focused Call" : "Zoom / WhatsApp Video",
        "Sattvik Remedies",
      ] as const,
      artwork: (
        <KundliChartArtwork className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
      ),
    },
    {
      id: "marriage",
      badge: "મેરેજ",
      title: "Marriage / Kundli Milan",
      href: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
      priceLabel: priceFor("marriage-compatibility-kundli-milan-vivah-muhurat"),
      bullets: [
        "Ashtakoot & Navamsha Check",
        isOverseasMode ? "15-Min Focused Call" : "Vivah Muhurat Guidance",
        "Zoom / Family Call",
      ] as const,
      artwork: (
        <MarriageMilanArtwork className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
      ),
    },
    {
      id: "vastu",
      badge: "વાસ્તુ",
      title: "Vastu Shastra",
      href: "/book?service=home-commercial-vastu-shastra-consultation",
      priceLabel: priceFor("home-commercial-vastu-shastra-consultation", "₹2,100"),
      bullets: [
        "Home & Plot Floor Plan Audit",
        "Zero-Demolition Alignment",
        isOverseasMode ? "Live Review • Auto-Sync TZ" : "Residential & Commercial",
      ] as const,
      artwork: (
        <VastuMandalaArtwork className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
      ),
    },
    {
      id: "palmistry",
      badge: "હસ્તરેખા",
      title: "Palmistry / Hastrekha",
      href: "/book?service=palmistry-hastrekha-consultation",
      priceLabel: priceFor("palmistry-hastrekha-consultation"),
      bullets: [
        "No Birth Time Required",
        isOverseasMode ? "15-Min Focused Call" : "Palm Lines & Mount Study",
        "WhatsApp Palm Photo Review",
      ] as const,
      artwork: (
        <HastrekhaPalmArtwork className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
      ),
    },
  ] as const;

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    DISCIPLINES.length
  );

  const content = (
    <div className={compact ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
      {/* Header + Animated India / Overseas NRI Switcher */}
      <Reveal className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
            Transparent Pricing &amp; Timezone Matrix
          </p>
          <h2
            id="four-pillars-heading"
            className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Four Core Sacred Consultations
          </h2>
        </div>

        {/* Animated Region & Currency Pill Switcher */}
        <div
          role="group"
          aria-label="Select India or Overseas NRI pricing track"
          className="inline-flex w-full flex-wrap items-center gap-1 rounded-2xl border border-[#C59B27]/45 bg-[#FAF6F0] p-1 shadow-[var(--shadow-subtle)] sm:w-auto sm:rounded-full"
        >
          <SacredTabPill
            layoutId="pillars-region-tab-pill"
            role="button"
            isActive={!isOverseasMode}
            onClick={() => switchRegionMode("INR")}
            activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
            inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
            className="min-h-[42px] flex-1 px-3.5 py-1.5 text-xs font-semibold tabular-nums sm:flex-initial"
          >
            <CountryFlag code="IN" className="h-3 w-4 shrink-0 rounded-[2px]" />
            <span>India • IST ₹ INR</span>
          </SacredTabPill>

          <SacredTabPill
            layoutId="pillars-region-tab-pill"
            role="button"
            isActive={activeCurrency === "USD"}
            onClick={() => switchRegionMode("USD")}
            activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
            inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
            className="min-h-[42px] flex-1 px-3.5 py-1.5 text-xs font-semibold tabular-nums sm:flex-initial"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5 shrink-0"
            >
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M8 2C9.6 3.8 10.4 5.8 10.4 8C10.4 10.2 9.6 12.2 8 14M8 2C6.4 3.8 5.6 5.8 5.6 8C5.6 10.2 6.4 12.2 8 14M2.4 8H13.6"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            </svg>
            <span>Overseas NRI • $25 USD</span>
          </SacredTabPill>

          <SacredTabPill
            layoutId="pillars-region-tab-pill"
            role="button"
            isActive={activeCurrency === "GBP"}
            onClick={() => switchRegionMode("GBP")}
            activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
            inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
            className="min-h-[42px] flex-1 px-3.5 py-1.5 text-xs font-semibold tabular-nums sm:flex-initial"
          >
            <CountryFlag code="UK" className="h-3 w-4 shrink-0 rounded-[2px]" />
            <span>UK • £20 GBP</span>
          </SacredTabPill>
        </div>
      </Reveal>

      {/* Instant 5-Second Track & Timezone Rule Banner */}
      <Reveal delay={0.04}>
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#C59B27]/40 bg-[#F1E8DC]/80 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          {isOverseasMode ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#9E3B24] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6F0]">
                  Overseas / NRI Track
                </span>
                <span className="text-xs font-semibold tabular-nums text-[#1E1B18] sm:text-sm">
                  {activeCurrency === "GBP" ? "~£20 GBP" : "~$25 USD"} (₹2,100 Eq.) •{" "}
                  15-Min Focused Call &amp; Kundli Analysis
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {NRI_COUNTRIES.map((country) => (
                  <span
                    key={country.code}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6F0] px-2 py-0.5 text-[10px] font-semibold text-[#1E1B18]"
                  >
                    <CountryFlag code={country.code} className="h-2.5 w-3.5 rounded-[1px]" />
                    <span>{country.name}</span>
                  </span>
                ))}
                <span className="text-[11px] font-semibold tabular-nums text-[#9E3B24]">
                  • Auto-Converted ({timezoneShort} ↔ IST)
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#9E3B24] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6F0]">
                  India Residents • IST
                </span>
                <span className="text-xs font-semibold tabular-nums text-[#1E1B18] sm:text-sm">
                  ₹501 for Kundli, Milan &amp; Hastrekha • ₹2,100 Vastu Shastra
                </span>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E3B24] underline decoration-[#C59B27]/70 underline-offset-4 hover:text-[#822E1A]"
              >
                <span>Explore Full Catalog</span>
                <span aria-hidden="true">→</span>
              </Link>
            </>
          )}
        </div>
      </Reveal>

      {/* 50/50 Graphic-to-Text Bento Cards (Mobile Horizontal Snap + 4-Col Desktop Grid) */}
      <div className="mt-7">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4"
        >
          {DISCIPLINES.map((item, idx) => (
            <Reveal
              key={item.id}
              delay={idx * 0.04}
              className="h-full w-[82vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
            >
              <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/30 bg-[#FAF6F0]/90 p-5 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/85 hover:bg-[#FFFFFF] hover:shadow-[var(--shadow-card)] sm:p-6">
                <div className="flex h-full flex-col justify-between">
                  {/* Top Row: Bespoke SVG Emblem + Guj/Sanskrit Badge + Fee Pill */}
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      {item.artwork}
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="rounded-full border border-[#C59B27]/50 bg-[#F1E8DC] px-2.5 py-0.5 text-[10px] font-semibold text-[#9E3B24]">
                          {item.badge}
                        </span>
                        <span className="rounded-full border border-[#9E3B24]/25 bg-[#9E3B24]/8 px-3 py-0.5 font-display text-lg font-bold tabular-nums text-[#9E3B24]">
                          {item.priceLabel}
                        </span>
                      </div>
                    </div>

                    {/* Middle: Bold Title + 3 Concise Visual Bullet Tags */}
                    <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-[#1E1B18]">
                      {item.title}
                    </h3>

                    <ul className="mt-3 space-y-2 border-t border-[#E2D6C5]/80 pt-3">
                      {item.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-center gap-2 text-xs font-medium text-[#5C534A]"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C59B27]"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bottom: Full-Width Book Instant Slot CTA */}
                  <div className="mt-5 pt-2">
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-4 py-2 text-xs font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27] hover:bg-[#822E1A]"
                    >
                      <span>Book Instant Slot</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <MobileCarouselDots
          count={DISCIPLINES.length}
          activeIndex={activeIndex}
          onSelectIndex={scrollToIndex}
          label="Core consultation cards carousel indicator"
        />
      </div>
    </div>
  );

  if (compact) {
    return (
      <section aria-labelledby="four-pillars-heading" className="mb-12">
        {content}
      </section>
    );
  }

  return (
    <section
      id="consultation-matrix"
      aria-labelledby="four-pillars-heading"
      className="scroll-mt-16"
    >
      <EditorialBackground
        variant="kundli-services"
        showSwissGrid
        backdropSlot={<NorthIndianKundliWatermark />}
        className="border-y border-[#C59B27]/25 py-14 md:py-20"
      >
        {content}
      </EditorialBackground>
    </section>
  );
}
