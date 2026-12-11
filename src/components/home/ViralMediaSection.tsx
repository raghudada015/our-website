"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE, MEDIA_ITEMS_SEED } from "@/lib/mockData";
import type { MediaItem, MediaPlatform } from "@/lib/types";

type HomeMediaTab =
  | "featured"
  | "pooja-yagya"
  | "gau-seva"
  | "katha-bhajan"
  | "astrology-vastu";

const HOME_MEDIA_TABS: ReadonlyArray<{ id: HomeMediaTab; label: string }> = [
  { id: "featured", label: "Featured" },
  { id: "pooja-yagya", label: "Pooja & Yagya" },
  { id: "gau-seva", label: "Gau Seva (ગૌ સેવા)" },
  { id: "katha-bhajan", label: "Katha & Bhajan" },
  { id: "astrology-vastu", label: "Astrology & Vastu" },
];

const PLATFORM_LABELS: Record<MediaPlatform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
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

function matchesHomeTab(item: MediaItem, tab: HomeMediaTab): boolean {
  if (tab === "featured") {
    return [
      "med-yt-ambaji-maha-pooja",
      "med-yt-gau-seva",
      "med-yt-astrology-puja-yagya",
      "med-yt-satyanarayan-katha",
    ].includes(item.id);
  }
  if (tab === "pooja-yagya") return item.category === "Pooja & Yagya";
  if (tab === "gau-seva") return item.category === "Gau Seva";
  if (tab === "katha-bhajan") {
    return item.category === "Bhagwat Katha" || item.category === "Viral Reel";
  }
  return item.category === "Astrology Insight";
}

export function ViralMediaSection() {
  const [activeTab, setActiveTab] = useState<HomeMediaTab>("featured");
  const [playingItem, setPlayingItem] = useState<MediaItem | null>(null);

  useEffect(() => {
    if (!playingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlayingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playingItem]);

  const displayedItems = useMemo(
    () => MEDIA_ITEMS_SEED.filter((item) => matchesHomeTab(item, activeTab)).slice(0, 4),
    [activeTab]
  );

  return (
    <section
      id="sacred-media"
      aria-labelledby="viral-media-heading"
      className="scroll-mt-16"
    >
      <EditorialBackground
        variant="editorial-ivory"
        showSwissGrid
        className="py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
              >
                Discourses, Pooja &amp; Gau Seva
              </p>
              <h2
                id="viral-media-heading"
                className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
              >
                Sacred Media &amp; Katha Highlights
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[#C59B27]/45 bg-[#FAF6F0]/90 px-4 py-3 text-xs font-medium text-ink shadow-[var(--shadow-subtle)] sm:text-sm">
              <span>
                <strong className="font-semibold text-kumkum">315+</strong>{" "}
                YouTube Discourses
              </span>
              <span aria-hidden="true" className="text-marigold">
                •
              </span>
              <span>
                <strong className="font-semibold text-kumkum">Yuvakathakar</strong>{" "}
                Voice
              </span>
              <span aria-hidden="true" className="text-marigold">
                •
              </span>
              <span>Gau Seva, Katha &amp; Yagya</span>
            </div>
          </div>

          {/* Interactive Folder / Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter featured media folders"
            className="mt-7 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {HOME_MEDIA_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    isActive
                      ? "border-kumkum bg-kumkum text-ivory shadow-[var(--shadow-subtle)]"
                      : "border-border-subtle bg-parchment/75 text-ink hover:border-marigold"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Curated Media Cards */}
        <div className="mt-8">
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-4">
            {displayedItems.map((item, idx) => (
              <Reveal
                key={item.id}
                delay={idx * 0.05}
                className="w-[80vw] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
              >
                <SpotlightCard className="group h-full rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/85 p-4 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-all hover:border-[#C59B27]/75 hover:bg-[#FDFBF7] hover:shadow-[var(--shadow-elevated)]">
                  <article className="flex h-full flex-col">
                    {/* Video Thumbnail / Preview Frame */}
                    <div className="relative flex aspect-[4/4.3] flex-col justify-between overflow-hidden rounded-xl border border-marigold/45 bg-gradient-to-br from-[#231B15] via-[#311A16] to-[#4A1717] p-3.5 text-ivory">
                      {item.youtubeVideoId ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`https://i.ytimg.com/vi/${item.youtubeVideoId}/hqdefault.jpg`}
                            alt={item.title}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/35"
                          />
                        </>
                      ) : null}

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2 z-10 rounded-lg border border-marigold/30"
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-marigold/50 bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-ivory">
                          <SocialBrandIcon
                            platform={item.platform}
                            className="h-3.5 w-3.5"
                          />
                          <span>{PLATFORM_LABELS[item.platform]}</span>
                        </span>
                        <span className="rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-parchment/90">
                          {item.aspect === "vertical" ? "Short" : "16:9"}
                        </span>
                      </div>

                      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4 text-center">
                        {item.youtubeVideoId ? (
                          <button
                            type="button"
                            onClick={() => setPlayingItem(item)}
                            aria-label={`Play ${item.title}`}
                            className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-marigold bg-ink/60 text-ivory shadow-[var(--shadow-gold-glow)] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-marigold group-hover:text-ink"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="ml-0.5 h-6 w-6"
                            >
                              <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                            </svg>
                          </button>
                        ) : (
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Watch ${item.title}`}
                            className="flex h-14 w-14 items-center justify-center rounded-full border border-marigold bg-ivory/15 text-ivory shadow-[var(--shadow-gold-glow)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-marigold group-hover:text-ink"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="ml-0.5 h-6 w-6"
                            >
                              <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                            </svg>
                          </a>
                        )}
                      </div>

                      <div className="relative z-10 border-t border-parchment/20 pt-2">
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

                      <div className="mt-auto flex items-center gap-2 pt-4">
                        {item.youtubeVideoId ? (
                          <button
                            type="button"
                            onClick={() => setPlayingItem(item)}
                            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-3 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                          >
                            <span>Play Video</span>
                          </button>
                        ) : null}
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum"
                        >
                          <span>
                            {item.youtubeVideoId
                              ? "YouTube ↗"
                              : PLATFORM_ACTION_LABELS[item.platform]}
                          </span>
                        </a>
                      </div>
                    </div>
                  </article>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>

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
              <span>Explore Full Media &amp; Gau Seva Archive</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
        </div>
      </EditorialBackground>

      {/* Inline YouTube Player Modal */}
      {playingItem && playingItem.youtubeVideoId ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={playingItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
          onClick={() => setPlayingItem(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-marigold/60 bg-ivory p-4 shadow-[var(--shadow-elevated)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-kumkum">
                  {playingItem.category}
                </p>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {playingItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayingItem(null)}
                aria-label="Close video player"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-parchment text-lg font-semibold text-ink hover:border-kumkum hover:text-kumkum"
              >
                ×
              </button>
            </div>
            <div className="aspect-[9/16] w-full overflow-hidden rounded-2xl bg-ink">
              <iframe
                src={`https://www.youtube.com/embed/${playingItem.youtubeVideoId}?autoplay=1`}
                title={playingItem.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
