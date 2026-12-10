"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { SACRED_COPY } from "@/lib/i18n";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function HeroSection() {
  const { currency, timezoneShort } = usePreferences();
  const { locale } = useAppStore();
  const copy = SACRED_COPY[locale];

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-ivory py-12 sm:py-16 lg:py-20"
    >
      {/* Subtle sacred geometry backdrop accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full border border-marigold/15 bg-gradient-to-br from-parchment/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full border border-kumkum/10 bg-gradient-to-tr from-parchment/40 to-transparent"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Copy & Conversion */}
        <div className="lg:col-span-7">
          {/* Devotional Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-marigold/50 bg-parchment/85 px-3.5 py-1 text-xs font-semibold tracking-wider text-kumkum shadow-[var(--shadow-subtle)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-marigold"
            />
            <span className="font-serif text-[13px] leading-snug tracking-wide">
              {copy.sacredGreeting}
            </span>
          </div>

          {/* Main Display Serif Heading */}
          <h1
            id="hero-heading"
            className="mt-5 font-display text-3xl font-semibold leading-[1.18] tracking-tight text-ink sm:text-5xl lg:text-[3.2rem]"
          >
            {copy.hero.title}
          </h1>

          {/* Lineage & Positioning Subheadline */}
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-umber sm:text-lg">
            <span className="font-semibold text-ink">
              {copy.hero.honorificName}
            </span>{" "}
            — {copy.hero.lineageNote}. {copy.hero.subtitle}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              href="/book"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3.5 text-sm font-semibold leading-snug text-ivory shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-marigold hover:bg-kumkum-hover"
            >
              <span>{copy.hero.primaryCta}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4 text-marigold"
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
              href="/contact?intent=pooja"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-parchment/80 px-6 py-3.5 text-sm font-semibold leading-snug text-ink transition-all hover:border-marigold hover:bg-parchment"
            >
              {copy.hero.secondaryCta}
            </Link>
          </div>

          {/* Dual-Track Assurance Banner */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border border-border-subtle bg-[#F3ECE1]/65 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] leading-snug text-kumkum">
                {copy.dualTrack.track1Badge}
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-ink">
                {copy.dualTrack.track1Title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-umber">
                {copy.dualTrack.track1Description}{" "}
                <strong className="font-semibold text-ink">
                  ({timezoneShort} • {currency === "INR" ? "INR ₹" : "USD $"})
                </strong>
              </p>
            </div>

            <div className="border border-border-subtle bg-[#FAF6F0] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] leading-snug text-marigold">
                {copy.dualTrack.track2Badge}
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-ink">
                {copy.dualTrack.track2Title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-umber">
                {copy.dualTrack.track2Description}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Sacred Portrait Card Frame */}
        <div className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div className="relative mx-auto max-w-[400px]">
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

            {/* Floating Devotional Plaque */}
            <div className="relative z-10 mx-4 -mt-9 rounded-2xl border border-marigold/55 bg-ivory/95 px-5 py-4 text-center shadow-[var(--shadow-card)] backdrop-blur-sm sm:mx-6">
              <p className="font-display text-xl font-semibold leading-snug tracking-tight text-ink sm:text-[22px]">
                {copy.hero.honorificName}
              </p>
              <p className="mt-0.5 text-xs font-medium leading-snug tracking-wide text-umber">
                {copy.hero.eyebrow}
              </p>
              <div
                aria-hidden="true"
                className="mx-auto my-2.5 flex items-center justify-center gap-2"
              >
                <span className="h-px w-10 bg-border-subtle" />
                <span className="h-1.5 w-1.5 rotate-45 bg-marigold" />
                <span className="h-px w-10 bg-border-subtle" />
              </div>
              <p
                lang="sa"
                className="font-serif text-[13px] font-semibold tracking-wide text-kumkum sm:text-sm"
              >
                {ACHARYA_PROFILE.mantra}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
