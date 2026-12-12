"use client";

import Link from "next/link";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  GsapParallaxFrame,
  Reveal,
  SacredMandalaBackdrop,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { VedicAstrologyMandala } from "./VedicAstrologyMandala";

const DOSSIER_BLOCKS = [
  {
    id: "lineage",
    label: "Parampara Root",
    value: "Son of Bhagwatacharya Pujya Shree Harshad Dada",
  },
  {
    id: "voice",
    label: "Surat Origin & Voice",
    value: "Youngster Bhagwatacharya (Yuvakathakar) connecting youth & elders",
  },
  {
    id: "languages",
    label: "Consultation Languages",
    value: "Gujarati (ગુજરાતી) • Hindi (हिन्दी) • English",
  },
] as const;

const ETHOS_BADGES = [
  {
    id: "shastra-aligned",
    title: "Shastra-Aligned",
    caption: "Authentic Jyotish & Panchang study.",
  },
  {
    id: "zero-fear",
    title: "Zero Fear / Sattvik",
    caption: "Practical clarity free of superstition.",
  },
  {
    id: "global-reach",
    title: "Global NRI Reach",
    caption: "India, USA, UK, CA, AU & UAE sync.",
  },
] as const;

export function LineageSnapshotSection() {
  return (
    <section aria-labelledby="lineage-snapshot-heading">
      <EditorialBackground
        variant="deep-legacy"
        showSwissGrid
        backdropSlot={
          <div className="absolute -right-24 top-1/2 h-[460px] w-[460px] -translate-y-1/2 opacity-[0.09] sm:h-[580px] sm:w-[580px]">
            <SacredMandalaBackdrop className="h-full w-full" />
          </div>
        }
        className="border-y border-[#C59B27]/35 py-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left: Visual "Who is Pujya Shree Raghu Dada" Bento Dossier */}
            <Reveal delay={0.06} className="lg:col-span-6">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C158]"
              >
                Who is {ACHARYA_PROFILE.name}
              </p>

              {/* Editorial Pull-Quote */}
              <blockquote
                id="lineage-snapshot-heading"
                className="mt-3 font-display text-3xl font-semibold italic leading-[1.2] tracking-tight text-[#FAF6F0] sm:text-4xl"
              >
                &ldquo;Astrology is not fear—it is foresight, dharma, and timing.&rdquo;
              </blockquote>

              {/* Structured Visual Bento Identity Blocks */}
              <div className="mt-6 space-y-2.5">
                {DOSSIER_BLOCKS.map((block) => (
                  <div
                    key={block.id}
                    className="flex flex-col justify-between gap-1 rounded-xl border border-[#C59B27]/25 bg-[#332019]/75 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E5C158]">
                      {block.label}
                    </span>
                    <span className="font-serif text-sm font-medium text-[#FAF6F0] sm:text-right sm:text-[15px]">
                      {block.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* 3 Visual Ethos Badges */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {ETHOS_BADGES.map((badge) => (
                  <SpotlightCard
                    key={badge.id}
                    spotlightColor="rgba(197, 155, 39, 0.16)"
                    className="rounded-xl border border-[#C59B27]/35 bg-[#2B1913]/90 p-3.5 transition-colors hover:border-[#C59B27]/75"
                  >
                    <h3 className="font-display text-base font-semibold text-[#FAF6F0]">
                      {badge.title}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#D8CBB8]">
                      {badge.caption}
                    </p>
                  </SpotlightCard>
                ))}
              </div>

              {/* Signature & Full Biography CTA */}
              <div className="mt-7 flex flex-col gap-5 border-t border-[#C59B27]/30 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 34"
                    fill="none"
                    className="h-8 w-28 text-[#E5C158]"
                  >
                    <path
                      d="M6 24C18 10 28 8 34 18C39 26 48 10 58 14C66 17 72 23 82 14C90 7 102 15 114 19"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M14 29H96"
                      stroke="#C59B27"
                      strokeWidth="1"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                  </svg>
                  <span className="font-serif text-sm font-semibold italic text-[#FAF6F0]">
                    {ACHARYA_PROFILE.name}
                  </span>
                </div>

                <Link
                  href="/about"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/70 bg-[#FAF6F0] px-6 py-2.5 text-sm font-semibold text-[#261712] shadow-sm transition-colors hover:border-[#E5C158] hover:bg-[#EFE5D6]"
                >
                  <span>Read Full Biography</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>

            {/* Right: Interactive 4-Kendra Jyotish Astrolabe */}
            <div className="lg:col-span-6">
              <GsapParallaxFrame yOffset={-12}>
                <VedicAstrologyMandala />
              </GsapParallaxFrame>
            </div>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
