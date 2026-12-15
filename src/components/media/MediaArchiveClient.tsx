"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SacredPosterThumb } from "@/components/media/SacredPosterThumb";
import { SacredVideoModal } from "@/components/media/SacredVideoModal";
import { SpotlightVideoCard } from "@/components/media/SpotlightVideoCard";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  getPublishedDisplayMedia,
  pickSpotlightMediaItem,
  warmYouTubePlaybackConnections,
  type LiveMediaDisplayItem,
} from "@/lib/mediaHelpers";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type {
  MediaCategory,
  MediaPlatform,
  SacredMediaCategory,
} from "@/lib/types";

type CategoryFilter = "all" | SacredMediaCategory;
type PlatformFilter = "all" | MediaPlatform;

const CATEGORY_TABS: ReadonlyArray<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "Pooja & Yagya", label: "Pooja & Yagya" },
  { id: "Gau Seva", label: "Gau Seva" },
  { id: "NRI Videos", label: "NRI Videos" },
  { id: "Shrimad Bhagwat Katha", label: "Bhagwat Katha" },
  { id: "Bhajan & Satsang", label: "Bhajan & Satsang" },
  { id: "Astrology & Kundli", label: "Astrology & Kundli" },
  { id: "Vastu Guidance", label: "Vastu Guidance" },
];

const PLATFORM_NAMES: Record<MediaPlatform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
};

const PLATFORM_CHANNEL_URLS: Record<MediaPlatform, string> = {
  youtube: ACHARYA_PROFILE.socials.youtube,
  instagram: ACHARYA_PROFILE.socials.instagram,
  facebook: ACHARYA_PROFILE.socials.facebook,
};

const CATEGORY_FALLBACK_POSTERS: Record<MediaCategory, string> = {
  "Pooja & Yagya": MEDIA_ASSETS.galleryVedicPooja.src,
  "Gau Seva": MEDIA_ASSETS.aboutPortrait.src,
  "NRI Videos": MEDIA_ASSETS.galleryOnlineGuidance.src,
  "Bhagwat Katha": MEDIA_ASSETS.galleryKathaStage.src,
  "Astrology Insight": MEDIA_ASSETS.galleryOnlineGuidance.src,
  "Viral Reel": MEDIA_ASSETS.aboutPortrait.src,
};

function getPosterBadgeLabel(item: LiveMediaDisplayItem): string {
  if (item.platform === "instagram") return "Reel";
  if (item.platform === "facebook") return "Clip";
  return item.aspect === "vertical" ? "Short" : "Video";
}

