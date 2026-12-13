"use client";

import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import {
  buildYouTubeEmbedUrl,
  type LiveMediaDisplayItem,
} from "@/lib/mediaHelpers";
import type { MediaPlatform } from "@/lib/types";

const PLATFORM_NAMES: Record<MediaPlatform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
};

interface SacredVideoModalProps {
  item: LiveMediaDisplayItem | null;
  onClose: () => void;
  playlist?: readonly LiveMediaDisplayItem[];
  onSelectItem?: (nextItem: LiveMediaDisplayItem) => void;
}

/**
 * Shared dark-gold temple theater modal player rendered via React Portal
 * directly into `document.body` so ancestor transforms (`ScrollOpenStage`) never
 * offset `position: fixed`. Fits 9:16 vertical Shorts and 16:9 widescreen
 * videos completely inside the active viewport with zero scrolling required.
 */
export function SacredVideoModal({
  item,
  onClose,
  playlist,
  onSelectItem,
}: SacredVideoModalProps) {
  const playablePlaylist = useMemo(
    () => playlist?.filter((entry) => Boolean(entry.youtubeVideoId)) ?? [],
    [playlist]
  );
  const currentIndex =
    item && playablePlaylist.length > 1
      ? playablePlaylist.findIndex((entry) => entry.id === item.id)
      : -1;
  const hasPrevNext = currentIndex !== -1 && Boolean(onSelectItem);

  const handleStep = (delta: -1 | 1) => {
    if (!hasPrevNext || !onSelectItem) return;
    const nextIdx =
      (currentIndex + delta + playablePlaylist.length) % playablePlaylist.length;
    const nextItem = playablePlaylist[nextIdx];
    if (nextItem) onSelectItem(nextItem);
  };

  useEffect(() => {
    if (!item?.youtubeVideoId) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (currentIndex !== -1 && onSelectItem && playablePlaylist.length > 1) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prevIdx =
            (currentIndex - 1 + playablePlaylist.length) %
            playablePlaylist.length;
          if (playablePlaylist[prevIdx]) onSelectItem(playablePlaylist[prevIdx]);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          const nextIdx = (currentIndex + 1) % playablePlaylist.length;
          if (playablePlaylist[nextIdx]) onSelectItem(playablePlaylist[nextIdx]);
        }
      }
    };

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyOverscroll = bodyEl.style.overscrollBehavior;

    htmlEl.style.overflow = "hidden";
    bodyEl.style.overflow = "hidden";
    bodyEl.style.overscrollBehavior = "none";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.overscrollBehavior = prevBodyOverscroll;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose, currentIndex, onSelectItem, playablePlaylist]);

  if (!item || !item.youtubeVideoId || typeof document === "undefined") {
    return null;
  }

  const platformName = PLATFORM_NAMES[item.platform] ?? "YouTube";
  const isLandscape = item.aspect === "landscape";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden overscroll-none bg-[#120A07]/92 p-2.5 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-3xl border border-[#C59B27]/65 bg-[#1A120E] text-[#FAF6F0] shadow-[var(--shadow-temple-dark)] sm:max-h-[90dvh] ${
          isLandscape ? "max-w-[860px]" : "max-w-[430px]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header with 44x44px Close Button */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#C59B27]/20 px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="min-w-0">
            <p className="font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.18em] text-[#E8C973]">
              {item.sacredCategory}
            </p>
            <h3 className="mt-0.5 line-clamp-1 font-display text-base font-semibold leading-snug text-[#FAF6F0] sm:text-lg">
              {item.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/45 bg-[#281712] text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:bg-[#9E3B24]"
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

        {/* Viewport-Locked Video Stage (Always 100% Visible Without Scrolling) */}
        <div className="flex min-h-0 flex-1 items-center justify-center p-2.5 sm:p-4">
          {isLandscape ? (
            <div
              className="aspect-video max-h-full overflow-hidden rounded-2xl border border-[#C59B27]/30 bg-black shadow-[var(--shadow-elevated)]"
              style={{
                width: "min(100%, calc((88dvh - 8.75rem) * 16 / 9), 820px)",
              }}
            >
              <iframe
                key={item.youtubeVideoId}
                src={buildYouTubeEmbedUrl(item.youtubeVideoId)}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div
              className="aspect-[9/16] max-h-full overflow-hidden rounded-2xl border border-[#C59B27]/30 bg-black shadow-[var(--shadow-elevated)]"
              style={{
                width: "min(100%, calc((88dvh - 8.75rem) * 9 / 16), 390px)",
              }}
            >
              <iframe
                key={item.youtubeVideoId}
                src={buildYouTubeEmbedUrl(item.youtubeVideoId)}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          )}
        </div>

        {/* Compact Action & Video Switcher Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#C59B27]/20 px-4 py-2 text-xs text-[#D4C5B2] sm:px-5 sm:py-2.5">
          {hasPrevNext ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous video"
                className="inline-flex min-h-[34px] cursor-pointer items-center rounded-full border border-[#C59B27]/35 bg-[#281712] px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:text-[#F0D278]"
              >
                ‹ Prev
              </button>
              <span className="px-1 text-[11px] font-semibold tabular-nums text-[#E8C973]">
                {currentIndex + 1} / {playablePlaylist.length}
              </span>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next video"
                className="inline-flex min-h-[34px] cursor-pointer items-center rounded-full border border-[#C59B27]/35 bg-[#281712] px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:text-[#F0D278]"
              >
                Next ›
              </button>
            </div>
          ) : (
            <span className="truncate">{item.durationOrViews}</span>
          )}

          <a
            href={item.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#281712] px-3 py-1 font-semibold text-[#F0D278] transition-colors hover:border-[#F0D278]"
          >
            <SocialBrandIcon
              platform={item.platform}
              className="h-3.5 w-3.5"
            />
            <span>Watch on {platformName} ↗</span>
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}
