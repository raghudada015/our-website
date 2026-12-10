import Link from "next/link";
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

const SOCIAL_FOLLOW_LINKS = [
  {
    label: "Instagram",
    sublabel: ACHARYA_PROFILE.socials.instagramHandle,
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    label: "YouTube",
    sublabel: ACHARYA_PROFILE.socials.youtubeHandle,
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    label: "Facebook",
    sublabel: "Satsang Reels",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    label: "Google Profile",
    sublabel: "Verified Listing",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
] as const;

export function ViralMediaSection() {
  return (
    <section
      aria-labelledby="viral-media-heading"
      className="overflow-x-clip border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
              Discourses &amp; Viral Reels
            </p>
            <h2
              id="viral-media-heading"
              className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl"
            >
              Wisdom Shared Across Millions of Screens
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
              Explore Pujya Shree Raghu Dada&apos;s viral Instagram messages and
              Shrimad Bhagwat Katha discourses cherished by devotees worldwide.
            </p>
          </div>

          {/* Verified Channel Stats Strip */}
          <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border-subtle bg-ivory px-4 py-3 text-xs font-medium text-ink sm:text-sm">
            <span>
              <strong className="font-semibold text-kumkum">315+</strong>{" "}
              YouTube Videos
            </span>
            <span aria-hidden="true" className="text-marigold">
              •
            </span>
            <span>
              <strong className="font-semibold text-kumkum">154K+</strong> Katha
              Views
            </span>
            <span aria-hidden="true" className="text-marigold">
              •
            </span>
            <span>Viral Daily Reels</span>
          </div>
        </div>

        {/* Curated Media Cards: Mobile Horizontal Snap Rail / Desktop 4-Col Grid */}
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-4">
          {MEDIA_ITEMS_SEED.slice(0, 4).map((item) => (
            <article
              key={item.id}
              className="group flex w-[80vw] max-w-[300px] shrink-0 snap-start flex-col rounded-2xl border border-border-subtle bg-ivory p-4 transition-colors hover:border-marigold/80 md:w-auto md:max-w-none md:shrink"
            >
              {/* Editorial Video-Preview Frame */}
              <div className="relative flex aspect-[4/4.5] flex-col justify-between overflow-hidden rounded-xl border border-marigold/40 bg-ink p-3.5 text-ivory">
                {/* Inner hairline arch frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-lg border border-marigold/25"
                />

                {/* Top Platform & Aspect Badge */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full border border-marigold/45 bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-ivory">
                    {PLATFORM_LABELS[item.platform]}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-parchment/75">
                    {item.aspect === "vertical" ? "9:16 Reel" : "16:9 Katha"}
                  </span>
                </div>

                {/* Understated Circular Marigold/Ivory Play Icon */}
                <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4 text-center">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-marigold bg-ivory/10 text-ivory transition-transform group-hover:scale-105 group-hover:bg-marigold group-hover:text-ink"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-5 w-5">
                      <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                    </svg>
                  </span>
                  <p className="mt-3 max-w-[190px] font-serif text-xs tracking-wide text-parchment/85">
                    {item.thumbnailHint}
                  </p>
                </div>

                {/* Bottom Metrics */}
                <div className="relative z-10 border-t border-parchment/15 pt-2.5">
                  <p className="text-[11px] font-medium text-marigold">
                    {item.durationOrViews}
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="mt-4 flex flex-1 flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                  {item.category}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-umber">
                  {item.excerpt}
                </p>

                <div className="mt-auto pt-4">
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment/60 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-marigold hover:bg-parchment hover:text-kumkum"
                  >
                    <span>{PLATFORM_ACTION_LABELS[item.platform]}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Channel Action Bar */}
        <div className="mt-10 flex flex-col justify-between gap-5 border-t border-border-subtle pt-8 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            {SOCIAL_FOLLOW_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-subtle bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum"
              >
                <span>{social.label}</span>
                <span className="font-normal text-umber">
                  {social.sublabel}
                </span>
              </a>
            ))}
          </div>

          <Link
            href="/media"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover lg:shrink-0"
          >
            <span>Explore Full Media &amp; Katha Archive</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
