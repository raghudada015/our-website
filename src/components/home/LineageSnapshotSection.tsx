"use client";

import Image from "next/image";
import Link from "next/link";
import {
  EditorialBackground,
  TempleCornerOrnaments,
} from "@/components/ui/EditorialBackground";
import {
  GsapParallaxFrame,
  Reveal,
  SacredMandalaBackdrop,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const ETHOS_POINTS = [
  {
    id: "shastra-aligned",
    title: "Shastra-Aligned",
    description: "Authentic Jyotish & Panchang principles.",
  },
  {
    id: "calm-remedies",
    title: "Zero Superstition",
    description: "Calm, practical Sattvik remedies.",
  },
  {
    id: "youth-global",
    title: "Global Parampara",
    description: "Serving India & NRI families worldwide.",
  },
] as const;

export function LineageSnapshotSection() {
  return (
    <section aria-labelledby="lineage-snapshot-heading">
      <EditorialBackground
        variant="deep-legacy"
        showSwissGrid
        ticks={["वेद", "धर्म", "काल", "योग"]}
        backdropSlot={
          <div className="absolute -right-24 top-1/2 h-[460px] w-[460px] -translate-y-1/2 opacity-[0.09] sm:h-[580px] sm:w-[580px]">
            <SacredMandalaBackdrop className="h-full w-full" />
          </div>
        }
        className="border-y border-[#C59B27]/35 py-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left: Editorial Pull-Quote, 3-Line Bio & Signature Flourish */}
            <Reveal delay={0.06} className="lg:col-span-6">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C158]"
              >
                Legacy &amp; Philosophy
              </p>

              {/* Editorial Pull-Quote Typography */}
              <blockquote
                id="lineage-snapshot-heading"
                className="mt-3 font-display text-3xl font-semibold italic leading-[1.2] tracking-tight text-[#FAF6F0] sm:text-4xl"
              >
                &ldquo;Astrology is not fear—it is foresight, dharma, and timing.&rdquo;
              </blockquote>

              {/* Gold Hairline Rule */}
              <div
                aria-hidden="true"
                className="mt-5 h-px w-24 bg-gradient-to-r from-[#C59B27] to-transparent"
              />

              {/* Concise 3-Line Bio */}
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#E8DCCB] sm:text-base">
                Raised in the sacred Bhagwat Katha parampara of{" "}
                <strong className="font-semibold text-[#FAF6F0]">
                  Bhagwatacharya Pujya Shree Harshad Dada
                </strong>
                ,{" "}
                <strong className="font-semibold text-[#FAF6F0]">
                  {ACHARYA_PROFILE.name}
                </strong>{" "}
                guides modern seekers across India and the global diaspora with
                calm, scripture-grounded clarity.
              </p>

              {/* 3 Scannable Ethos Highlights */}
              <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {ETHOS_POINTS.map((point) => (
                  <SpotlightCard
                    key={point.id}
                    spotlightColor="rgba(197, 155, 39, 0.16)"
                    className="rounded-xl border border-[#C59B27]/30 bg-[#332019]/85 p-3.5 backdrop-blur-sm transition-colors hover:border-[#C59B27]/65"
                  >
                    <h3 className="font-display text-lg font-semibold text-[#FAF6F0]">
                      {point.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#D8CBB8]">
                      {point.description}
                    </p>
                  </SpotlightCard>
                ))}
              </div>

              {/* Signature Graphic & CTA Row */}
              <div className="mt-8 flex flex-col gap-5 border-t border-[#C59B27]/30 pt-6 sm:flex-row sm:items-center sm:justify-between">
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
                  <span>Read Full Story</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>

            {/* Right: Single Grand Temple-Framed Vyaspeeth Portrait + Floating Seal Plaque */}
            <div className="lg:col-span-6">
              <GsapParallaxFrame yOffset={-14} className="relative mx-auto max-w-xl">
                {/* Ambient Candlelight Halo behind Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(229, 193, 88, 0.22) 0%, rgba(158, 59, 36, 0.1) 48%, transparent 74%)",
                  }}
                />

                {/* Double-Hairline Museum Mat Frame */}
                <div className="relative rounded-3xl border border-[#C59B27]/60 bg-[#332019]/90 p-2.5 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.65)] sm:p-3.5">
                  <TempleCornerOrnaments />

                  <div className="relative overflow-hidden rounded-2xl border border-[#C59B27]/45 bg-[#1B100C]">
                    <Image
                      src={MEDIA_ASSETS.lineageKatha.src}
                      alt={MEDIA_ASSETS.lineageKatha.alt}
                      width={1024}
                      height={819}
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="h-auto w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1B100C]/80 via-[#1B100C]/25 to-transparent"
                    />
                  </div>
                </div>

                {/* Floating Vyaspeeth Parampara Seal Plaque */}
                <div className="relative z-20 mx-3 -mt-7 rounded-2xl border border-[#C59B27]/55 bg-[#1B100C]/95 px-4 py-3.5 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)] backdrop-blur-md sm:mx-8 sm:px-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#2E1C16] text-[#E5C158]"
                      >
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                          <circle
                            cx="12"
                            cy="12"
                            r="8.5"
                            stroke="currentColor"
                            strokeWidth="1.4"
                          />
                          <polygon
                            points="12,5.5 17,15 7,15"
                            stroke="#C59B27"
                            strokeWidth="1.3"
                          />
                          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p
                          style={{ fontFamily: "var(--font-ceremonial)" }}
                          className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5C158]"
                        >
                          Shrimad Bhagwat Vyaspeeth
                        </p>
                        <p className="truncate font-display text-base font-semibold text-[#FAF6F0] sm:text-lg">
                          Harshad Dada &amp; {ACHARYA_PROFILE.name}
                        </p>
                      </div>
                    </div>

                    <span
                      lang="sa"
                      className="hidden shrink-0 rounded-full border border-[#C59B27]/40 bg-[#2E1C16]/80 px-3 py-1 font-serif text-xs font-medium text-[#E8C973] sm:inline-flex"
                    >
                      राधे राधे
                    </span>
                  </div>
                </div>
              </GsapParallaxFrame>
            </div>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
