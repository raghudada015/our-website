"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  MobileCarouselDots,
  Reveal,
  SacredTabPill,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import { SpotlightVideoCard } from "@/components/media/SpotlightVideoCard";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  getPublishedDisplayMedia,
  pickSpotlightMediaItem,
  type LiveMediaDisplayItem,
} from "@/lib/mediaHelpers";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { MediaCategory, MediaPlatform } from "@/lib/types";

type HomeMediaTab =
  | "all"
  | "pooja-yagya"
  | "gau-seva"
  | "katha-bhajan"
  | "astrology-vastu";

const HOME_MEDIA_TABS: ReadonlyArray<{ id: HomeMediaTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "pooja-yagya", label: "Pooja & Yagya" },
  { id: "gau-seva", label: "Gau Seva" },
  { id: "katha-bhajan", label: "Katha & Bhajan" },
  { id: "astrology-vastu", label: "Astrology & Vastu" },
];

const PLATFORM_LABELS: Record<MediaPlatform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
};

const CATEGORY_FALLBACK_POSTERS: Record<MediaCategory, string> = {
  "Pooja & Yagya": MEDIA_ASSETS.galleryVedicPooja.src,
  "Gau Seva": MEDIA_ASSETS.aboutPortrait.src,
  "Bhagwat Katha": MEDIA_ASSETS.galleryKathaStage.src,
  "Astrology Insight": MEDIA_ASSETS.galleryOnlineGuidance.src,
  "Viral Reel": MEDIA_ASSETS.aboutPortrait.src,
};

