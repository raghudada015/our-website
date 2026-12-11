"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  EditorialBackground,
  HeroSuryaMandalaLayer,
} from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  MaskedLineReveal,
  Reveal,
  SacredMandalaBackdrop,
} from "@/components/ui/MotionPrimitives";
import { SACRED_COPY } from "@/lib/i18n";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function HeroSection() {
  const { locale } = useAppStore();
  const copy = SACRED_COPY[locale];

  return (
    <section aria-labelledby="hero-heading">
      <EditorialBackground
        variant="hero"
        showSwissGrid
        ticks={["0°", "30°", "60°", "90°"]}
        backdropSlot={<HeroSuryaMandalaLayer />}
        className="py-10 sm:py-14 lg:py-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Column (55%): Editorial Typography & Authority */}
        <div className="lg:col-span-7">
          {/* Eyebrow with custom fine-line Surya / Sun SVG icon */}
          <Reveal delay={0.02} y={10}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/45 bg-[#F1E8DC]/85 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#9E3B24]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 shrink-0 text-[#C59B27]"
              >
                <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span>Parampara Vedic Astrology &amp; Vastu Guidance</span>
            </div>
          </Reveal>

          {/* Masked Line-by-Line Editorial Serif Headline */}
          <h1
            id="hero-heading"
            className="mt-5 font-display tracking-tight text-[#1E1B18]"
          >
            <MaskedLineReveal delay={0.08}>
              <span
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="inline-block border-b border-[#C59B27]/50 pb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#9E3B24] sm:text-sm"
              >
                {copy.hero.eyebrow}
              </span>
            </MaskedLineReveal>
            <MaskedLineReveal delay={0.16}>
              <span className="text-sacred-gradient mt-2.5 block text-4xl font-semibold leading-[1.06] sm:text-5xl lg:text-[3.85rem]">
                {copy.hero.honorificName}
              </span>
            </MaskedLineReveal>
          </h1>

          {/* Crisp 2-Line Editorial Subtitle */}
          <Reveal delay={0.24}>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5C534A] sm:text-lg">
              {copy.hero.lineageNote} in{" "}
              <strong className="font-semibold text-[#1E1B18]">
                Surat, Gujarat
              </strong>
              . Scripture-rooted Janma Kundli, Vastu, Hastrekha, Live E-Pooja
              &amp; Shrimad Bhagwat Katha worldwide.
            </p>
          </Reveal>

          {/* Primary & Secondary CTAs */}
          <Reveal delay={0.3}>
            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/book"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-7 py-3.5 text-sm font-semibold leading-snug text-[#FAF6F0] shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A]"
              >
                <span>Schedule a Personal Reading</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4 text-[#C59B27]"
                >
                  <path
                    d="M4.5 10H15.5M15.5 10L11 5.5M15.5 10L11 14.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <Link
                href="/services"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#CEBFA8] bg-[#F1E8DC]/75 px-6 py-3.5 text-sm font-semibold leading-snug text-[#1E1B18] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#F1E8DC]"
              >
                Explore Services
              </Link>
            </div>
          </Reveal>

          {/* Clean Editorial Trust Strip separated by vertical gold hairlines */}
          <Reveal delay={0.36}>
            <div className="mt-9 grid grid-cols-1 gap-4 border-t border-[#C59B27]/35 pt-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#C59B27]/40">
              <div className="sm:pr-5">
                <p className="font-display text-xl font-semibold text-[#1E1B18]">
                  Surat &amp; Worldwide
                </p>
                <p className="mt-0.5 text-xs text-[#5C534A]">
                  India • USA • UK • CA • AU • UAE
                </p>
              </div>
              <div className="sm:px-5">
                <p className="font-display text-xl font-semibold text-[#1E1B18]">
                  315+ Sacred Videos
                </p>
                <p className="mt-0.5 text-xs text-[#5C534A]">
                  Yuvakathakar • YouTube &amp; Reels
                </p>
              </div>
              <div className="sm:pl-5">
                <p className="font-display text-xl font-semibold text-[#1E1B18]">
                  Complete Vedic Care
                </p>
                <p className="mt-0.5 text-xs text-[#5C534A]">
                  Horoscope • Milan • Vastu • Palm
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Column (45%): Arch-Framed Portrait + Anime.js Rotating Mandala */}
        <div className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <Reveal delay={0.14} className="relative mx-auto max-w-[400px]">
            {/* Anime.js slow-rotating fine-line SVG Vedic geometric mandala */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 flex items-center justify-center opacity-75 sm:-inset-12"
            >
              <SacredMandalaBackdrop className="h-full w-full" />
            </div>

            <div className="relative z-10 mx-auto max-w-[385px]">
              <div className="rounded-t-full rounded-b-3xl shadow-[var(--shadow-elevated)]">
                <EditorialPhotoFrame
                  src={MEDIA_ASSETS.heroPortrait.src}
                  alt={MEDIA_ASSETS.heroPortrait.alt}
                  aspect={MEDIA_ASSETS.heroPortrait.aspect}
                  variant="arch"
                  eyebrow={MEDIA_ASSETS.heroPortrait.eyebrow}
                  fallbackTitle={MEDIA_ASSETS.heroPortrait.fallbackTitle}
                  fallbackSubtitle={MEDIA_ASSETS.heroPortrait.fallbackSubtitle}
                  priority
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>

              {/* Floating Editorial Plaque */}
              <div className="relative z-20 mx-4 -mt-9 rounded-2xl border border-[#C59B27]/60 bg-[#FAF6F0]/95 px-5 py-4 text-center shadow-[var(--shadow-elevated)] backdrop-blur-md sm:mx-6">
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3B24] sm:text-[11px]"
                >
                  {copy.hero.eyebrow}
                </p>
                <p className="mt-1 font-display text-xl font-semibold leading-snug tracking-tight text-[#1E1B18] sm:text-[22px]">
                  {copy.hero.honorificName}
                </p>
                <div
                  aria-hidden="true"
                  className="mx-auto my-2 flex items-center justify-center gap-2"
                >
                  <span className="h-px w-10 bg-[#E2D6C5]" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C59B27]" />
                  <span className="h-px w-10 bg-[#E2D6C5]" />
                </div>
                <p
                  lang="sa"
                  className="font-serif text-[13px] font-semibold tracking-wide text-[#9E3B24] sm:text-sm"
                >
                  {ACHARYA_PROFILE.mantra}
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
