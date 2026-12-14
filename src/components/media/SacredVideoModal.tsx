"use client";

import { useEffect, useMemo, useRef } from "react";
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
 * Shared dark-gold temple theater modal rendered via a `document.body` portal so
 * transformed/animated sections never trap `position: fixed`. Locks background
 * wheel/touch scrolling cleanly without shifting `window.scrollY`, supports
 * Prev/Next playlist navigation, and scales both 9:16 Shorts and 16:9 videos
 * proportionally within the live viewport.
 */
export function SacredVideoModal({
  item,
  onClose,
  playlist,
  onSelectItem,
}: SacredVideoModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const onSelectRef = useRef(onSelectItem);

  const playablePlaylist = useMemo(
    () => playlist?.filter((entry) => Boolean(entry.youtubeVideoId)) ?? [],
    [playlist]
  );
  const currentIndex =
    item && playablePlaylist.length > 1
      ? playablePlaylist.findIndex((entry) => entry.id === item.id)
      : -1;
  const hasPrevNext = currentIndex !== -1 && Boolean(onSelectItem);
  const videoId = item?.youtubeVideoId ?? "";
  const isOpen = Boolean(videoId);

  useEffect(() => {
    onCloseRef.current = onClose;
    onSelectRef.current = onSelectItem;
  }, [onClose, onSelectItem]);

  const handleStep = (delta: -1 | 1) => {
    if (!hasPrevNext || !onSelectRef.current || playablePlaylist.length < 2) {
      return;
    }
    const nextIdx =
      (currentIndex + delta + playablePlaylist.length) % playablePlaylist.length;
    const nextItem = playablePlaylist[nextIdx];
    if (nextItem) onSelectRef.current(nextItem);
  };

  useEffect(() => {
    if (!isOpen) return;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const overlayEl = overlayRef.current;

    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyOverscroll = bodyEl.style.overscrollBehavior;
    const prevBodyPaddingRight = bodyEl.style.paddingRight;

    const scrollbarGap = window.innerWidth - htmlEl.clientWidth;

    htmlEl.style.overflow = "hidden";
    htmlEl.style.overscrollBehavior = "none";
    bodyEl.style.overflow = "hidden";
    bodyEl.style.overscrollBehavior = "none";
    if (scrollbarGap > 0) {
      bodyEl.style.paddingRight = `${scrollbarGap}px`;
    }

    closeBtnRef.current?.focus({ preventScroll: true });

    const preventBackgroundScroll = (e: Event) => {
      e.preventDefault();
    };

    overlayEl?.addEventListener("wheel", preventBackgroundScroll, {
      passive: false,
    });
    overlayEl?.addEventListener("touchmove", preventBackgroundScroll, {
      passive: false,
    });

    return () => {
      overlayEl?.removeEventListener("wheel", preventBackgroundScroll);
      overlayEl?.removeEventListener("touchmove", preventBackgroundScroll);
      htmlEl.style.overflow = prevHtmlOverflow;
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.overscrollBehavior = prevBodyOverscroll;
      bodyEl.style.paddingRight = prevBodyPaddingRight;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (
        currentIndex !== -1 &&
        onSelectRef.current &&
        playablePlaylist.length > 1
      ) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prevIdx =
            (currentIndex - 1 + playablePlaylist.length) %
            playablePlaylist.length;
          if (playablePlaylist[prevIdx]) {
            onSelectRef.current(playablePlaylist[prevIdx]);
          }
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          const nextIdx = (currentIndex + 1) % playablePlaylist.length;
          if (playablePlaylist[nextIdx]) {
            onSelectRef.current(playablePlaylist[nextIdx]);
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, currentIndex, playablePlaylist]);

  if (!item || !videoId || typeof document === "undefined") {
    return null;
  }

  const platformName = PLATFORM_NAMES[item.platform] ?? "YouTube";
  const isLandscape = item.aspect === "landscape";

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-[120] flex h-[100dvh] w-screen items-center justify-center overflow-hidden overscroll-contain bg-[#0E0805]/92 p-2 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[calc(100dvh-1rem)] w-fit max-w-[calc(100vw-1rem)] min-w-[min(312px,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-[#C59B27]/65 bg-[#1A120E] text-[#FAF6F0] shadow-[var(--shadow-temple-dark)] sm:max-h-[calc(100dvh-2rem)] sm:max-w-[calc(100vw-2rem)] sm:min-w-[380px] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with 44x44px Close Button */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#C59B27]/20 px-3.5 py-2 sm:px-5 sm:py-2.5">
          <div className="min-w-0">
            <p className="font-ceremonial-eyebrow text-[10px] font-bold tracking-[0.18em] text-[#E8C973]">
              {item.sacredCategory}
            </p>
            <h3 className="mt-0.5 line-clamp-1 font-display text-sm font-semibold leading-snug text-[#FAF6F0] sm:text-lg">
              {item.title}
            </h3>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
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

        {/* Exact Aspect-Matched Viewport Video Stage (Zero Cutoff, Zero Inner Scroll) */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2 sm:p-3">
          <div
            className="overflow-hidden rounded-xl border border-[#C59B27]/30 bg-black shadow-[var(--shadow-elevated)] sm:rounded-2xl"
            style={{
              aspectRatio: isLandscape ? "16 / 9" : "9 / 16",
              width: isLandscape
                ? "min(calc(100vw - 2.25rem), 860px, calc((90dvh - 9.25rem) * 16 / 9))"
                : "min(calc(100vw - 2.25rem), 420px, calc((90dvh - 9.25rem) * 9 / 16))",
              maxHeight: "calc(90dvh - 9.25rem)",
            }}
          >
            <iframe
              key={videoId}
              src={buildYouTubeEmbedUrl(videoId)}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>

        {/* Single-Row Compact Footer & Playlist Switcher */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#C59B27]/20 px-3 py-2 text-xs text-[#D4C5B2] sm:px-5 sm:py-2.5">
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
              <span className="px-0.5 text-[11px] font-semibold tabular-nums text-[#E8C973]">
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
            <span className="truncate text-[11px] sm:text-xs">
              {item.durationOrViews}
            </span>
          )}

          <a
            href={item.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#281712] px-3 py-1 text-[11px] font-semibold text-[#F0D278] transition-colors hover:border-[#F0D278] sm:text-xs"
          >
            <SocialBrandIcon
              platform={item.platform}
              className="h-3.5 w-3.5"
            />
            <span className="sm:hidden">{platformName} ↗</span>
            <span className="hidden sm:inline">Watch on {platformName} ↗</span>
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}
