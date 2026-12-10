"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  Reveal,
  SpotlightCard,
  ZAxisScrollStage,
} from "@/components/ui/MotionPrimitives";
import {
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
} from "@/components/ui/SacredIllustrations";
import { formatServicePriceLabel } from "@/lib/currency";

interface PillarBoxSpec {
  id: string;
  slug: string;
  title: string;
  gujaratiLabel: string;
  tagline: string;
  visual: "horoscope" | "marriage" | "vastu" | "palmistry";
}

const PILLAR_BOXES: ReadonlyArray<PillarBoxSpec> = [
  {
    id: "pillar-horoscope",
    slug: "complete-janma-kundli-life-guidance",
    title: "Horoscope / Janma Kundli",
    gujaratiLabel: "હોરોસ્કોપ",
    tagline: "Birth chart, Dasha & remedies",
    visual: "horoscope",
  },
  {
    id: "pillar-marriage",
    slug: "marriage-compatibility-kundli-milan-vivah-muhurat",
    title: "Marriage / Kundli Milan",
    gujaratiLabel: "મેરેજ",
    tagline: "Guna Milan & Vivah Muhurat",
    visual: "marriage",
  },
  {
    id: "pillar-vastu",
    slug: "home-commercial-vastu-shastra-consultation",
    title: "Vastu Shastra",
    gujaratiLabel: "વાસ્તુ",
    tagline: "Home, plot & office alignment",
    visual: "vastu",
  },
  {
    id: "pillar-palmistry",
    slug: "palmistry-hastrekha-consultation",
    title: "Palmistry / Hastrekha",
    gujaratiLabel: "હસ્તરેખા",
    tagline: "Palm lines & mount analysis",
    visual: "palmistry",
  },
];

function PillarArtwork({ kind }: { kind: PillarBoxSpec["visual"] }) {
  if (kind === "horoscope") return <KundliChartArtwork className="h-24 w-24 transition-transform duration-300 group-hover:scale-105" />;
  if (kind === "marriage") return <MarriageMilanArtwork className="h-24 w-24 transition-transform duration-300 group-hover:scale-105" />;
  if (kind === "vastu") return <VastuMandalaArtwork className="h-24 w-24 transition-transform duration-300 group-hover:scale-105" />;
  return <HastrekhaPalmArtwork className="h-24 w-24 transition-transform duration-300 group-hover:scale-105" />;
}

export function FourPillarsSection({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { services, preferredCurrency } = useAppStore();

  return (
    <section
      aria-labelledby="four-pillars-heading"
      className={
        compact
          ? "mb-12"
          : "bg-celestial-aura border-b border-border-subtle bg-ivory py-14 md:py-20"
      }
    >
      <div className={compact ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
        <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
            >
              Four Sacred Disciplines
            </p>
            <h2
              id="four-pillars-heading"
              className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Choose Your Consultation Box
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-kumkum underline decoration-marigold/70 underline-offset-4 hover:text-kumkum-hover sm:text-sm"
          >
            <span>Explore Full Catalog</span>
            <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        {/* 4 Separate Dedicated Visual Boxes in Z-Axis Stage */}
        <ZAxisScrollStage className="mt-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLAR_BOXES.map((box, index) => {
            const matchedService = services.find((s) => s.slug === box.slug);
            const priceText = matchedService
              ? formatServicePriceLabel(matchedService, preferredCurrency)
              : preferredCurrency === "INR"
                ? "₹501"
                : preferredCurrency === "GBP"
                  ? "£20"
                  : "$25";

            return (
              <Reveal key={box.id} delay={index * 0.06}>
                <Link
                  href={`/book?service=${box.slug}`}
                  className="group block h-full"
                >
                  <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-border-strong bg-parchment/55 p-5 shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-1 hover:border-marigold hover:bg-ivory hover:shadow-[var(--shadow-card)]">
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        {/* Visual Diagram Header */}
                        <div className="relative flex items-center justify-center rounded-xl border border-border-subtle bg-ivory/90 py-5">
                          <span className="absolute right-2.5 top-2.5 rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                            {box.gujaratiLabel}
                          </span>
                          <PillarArtwork kind={box.visual} />
                        </div>

                        <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                          {box.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-umber sm:text-sm">
                          {box.tagline}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-3.5">
                        <span className="font-display text-2xl font-semibold text-kumkum">
                          {priceText}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-ivory px-3 py-1 text-xs font-semibold text-ink transition-colors group-hover:border-kumkum group-hover:bg-kumkum group-hover:text-ivory">
                          <span>Book</span>
                          <span aria-hidden="true">→</span>
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              </Reveal>
            );
          })}
          </div>
        </ZAxisScrollStage>
      </div>
    </section>
  );
}
