"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SacredPosterThumb } from "@/components/media/SacredPosterThumb";
import { SacredVideoModal } from "@/components/media/SacredVideoModal";
import { SpotlightVideoCard } from "@/components/media/SpotlightVideoCard";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  MobileCarouselDots,
  Reveal,
  SacredTabPill,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  getPublishedDisplayMedia,
  pickSpotlightMediaItem,
  warmYouTubePlaybackConnections,
  type LiveMediaDisplayItem,
} from "@/lib/mediaHelpers";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { MediaCategory, MediaPlatform } from "@/lib/types";

type HomeMediaTab =
  | "all"
  | "pooja-yagya"
  | "gau-seva"
  | "nri-videos"
  | "katha-bhajan"
  | "astrology-vastu";

const HOME_MEDIA_TABS: ReadonlyArray<{ id: HomeMediaTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "pooja-yagya", label: "Pooja & Yagya" },
  { id: "gau-seva", label: "Gau Seva" },
  { id: "nri-videos", label: "NRI Videos" },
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
  "NRI Videos": MEDIA_ASSETS.galleryOnlineGuidance.src,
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
    return true;
  }
  if (tab === "pooja-yagya") {
    return item.sacredCategory === "Pooja & Yagya";
  }
  if (tab === "gau-seva") {
    return item.sacredCategory === "Gau Seva";
  }
  if (tab === "nri-videos") {
    return item.sacredCategory === "NRI Videos";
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
    /\b(astrology|kundli|vastu|muhurat)\b/i.test(item.title)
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
  return (
    <>
      <SacredPosterThumb
        youtubeVideoId={item.youtubeVideoId}
        aspect={item.aspect}
        alt={item.title}
        fallbackSrc={CATEGORY_FALLBACK_POSTERS[item.category]}
        sizes="(max-width: 768px) 72vw, (max-width: 1024px) 46vw, 24vw"
      />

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

      {/* Bottom Title Overlay Inside Poster Frame */}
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

  const displayedItems = useMemo(() => {
    const matched = publishedMedia.filter((item) =>
      matchesHomeTab(item, activeTab)
    );
    return matched.slice(0, 8);
  }, [activeTab, publishedMedia]);

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    displayedItems.length
  );

  const handleResetTab = () => {
    setActiveTab("all");
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    scrollToIndex(0);
  };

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
          {/* Editorial Section Heading */}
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
                  Sacred Videos, Katha &amp; Gau Seva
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

          {/* Video Posters Strip / Clean Empty Fallback */}
          {displayedItems.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0]/90 p-6 text-center">
              <p className="font-display text-xl font-semibold text-[#1E1B18]">
                No videos curated in this category yet
              </p>
              <button
                type="button"
                onClick={handleResetTab}
                className="mt-3 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border border-[#9E3B24] bg-[#FAF6F0] px-5 py-1.5 text-xs font-semibold text-[#9E3B24] transition-colors hover:bg-[#F2E9DC]"
              >
                Show All Sacred Videos
              </button>
            </div>
          ) : (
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
                          onPointerEnter={warmYouTubePlaybackConnections}
                          onTouchStart={warmYouTubePlaybackConnections}
                          onFocus={warmYouTubePlaybackConnections}
                          onClick={() => {
                            warmYouTubePlaybackConnections();
                            setPlayingItem(item);
                          }}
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
          )}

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

      <SacredVideoModal
        item={playingItem}
        playlist={publishedMedia}
        onSelectItem={setPlayingItem}
        onClose={() => setPlayingItem(null)}
      />
    </section>
  );
}
