"use client";

import { useEffect, useMemo, useState } from "react";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  MobileCarouselDots,
  SacredTabPill,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE, MEDIA_ITEMS_SEED } from "@/lib/mockData";
import type { MediaCategory, MediaItem, MediaPlatform } from "@/lib/types";

type CategoryFilter = "all" | MediaCategory;
type PlatformFilter = "all" | MediaPlatform;

const CATEGORY_TABS: ReadonlyArray<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All Media" },
  { id: "Pooja & Yagya", label: "Pooja & Yagya" },
  { id: "Gau Seva", label: "Gau Seva (ગૌ સેવા)" },
  { id: "Bhagwat Katha", label: "Bhagwat Katha" },
  { id: "Astrology Insight", label: "Astrology Insights" },
  { id: "Viral Reel", label: "Viral Reels" },
];

const PLATFORM_PILLS: ReadonlyArray<{ id: PlatformFilter; label: string }> = [
  { id: "all", label: "All Platforms" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
  { id: "facebook", label: "Facebook" },
];

const PLATFORM_NAMES: Record<MediaPlatform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
};

export function MediaArchiveClient() {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
  const [playingItem, setPlayingItem] = useState<MediaItem | null>(null);

  useEffect(() => {
    if (!playingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlayingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playingItem]);

  const spotlightItem = useMemo(
    () =>
      MEDIA_ITEMS_SEED.find((item) => item.id === "med-yt-ambaji-maha-pooja") ??
      MEDIA_ITEMS_SEED[0],
    []
  );

  const filteredItems = useMemo(() => {
    return MEDIA_ITEMS_SEED.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (platformFilter !== "all" && item.platform !== platformFilter) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, platformFilter]);

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    filteredItems.length
  );

  const resetFilters = () => {
    setCategoryFilter("all");
    setPlatformFilter("all");
  };

  return (
    <section
      aria-labelledby="media-archive-heading"
      className="-mt-px border-y border-border-subtle bg-parchment py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Featured Spotlight Card */}
        {spotlightItem ? (
          <article className="overflow-hidden rounded-2xl border border-border-subtle bg-ivory">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left 16:9 Preview Frame (Click to Play Featured Video) */}
              <div className="p-4 sm:p-5 lg:col-span-6">
                <button
                  type="button"
                  onClick={() => spotlightItem.youtubeVideoId && setPlayingItem(spotlightItem)}
                  aria-label={`Play ${spotlightItem.title}`}
                  className="group/play block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3B24]"
                >
                  <EditorialPhotoFrame
                    src={MEDIA_ASSETS.mediaSpotlight.src}
                    alt={MEDIA_ASSETS.mediaSpotlight.alt}
                    aspect={MEDIA_ASSETS.mediaSpotlight.aspect}
                    variant="framed"
                    eyebrow={MEDIA_ASSETS.mediaSpotlight.eyebrow}
                    fallbackTitle={MEDIA_ASSETS.mediaSpotlight.fallbackTitle}
                    fallbackSubtitle={MEDIA_ASSETS.mediaSpotlight.fallbackSubtitle}
                    className="border-0 bg-transparent p-0 sm:p-0"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    overlaySlot={
                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-t from-ink/85 via-ink/25 to-transparent p-5 text-ivory">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full border border-marigold/50 bg-ink/85 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ivory">
                            Featured Pooja &amp; Katha
                          </span>
                          <span className="rounded-full bg-ink/70 px-2.5 py-0.5 text-[11px] font-medium text-marigold">
                            Official Highlight
                          </span>
                        </div>

                        <div className="my-auto flex flex-col items-center justify-center text-center">
                          <span
                            aria-hidden="true"
                            className="flex h-14 w-14 items-center justify-center rounded-full border border-marigold bg-ink/60 text-ivory transition-transform group-hover/play:scale-110 group-hover/play:bg-kumkum"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="ml-0.5 h-6 w-6"
                            >
                              <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                            </svg>
                          </span>
                          <p className="mt-3 font-serif text-xs tracking-wide text-parchment/90 sm:text-sm">
                            {spotlightItem.thumbnailHint}
                          </p>
                        </div>

                        <div className="border-t border-parchment/15 pt-2.5 text-xs font-medium text-marigold">
                          {spotlightItem.durationOrViews}
                        </div>
                      </div>
                    }
                  />
                </button>
              </div>

              {/* Right Spotlight Narrative */}
              <div className="flex flex-col justify-between p-6 md:p-8 lg:col-span-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
                    Featured Discourse
                  </p>
                  <h2
                    id="media-archive-heading"
                    className="mt-2 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl"
                  >
                    {spotlightItem.title}
                  </h2>
                  <p
                    lang="sa"
                    className="mt-3 font-serif text-sm font-semibold tracking-wide text-kumkum"
                  >
                    {ACHARYA_PROFILE.mantra}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
                    {spotlightItem.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
                  {spotlightItem.youtubeVideoId ? (
                    <button
                      type="button"
                      onClick={() => setPlayingItem(spotlightItem)}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:w-auto"
                    >
                      <span>Play Featured Video</span>
                      <span aria-hidden="true">▶</span>
                    </button>
                  ) : null}
                  <a
                    href={spotlightItem.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment/70 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum sm:w-auto"
                  >
                    <span>Watch on YouTube</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </div>
          </article>
        ) : null}

        {/* Interactive Filter Bar */}
        <div className="mt-10 space-y-4">
          {/* Category Tabs */}
          <div className="-mx-4 overflow-x-auto px-4 pr-8 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
            <div
              role="group"
              aria-label="Filter archive by category"
              className="inline-flex min-w-full flex-nowrap items-center gap-2.5 pb-1 sm:flex-wrap"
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
                    activeBgClassName="border border-kumkum bg-kumkum shadow-[var(--shadow-subtle)]"
                    inactiveClassName="border border-border-subtle bg-ivory text-ink hover:border-marigold"
                    activeTextClassName="text-ivory"
                    className="min-h-[42px] shrink-0 px-5 py-2 text-sm font-semibold"
                  >
                    {tab.label}
                  </SacredTabPill>
                );
              })}
            </div>
          </div>

          {/* Platform Pills & Live Count */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="-mx-4 overflow-x-auto px-4 pr-8 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
              <div
                role="group"
                aria-label="Filter archive by platform"
                className="inline-flex flex-nowrap items-center gap-2 pb-1 sm:flex-wrap"
              >
                {PLATFORM_PILLS.map((pill) => {
                  const isActive = platformFilter === pill.id;
                  return (
                    <SacredTabPill
                      key={pill.id}
                      layoutId="media-archive-platform-pill"
                      role="button"
                      isActive={isActive}
                      onClick={() => setPlatformFilter(pill.id)}
                      activeBgClassName="border border-marigold bg-ivory shadow-[var(--shadow-subtle)]"
                      inactiveClassName="border border-border-subtle bg-ivory/60 text-umber hover:border-marigold hover:text-ink"
                      activeTextClassName="text-kumkum"
                      className="min-h-[42px] shrink-0 px-4 py-1.5 text-xs font-semibold"
                    >
                      {pill.label}
                    </SacredTabPill>
                  );
                })}
              </div>
            </div>

            <p className="text-xs font-semibold text-umber sm:text-sm">
              Showing{" "}
              <strong className="text-ink">{filteredItems.length}</strong>{" "}
              {filteredItems.length === 1 ? "discourse" : "discourses"}
            </p>
          </div>
        </div>

        {/* Responsive Archive Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border-subtle bg-ivory p-8 text-center">
            <p className="font-display text-2xl font-semibold text-ink">
              No matching discourses found
            </p>
            <p className="mt-2 text-sm text-umber">
              Try clearing the active category or platform filter to view all{" "}
              {MEDIA_ITEMS_SEED.length} archived discourses and reels.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-ivory px-6 py-2 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
            >
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-border-subtle bg-ivory p-5 transition-colors hover:border-marigold/80 md:w-auto md:max-w-none md:shrink"
                >
                <div>
                  {/* Aspect-Aware Editorial Preview Frame */}
                  <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-xl border border-marigold/35 bg-ink p-4 text-ivory">
                    {item.youtubeVideoId ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`https://i.ytimg.com/vi/${item.youtubeVideoId}/hqdefault.jpg`}
                          alt={item.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/35"
                        />
                      </>
                    ) : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            item.category === "Pooja & Yagya"
                              ? "/images/vedic-pooja.jpg"
                              : item.category === "Astrology Insight"
                                ? "/images/online-guidance.jpg"
                                : "/images/katha-stage.jpg"
                          }
                          alt={item.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/35"
                        />
                      </>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 z-10 rounded-lg border border-marigold/20"
                    />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-marigold/45 bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold text-ivory">
                        {PLATFORM_NAMES[item.platform]}
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-wider text-parchment/80">
                        {item.aspect === "vertical" ? "9:16 Reel" : "16:9 Katha"}
                      </span>
                    </div>

                    <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-marigold bg-ivory/10 text-ivory transition-transform group-hover:scale-105 group-hover:bg-marigold group-hover:text-ink"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="ml-0.5 h-5 w-5"
                        >
                          <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                        </svg>
                      </span>
                    </div>

                    <p className="relative z-10 truncate text-[11px] text-parchment/85">
                      {item.thumbnailHint}
                    </p>
                  </div>

                  {/* Category + Title + Excerpt */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-medium text-umber">
                      {item.durationOrViews}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-umber">
                    {item.excerpt}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-border-subtle pt-4">
                  {item.youtubeVideoId ? (
                    <button
                      type="button"
                      onClick={() => setPlayingItem(item)}
                      className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:text-sm"
                    >
                      <span>Play Video</span>
                      <span aria-hidden="true">▶</span>
                    </button>
                  ) : null}
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment/60 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:bg-parchment hover:text-kumkum sm:text-sm"
                  >
                    <span>
                      {item.youtubeVideoId
                        ? "YouTube"
                        : `Watch on ${PLATFORM_NAMES[item.platform]}`}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
              ))}
            </div>

            <MobileCarouselDots
              count={filteredItems.length}
              activeIndex={activeIndex}
              onSelectIndex={scrollToIndex}
              label="Media archive carousel indicator"
            />
          </div>
        )}
      </div>

      {/* Inline YouTube Video Player Modal */}
      {playingItem && playingItem.youtubeVideoId ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={playingItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-3 sm:p-4 backdrop-blur-sm"
          onClick={() => setPlayingItem(null)}
        >
          <div
            className={`relative max-h-[85dvh] w-full overflow-y-auto rounded-3xl border border-marigold/60 bg-ivory p-3.5 shadow-[var(--shadow-elevated)] sm:p-4 ${
              playingItem.aspect === "landscape" ? "max-w-3xl" : "max-w-md"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-kumkum">
                  {playingItem.category}
                </p>
                <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                  {playingItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayingItem(null)}
                aria-label="Close video player"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-parchment text-xl font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
              >
                ×
              </button>
            </div>
            <div
              className={`overflow-hidden rounded-2xl bg-ink ${
                playingItem.aspect === "landscape"
                  ? "aspect-video w-full"
                  : "mx-auto aspect-[9/16] max-h-[62dvh] w-auto max-w-full"
              }`}
            >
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
