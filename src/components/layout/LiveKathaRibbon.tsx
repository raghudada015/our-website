"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useAppStore } from "./AppStoreProvider";

const DISMISS_KEY_PREFIX = "raghudada_dismissed_live_";
const ribbonListeners = new Set<() => void>();

function subscribeRibbon(listener: () => void): () => void {
  ribbonListeners.add(listener);
  return () => {
    ribbonListeners.delete(listener);
  };
}

function readDismissedKey(eventId: string): string {
  if (typeof window === "undefined" || !eventId) return "0";
  try {
    return window.sessionStorage.getItem(`${DISMISS_KEY_PREFIX}${eventId}`) ?? "0";
  } catch {
    return "0";
  }
}

function dismissLiveRibbon(eventId: string): void {
  if (typeof window === "undefined" || !eventId) return;
  try {
    window.sessionStorage.setItem(`${DISMISS_KEY_PREFIX}${eventId}`, "1");
  } catch {
    // Ignore storage restriction errors.
  }
  ribbonListeners.forEach((listener) => listener());
}

export function LiveKathaRibbon() {
  const { kathaEvents } = useAppStore();

  const liveEvent =
    kathaEvents.find(
      (event) => event.isPublished && event.status === "live-now"
    ) ?? null;

  const liveEventId = liveEvent?.id ?? "";
  const isDismissedVal = useSyncExternalStore(
    subscribeRibbon,
    () => readDismissedKey(liveEventId),
    () => "1"
  );

  if (!liveEvent || isDismissedVal === "1") {
    return null;
  }

  const hasValidStreamUrl =
    typeof liveEvent.youtubeLiveUrl === "string" &&
    liveEvent.youtubeLiveUrl.trim().startsWith("https://");

  return (
    <div
      role="region"
      aria-label="Live Vyaspeeth broadcast notice"
      className="no-print border-b border-[#C88A2B]/40 bg-[#7A1C1C] px-4 py-2 text-[#FAF6F0]"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#C88A2B]"
          />
          <span className="inline-flex shrink-0 border border-[#C88A2B]/60 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF6F0]">
            LIVE VYASPEETH
          </span>
          <p className="truncate text-xs font-medium sm:text-sm">
            {liveEvent.title} • {liveEvent.city}, {liveEvent.stateOrCountry}
            {liveEvent.dailyTimingIST ? (
              <span className="hidden sm:inline">
                {" "}
                • {liveEvent.dailyTimingIST}
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {hasValidStreamUrl ? (
            <a
              href={liveEvent.youtubeLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center px-3 text-xs font-medium text-[#FAF6F0] underline underline-offset-4 hover:text-[#FAF6F0]/85"
            >
              Watch Live ↗
            </a>
          ) : (
            <Link
              href="/katha"
              className="inline-flex min-h-[44px] shrink-0 items-center px-3 text-xs font-medium text-[#FAF6F0] underline underline-offset-4 hover:text-[#FAF6F0]/85"
            >
              Katha Details →
            </Link>
          )}

          <button
            type="button"
            aria-label="Dismiss live Katha notice"
            onClick={() => dismissLiveRibbon(liveEvent.id)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-base leading-none text-[#FAF6F0]/80 transition-colors hover:text-[#FAF6F0]"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
