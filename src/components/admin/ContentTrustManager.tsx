"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { MediaCuratorManager } from "./MediaCuratorManager";
import { ReflectionsManager } from "./ReflectionsManager";

type ContentSubTab = "reviews" | "media";

export function ContentTrustManager() {
  const { devoteeReflections, mediaItems } = useAppStore();
  const [subTab, setSubTab] = useState<ContentSubTab>("reviews");

  const pendingReviewsCount = useMemo(
    () => devoteeReflections.filter((item) => !item.isPublished).length,
    [devoteeReflections]
  );

  const publishedMediaCount = useMemo(
    () => mediaItems.filter((item) => item.isPublished).length,
    [mediaItems]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Public Content &amp; Social Proof
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Reviews &amp; Sacred Media
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-umber">
            Approve devotee blessings shown across the Home and Services pages,
            and curate official YouTube Kathas and Instagram Reels for{" "}
            <span className="font-mono text-xs text-ink">/media</span>.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Content and trust sections"
          className="inline-flex self-start rounded-full border border-border-subtle bg-parchment/80 p-1 sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "reviews"}
            onClick={() => setSubTab("reviews")}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors sm:text-sm ${
              subTab === "reviews"
                ? "bg-kumkum text-ivory"
                : "text-umber hover:text-ink"
            }`}
          >
            <span>Devotee Reviews</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                subTab === "reviews"
                  ? "bg-ivory/20 text-ivory"
                  : pendingReviewsCount > 0
                    ? "bg-kumkum text-ivory"
                    : "bg-ivory text-umber"
              }`}
            >
              {pendingReviewsCount > 0
                ? `${pendingReviewsCount} pending`
                : devoteeReflections.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === "media"}
            onClick={() => setSubTab("media")}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors sm:text-sm ${
              subTab === "media"
                ? "bg-kumkum text-ivory"
                : "text-umber hover:text-ink"
            }`}
          >
            <span>Sacred Videos &amp; Reels</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                subTab === "media"
                  ? "bg-ivory/20 text-ivory"
                  : "bg-ivory text-umber"
              }`}
            >
              {publishedMediaCount}/{mediaItems.length}
            </span>
          </button>
        </div>
      </div>

      {subTab === "reviews" ? <ReflectionsManager /> : <MediaCuratorManager />}
    </div>
  );
}