function ArchivePosterVisual({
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
        sizes="(max-width: 768px) 48vw, (max-width: 1024px) 32vw, 24vw"
      />

      {/* Cinema Vignette Scrim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120A07] via-[#120A07]/20 to-[#120A07]/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#E5C158]/20 transition-colors duration-300 group-hover/poster:ring-[#F0D278]/55"
      />

      {/* Top Row: Platform Chip & Format Tag */}
      <span className="pointer-events-none relative z-10 flex items-center justify-between gap-1.5 p-2.5 sm:p-3">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/55 bg-[#120A07]/80 px-2 py-0.5 text-[10px] font-semibold text-[#FAF6F0] backdrop-blur-md">
          <SocialBrandIcon
            platform={item.platform}
            className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
          />
          <span className="hidden sm:inline">
            {PLATFORM_NAMES[item.platform]}
          </span>
        </span>
        <span className="rounded-full border border-white/15 bg-[#120A07]/75 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#F0D278] backdrop-blur-sm">
          {getPosterBadgeLabel(item)}
        </span>
      </span>

      {/* Center Play / Open Emblem */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5C158]/80 bg-[#120A07]/65 text-[#FAF6F0] shadow-[var(--shadow-elevated)] backdrop-blur-md transition-all duration-300 group-hover/poster:scale-110 group-hover/poster:border-[#F0D278] group-hover/poster:bg-[#9E3B24] sm:h-12 sm:w-12">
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
      <span className="pointer-events-none relative z-10 mt-auto block p-3 sm:p-4">
        <span className="block font-ceremonial-eyebrow text-[9px] font-bold tracking-[0.16em] text-[#E8C973]">
          {item.sacredCategory}
        </span>
        <span className="mt-1 line-clamp-2 block font-display text-base font-semibold leading-snug text-[#FAF6F0] drop-shadow-sm sm:text-lg">
          {item.title}
        </span>
      </span>
    </>
  );
}

export function MediaArchiveClient() {
  const { mediaItems } = useAppStore();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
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

  const availablePlatforms = useMemo(() => {
    const counts = new Map<MediaPlatform, number>([
      ["youtube", 0],
      ["instagram", 0],
      ["facebook", 0],
    ]);
    for (const item of publishedMedia) {
      counts.set(item.platform, (counts.get(item.platform) ?? 0) + 1);
    }

    const pills: Array<{ id: PlatformFilter; label: string }> = [
      { id: "all", label: "All Platforms" },
      { id: "youtube", label: "YouTube" },
      { id: "instagram", label: "Instagram" },
    ];
    if ((counts.get("facebook") ?? 0) > 0) {
      pills.push({ id: "facebook", label: "Facebook" });
    }
    return pills;
  }, [publishedMedia]);

  const filteredItems = useMemo(() => {
    return publishedMedia.filter((item) => {
      if (
        categoryFilter !== "all" &&
        item.sacredCategory !== categoryFilter
      ) {
        return false;
      }
      if (platformFilter !== "all" && item.platform !== platformFilter) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, platformFilter, publishedMedia]);

  const getCategoryCount = (cat: CategoryFilter) => {
    const pool =
      platformFilter === "all"
        ? publishedMedia
        : publishedMedia.filter((item) => item.platform === platformFilter);
    if (cat === "all") return pool.length;
    return pool.filter((item) => item.sacredCategory === cat).length;
  };

  const resetFilters = () => {
    setCategoryFilter("all");
    setPlatformFilter("all");
  };

  return (
    <section
      aria-labelledby="media-archive-heading"
      className="border-y border-[#C59B27]/30 bg-[#FAF6F0] py-10 md:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Featured Spotlight Card + Editorial Content */}
        {spotlightItem ? (
          <SpotlightVideoCard
            item={spotlightItem}
            headingId="media-archive-heading"
            headingAs="h2"
            onPlay={(item) => setPlayingItem(item as LiveMediaDisplayItem)}
          />
        ) : null}

        {/* Sticky Multi-Filter Bar */}
        <div className="sticky top-[60px] z-30 -mx-4 mt-8 border-y border-[#C59B27]/35 bg-[#FAF6F0]/95 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 md:top-[69px] lg:-mx-8 lg:px-8">
          <div className="space-y-2.5">
            <div className="-mx-4 overflow-x-auto px-4 pr-8 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
              <div
                role="group"
                aria-label="Filter archive by category"
                className="inline-flex min-w-full flex-nowrap items-center gap-2 pb-0.5 sm:flex-wrap"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = categoryFilter === tab.id;
                  return (
                    <SacredTabPill
                      key={tab.id}
                      layoutId="media-archive-category-pill"
                      role="button"
                      isActive={isActive}
                      onClick={() => setCategoryFilter(tab.id)}
                      activeBgClassName="border border-[#C59B27]/60 bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
                      inactiveClassName="border border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                      activeTextClassName="text-[#FAF6F0]"
                      className="min-h-[40px] shrink-0 px-3.5 py-1.5 text-xs font-semibold sm:px-4 sm:text-sm"
                    >
                      <span className="whitespace-nowrap">{tab.label}</span>
                      <span
                        className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] tabular-sacred ${
                          isActive
                            ? "bg-white/20 text-[#FAF6F0]"
                            : "bg-[#F2E9DC] text-[#5C534A]"
                        }`}
                      >
                        {getCategoryCount(tab.id)}
                      </span>
                    </SacredTabPill>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="-mx-4 overflow-x-auto px-4 pr-8 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
                <div
                  role="group"
                  aria-label="Filter archive by platform"
                  className="inline-flex flex-nowrap items-center gap-1.5 sm:flex-wrap"
                >
                  {availablePlatforms.map((pill) => {
                    const isActive = platformFilter === pill.id;
                    return (
                      <SacredTabPill
                        key={pill.id}
                        layoutId="media-archive-platform-pill"
                        role="button"
                        isActive={isActive}
                        onClick={() => setPlatformFilter(pill.id)}
                        activeBgClassName="border border-[#C59B27] bg-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                        inactiveClassName="border border-[#CEBFA8]/60 bg-[#F2E9DC]/70 text-[#5C534A] hover:border-[#C59B27] hover:text-[#1E1B18]"
                        activeTextClassName="text-[#9E3B24]"
                        className="min-h-[36px] shrink-0 px-3 py-1 text-xs font-semibold"
                      >
                        {pill.id !== "all" ? (
                          <SocialBrandIcon
                            platform={pill.id}
                            className="mr-1.5 h-3.5 w-3.5 shrink-0"
                          />
                        ) : null}
                        <span>{pill.label}</span>
                      </SacredTabPill>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs font-semibold tabular-sacred text-[#5C534A] sm:text-sm">
                Showing{" "}
                <strong className="text-[#1E1B18]">{filteredItems.length}</strong>{" "}
                {filteredItems.length === 1 ? "video" : "videos"}
              </p>
            </div>
          </div>
        </div>

        {/* Portrait Video Posters Grid (2-Col Mobile / 3-Col Tablet / 4-Col Desktop) */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0] p-8 text-center">
            <p className="font-display text-2xl font-semibold text-[#1E1B18]">
              No matching videos in this filter
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5C534A]">
              Explore another category or follow our official channel directly.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
              >
                Show All Videos
              </button>
              {platformFilter !== "all" ? (
                <a
                  href={PLATFORM_CHANNEL_URLS[platformFilter]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#C59B27] bg-[#FAF6F0] px-5 py-2 text-sm font-semibold text-[#1E1B18] transition-colors hover:bg-[#F2E9DC]"
                >
                  <SocialBrandIcon
                    platform={platformFilter}
                    className="h-4 w-4 shrink-0"
                  />
                  <span>Visit {PLATFORM_NAMES[platformFilter]} Channel ↗</span>
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {filteredItems.map((item) => (
              <article key={item.id} className="h-full">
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
                    <ArchivePosterVisual item={item} playable />
                  </button>
                ) : (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.title} on ${PLATFORM_NAMES[item.platform]}`}
                    className="group/poster relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-2xl border border-[#C59B27]/45 bg-[#1A120E] text-left shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E5C158] hover:shadow-[var(--shadow-temple-dark)]"
                  >
                    <ArchivePosterVisual item={item} playable={false} />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <SacredVideoModal
        item={playingItem}
        playlist={filteredItems}
        onSelectItem={setPlayingItem}
        onClose={() => setPlayingItem(null)}
      />
    </section>
  );
}
