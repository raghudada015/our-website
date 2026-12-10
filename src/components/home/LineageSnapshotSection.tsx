"use client";

import Link from "next/link";
import {
  ParallaxLayer,
  Reveal,
  SpotlightCard,
  ZAxisScrollStage,
} from "@/components/ui/MotionPrimitives";
import { BhagwatVyaspeethArtwork } from "@/components/ui/SacredIllustrations";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const ETHOS_POINTS = [
  {
    id: "shastra-aligned",
    title: "Shastra-Aligned",
    description: "Authentic Jyotish & Panchang principles.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
        <polygon points="12,6 16.5,15 7.5,15" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    id: "calm-remedies",
    title: "Zero Fear, Pure Clarity",
    description: "Calm, practical Sattvik guidance.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M12 4.5C9.5 8 8.5 10.5 12 13.5C15.5 10.5 14.5 8 12 4.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M5.5 15.5H18.5C17.8 18.2 15.2 19.5 12 19.5C8.8 19.5 6.2 18.2 5.5 15.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    id: "youth-global",
    title: "Global Parampara",
    description: "Connecting youth & NRI families worldwide.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3.8 12H20.2M12 3.5C14.5 6.2 14.5 17.8 12 20.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
] as const;

export function LineageSnapshotSection() {
  return (
    <section
      aria-labelledby="lineage-snapshot-heading"
      className="bg-celestial-aura bg-ivory py-14 md:py-20"
    >
      <ZAxisScrollStage className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Visual / Bhagwat Vyaspeeth Illustration Column */}
          <ParallaxLayer offset={-18} className="lg:col-span-5">
            <div className="space-y-3 rounded-3xl border border-marigold/55 bg-parchment p-3 shadow-[var(--shadow-elevated)]">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border-subtle bg-ivory">
                <BhagwatVyaspeethArtwork className="h-full w-full" />
              </div>

              {/* Anchored Ivory Devotional Inset Card */}
              <div className="rounded-2xl border border-border-subtle bg-ivory p-4 text-center">
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-marigold"
                >
                  Vedic Parampara
                </p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                  {ACHARYA_PROFILE.lineage}
                </p>
                <p
                  lang="sa"
                  className="mt-2 font-serif text-sm font-semibold tracking-wide text-kumkum"
                >
                  {ACHARYA_PROFILE.mantra}
                </p>
              </div>
            </div>
          </ParallaxLayer>

          {/* Concise Heritage & Visual Ethos Column */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
            >
              Lineage &amp; Philosophy
            </p>
            <h2
              id="lineage-snapshot-heading"
              className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              Shrimad Bhagwat Parampara for Global Families
            </h2>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-umber sm:text-base">
            Son of revered Bhagwatacharya{" "}
            <strong className="font-semibold text-ink">
              Pujya Shree Harshad Dada
            </strong>
            ,{" "}
            <strong className="font-semibold text-ink">
              {ACHARYA_PROFILE.name}
            </strong>{" "}
            brings scripture-aligned Vedic Astrology, Vastu, and Pooja Vidhi
            with calm clarity and devotion.
          </p>

          {/* 3 Visual Ethos Cards */}
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {ETHOS_POINTS.map((point) => (
              <SpotlightCard
                key={point.id}
                className="rounded-2xl border border-border-subtle bg-parchment/60 p-4 transition-colors hover:border-marigold"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-marigold/45 bg-ivory text-kumkum">
                  {point.icon}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                  {point.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-umber">
                  {point.description}
                </p>
              </SpotlightCard>
            ))}
          </div>

          <div className="mt-7">
            <Link
              href="/about"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-ivory px-6 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment sm:w-auto"
            >
              <span>Read Full Lineage &amp; Journey</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
        </div>
      </ZAxisScrollStage>
    </section>
  );
}
