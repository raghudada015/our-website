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
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { formatServicePriceLabel } from "@/lib/currency";

const NRI_COUNTRIES: ReadonlyArray<{ code: CountryFlagCode; name: string }> = [
  { code: "US", name: "USA" },
  { code: "UK", name: "UK / London" },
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
      title: "Horoscope / Janma Kundli",
      outcome: "Birth chart, Dasha cycles & life direction.",
      modeLabel: "Zoom / Call / In-Person",
      durationBadge: isOverseasMode ? "15-Min Call" : "Complete Reading",
      href: "/book?service=complete-janma-kundli-life-guidance",
      priceLabel: priceFor("complete-janma-kundli-life-guidance"),
      ctaLabel: "Book Slot",
      artwork: (
        <KundliChartArtwork className="h-14 w-14 transition-transform duration-300 group-hover:scale-105" />
      ),
    },
    {
      id: "marriage",
      badge: "મેરેજ",
      title: "Marriage / Kundli Milan",
      outcome: "Ashtakoot matching & Vivah Muhurat.",
      modeLabel: "Zoom / WhatsApp / Call",
      durationBadge: isOverseasMode ? "15-Min Call" : "Complete Milan",
      href: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
      priceLabel: priceFor("marriage-compatibility-kundli-milan-vivah-muhurat"),
      ctaLabel: "Book Slot",
      artwork: (
        <MarriageMilanArtwork className="h-14 w-14 transition-transform duration-300 group-hover:scale-105" />
      ),
    },
    {
      id: "vastu",
      badge: "વાસ્તુ",
      title: "Vastu Shastra",
      outcome: "Zero-demolition home & business alignment.",
      modeLabel: "Floor Plan / On-Site",
      durationBadge: isOverseasMode ? "30–45 Min Review" : "Floor Plan Audit",
      href: "/book?service=home-commercial-vastu-shastra-consultation",
      priceLabel: priceFor("home-commercial-vastu-shastra-consultation", "₹2,100"),
      ctaLabel: "Book Slot",
      artwork: (
        <VastuMandalaArtwork className="h-14 w-14 transition-transform duration-300 group-hover:scale-105" />
      ),
    },
    {
      id: "palmistry",
      badge: "હસ્તરેખા",
      title: "Palmistry / Hastrekha",
      outcome: "Palm lines & mount insights without birth time.",
      modeLabel: "Palm Photo + Call",
      durationBadge: isOverseasMode ? "15-Min Call" : "Palm & Line Study",
      href: "/book?service=palmistry-hastrekha-consultation",
      priceLabel: priceFor("palmistry-hastrekha-consultation"),
      ctaLabel: "Book Slot",
      artwork: (
        <HastrekhaPalmArtwork className="h-14 w-14 transition-transform duration-300 group-hover:scale-105" />
      ),
    },
    {
      id: "remedies",
      badge: "પૂજા & યજ્ઞ",
      title: "Remedies & Vedic Pooja",
      outcome: "Aushadhi Yagya, E-Pooja & Muhurat coordination.",
      modeLabel: "Live Video / On-Site",
      durationBadge: "Direct Muhurat",
      href: "/contact?intent=pooja",
      priceLabel: "Custom Sankalp",
      ctaLabel: "Inquire",
      artwork: (
        <VedicHavanArtwork className="h-14 w-14 transition-transform duration-300 group-hover:scale-105" />
      ),
    },
  ] as const;

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    DISCIPLINES.length
  );

  const content = (
    <div className={compact ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
      {/* Unified Header + Interactive India / Overseas NRI Track Switcher */}
      <Reveal className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E3B24]"
          >
            Consultation Matrix • India &amp; Global NRI
          </p>
          <h2
            id="four-pillars-heading"
            className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Four Core Consultations &amp; Vedic Remedies
          </h2>
        </div>

        {/* Interactive Region & Currency Switcher */}
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label="Choose India or Overseas NRI pricing mode"
            className="inline-flex rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] p-1 shadow-[var(--shadow-subtle)]"
          >
            <SacredTabPill
              layoutId="pillars-region-tab-pill"
              role="button"
              isActive={!isOverseasMode}
              onClick={() => switchRegionMode("INR")}
              activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
              inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
              className="min-h-[38px] px-4 py-1.5 text-xs font-semibold tabular-nums"
            >
              <CountryFlag code="IN" className="h-3 w-4 rounded-[2px]" />
              <span>India (₹501)</span>
            </SacredTabPill>
            <SacredTabPill
              layoutId="pillars-region-tab-pill"
              role="button"
              isActive={activeCurrency === "USD"}
              onClick={() => switchRegionMode("USD")}
              activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
              inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
              className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold"
            >
              <CountryFlag code="US" className="h-3 w-4 rounded-[2px]" />
              <span>NRI USD ($)</span>
            </SacredTabPill>
            <SacredTabPill
              layoutId="pillars-region-tab-pill"
              role="button"
              isActive={activeCurrency === "GBP"}
              onClick={() => switchRegionMode("GBP")}
              activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
              inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
              className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold"
            >
              <CountryFlag code="UK" className="h-3 w-4 rounded-[2px]" />
              <span>UK GBP (£)</span>
            </SacredTabPill>
          </div>
        </div>
      </Reveal>

      {/* Single Concise Regional & Timezone Context Strip */}
      <Reveal delay={0.04}>
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#C59B27]/35 bg-[#F1E8DC]/75 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          {isOverseasMode ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#9E3B24] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6F0]">
                  Overseas / NRI Track
                </span>
                <span className="text-xs font-semibold text-[#1E1B18] sm:text-sm">
                  15-Minute Call &amp; Kundli Analysis • ~$25 USD / ~£20 GBP (₹2,100 Eq.)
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
                <span className="text-[11px] font-semibold text-[#9E3B24]">
                  • Syncs {timezoneShort} ↔ IST
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#9E3B24] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6F0]">
                  India Residents Track
                </span>
                <span className="text-xs font-semibold text-[#1E1B18] sm:text-sm">
                  India Kundli Consultation (₹501) • Domestic UPI, Cards &amp; NetBanking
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

      {/* Single-Row 5-Column Visual-First Bento Grid (Snap Carousel on Mobile) */}
      <div className="mt-7">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-5"
        >
          {DISCIPLINES.map((item, idx) => (
            <Reveal
              key={item.id}
              delay={idx * 0.04}
              className="h-full w-[82vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
            >
            <Link href={item.href} className="group block h-full">
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/88 p-6 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/80 hover:bg-[#FFFFFF] hover:shadow-[var(--shadow-card)] sm:p-7">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      {item.artwork}
                      <span className="shrink-0 rounded-full border border-[#C59B27]/50 bg-[#F1E8DC] px-2.5 py-0.5 text-[10px] font-semibold text-[#9E3B24]">
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-[#1E1B18]">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5C534A]">
                      {item.outcome}
                    </p>

                    {/* Compact Visual Metadata Pills */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#E2D6C5] bg-[#FDFBF7] px-2 py-0.5 text-[10px] font-medium tabular-nums text-[#5C534A]">
                        <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3 text-[#C59B27]" aria-hidden="true">
                          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
                          <path d="M8 4.8V8L10.2 9.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                        <span>{item.durationBadge}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#E2D6C5] bg-[#FDFBF7] px-2 py-0.5 text-[10px] font-medium text-[#5C534A]">
                        <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3 text-[#9E3B24]" aria-hidden="true">
                          <rect x="2" y="4" width="8.5" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
                          <path d="M10.5 6.8L14 5V11L10.5 9.2" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                        </svg>
                        <span>{item.modeLabel}</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E2D6C5] pt-3.5">
                    <span
                      className={
                        item.id === "remedies"
                          ? "text-xs font-semibold text-[#9E3B24]"
                          : "font-display text-xl font-semibold tabular-nums text-[#9E3B24]"
                      }
                    >
                      {item.priceLabel}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#1E1B18] transition-colors group-hover:border-[#9E3B24] group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0]">
                      <span>{item.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </Reveal>
          ))}
        </div>

        <MobileCarouselDots
          count={DISCIPLINES.length}
          activeIndex={activeIndex}
          onSelectIndex={scrollToIndex}
          label="Core consultation offerings carousel indicator"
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
