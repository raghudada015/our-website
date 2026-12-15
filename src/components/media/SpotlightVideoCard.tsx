"use client";

import Link from "next/link";
import { SacredPosterThumb } from "@/components/media/SacredPosterThumb";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { warmYouTubePlaybackConnections } from "@/lib/mediaHelpers";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { MediaItem, MediaPlatform } from "@/lib/types";

interface SpotlightVideoCardProps {
  item: MediaItem;
  headingId?: string;
  headingAs?: "h2" | "h3";
  onPlay: (item: MediaItem) => void;
}

const PLATFORM_LABELS: Record<MediaPlatform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
};

const AMBAJI_HIGHLIGHTS: ReadonlyArray<{
  label: string;
  value: string;
}> = [
  {
    label: "Sacred Shrine",
    value: "Arasur Ambaji Dham",
  },
  {
    label: "Vedic Vidhi",
    value: "Mantra & Sankalp",
  },
  {
    label: "Devotee Access",
    value: "On-Site & Live NRI",
  },
];

export function SpotlightVideoCard({
  item,
  headingId,
  headingAs = "h3",
  onPlay,
}: SpotlightVideoCardProps) {
  const HeadingTag = headingAs;
  const isAmbajiSpotlight = item.title.toLowerCase().includes("ambaji");
  const isLandscape = item.aspect === "landscape";
  const isPlayable = Boolean(item.youtubeVideoId);
  const platformName = PLATFORM_LABELS[item.platform] ?? "YouTube";

  const dynamicHighlights = isAmbajiSpotlight
    ? AMBAJI_HIGHLIGHTS
    : [
        { label: "Sacred Topic", value: item.category },
        { label: "Format", value: item.durationOrViews },
        { label: "Platform", value: `${platformName} Official` },
      ];

  return (
    <div className="temple-card-dark gold-shimmer-border overflow-hidden rounded-3xl p-4 shadow-[var(--shadow-temple-dark)] sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left: Aspect-Aware Spotlight Card with Original YouTube Thumbnail */}
        <div className="flex justify-center lg:col-span-5">
          {isPlayable ? (
            <button
              type="button"
              onPointerEnter={warmYouTubePlaybackConnections}
              onTouchStart={warmYouTubePlaybackConnections}
              onFocus={warmYouTubePlaybackConnections}
              onClick={() => {
                warmYouTubePlaybackConnections();
                onPlay(item);
              }}
              aria-label={`Play featured ${isLandscape ? "16:9" : "9:16"} video: ${item.title}`}
              className={`group/play group/poster relative block cursor-pointer overflow-hidden rounded-[22px] border border-[#C59B27]/55 bg-[#120A07] text-left shadow-[var(--shadow-temple-dark)] transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#F0D278] ${
                isLandscape
                  ? "aspect-video w-full"
                  : "aspect-[9/16] w-full max-w-[260px] sm:max-w-[290px] lg:max-w-[305px]"
              }`}
            >
              <SacredPosterThumb
                youtubeVideoId={item.youtubeVideoId}
                aspect={item.aspect}
                alt={item.title}
                fallbackSrc={MEDIA_ASSETS.galleryVedicPooja.src}
                sizes="(max-width: 768px) 290px, 340px"
                eager
                className="object-cover object-center transition-transform duration-700 ease-out group-hover/play:scale-[1.04]"
              />

              {/* Subtle Top & Bottom Cinema Vignettes */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120A07]/90 via-transparent to-[#120A07]/55"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#E5C158]/25"
              />

              {/* Top Badges */}
              <span className="pointer-events-none relative z-10 flex items-center justify-between gap-2 p-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/65 bg-[#120A07]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0] backdrop-blur-md">
                  <SocialBrandIcon
                    platform={item.platform}
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>
                    {isLandscape ? `${platformName} Video` : `${platformName} Short`}
                  </span>
                </span>
                <span className="rounded-full border border-[#E5C158]/45 bg-[#120A07]/80 px-2.5 py-0.5 font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.16em] text-[#F0D278] backdrop-blur-md">
                  {isLandscape ? "16:9" : "9:16"}
                </span>
              </span>

              {/* Center Animated Golden Pulse Play Button */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              >
                <span className="relative flex h-16 w-16 items-center justify-center sm:h-[72px] sm:w-[72px]">
                  <span className="absolute inset-0 animate-ping rounded-full border-2 border-[#E5C158]/75 motion-reduce:animate-none" />
                  <span className="absolute -inset-2 rounded-full border border-[#C59B27]/35" />
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F0D278] bg-[#120A07]/80 text-[#FAF6F0] shadow-[var(--shadow-temple-dark)] backdrop-blur-md transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-[#9E3B24] sm:h-[72px] sm:w-[72px]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="ml-0.5 h-7 w-7"
                    >
                      <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                    </svg>
                  </span>
                </span>
              </span>

              {/* Bottom Play Action Pill */}
              <span className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 bg-[#120A07]/80 px-2.5 py-1 text-[11px] font-medium text-[#E7DDCF] backdrop-blur-md">
                  Featured Darshan
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/60 bg-[#9E3B24] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors group-hover/play:bg-[#822E1A]">
                  <span>Play</span>
                  <span aria-hidden="true">▶</span>
                </span>
              </span>
            </button>
          ) : (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch featured reel on ${platformName}: ${item.title}`}
              className="group/play group/poster relative block aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-[22px] border border-[#C59B27]/55 bg-[#120A07] text-left shadow-[var(--shadow-temple-dark)] transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#F0D278] sm:max-w-[290px] lg:max-w-[305px]"
            >
              <SacredPosterThumb
                aspect="vertical"
                alt={item.title}
                fallbackSrc={MEDIA_ASSETS.galleryVedicPooja.src}
                sizes="(max-width: 768px) 290px, 305px"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120A07]/90 via-transparent to-[#120A07]/55"
              />
              <span className="pointer-events-none relative z-10 flex items-center justify-between gap-2 p-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/65 bg-[#120A07]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0]">
                  <SocialBrandIcon platform={item.platform} className="h-3.5 w-3.5" />
                  <span>{platformName}</span>
                </span>
              </span>
            </a>
          )}
        </div>

        {/* Right: Structured Editorial Content */}
        <div className="flex flex-col justify-center space-y-3 md:space-y-5 lg:col-span-7">
          {/* Proof & Channel Pills (Desktop & Tablet) */}
          <div className="hidden flex-wrap items-center gap-2.5 md:flex">
            <span className="rounded-full border border-[#E5C158]/60 bg-gradient-to-r from-[#D9B343] to-[#9E7416] px-3 py-1 font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.18em] text-[#1A120E]">
              Featured Spotlight
            </span>
            <span className="rounded-full border border-[#E5C158]/45 bg-[#281712] px-3 py-1 font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.18em] text-[#F0D278]">
              {item.durationOrViews}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/35 bg-[#120A07]/80 px-3 py-1 text-xs font-medium text-[#FAF6F0]">
              <SocialBrandIcon
                platform="youtube"
                className="h-3.5 w-3.5 shrink-0"
              />
              <span className="tabular-sacred">
                315+ YouTube Discourses • {ACHARYA_PROFILE.socials.youtubeHandle}
              </span>
            </span>
          </div>

          {/* Location / Category Eyebrow & Display Title */}
          <div>
            <p className="font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.18em] text-[#E8C973] md:text-[11px] md:tracking-[0.2em]">
              {item.thumbnailHint}
            </p>
            <HeadingTag
              id={headingId}
              className="mt-1.5 font-display text-xl font-semibold leading-tight text-[#FAF6F0] sm:text-3xl md:mt-2 lg:text-4xl"
            >
              {item.title}
            </HeadingTag>
          </div>

          {/* Sacred Mantra (Desktop/Tablet) & Concise Summary */}
          <div className="space-y-3">
            <p className="hidden rounded-xl border border-[#C59B27]/30 bg-[#120A07]/75 px-3.5 py-2 text-xs font-medium text-[#F0D278] md:inline-flex md:text-sm">
              {ACHARYA_PROFILE.mantra}
            </p>
            <p className="line-clamp-2 max-w-xl text-xs leading-relaxed text-[#E7DDCF]/90 md:line-clamp-none md:text-base">
              {item.excerpt}
              <span className="hidden md:inline">
                {" "}
                Watch inline with sacred audio or connect with Pujya Shree Raghu
                Dada&apos;s Seva Desk to arrange a personal Sankalp, Yagna, or
                Live NRI E-Pooja.
              </span>
            </p>
          </div>

          {/* 3 Scannable Visual Highlight Tiles (Desktop & Tablet) */}
          <div className="hidden gap-2.5 md:grid md:grid-cols-3">
            {dynamicHighlights.map((highlight) => (
              <div
                key={highlight.label}
                className="rounded-2xl border border-[#C59B27]/25 bg-[#120A07]/70 px-3.5 py-3"
              >
                <p className="font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.16em] text-[#D8C6B0]">
                  {highlight.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#FAF6F0]">
                  {highlight.value}
                </p>
              </div>
            ))}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 md:flex md:flex-wrap md:items-center md:gap-3">
            {isPlayable ? (
              <button
                type="button"
                onClick={() => onPlay(item)}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#C59B27]/65 bg-[#9E3B24] px-3.5 py-2.5 text-xs font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A] md:w-auto md:gap-2 md:px-6 md:text-sm"
              >
                <span className="md:hidden">Play Video</span>
                <span className="hidden md:inline">Play Featured Video</span>
                <span aria-hidden="true">▶</span>
              </button>
            ) : null}

            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#C59B27]/45 bg-[#120A07]/85 px-3.5 py-2.5 text-xs font-semibold text-[#F0D278] transition-colors hover:border-[#F0D278] hover:text-[#FAF6F0] md:w-auto md:gap-2 md:px-5 md:text-sm"
            >
              <SocialBrandIcon
                platform={item.platform}
                className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4"
              />
              <span className="md:hidden">{platformName} ↗</span>
              <span className="hidden md:inline">
                Watch on {platformName} ↗
              </span>
            </a>

            <Link
              href="/contact?intent=pooja"
              className="hidden min-h-[44px] items-center gap-1.5 px-2 text-sm font-semibold text-[#E8C973] underline-offset-4 transition-colors hover:text-[#FAF6F0] hover:underline md:inline-flex"
            >
              <span>Plan Family Pooja</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
