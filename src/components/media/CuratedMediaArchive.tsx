"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import type { SacredMediaCategory, SacredMediaPlatform } from "@/lib/types";

type ArchiveFilter =
  | "all"
  | SacredMediaCategory
  | SacredMediaPlatform;

const FILTER_PILLS: ReadonlyArray<{ id: ArchiveFilter; label: string }> = [
  { id: "all", label: "All Discourses" },
  { id: "Shrimad Bhagwat Katha", label: "Shrimad Bhagwat Katha" },
  { id: "Astrology & Kundli", label: "Astrology & Kundli" },
  { id: "Vastu Guidance", label: "Vastu Guidance" },
  { id: "Bhajan & Satsang", label: "Bhajan & Satsang" },
  { id: "YouTube", label: "YouTube" },
  { id: "Instagram", label: "Instagram" },
];

export function CuratedMediaArchive() {
  const { mediaItems } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<ArchiveFilter>("all");

  const publishedItems = useMemo(() => {
    return mediaItems
      .filter((item) => item.isPublished)
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [mediaItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedItems.filter((item) => {
      if (activeFilter !== "all") {
        if (activeFilter === "YouTube" || activeFilter === "Instagram") {
          if (item.platform !== activeFilter) return false;
        } else if (item.category !== activeFilter) {
          return false;
        }
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [publishedItems, searchQuery, activeFilter]);

  return (
    <section
      id="curated-media-library"
      aria-labelledby="curated-media-heading"
      className="-mt-px border-t border-border-subtle bg-ivory py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            CURATED DISCOURSE ARCHIVE
          </p>
          <h2
            id="curated-media-heading"
            className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl"
          >
            Sacred Discourses, Kundli Awareness &amp; Bhajans
          </h2>
          <p className="text-sm leading-relaxed text-umber sm:text-base">
            Explore curated YouTube Kathas and Instagram Reels directly curated
            by Pujya Shree Raghu Dada&apos;s desk — zero tracking embeds or
            distracting popups.
          </p>
        </div>

        {/* Search & Horizontally Scrollable Filter Strip */}
        <div className="space-y-4 border border-border-subtle bg-[#F3ECE1]/65 p-4 sm:p-5">
          <div className="relative">
            <label htmlFor="curated-media-search" className="sr-only">
              Search discourses by title or summary
            </label>
            <input
              id="curated-media-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Shrimad Bhagwat Katha, Kundli, Vastu, or Bhajan..."
              className="min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] pl-4 pr-12 text-base text-ink placeholder:text-umber/65 focus:border-kumkum focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear media search"
                className="absolute right-1 top-1/2 inline-flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center text-base font-semibold text-umber hover:text-kumkum"
              >
                ×
              </button>
            ) : null}
          </div>

          <div
            role="tablist"
            aria-label="Filter sacred media by topic or platform"
            className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {FILTER_PILLS.map((pill) => {
              const isActive = activeFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(pill.id)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Media Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const ctaLabel =
                item.platform === "YouTube"
                  ? "Watch on YouTube ↗"
                  : "View on Instagram ↗";

              return (
                <article
                  key={item.id}
                  className="bg-[#FAF6F0] border border-border-subtle flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Top Aspect-Video Editorial Frame */}
                    <div className="bg-[#F3ECE1] border-b border-border-subtle aspect-video relative flex flex-col justify-between p-4 overflow-hidden">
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
                            className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-ink/10"
                          />
                        </>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        >
                          <span className="font-display text-lg tracking-[0.26em] text-marigold/35 select-none sm:text-xl">
                            RADHE RADHE
                          </span>
                        </div>
                      )}

                      {/* Top Badges */}
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                          {item.platform}
                        </span>
                        <span className="inline-flex items-center border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-ink">
                          {item.category}
                        </span>
                      </div>

                      {/* Bottom Duration Label */}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-medium ${
                            item.youtubeVideoId ? "text-ivory" : "text-umber"
                          }`}
                        >
                          {item.durationLabel}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-2.5 flex-1">
                      <h3 className="font-display text-xl font-semibold leading-snug text-ink">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-umber">
                        {item.summary}
                      </p>
                      <p className="text-xs font-medium text-marigold">
                        {item.publishedLabel}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer CTA */}
                  <div className="px-5 pb-5 pt-2">
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center border border-kumkum bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum hover:text-ivory"
                    >
                      {ctaLabel}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="border border-border-subtle bg-[#F3ECE1]/55 p-8 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              No matching discourses found
            </p>
            <p className="mt-1 text-sm text-umber">
              Try another keyword or clear filters to view all published Katha
              and Vedic insights.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFilter("all");
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-5 text-xs font-semibold text-ivory"
            >
              Show All Discourses
            </button>
          </div>
        )}

        {/* Contextual Guidance Footer Strip */}
        <div className="bg-[#F3ECE1] border border-border-subtle p-5 md:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              PERSONAL GUIDANCE &amp; SACRED INVITATIONS
            </p>
            <p className="text-sm leading-relaxed text-ink">
              Looking for 1-on-1 Kundli or Vastu clarity, or planning a family
              Pooja or Shrimad Bhagwat Katha?
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/book"
              className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
            >
              Book Consultation Slot →
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
            >
              Inquire for Pooja &amp; Katha
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
