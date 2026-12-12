"use client";

import Image from "next/image";
import Link from "next/link";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  GsapParallaxFrame,
  Reveal,
  SacredMandalaBackdrop,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { VedicAstrologyMandala } from "./VedicAstrologyMandala";

const ETHOS_ITEMS = [
  {
    id: "shastra-aligned",
    title: "Shastra-Aligned",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 text-[#E5C158]" aria-hidden="true">
        <path
          d="M3.5 5.5A1.5 1.5 0 0 1 5 4h4.2c.5 0 .8.3.8.8v11a1.5 1.5 0 0 0-1.5-1.5H3.5v-8.8Zm13 0A1.5 1.5 0 0 0 15 4h-4.2c-.5 0-.8.3-.8.8v11a1.5 1.5 0 0 1 1.5-1.5h5v-8.8Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "zero-superstition",
    title: "Zero Superstition",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 text-[#E5C158]" aria-hidden="true">
        <path
          d="M10 3C8.5 5.2 7.8 6.8 7.8 8.3a2.2 2.2 0 1 0 4.4 0C12.2 6.8 11.5 5.2 10 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M4.5 12.5H15.5c-.5 2.4-2.7 3.8-5.5 3.8s-5-1.4-5.5-3.8Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "global-nri-reach",
    title: "Global NRI Reach",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 text-[#E5C158]" aria-hidden="true">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M10 3C11.9 5 12.8 7.4 12.8 10C12.8 12.6 11.9 15 10 17M10 3C8.1 5 7.2 7.4 7.2 10C7.2 12.6 8.1 15 10 17M3.4 10H16.6"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    ),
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
            {/* Left Column: Visual "Who is Pujya Shree Raghu Dada" 4-Tile Bento Grid */}
            <Reveal delay={0.06} className="lg:col-span-6">
              <p className="font-ceremonial-eyebrow text-xs font-bold text-[#E5C158]">
                Who is {ACHARYA_PROFILE.name}
              </p>

              {/* Editorial Pull-Quote */}
              <blockquote
                id="lineage-snapshot-heading"
                className="mt-2.5 font-display text-3xl font-semibold italic leading-[1.18] tracking-tight text-[#FAF6F0] sm:text-4xl"
              >
                &ldquo;Astrology is not fear—it is foresight, dharma, and timing.&rdquo;
              </blockquote>

              {/* 4-Tile Visual Bento Grid */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-12">
                {/* Tile 1: Distinct Authentic Portrait with Surat, Gujarat Badge */}
                <div className="relative overflow-hidden rounded-2xl border border-[#C59B27]/45 bg-[#1B100C] shadow-[var(--shadow-card)] sm:col-span-5 sm:row-span-2">
                  <div className="relative aspect-[4/5] h-full w-full sm:min-h-[240px]">
                    <Image
                      src={MEDIA_ASSETS.aboutPortrait.src}
                      alt={MEDIA_ASSETS.aboutPortrait.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 240px"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1B100C]/90 via-[#1B100C]/35 to-transparent"
                    />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/60 bg-[#1E1B18]/85 px-2.5 py-1 text-[10px] font-semibold text-[#FAF6F0] backdrop-blur-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
                        <span>Surat, Gujarat</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tile 2: Parampara */}
                <SpotlightCard
                  spotlightColor="rgba(197, 155, 39, 0.16)"
                  className="rounded-2xl border border-[#C59B27]/35 bg-[#332019]/85 p-4 transition-colors hover:border-[#C59B27]/80 sm:col-span-7"
                >
                  <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#E5C158]">
                    Vedic Parampara
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#FAF6F0]">
                    {ACHARYA_PROFILE.lineage}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#D8CBB8]">
                    Carrying forward authentic Vyaspeeth &amp; Jyotish tradition.
                  </p>
                </SpotlightCard>

                {/* Tile 3: Reach & Voice */}
                <SpotlightCard
                  spotlightColor="rgba(197, 155, 39, 0.16)"
                  className="rounded-2xl border border-[#C59B27]/35 bg-[#332019]/85 p-4 transition-colors hover:border-[#C59B27]/80 sm:col-span-7"
                >
                  <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#E5C158]">
                    Reach &amp; Voice
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#FAF6F0]">
                    Yuvakathakar &amp; Global Guide
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-[#C59B27]/40 bg-[#1B100C]/80 px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#E5C158]">
                      315+ Discourses
                    </span>
                    <span className="rounded-full border border-[#C59B27]/25 bg-[#261712]/80 px-2.5 py-0.5 text-[10px] font-medium text-[#FAF6F0]/90">
                      Gujarati • Hindi • English
                    </span>
                  </div>
                </SpotlightCard>

                {/* Tile 4: 3 Ethos Icons */}
                <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#C59B27]/35 bg-[#2B1913]/90 p-3 sm:col-span-12">
                  {ETHOS_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col items-center rounded-xl border border-[#C59B27]/20 bg-[#332019]/55 px-2 py-2.5 text-center"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C59B27]/40 bg-[#1B100C]/90">
                        {item.icon}
                      </span>
                      <span className="mt-1.5 text-[11px] font-semibold leading-tight text-[#FAF6F0]">
                        {item.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Single Line Signature & Biography CTA */}
              <div className="mt-6 flex flex-col gap-4 border-t border-[#C59B27]/30 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 34"
                    fill="none"
                    className="h-7 w-24 text-[#E5C158]"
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
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/70 bg-[#FAF6F0] px-6 py-2.5 text-sm font-semibold text-[#261712] shadow-sm transition-colors hover:border-[#E5C158] hover:bg-[#EFE5D6]"
                >
                  <span>Read Full Lineage &amp; Story</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>

            {/* Right Column: Interactive 4-Kendra Jyotish Astrolabe */}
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
