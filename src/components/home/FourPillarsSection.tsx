"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  EditorialBackground,
  NorthIndianKundliWatermark,
} from "@/components/ui/EditorialBackground";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";
import {
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { formatServicePriceLabel } from "@/lib/currency";

export function FourPillarsSection({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { services, preferredCurrency } = useAppStore();

  const priceFor = (slug: string, fallbackInr = "₹501") => {
    const matched = services.find((s) => s.slug === slug);
    if (matched) {
      return formatServicePriceLabel(matched, preferredCurrency);
    }
    if (preferredCurrency === "INR") return fallbackInr;
    if (preferredCurrency === "GBP") return "£20";
    return "$25";
  };

  const DISCIPLINES = [
    {
      id: "horoscope",
      badge: "હોરોસ્કોપ",
      title: "Horoscope / Janma Kundli",
      description:
        "Complete birth-chart, Mahadasha & life direction reading.",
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
      description:
        "Ashtakoot compatibility, Navamsha harmony & Vivah Muhurat.",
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
      description:
        "Zero-demolition home, plot & commercial energy alignment.",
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
      description:
        "Palm lines & mount analysis—even without exact birth time.",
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
      title: "Planetary Remedies & Pooja",
      description:
        "Sattvik Yagya, Live NRI E-Pooja & Muhurat coordination.",
      href: "/contact?intent=pooja",
      priceLabel: "Direct Muhurat",
      ctaLabel: "Inquire",
      artwork: (
        <VedicHavanArtwork className="h-14 w-14 transition-transform duration-300 group-hover:scale-105" />
      ),
    },
  ] as const;

  const content = (
    <div className={compact ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
      <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]"
          >
            Signature Sacred Disciplines
          </p>
          <h2
            id="four-pillars-heading"
            className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Four Core Consultations &amp; Vedic Remedies
          </h2>
        </div>
        <Link
          href="/services"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#9E3B24] underline decoration-[#C59B27]/70 underline-offset-4 hover:text-[#822E1A] sm:text-sm"
        >
          <span>Explore Complete Catalog</span>
          <span aria-hidden="true">→</span>
        </Link>
      </Reveal>

      {/* Single-Row 5-Column Sacred Discipline Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {DISCIPLINES.map((item, idx) => (
          <Reveal key={item.id} delay={idx * 0.04} className="h-full">
            <Link href={item.href} className="group block h-full">
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/80 p-4 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FAF6F0]/95 hover:shadow-[var(--shadow-card)] sm:p-5">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      {item.artwork}
                      <span className="shrink-0 rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#9E3B24]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-[#1E1B18]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5C534A] sm:text-[13px]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E2D6C5] pt-3.5">
                    <span
                      className={
                        item.id === "remedies"
                          ? "text-xs font-semibold text-[#9E3B24]"
                          : "font-display text-xl font-semibold text-[#9E3B24]"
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
    <section aria-labelledby="four-pillars-heading">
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
