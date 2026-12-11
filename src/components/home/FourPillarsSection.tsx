"use client";

import Image from "next/image";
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

      {/* Asymmetric Visual Service Bento Grid (Zero Text Walls) */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* 1. HOROSCOPE / JANMA KUNDLI (Wide Feature Bento Card) */}
        <Reveal delay={0.04} className="md:col-span-7">
          <Link
            href="/book?service=complete-janma-kundli-life-guidance"
            className="group block h-full"
          >
            <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/80 p-5 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FAF6F0]/95 hover:shadow-[var(--shadow-card)] sm:p-6">
                <div className="grid h-full grid-cols-1 items-center gap-5 sm:grid-cols-12">
                  <div className="flex h-full flex-col justify-between sm:col-span-7">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0] text-[#9E3B24]">
                          <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
                            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
                            <polygon points="12,5.5 17.5,15.5 6.5,15.5" stroke="currentColor" strokeWidth="1.4" />
                          </svg>
                        </span>
                        <span className="rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#9E3B24]">
                          હોરોસ્કોપ
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-2xl font-semibold text-[#1E1B18] sm:text-[26px]">
                        Horoscope / Janma Kundli
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5C534A]">
                        Complete birth-chart, Mahadasha &amp; life direction reading.
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E2D6C5] pt-3.5">
                      <span className="font-display text-2xl font-semibold text-[#9E3B24]">
                        {priceFor("complete-janma-kundli-life-guidance")}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6F0] px-3.5 py-1 text-xs font-semibold text-[#1E1B18] transition-colors group-hover:border-[#9E3B24] group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0]">
                        <span>Book Slot</span>
                        <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>

                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#C59B27]/40 bg-[#FAF6F0] sm:col-span-5">
                    <Image
                      src="/images/online-guidance.jpg"
                      alt="Brass Janma Kundli mandala chart and Vedic astrology instruments"
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </Reveal>

          {/* 2. MARRIAGE / KUNDLI MILAN */}
          <Reveal delay={0.08} className="md:col-span-5">
            <Link
              href="/book?service=marriage-compatibility-kundli-milan-vivah-muhurat"
              className="group block h-full"
            >
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/80 p-5 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FAF6F0]/95 hover:shadow-[var(--shadow-card)] sm:p-6">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <MarriageMilanArtwork className="h-16 w-16 transition-transform duration-300 group-hover:scale-105" />
                      <span className="rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-3 py-0.5 text-[11px] font-semibold text-[#9E3B24]">
                        મેરેજ
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-[#1E1B18]">
                      Marriage / Kundli Milan
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5C534A]">
                      Ashtakoot compatibility, Navamsha harmony &amp; Vivah Muhurat.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E2D6C5] pt-3.5">
                    <span className="font-display text-2xl font-semibold text-[#9E3B24]">
                      {priceFor("marriage-compatibility-kundli-milan-vivah-muhurat")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6F0] px-3.5 py-1 text-xs font-semibold text-[#1E1B18] transition-colors group-hover:border-[#9E3B24] group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0]">
                      <span>Book Slot</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </Reveal>

          {/* 3. VASTU SHASTRA */}
          <Reveal delay={0.12} className="md:col-span-4">
            <Link
              href="/book?service=home-commercial-vastu-shastra-consultation"
              className="group block h-full"
            >
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/80 p-5 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FAF6F0]/95 hover:shadow-[var(--shadow-card)]">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <VastuMandalaArtwork className="h-16 w-16 transition-transform duration-300 group-hover:scale-105" />
                      <span className="rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#9E3B24]">
                        વાસ્તુ
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-[#1E1B18]">
                      Vastu Shastra
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#5C534A]">
                      Zero-demolition home, plot &amp; commercial energy alignment.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E2D6C5] pt-3.5">
                    <span className="font-display text-2xl font-semibold text-[#9E3B24]">
                      {priceFor("home-commercial-vastu-shastra-consultation", "₹2,100")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-[#1E1B18] transition-colors group-hover:border-[#9E3B24] group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0]">
                      <span>Book</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </Reveal>

          {/* 4. PALMISTRY / HASTREKHA */}
          <Reveal delay={0.16} className="md:col-span-4">
            <Link
              href="/book?service=palmistry-hastrekha-consultation"
              className="group block h-full"
            >
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/80 p-5 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FAF6F0]/95 hover:shadow-[var(--shadow-card)]">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <HastrekhaPalmArtwork className="h-16 w-16 transition-transform duration-300 group-hover:scale-105" />
                      <span className="rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#9E3B24]">
                        હસ્તરેખા
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-[#1E1B18]">
                      Palmistry / Hastrekha
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#5C534A]">
                      Palm lines &amp; mount analysis—even without exact birth time.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E2D6C5] pt-3.5">
                    <span className="font-display text-2xl font-semibold text-[#9E3B24]">
                      {priceFor("palmistry-hastrekha-consultation")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-[#1E1B18] transition-colors group-hover:border-[#9E3B24] group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0]">
                      <span>Book</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </Reveal>

          {/* 5. PLANETARY REMEDIES & VEDIC POOJA */}
          <Reveal delay={0.2} className="md:col-span-4">
            <Link
              href="/contact?intent=pooja"
              className="group block h-full"
            >
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/80 p-5 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FAF6F0]/95 hover:shadow-[var(--shadow-card)]">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-xl border border-[#C59B27]/40 bg-[#FAF6F0]">
                      <Image
                        src="/images/vedic-pooja.jpg"
                        alt="Authentic Shivling Vedic Pooja and Sankalp altar by Pujya Shree Raghu Dada"
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#1E1B18]">
                      Planetary Remedies &amp; Pooja
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#5C534A]">
                      Sattvik Yagya, Live NRI E-Pooja &amp; Muhurat coordination.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E2D6C5] pt-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C534A]">
                      <KundliChartArtwork className="h-4 w-4" />
                      <span>Direct Muhurat</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#9E3B24] bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-[#9E3B24] transition-colors group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0]">
                      <span>Inquire</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </Reveal>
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
        ticks={["I", "IV", "VII", "X"]}
        backdropSlot={<NorthIndianKundliWatermark />}
        className="border-y border-[#C59B27]/25 py-14 md:py-20"
      >
        {content}
      </EditorialBackground>
    </section>
  );
}
