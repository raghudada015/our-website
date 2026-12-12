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
  Reveal,
  SacredTabPill,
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
  { code: "CA", name: "CA" },
  { code: "AU", name: "AU" },
  { code: "AE", name: "UAE" },
];

function TinyCheckBadge({ dark = false }: { dark?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={`h-3.5 w-3.5 shrink-0 ${dark ? "text-[#F0D278]" : "text-[#9E3B24]"}`}
    >
      <circle
        cx="8"
        cy="8"
        r="6.5"
        stroke={dark ? "#D9B343" : "#C59B27"}
        strokeWidth="1.2"
      />
      <path
        d="M5.2 8.2L7.1 10.1L10.8 6.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FourPillarsSection({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { services, preferredCurrency, setPreferredCurrency } = useAppStore();
  const { currency, setCurrency, setTimezone, timezoneShort } = usePreferences();

  const activeCurrency = preferredCurrency || currency;
  const isOverseasMode = activeCurrency !== "INR";

  const selectIndiaTrack = () => {
    setPreferredCurrency("INR");
    setCurrency("INR");
    setTimezone("Asia/Kolkata");
  };

  const selectOverseasTrack = () => {
    setPreferredCurrency("USD");
    setCurrency("USD");
  };

  const priceFor = (slug: string, fallbackInr: string, fallbackUsd: string) => {
    const matched = services.find((s) => s.slug === slug);
    if (matched) {
      return formatServicePriceLabel(matched, activeCurrency);
    }
    return isOverseasMode ? fallbackUsd : fallbackInr;
  };

  const kundliPrice = priceFor(
    "complete-janma-kundli-life-guidance",
    "₹501",
    "$25"
  );
  const vastuPrice = priceFor(
    "home-commercial-vastu-shastra-consultation",
    "₹2,100",
    "$51"
  );

  const SECONDARY_CONSULTATIONS = [
    {
      id: "milan",
      title: "Marriage / Kundli Milan",
      subtitle: "મેરેજ • Ashtakoot & Muhurat",
      href: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
      price: priceFor(
        "marriage-compatibility-kundli-milan-vivah-muhurat",
        "₹501",
        "$25"
      ),
      artwork: <MarriageMilanArtwork className="h-11 w-11 shrink-0" />,
    },
    {
      id: "palmistry",
      title: "Palmistry / Hastrekha",
      subtitle: "હસ્તરેખા • Palm Lines Study",
      href: "/book?service=palmistry-hastrekha-consultation",
      price: priceFor("palmistry-hastrekha-consultation", "₹501", "$25"),
      artwork: <HastrekhaPalmArtwork className="h-11 w-11 shrink-0" />,
    },
    {
      id: "career",
      title: "Career & Muhurat",
      subtitle: "કારકિર્દી • Business & Roles",
      href: "/book?service=career-business-financial-muhurat",
      price: priceFor("career-business-financial-muhurat", "₹501", "$25"),
      artwork: <KundliChartArtwork className="h-11 w-11 shrink-0" />,
    },
  ] as const;

  const content = (
    <div className={compact ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
      {/* Header & Interactive India / Overseas NRI Toggle */}
      <Reveal className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-xl">
          <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
            Fixed-Slot Consultations • Transparent Dakshina
          </p>
          <h2
            id="four-pillars-heading"
            className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Choose Your Sacred Consultation
          </h2>
        </div>

        <div className="flex w-full flex-col items-start gap-2 sm:w-auto sm:items-end">
          {/* Crisp 2-Way Animated Pill Switcher */}
          <div
            role="group"
            aria-label="Select India INR or Overseas NRI USD track"
            className="inline-flex w-full items-center gap-1 rounded-2xl border border-[#C59B27]/50 bg-[#FAF6F0] p-1 shadow-[var(--shadow-subtle)] sm:w-auto sm:rounded-full"
          >
            <SacredTabPill
              layoutId="pillars-region-tab-pill"
              role="button"
              isActive={!isOverseasMode}
              onClick={selectIndiaTrack}
              activeBgClassName="bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
              inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
              className="min-h-[42px] flex-1 px-4 py-1.5 text-xs font-semibold tabular-nums sm:flex-initial"
            >
              <CountryFlag
                code="IN"
                className="h-3 w-4 shrink-0 rounded-[2px]"
              />
              <span>India (IST • ₹ INR)</span>
            </SacredTabPill>

            <SacredTabPill
              layoutId="pillars-region-tab-pill"
              role="button"
              isActive={isOverseasMode}
              onClick={selectOverseasTrack}
              activeBgClassName="bg-[#1A120E] shadow-[var(--shadow-subtle)]"
              inactiveClassName="text-[#5C534A] hover:text-[#1E1B18]"
              activeTextClassName="text-[#F0D278]"
              className="min-h-[42px] flex-1 px-4 py-1.5 text-xs font-semibold tabular-nums sm:flex-initial"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5 shrink-0"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M8 2C9.6 3.8 10.4 5.8 10.4 8C10.4 10.2 9.6 12.2 8 14M8 2C6.4 3.8 5.6 5.8 5.6 8C5.6 10.2 6.4 12.2 8 14M2.4 8H13.6"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
              </svg>
              <span>Overseas / NRI ($ USD)</span>
            </SacredTabPill>
          </div>

          {/* Single Crisp Auto-Timezone Conversion Badge */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium tabular-nums text-[#5C534A]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/40 bg-[#F2E9DC]/90 px-3 py-1 text-[#1E1B18]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C59B27]"
              />
              <span>
                Slots auto-convert to your local time ({timezoneShort})
              </span>
            </span>

            {isOverseasMode ? (
              <span className="hidden items-center gap-1 sm:inline-flex">
                {NRI_COUNTRIES.map((c) => (
                  <CountryFlag
                    key={c.code}
                    code={c.code}
                    className="h-2.5 w-3.5 rounded-[1px]"
                  />
                ))}
              </span>
            ) : null}
          </div>
        </div>
      </Reveal>

      {/* Two Monumental Flagship Hero Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Card 1 — Signature Dark-Gold Spotlight: Horoscope / Janma Kundli */}
        <Reveal delay={0.05}>
          <article className="temple-card-dark gold-shimmer-border group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#D9B343]/12 blur-2xl"
            />

            <div>
              {/* Ribbon + Graphic + Giant Price Row */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C59B27]/25 pb-5">
                <div className="flex items-center gap-4">
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#C59B27]/50 bg-[#FAF6F0] p-1.5 shadow-[var(--shadow-gold-glow)] sm:h-24 sm:w-24">
                    <KundliChartArtwork className="h-full w-full" />
                  </span>
                  <div className="space-y-2">
                    <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#F0D278] to-[#D9B343] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1A120E]">
                      Most Requested
                    </span>
                    <p className="font-ceremonial-eyebrow text-[10px] text-[#D5C5B2]">
                      હોરોસ્કોપ • Flagship Reading
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="gold-foil-text font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">
                    {kundliPrice}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#D5C5B2]">
                    {isOverseasMode
                      ? "15-Min Call & Analysis"
                      : "India Kundli Consultation"}
                  </p>
                </div>
              </div>

              {/* Title & 3 Scannable Icon Pills */}
              <h3 className="mt-5 font-display text-3xl font-semibold leading-tight text-[#FAF6F0]">
                Horoscope / Janma Kundli
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  "Birth Chart & Dasha",
                  "Zoom / Call / In-Person",
                  "Sattvik Remedies",
                ].map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/35 bg-[#FAF6F0]/10 px-3 py-1.5 text-xs font-medium text-[#FAF6F0]"
                  >
                    <TinyCheckBadge dark />
                    <span>{pill}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-2">
              <Link
                href="/book?service=complete-janma-kundli-life-guidance"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#D9B343] bg-gradient-to-r from-[#9E3B24] via-[#8E2F1B] to-[#742312] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-card)] transition-all hover:border-[#F0D278] hover:from-[#D9B343] hover:to-[#A8811B] hover:text-[#1A120E]"
              >
                <span>Book Kundli Slot</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        </Reveal>

        {/* Card 2 — Architectural Warm Parchment + Gold-Grid Card: Vastu Shastra */}
        <Reveal delay={0.1}>
          <article className="temple-card-ivory bg-sacred-lattice gold-shimmer-border group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8">
            <div>
              {/* Ribbon + Graphic + Giant Price Row */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C59B27]/30 pb-5">
                <div className="flex items-center gap-4">
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#C59B27]/50 bg-[#FAF6F0] p-1.5 shadow-[var(--shadow-subtle)] sm:h-24 sm:w-24">
                    <VastuMandalaArtwork className="h-full w-full" />
                  </span>
                  <div className="space-y-2">
                    <span className="inline-flex items-center rounded-full border border-[#9E3B24]/30 bg-[#9E3B24] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#FAF6F0]">
                      Home &amp; Commercial
                    </span>
                    <p className="font-ceremonial-eyebrow text-[10px] text-[#5C534A]">
                      વાસ્તુ શાસ્ત્ર • Spatial Alignment
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display text-4xl font-bold leading-none tabular-nums text-[#9E3B24] sm:text-5xl">
                    {vastuPrice}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#5C534A]">
                    {isOverseasMode
                      ? "30-Min Call & Vastu Review"
                      : "India Vastu Consultation"}
                  </p>
                </div>
              </div>

              {/* Title & 3 Scannable Icon Pills */}
              <h3 className="mt-5 font-display text-3xl font-semibold leading-tight text-[#1E1B18]">
                Vastu Shastra Consultation
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  "Zero Demolition",
                  "Floor Plan / On-Site",
                  "Home, Office & Factory",
                ].map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/40 bg-[#FAF6F0] px-3 py-1.5 text-xs font-medium text-[#1E1B18]"
                  >
                    <TinyCheckBadge />
                    <span>{pill}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-2">
              <Link
                href="/book?service=home-commercial-vastu-shastra-consultation"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#1E1B18] bg-[#1A120E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:border-[#9E3B24] hover:bg-[#9E3B24]"
              >
                <span>Book Vastu Slot</span>
                <span aria-hidden="true" className="text-[#F0D278]">
                  →
                </span>
              </Link>
            </div>
          </article>
        </Reveal>
      </div>

      {/* Compact Secondary Consultations Strip */}
      <Reveal delay={0.14}>
        <div className="mt-7 rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0]/90 p-4 shadow-[var(--shadow-subtle)] sm:p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[#1E1B18] sm:text-xl">
              Also Available • All ₹501 / $25 Fixed-Slot Consultations
            </h3>
            <Link
              href="/services"
              className="text-xs font-semibold text-[#9E3B24] underline decoration-[#C59B27]/60 underline-offset-4 hover:text-[#822E1A]"
            >
              Compare Full Catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SECONDARY_CONSULTATIONS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex min-h-[68px] items-center justify-between gap-3 rounded-xl border border-[#C59B27]/30 bg-[#F2E9DC]/65 px-3.5 py-2.5 transition-all hover:-translate-y-0.5 hover:border-[#9E3B24] hover:bg-[#FFFFFF] hover:shadow-[var(--shadow-subtle)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.artwork}
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-semibold leading-tight text-[#1E1B18] group-hover:text-[#9E3B24]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#5C534A]">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full border border-[#9E3B24]/25 bg-[#FAF6F0] px-2.5 py-1 text-xs font-bold tabular-nums text-[#9E3B24]">
                    {item.price}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-xs font-semibold text-[#9E3B24] transition-transform group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>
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
