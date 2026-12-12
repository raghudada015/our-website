"use client";

import {
  EditorialBackground,
  HeroSuryaMandalaLayer,
} from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  Reveal,
  SacredMandalaBackdrop,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const CREDENTIALS = [
  {
    id: "guru",
    label: "Father & Guru",
    value: "Bhagwatacharya Pujya Shree Harshad Dada",
  },
  {
    id: "base",
    label: "Sacred Base",
    value: "Surat, Gujarat",
  },
  {
    id: "languages",
    label: "Languages",
    value: "Gujarati, Hindi, English",
  },
  {
    id: "discourses",
    label: "Discourses",
    value: "315+ Kathas & Videos",
  },
] as const;

export function AboutHeroSection() {
  return (
    <section aria-labelledby="about-hero-heading">
      <EditorialBackground
        variant="hero"
        showSwissGrid
        backdropSlot={<HeroSuryaMandalaLayer />}
        className="border-b border-[var(--gold-hairline)] pt-10 pb-14 md:pt-16 md:pb-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          {/* Left Column: Editorial Authority + 4-Card Credential Strip */}
          <div className="lg:col-span-7">
            <Reveal delay={0.02}>
              <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
                International Astrologer &amp; Vastu Consultant • Youngster Bhagwatacharya
              </p>

              <h1
                id="about-hero-heading"
                className="text-sacred-gradient mt-2.5 font-display text-4xl font-semibold leading-[1.08] tracking-tight md:text-5xl lg:text-6xl"
              >
                {ACHARYA_PROFILE.name}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5C534A] sm:text-base md:text-lg">
                Rooted in devotion to Shri Radha-Krishna and Shri Dwarkadhish,
                guiding devotees in India and worldwide with calm,
                scripture-aligned Jyotish, Vastu, and Shrimad Bhagwat Katha.
              </p>
            </Reveal>

            {/* Visual 4-Credential Strip */}
            <Reveal delay={0.1}>
              <div className="mt-7 grid grid-cols-2 gap-3">
                {CREDENTIALS.map((item) => (
                  <SpotlightCard
                    key={item.id}
                    className="rounded-2xl border border-[#C59B27]/35 bg-[#FDFBF7]/90 p-4 shadow-[var(--shadow-subtle)]"
                  >
                    <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                      {item.label}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold leading-snug tabular-nums text-[#1E1B18] sm:text-lg">
                      {item.value}
                    </p>
                  </SpotlightCard>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Right Column: Distinct Framed Portrait */}
          <div className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
            <Reveal delay={0.08} className="relative mx-auto max-w-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 flex items-center justify-center opacity-70"
              >
                <SacredMandalaBackdrop className="h-full w-full" />
              </div>

              <div className="relative z-10 space-y-3 rounded-3xl border border-[#C59B27]/45 bg-[#F1E8DC]/85 p-3 shadow-[var(--shadow-elevated)] backdrop-blur-sm">
                <EditorialPhotoFrame
                  src={MEDIA_ASSETS.aboutPortrait.src}
                  alt={MEDIA_ASSETS.aboutPortrait.alt}
                  aspect={MEDIA_ASSETS.aboutPortrait.aspect}
                  variant="framed"
                  eyebrow={MEDIA_ASSETS.aboutPortrait.eyebrow}
                  fallbackTitle={MEDIA_ASSETS.aboutPortrait.fallbackTitle}
                  fallbackSubtitle={MEDIA_ASSETS.aboutPortrait.fallbackSubtitle}
                  priority
                  className="border-0 bg-transparent p-0 sm:p-0"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />

                <div className="rounded-xl border border-[#C59B27]/40 bg-[#FAF6F0] px-4 py-2.5 text-center">
                  <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                    {ACHARYA_PROFILE.salutation}
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-[#1E1B18]">
                    {ACHARYA_PROFILE.name}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
