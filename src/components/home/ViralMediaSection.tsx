"use client";

import Link from "next/link";
import {
  Reveal,
  SpotlightCard,
  ZAxisScrollStage,
} from "@/components/ui/MotionPrimitives";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE, MEDIA_ITEMS_SEED } from "@/lib/mockData";
import type { MediaPlatform } from "@/lib/types";

const PLATFORM_LABELS: Record<MediaPlatform, string> = {
  instagram: "Instagram Reel",
  youtube: "YouTube Katha",
  facebook: "Facebook",
};

const PLATFORM_ACTION_LABELS: Record<MediaPlatform, string> = {
  instagram: "Watch on Instagram",
  youtube: "Watch on YouTube",
  facebook: "Watch on Facebook",
};

const SOCIAL_FOLLOW_LINKS: ReadonlyArray<{
  platform: SocialPlatformKind;
  label: string;
  sublabel: string;
  href: string;
}> = [
  {
    platform: "instagram",
    label: "Instagram",
    sublabel: ACHARYA_PROFILE.socials.instagramHandle,
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    platform: "youtube",
    label: "YouTube",
    sublabel: ACHARYA_PROFILE.socials.youtubeHandle,
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    platform: "facebook",
    label: "Facebook",
    sublabel: "Satsang Reels",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    platform: "google",
    label: "Google Profile",
    sublabel: "Verified Listing",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
];

export function ViralMediaSection() {
  return (
    <section
      aria-labelledby="viral-media-heading"
      className="bg-celestial-aura overflow-x-clip border-y border-border-subtle bg-ivory py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
              >
                Discourses &amp; Viral Reels
              </p>
              <h2
                id="viral-media-heading"
                className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
              >
                Sacred Media &amp; Katha Highlights
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-marigold/45 bg-parchment/80 px-4 py-3 text-xs font-medium text-ink shadow-[var(--shadow-subtle)] sm:text-sm">
              <span>
                <strong className="font-semibold text-kumkum">315+</strong>{" "}
                YouTube Videos
              </span>
              <span aria-hidden="true" className="text-marigold">
                •
              </span>
              <span>
                <strong className="font-semibold text-kumkum">154K+</strong>{" "}
                Katha Views
              </span>
              <span aria-hidden="true" className="text-marigold">
                •
              </span>
              <span>Daily Reels</span>
            </div>
          </div>
        </Reveal>

        {/* Curated Media Cards in Z-Axis Stage */}
        <ZAxisScrollStage className="mt-10">
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-4">
            {MEDIA_ITEMS_SEED.slice(0, 4).map((item, idx) => (
              <Reveal
                key={item.id}
                delay={idx * 0.05}
                className="w-[80vw] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
              >
                <SpotlightCard className="group h-full rounded-2xl border border-border-subtle bg-parchment/55 p-4 shadow-[var(--shadow-subtle)] transition-all hover:border-marigold/85 hover:bg-ivory hover:shadow-[var(--shadow-elevated)]">
                  <article className="flex h-full flex-col">
                    {/* Editorial Video-Preview Frame */}
                    <div className="relative flex aspect-[4/4.3] flex-col justify-between overflow-hidden rounded-xl border border-marigold/45 bg-gradient-to-br from-[#231B15] via-[#311A16] to-[#4A1717] p-3.5 text-ivory">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2 rounded-lg border border-marigold/30"
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-marigold/50 bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-ivory">
                          <SocialBrandIcon
                            platform={item.platform}
                            className="h-3.5 w-3.5"
                          />
                          <span>{PLATFORM_LABELS[item.platform]}</span>
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-wider text-parchment/80">
                          {item.aspect === "vertical" ? "9:16" : "16:9"}
                        </span>
                      </div>

                      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4 text-center">
                        <span
                          aria-hidden="true"
                          className="flex h-13 w-13 items-center justify-center rounded-full border border-marigold bg-ivory/15 text-ivory shadow-[var(--shadow-gold-glow)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-marigold group-hover:text-ink"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="ml-0.5 h-5 w-5"
                          >
                            <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                          </svg>
                        </span>
                        <p className="mt-3 max-w-[190px] font-serif text-xs tracking-wide text-parchment/90">
                          {item.thumbnailHint}
                        </p>
                      </div>

                      <div className="relative z-10 border-t border-parchment/15 pt-2.5">
                        <p className="text-[11px] font-medium text-marigold">
                          {item.durationOrViews}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-1 flex-col">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                        {item.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-umber sm:text-sm">
                        {item.excerpt}
                      </p>

                      <div className="mt-auto pt-4">
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:bg-kumkum hover:text-ivory sm:text-sm"
                        >
                          <span>{PLATFORM_ACTION_LABELS[item.platform]}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </ZAxisScrollStage>

        {/* Channel Action Bar */}
        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-col justify-between gap-5 border-t border-border-subtle pt-8 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              {SOCIAL_FOLLOW_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-subtle bg-parchment/75 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum"
                >
                  <SocialBrandIcon
                    platform={social.platform}
                    className="h-4 w-4 shrink-0"
                  />
                  <span>{social.label}</span>
                  <span className="font-normal text-umber">
                    {social.sublabel}
                  </span>
                </a>
              ))}
            </div>

            <Link
              href="/media"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-marigold hover:bg-kumkum-hover lg:shrink-0"
            >
              <span>Explore Full Media &amp; Katha Archive</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