const SOCIAL_FOLLOW_LINKS: ReadonlyArray<{
  platform: SocialPlatformKind;
  label: string;
  href: string;
}> = [
  {
    platform: "youtube",
    label: "YouTube",
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    platform: "instagram",
    label: "Instagram",
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    platform: "facebook",
    label: "Facebook",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    platform: "google",
    label: "Google Profile",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
];

function matchesHomeTab(
  item: LiveMediaDisplayItem,
  tab: HomeMediaTab
): boolean {
  if (tab === "all") {
    return Boolean(item.youtubeVideoId);
  }
  if (tab === "pooja-yagya") {
    return item.sacredCategory === "Pooja & Yagya";
  }
  if (tab === "gau-seva") {
    return item.sacredCategory === "Gau Seva";
  }
  if (tab === "katha-bhajan") {
    return (
      item.sacredCategory === "Shrimad Bhagwat Katha" ||
      item.sacredCategory === "Bhajan & Satsang"
    );
  }
  return (
    item.sacredCategory === "Astrology & Kundli" ||
    item.sacredCategory === "Vastu Guidance" ||
    item.id === "sm-astrology-puja-yagya"
  );
}

function getPosterBadgeLabel(item: LiveMediaDisplayItem): string {
  if (item.platform === "instagram") return "Reel";
  if (item.platform === "facebook") return "Clip";
  return item.aspect === "vertical" ? "Short" : "Video";
}

function PosterCardVisual({
  item,
  playable,
}: {
  item: LiveMediaDisplayItem;
  playable: boolean;
}) {
  const posterImageSrc = item.youtubeVideoId
    ? `https://i.ytimg.com/vi/${item.youtubeVideoId}/hqdefault.jpg`
    : CATEGORY_FALLBACK_POSTERS[item.category];

  return (
    <>
      {item.youtubeVideoId ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={posterImageSrc}
          alt={item.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover/poster:scale-105"
        />
      ) : (
        <Image
          src={posterImageSrc}
          alt={item.title}
          fill
          sizes="(max-width: 768px) 72vw, (max-width: 1024px) 46vw, 24vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover/poster:scale-105"
        />
      )}

      {/* Cinema Vignette Scrims */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120A07] via-[#120A07]/20 to-[#120A07]/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#E5C158]/20 transition-colors duration-300 group-hover/poster:ring-[#F0D278]/55"
      />

      {/* Top Row: Platform Chip (Top-Left) & Format Tag (Top-Right) */}
      <span className="pointer-events-none relative z-10 flex items-center justify-between gap-2 p-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/55 bg-[#120A07]/80 px-2.5 py-1 text-[10px] font-semibold text-[#FAF6F0] backdrop-blur-md">
          <SocialBrandIcon
            platform={item.platform}
            className="h-3.5 w-3.5 shrink-0"
          />
          <span>{PLATFORM_LABELS[item.platform]}</span>
        </span>
        <span className="rounded-full border border-white/15 bg-[#120A07]/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F0D278] backdrop-blur-sm">
          {getPosterBadgeLabel(item)}
        </span>
      </span>

      {/* Center Play / Open Emblem */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E5C158]/80 bg-[#120A07]/65 text-[#FAF6F0] shadow-[var(--shadow-elevated)] backdrop-blur-md transition-all duration-300 group-hover/poster:scale-110 group-hover/poster:border-[#F0D278] group-hover/poster:bg-[#9E3B24]">
          {playable ? (
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="ml-0.5 h-5 w-5"
            >
              <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M7 17L17 7" />
              <path d="M8 7H17V16" />
            </svg>
          )}
        </span>
      </span>

      {/* Bottom Title Overlay Inside Portrait Frame (Zero Text Below Poster) */}
      <span className="pointer-events-none relative z-10 mt-auto block p-3.5 sm:p-4">
        <span className="block font-ceremonial-eyebrow text-[9px] font-bold tracking-[0.18em] text-[#E8C973]">
          {item.sacredCategory}
        </span>
        <span className="mt-1 line-clamp-2 block font-display text-lg font-semibold leading-snug text-[#FAF6F0] drop-shadow-sm">
          {item.title}
        </span>
      </span>
    </>
  );
}

export function ViralMediaSection() {
  const { mediaItems } = useAppStore();
  const [activeTab, setActiveTab] = useState<HomeMediaTab>("all");
  const [playingItem, setPlayingItem] = useState<LiveMediaDisplayItem | null>(
    null
  );

  const publishedMedia = useMemo(
    () => getPublishedDisplayMedia(mediaItems),
    [mediaItems]
  );

  const spotlightItem = useMemo(
    () => pickSpotlightMediaItem(publishedMedia),
    [publishedMedia]
  );

  useEffect(() => {
    if (!playingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlayingItem(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [playingItem]);

  const displayedItems = useMemo(() => {
    const matched = publishedMedia.filter((item) =>
      matchesHomeTab(item, activeTab)
    );
    if (matched.length > 0) return matched.slice(0, 8);
    if (activeTab === "all") return publishedMedia.slice(0, 8);
    return [];
  }, [activeTab, publishedMedia]);

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    displayedItems.length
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
          {/* Minimal Editorial Section Heading */}
          <Reveal>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
                  Sacred Video Theater • Voice &amp; Darshan
                </p>
                <h2
                  id="viral-media-heading"
                  className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
                >
                  Ambaji Maha Pooja, Katha &amp; Gau Seva
                </h2>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-[#1E1B18] shadow-[var(--shadow-subtle)]">
                <SocialBrandIcon
                  platform="youtube"
                  className="h-4 w-4 shrink-0"
                />
                <span className="tabular-sacred">
                  <strong className="text-[#9E3B24]">315+</strong> YouTube
                  Discourses
                </span>
              </div>
            </div>
          </Reveal>

          {/* 1. Featured Spotlight Video + Editorial Content */}
          {spotlightItem ? (
            <Reveal delay={0.05} className="mt-7">
              <SpotlightVideoCard
                item={spotlightItem}
                headingAs="h3"
                onPlay={(item) => setPlayingItem(item as LiveMediaDisplayItem)}
              />
            </Reveal>
          ) : null}

          {/* 2. App-Like Category Pills */}
          <div
            role="tablist"
            aria-label="Filter sacred video reels"
            className="mt-8 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pr-8 pb-1 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
          >
            {HOME_MEDIA_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <SacredTabPill
                  key={tab.id}
                  layoutId="home-media-tab-pill"
                  isActive={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (trackRef.current) trackRef.current.scrollLeft = 0;
                    scrollToIndex(0);
                  }}
                  inactiveClassName="border border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                  className="min-h-[42px] shrink-0 px-4 py-1.5 text-xs font-semibold sm:text-sm"
                >
                  {tab.label}
                </SacredTabPill>
              );
            })}
          </div>

          {/* True Portrait Video Posters Strip (aspect-[3/4], Zero Below-Image Text) */}
          <div className="mt-6">
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4"
            >
              {displayedItems.map((item, idx) => (
                <Reveal
                  key={item.id}
                  delay={(idx % 4) * 0.04}
                  className="w-[70vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                >
                  <article className="h-full">
                    {item.youtubeVideoId ? (
                      <button
                        type="button"
                        onClick={() => setPlayingItem(item)}
                        aria-label={`Play ${item.title}`}
                        className="group/poster relative flex aspect-[3/4] w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#C59B27]/45 bg-[#1A120E] text-left shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E5C158] hover:shadow-[var(--shadow-temple-dark)]"
                      >
                        <PosterCardVisual item={item} playable />
                      </button>
                    ) : (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${item.title} on ${PLATFORM_LABELS[item.platform]}`}
                        className="group/poster relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-2xl border border-[#C59B27]/45 bg-[#1A120E] text-left shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E5C158] hover:shadow-[var(--shadow-temple-dark)]"
                      >
                        <PosterCardVisual item={item} playable={false} />
                      </a>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>

            <MobileCarouselDots
              count={displayedItems.length}
              activeIndex={activeIndex}
              onSelectIndex={scrollToIndex}
              label="Sacred video posters indicator"
            />
          </div>

          {/* Official Channels & Full Archive Strip */}
          <Reveal delay={0.1}>
            <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#E2D6C5] pt-6 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {SOCIAL_FOLLOW_LINKS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-1.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27] hover:text-[#9E3B24]"
                  >
                    <SocialBrandIcon
                      platform={social.platform}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>{social.label}</span>
                  </a>
                ))}
              </div>

              <Link
                href="/media"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A] lg:shrink-0"
              >
                <span>Explore Full Media Archive</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </EditorialBackground>

      {/* Responsive Theater Modal Player (9:16 Shorts / 16:9 Discourses inside 85dvh) */}
      {playingItem && playingItem.youtubeVideoId ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={playingItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120A07]/90 p-3 backdrop-blur-md sm:p-5"
          onClick={() => setPlayingItem(null)}
        >
          <div
            className={`relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-3xl border border-[#C59B27]/60 bg-[#1A120E] text-[#FAF6F0] shadow-[var(--shadow-temple-dark)] ${
              playingItem.aspect === "landscape"
                ? "max-w-3xl"
                : "max-w-[390px] sm:max-w-[420px]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header with 44x44px Close Button */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#C59B27]/20 px-4 py-3">
              <div className="min-w-0">
                <p className="font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.18em] text-[#E8C973]">
                  {playingItem.category}
                </p>
                <h3 className="mt-0.5 line-clamp-1 font-display text-base font-semibold leading-snug text-[#FAF6F0] sm:text-lg">
                  {playingItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setPlayingItem(null)}
                aria-label="Close video player"
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/45 bg-[#281712] text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:bg-[#9E3B24]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6L18 18" />
                </svg>
              </button>
            </div>

            {/* Aspect-Aware Video Stage Fitting Comfortably Inside 85dvh */}
            <div className="flex min-h-0 flex-1 items-center justify-center p-3 sm:p-4">
              {playingItem.aspect === "landscape" ? (
                <div className="aspect-video max-h-[calc(85dvh-9rem)] w-full overflow-hidden rounded-2xl border border-[#C59B27]/25 bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${playingItem.youtubeVideoId}?autoplay=1`}
                    title={playingItem.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div
                  className="mx-auto max-w-full overflow-hidden rounded-2xl border border-[#C59B27]/25 bg-black"
                  style={{
                    aspectRatio: "9 / 16",
                    height: "min(58dvh, calc((100vw - 3.5rem) * 16 / 9))",
                  }}
                >
                  <iframe
                    src={`https://www.youtube.com/embed/${playingItem.youtubeVideoId}?autoplay=1`}
                    title={playingItem.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              )}
            </div>

            {/* Compact Theater Modal Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#C59B27]/20 px-4 py-2.5 text-xs text-[#D4C5B2]">
              <span className="truncate">{playingItem.durationOrViews}</span>
              <a
                href={playingItem.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C59B27]/40 bg-[#281712] px-3 py-1 font-semibold text-[#F0D278] transition-colors hover:border-[#F0D278]"
              >
                <SocialBrandIcon
                  platform={playingItem.platform}
                  className="h-3.5 w-3.5"
                />
                <span>Watch on YouTube ↗</span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
