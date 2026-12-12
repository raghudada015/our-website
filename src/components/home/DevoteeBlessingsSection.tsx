"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import {
  EditorialBackground,
  EditorialQuotationWatermark,
} from "@/components/ui/EditorialBackground";
import {
  MobileCarouselDots,
  Reveal,
  SacredTabPill,
  SpotlightCard,
  useSafeReducedMotion,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { ShareReflectionForm } from "./ShareReflectionForm";

function inferFlagFromCountry(country: string): CountryFlagCode {
  const lower = country.toLowerCase();
  if (lower.includes("usa") || lower.includes("united states") || lower.includes("america")) return "US";
  if (lower.includes("uk") || lower.includes("united kingdom") || lower.includes("england")) return "UK";
  if (lower.includes("canada")) return "CA";
  if (lower.includes("australia")) return "AU";
  if (lower.includes("uae") || lower.includes("dubai") || lower.includes("emirates")) return "AE";
  return "IN";
}

type ReflectionFilter =
  | "all"
  | "India"
  | "Global / NRI"
  | "astrology-vastu"
  | "pooja-katha";

const FILTER_PILLS: ReadonlyArray<{ id: ReflectionFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "India", label: "India" },
  { id: "Global / NRI", label: "Global / NRI" },
  { id: "astrology-vastu", label: "Astrology & Vastu" },
  { id: "pooja-katha", label: "Pooja & Katha" },
];

export function DevoteeBlessingsSection() {
  const { devoteeReflections } = useAppStore();
  const [activeFilter, setActiveFilter] = useState<ReflectionFilter>("all");
  const [isShareOpen, setIsShareOpen] = useState(false);
  const prefersReduced = useSafeReducedMotion();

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

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    filteredReflections.length
  );

  return (
    <section aria-labelledby="devotee-blessings-heading">
      <EditorialBackground
        variant="testimonials-quote"
        showSwissGrid
        ticks={["IN", "US", "UK", "AE"]}
        backdropSlot={<EditorialQuotationWatermark />}
        className="border-b border-[#C59B27]/25 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Editorial Section Header + Google Verified Badge */}
        <Reveal>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold"
              >
                RADHE RADHE • DEVOTEE EXPERIENCES
              </p>
              <h2
                id="devotee-blessings-heading"
                className="text-sacred-gradient font-display text-3xl font-semibold leading-tight md:text-4xl"
              >
                Reflections from Families in India &amp; Worldwide
              </h2>
            <p className="text-sm leading-relaxed text-umber sm:text-base">
              Verified feedback from consultations, Live NRI E-Poojas, and
              Shrimad Bhagwat Katha.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-3 lg:shrink-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E3B24]">
                Google Profile
              </p>
              <p className="text-xs font-medium text-[#5C534A]">
                Verified Client Reviews
              </p>
            </div>
            <a
              href={ACHARYA_PROFILE.socials.googleProfile}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#F1E8DC] px-3.5 py-1.5 text-xs font-semibold text-[#9E3B24] transition-colors hover:border-[#C59B27]"
            >
              <SocialBrandIcon platform="google" className="h-3.5 w-3.5 shrink-0" />
              <span>View Reviews</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          </div>
        </Reveal>

        {/* Horizontally Scrollable Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter devotee reflections"
          className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pr-8 pb-1 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
        >
          {FILTER_PILLS.map((pill) => {
            const isActive = activeFilter === pill.id;
            return (
              <SacredTabPill
                key={pill.id}
                layoutId="devotee-reflection-tab-pill"
                isActive={isActive}
                onClick={() => setActiveFilter(pill.id)}
                activeBgClassName="border border-kumkum bg-kumkum shadow-[var(--shadow-subtle)]"
                inactiveClassName="border border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                className="min-h-[42px] shrink-0 px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                {pill.label}
              </SacredTabPill>
            );
          })}
        </div>

        {/* Editorial Client Story Plaques (Horizontal Snap Carousel on Mobile) */}
        {filteredReflections.length > 0 ? (
          <div>
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
            >
              {filteredReflections.map((item, idx) => (
                <Reveal
                  key={item.id}
                  delay={(idx % 3) * 0.05}
                  className="w-[82vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                >
                  <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/25 bg-[#FDFBF7]/88 p-6 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]/75 hover:bg-[#FDFBF7] hover:shadow-[var(--shadow-card)] sm:p-8">
                    <article className="flex h-full flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div
                            aria-label="5 out of 5 stars"
                            className="inline-flex items-center gap-0.5 text-[#C59B27]"
                          >
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                              <svg
                                key={starIdx}
                                viewBox="0 0 16 16"
                                fill="currentColor"
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              >
                                <path d="M8 1.5l1.95 4 4.4.65-3.18 3.1.75 4.38L8 11.56l-3.92 2.07.75-4.38-3.18-3.1 4.4-.65L8 1.5Z" />
                              </svg>
                            ))}
                          </div>

                          <span className="inline-flex items-center rounded-full border border-[#E2D6C5] bg-[#F1E8DC] px-2.5 py-0.5 text-[11px] font-medium text-[#1E1B18]">
                            {item.offeringCategory}
                          </span>
                        </div>

                        <blockquote className="mt-3.5 line-clamp-3 font-serif text-base leading-relaxed text-[#1E1B18]/90 sm:text-[17px]">
                          &ldquo;{item.quote}&rdquo;
                        </blockquote>
                      </div>

                      <footer className="border-t border-[#E2D6C5] pt-4">
                        <p className="font-medium text-[#1E1B18]">{item.devoteeName}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C534A]">
                          <CountryFlag
                            code={inferFlagFromCountry(item.country)}
                            className="h-3 w-4.5 shrink-0 rounded-[2px] border border-black/10"
                          />
                          <span>
                            {item.city}, {item.country}
                          </span>
                        </p>
                      </footer>
                    </article>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>

            <MobileCarouselDots
              count={filteredReflections.length}
              activeIndex={activeIndex}
              onSelectIndex={scrollToIndex}
              label="Devotee reflections carousel indicator"
            />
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
              className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/60 bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:bg-parchment hover:text-kumkum sm:w-auto sm:text-sm"
            >
              {isShareOpen ? "× Close Reflection Form" : "+ Share Your Reflection"}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {isShareOpen ? (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReduced ? 0 : 0.25 }}
              >
                <ShareReflectionForm />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
