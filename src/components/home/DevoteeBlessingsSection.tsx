"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { ShareReflectionForm } from "./ShareReflectionForm";

type ReflectionFilter =
  | "all"
  | "India"
  | "Global / NRI"
  | "astrology-vastu"
  | "pooja-katha";

const FILTER_PILLS: ReadonlyArray<{ id: ReflectionFilter; label: string }> = [
  { id: "all", label: "All Reflections" },
  { id: "India", label: "India" },
  { id: "Global / NRI", label: "Global / NRI" },
  { id: "astrology-vastu", label: "Astrology & Vastu" },
  { id: "pooja-katha", label: "Pooja & Katha" },
];

export function DevoteeBlessingsSection() {
  const { devoteeReflections } = useAppStore();
  const [activeFilter, setActiveFilter] = useState<ReflectionFilter>("all");
  const [isShareOpen, setIsShareOpen] = useState(false);

  const publishedReflections = useMemo(() => {
    return devoteeReflections
      .filter((item) => item.isPublished)
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [devoteeReflections]);

  const filteredReflections = useMemo(() => {
    return publishedReflections.filter((item) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "India" || activeFilter === "Global / NRI") {
        return item.region === activeFilter;
      }
      if (activeFilter === "astrology-vastu") {
        return (
          item.offeringCategory === "Astrology & Kundli" ||
          item.offeringCategory === "Vastu Shastra"
        );
      }
      return (
        item.offeringCategory === "Live NRI E-Pooja" ||
        item.offeringCategory === "Shrimad Bhagwat Katha"
      );
    });
  }, [publishedReflections, activeFilter]);

  return (
    <section
      aria-labelledby="devotee-blessings-heading"
      className="-mt-px border-t border-border-subtle bg-parchment py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Editorial Section Header */}
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            RADHE RADHE • DEVOTEE EXPERIENCES
          </p>
          <h2
            id="devotee-blessings-heading"
            className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl"
          >
            Reflections from Families in India &amp; Worldwide
          </h2>
          <p className="text-sm leading-relaxed text-umber sm:text-base">
            Quiet notes of gratitude shared by families guided through
            fixed-slot Astrology &amp; Vastu consultations, Live NRI E-Poojas,
            and Shrimad Bhagwat Katha Saptah.
          </p>
        </div>

        {/* Horizontally Scrollable Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter devotee reflections"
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

        {/* Editorial Reflection Plaques */}
        {filteredReflections.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredReflections.map((item) => (
              <article
                key={item.id}
                className="bg-[#FAF6F0] border border-border-subtle p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className="font-display text-4xl leading-none text-marigold select-none"
                    >
                      &ldquo;
                    </span>

                    <span className="inline-flex items-center border border-border-subtle bg-[#F3ECE1] px-2.5 py-1 text-[11px] font-medium text-ink">
                      {item.offeringCategory}
                    </span>
                  </div>

                  <blockquote className="mt-3 text-[15px] leading-relaxed text-ink/90 sm:text-base">
                    {item.quote}
                  </blockquote>
                </div>

                <footer className="border-t border-border-subtle pt-4">
                  <p className="font-medium text-ink">{item.devoteeName}</p>
                  <p className="mt-0.5 text-xs text-umber">
                    {item.city}, {item.country}
                  </p>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-border-subtle bg-[#FAF6F0] p-6 text-sm text-umber">
            No published reflections match this filter yet. Select{" "}
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="font-semibold text-kumkum underline underline-offset-4"
            >
              All Reflections
            </button>{" "}
            to view all devotee notes.
          </div>
        )}

        {/* Inline Share Reflection Toggle & Form */}
        <div className="border-t border-border-subtle pt-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-umber">
              Have you consulted Pujya Shree Raghu Dada or hosted a sacred
              ceremony with your family?
            </p>
            <button
              type="button"
              aria-expanded={isShareOpen}
              onClick={() => setIsShareOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center border border-border-strong bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum sm:w-auto sm:text-sm"
            >
              {isShareOpen ? "Close Reflection Form" : "Share Your Reflection"}
            </button>
          </div>

          {isShareOpen ? <ShareReflectionForm /> : null}
        </div>
      </div>
    </section>
  );
}
