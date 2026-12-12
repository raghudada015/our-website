"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  MobileCarouselDots,
  Reveal,
  SacredTabPill,
  SpotlightCard,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE, MEDIA_ITEMS_SEED } from "@/lib/mockData";
import type { MediaItem, MediaPlatform } from "@/lib/types";

type HomeMediaTab =
  | "all-highlights"
  | "pooja-yagya"
  | "gau-seva"
  | "katha-bhajan"
  | "astrology-vastu";

const HOME_MEDIA_TABS: ReadonlyArray<{ id: HomeMediaTab; label: string }> = [
  { id: "all-highlights", label: "All Highlights" },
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
    platform: "youtube",
    label: "YouTube",
    sublabel: ACHARYA_PROFILE.socials.youtubeHandle,
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    platform: "instagram",
    label: "Instagram",
    sublabel: ACHARYA_PROFILE.socials.instagramHandle,
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    platform: "facebook",
    label: "Facebook",
    sublabel: "Satsang Page",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    platform: "google",
    label: "Google Profile",
    sublabel: "Verified Reviews",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
];

function matchesHomeTab(item: MediaItem, tab: HomeMediaTab): boolean {
  if (tab === "all-highlights") {
    return Boolean(item.youtubeVideoId);
  }
  if (tab === "pooja-yagya") return item.category === "Pooja & Yagya";
  if (tab === "gau-seva") return item.category === "Gau Seva";
  if (tab === "katha-bhajan") {
    return (
      (item.category === "Bhagwat Katha" || item.category === "Viral Reel") &&
      Boolean(item.youtubeVideoId)
    );
  }
  return (
    item.category === "Astrology Insight" ||
    item.id === "med-yt-astrology-puja-yagya"
  );
}

