"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  ParallaxLayer,
  Reveal,
  SacredMandalaBackdrop,
} from "@/components/ui/MotionPrimitives";
import { SACRED_COPY } from "@/lib/i18n";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { locale } = useAppStore();
  const copy = SACRED_COPY[locale];

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Subtle Z-axis depth shift as user scrolls out of the Hero
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-ivory bg-celestial-aura py-10 sm:py-14 lg:py-20"
    >
      {/* Subtle Sacred Lattice Texture */}
      <div
        aria-hidden="true"
        className="bg-sacred-lattice pointer-events-none absolute inset-0 opacity-65"
      />

      {/* Ambient radial light orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-gradient-to-br from-marigold/16 via-parchment/50 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-gradient-to-tr from-kumkum/10 via-parchment/40 to-transparent blur-3xl"
      />

      <div className="perspective-stage relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Crisp Visual Identity & CTAs */}
        <motion.div
          style={prefersReduced ? undefined : { y: copyY }}
          className="lg:col-span-7"
        >
          <Reveal delay={0.02}>
            <div className="inline-flex items-center gap-2 rounded-full border border-marigold/60 bg-ivory/90 px-4 py-1.5 text-xs font-semibold tracking-wider text-kumkum shadow-[var(--shadow-subtle)] backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-marigold animate-pulse"
              />
              <span className="font-serif text-[13px] leading-snug tracking-wide">
                {copy.sacredGreeting}
              </span>
            </div>
          </Reveal>

          {/* Primary Positioning Title followed by Name */}
          <Reveal delay={0.08}>
            <h1
              id="hero-heading"
              className="mt-5 font-display tracking-tight text-ink"
            >
              <span
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="inline-flex items-center gap-2 rounded-lg border border-marigold/45 bg-gradient-to-r from-kumkum/10 via-parchment to-marigold/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-kumkum shadow-[var(--shadow-subtle)] sm:text-sm"
              >
                {copy.hero.eyebrow}
              </span>
              <span className="text-sacred-gradient mt-3 block text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-[3.9rem]">
                {copy.hero.honorificName}
              </span>
            </h1>
          </Reveal>

          {/* Concise Lineage Line */}
          <Reveal delay={0.14}>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-umber sm:text-lg">
              <span className="font-semibold text-ink">
                {copy.hero.lineageNote}
              </span>{" "}
              — Vedic Kundli, Vastu, Hastrekha, Pooja &amp; Shrimad Bhagwat
              Katha worldwide.
            </p>
          </Reveal>

          {/* Visual Discipline Chips */}
          <Reveal delay={0.18}>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {["Horoscope", "Marriage Milan", "Vastu", "Palmistry"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-ivory/85 px-3 py-1 text-xs font-medium text-ink shadow-[var(--shadow-subtle)]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-marigold" />
                    <span>{tag}</span>
                  </span>
                )
              )}
            </div>
          </Reveal>

          {/* Primary & Secondary CTAs */}
          <Reveal delay={0.22}>
            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/book"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-kumkum bg-gradient-to-r from-[#7A1C1C] to-[#912222] px-7 py-3.5 text-sm font-semibold leading-snug text-ivory shadow-[var(--shadow-elevated)] transition-all hover:-translate-y-0.5 hover:border-marigold"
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
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-border-strong bg-ivory/90 px-6 py-3.5 text-sm font-semibold leading-snug text-ink shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-marigold hover:bg-parchment"
              >
                {copy.hero.secondaryCta}
              </Link>
            </div>
          </Reveal>
        </motion.div>

        {/* Right Column: Layered Z-Axis Portrait Stage */}
        <div className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div className="relative mx-auto max-w-[420px]">
            {/* Z-Layer 0 (Deep Backdrop): Parallax Rotating Sacred Mandala */}
            <ParallaxLayer
              offset={-42}
              className="pointer-events-none absolute -inset-10 flex items-center justify-center opacity-80 sm:-inset-14"
            >
              <SacredMandalaBackdrop className="h-full w-full" />
            </ParallaxLayer>

            {/* Z-Layer 1 (Midground): Scroll-reactive Portrait Card */}
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { scale: portraitScale, y: portraitY }
              }
              className="relative z-10 mx-auto max-w-[390px]"
            >
              <div className="rounded-t-[12.5rem] rounded-b-3xl shadow-[var(--shadow-elevated)]">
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

              {/* Floating Devotional Plaque */}
              <div className="relative z-20 mx-4 -mt-9 rounded-2xl border border-marigold/65 bg-ivory/95 px-5 py-4 text-center shadow-[var(--shadow-elevated)] backdrop-blur-md sm:mx-6">
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[10px] font-bold uppercase tracking-[0.18em] text-kumkum sm:text-[11px]"
                >
                  {copy.hero.eyebrow}
                </p>
                <p className="mt-1 font-display text-xl font-semibold leading-snug tracking-tight text-ink sm:text-[23px]">
                  {copy.hero.honorificName}
                </p>
                <div
                  aria-hidden="true"
                  className="mx-auto my-2 flex items-center justify-center gap-2"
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
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