export function ViralMediaSection() {
  const [activeTab, setActiveTab] = useState<HomeMediaTab>("all-highlights");
  const [playingItem, setPlayingItem] = useState<MediaItem | null>(null);

  const spotlightItem = useMemo(
    () =>
      MEDIA_ITEMS_SEED.find((item) => item.id === "med-yt-ambaji-maha-pooja") ??
      MEDIA_ITEMS_SEED[0],
    []
  );

  useEffect(() => {
    if (!playingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlayingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playingItem]);

  const displayedItems = useMemo(
    () => MEDIA_ITEMS_SEED.filter((item) => matchesHomeTab(item, activeTab)).slice(0, 8),
    [activeTab]
  );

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
          {/* Header + Official Channel Proof Strip */}
          <Reveal>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E3B24]"
                >
                  Sacred Media • Voice &amp; Darshan
                </p>
                <h2
                  id="viral-media-heading"
                  className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
                >
                  Discourses, Pooja Vidhi &amp; Gau Seva Reels
                </h2>
              </div>

              <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-[#C59B27]/45 bg-[#FAF6F0] px-4 py-2.5 text-xs font-medium text-[#1E1B18] shadow-[var(--shadow-subtle)] sm:text-sm">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <SocialBrandIcon platform="youtube" className="h-4 w-4 shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#9E3B24]">315+</strong>{" "}
                    YouTube Discourses
                  </span>
                </span>
                <span aria-hidden="true" className="text-[#C59B27]">
                  •
                </span>
                <span className="font-semibold text-[#1E1B18]">
                  {ACHARYA_PROFILE.socials.youtubeHandle}
                </span>
                <span aria-hidden="true" className="hidden text-[#C59B27] sm:inline">
                  •
                </span>
                <span className="hidden sm:inline">
                  {ACHARYA_PROFILE.socials.instagramHandle}
                </span>
              </div>
            </div>
          </Reveal>

          {/* Featured Widescreen Discourse Spotlight */}
          {spotlightItem ? (
            <Reveal delay={0.05} className="mt-8">
              <SpotlightCard className="overflow-hidden rounded-3xl border border-[#C59B27]/45 bg-[#FAF6F0]/90 shadow-[var(--shadow-card)] backdrop-blur-sm">
                <div className="grid grid-cols-1 items-center lg:grid-cols-12">
                  {/* Widescreen 16:9 Cinema Frame */}
                  <div className="p-4 sm:p-5 lg:col-span-6">
                    <button
                      type="button"
                      onClick={() => setPlayingItem(spotlightItem)}
                      aria-label={`Play ${spotlightItem.title}`}
                      className="group/play relative block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl border border-[#C59B27]/50 bg-[#261712] text-left"
                    >
                      <Image
                        src="/images/katha-spotlight.jpg"
                        alt="Featured discourse and Maha Pooja spotlight of Pujya Shree Raghu Dada"
                        fill
                        sizes="(max-width: 1024px) 100vw, 48vw"
                        className="object-cover transition-transform duration-500 group-hover/play:scale-105"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/85 via-[#1E1B18]/25 to-transparent"
                      />
                      <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/60 bg-[#1E1B18]/85 px-3 py-1 text-[10px] font-semibold text-[#FAF6F0] backdrop-blur-sm sm:left-4 sm:top-4 sm:text-[11px]">
                        <SocialBrandIcon platform="youtube" className="h-3.5 w-3.5 shrink-0" />
                        <span>315+ YouTube Discourses • {ACHARYA_PROFILE.socials.youtubeHandle}</span>
                      </span>
                      <span className="relative z-10 flex h-16 w-16 items-center justify-center sm:h-[70px] sm:w-[70px]" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }} aria-hidden="true">
                        <span className="absolute inset-0 rounded-full border border-[#C59B27]/75 animate-ping motion-reduce:animate-none" />
                        <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#C59B27] bg-[#1E1B18]/80 text-[#FAF6F0] shadow-[var(--shadow-elevated)] backdrop-blur-sm transition-transform duration-300 group-hover/play:scale-110 group-hover/play:bg-[#9E3B24]">
                          <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-7 w-7">
                            <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                          </svg>
                        </span>
                      </span>
                      <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-medium text-[#E8C973]">
                        <span>{spotlightItem.thumbnailHint}</span>
                        <span>{spotlightItem.durationOrViews}</span>
                      </span>
                    </button>
                  </div>

                  {/* Editorial Spotlight Info */}
                  <div className="flex flex-col justify-between p-6 lg:col-span-6 lg:p-8">
                    <div>
                      <p
                        style={{ fontFamily: "var(--font-ceremonial)" }}
                        className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9E3B24]"
                      >
                        Compulsory Sacred Highlight • Pooja &amp; Mantra
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-[#1E1B18] sm:text-3xl">
                        {spotlightItem.title}
                      </h3>
                      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#5C534A] sm:text-base">
                        {spotlightItem.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E2D6C5] pt-5">
                      <button
                        type="button"
                        onClick={() => setPlayingItem(spotlightItem)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27] hover:bg-[#822E1A]"
                      >
                        <span>Play Featured Video</span>
                        <span aria-hidden="true">▶</span>
                      </button>
                      <a
                        href={spotlightItem.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#F1E8DC] px-5 py-2.5 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                      >
                        <span>Watch on YouTube</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ) : null}

          {/* Filterable Visual Video & Reels Tabs */}
          <div
            role="tablist"
            aria-label="Filter featured media folders"
            className="mt-8 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pr-8 pb-1 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
          >
            {HOME_MEDIA_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <SacredTabPill
                  key={tab.id}
                  layoutId="home-media-tab-pill"
                  isActive={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  inactiveClassName="border border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                  className="min-h-[42px] shrink-0 px-4 py-1.5 text-xs font-semibold sm:text-sm"
                >
                  {tab.label}
                </SacredTabPill>
              );
            })}
          </div>

          {/* All 8 Visual Video & Reels Grid (Swipe Carousel on Mobile) */}
          <div className="mt-7">
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4"
            >
              {displayedItems.map((item, idx) => (
                <Reveal
                  key={item.id}
                  delay={(idx % 4) * 0.04}
                  className="w-[78vw] max-w-[290px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                >
                  <SpotlightCard className="group h-full rounded-2xl border border-[#C59B27]/25 bg-[#FAF6F0]/90 p-4 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-all hover:border-[#C59B27]/80 hover:bg-[#FFFFFF] hover:shadow-[var(--shadow-elevated)] sm:p-5">
                    <article className="flex h-full flex-col">
                      <div className="relative flex aspect-[4/4.2] flex-col justify-between overflow-hidden rounded-xl border border-[#C59B27]/45 bg-[#261712] p-3 text-[#FAF6F0]">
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
                              className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/85 via-[#1E1B18]/25 to-[#1E1B18]/35"
                            />
                          </>
                        ) : null}

                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/50 bg-[#1E1B18]/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF6F0]">
                            <SocialBrandIcon platform={item.platform} className="h-3 w-3" />
                            <span>{PLATFORM_LABELS[item.platform]}</span>
                          </span>
                          <span className="rounded-full bg-[#1E1B18]/75 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#F1E8DC]">
                            {item.aspect === "vertical" ? "Short" : "16:9"}
                          </span>
                        </div>

                        <div className="relative z-10 my-auto flex flex-col items-center justify-center py-3 text-center">
                          {item.youtubeVideoId ? (
                            <button
                              type="button"
                              onClick={() => setPlayingItem(item)}
                              aria-label={`Play ${item.title}`}
                              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#C59B27] bg-[#1E1B18]/65 text-[#FAF6F0] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#9E3B24]"
                            >
                              <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-5 w-5">
                                <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                              </svg>
                            </button>
                          ) : null}
                        </div>

                        <div className="relative z-10 border-t border-white/15 pt-2">
                          <p className="truncate text-[11px] font-semibold text-[#E8C973]">
                            {item.durationOrViews}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 flex flex-1 flex-col justify-between px-0.5">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9E3B24]">
                            {item.category}
                          </span>
                          <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug text-[#1E1B18]">
                            {item.title}
                          </h3>
                        </div>

                        <div className="mt-3.5 flex items-center gap-2 border-t border-[#E2D6C5] pt-3">
                          {item.youtubeVideoId ? (
                            <button
                              type="button"
                              onClick={() => setPlayingItem(item)}
                              className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-3 py-1.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                            >
                              <span>Play Video</span>
                              <span aria-hidden="true">▶</span>
                            </button>
                          ) : null}
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27] hover:text-[#9E3B24]"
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

            <MobileCarouselDots
              count={displayedItems.length}
              activeIndex={activeIndex}
              onSelectIndex={scrollToIndex}
              label="Sacred videos carousel indicator"
            />
          </div>

          {/* Official Channels Footer Strip */}
          <Reveal delay={0.12}>
            <div className="mt-9 flex flex-col justify-between gap-4 border-t border-[#E2D6C5] pt-7 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {SOCIAL_FOLLOW_LINKS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-1.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27] hover:text-[#9E3B24]"
                  >
                    <SocialBrandIcon platform={social.platform} className="h-4 w-4 shrink-0" />
                    <span>{social.label}</span>
                  </a>
                ))}
              </div>

              <Link
                href="/media"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A] lg:shrink-0"
              >
                <span>Open Full Media &amp; Gau Seva Archive</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </EditorialBackground>

      {/* Responsive Modal Player (9:16 Shorts / 16:9 Landscape) */}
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
