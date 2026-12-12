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
import { SacredStarRatingDisplay } from "@/components/ui/SacredStarRating";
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
  if (
    lower.includes("usa") ||
    lower.includes("united states") ||
    lower.includes("america")
  )
    return "US";
  if (
    lower.includes("uk") ||
    lower.includes("united kingdom") ||
    lower.includes("england")
  )
    return "UK";
  if (lower.includes("canada")) return "CA";
  if (lower.includes("australia")) return "AU";
  if (
    lower.includes("uae") ||
    lower.includes("dubai") ||
    lower.includes("emirates")
  )
    return "AE";
  return "IN";
}

type ReflectionFilter =
  | "all"
  | "India"
  | "Global / NRI"
  | "consultations"
  | "pooja-katha";

const FILTER_PILLS: ReadonlyArray<{ id: ReflectionFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "India", label: "India" },
  { id: "Global / NRI", label: "Global / NRI" },
  { id: "consultations", label: "Consultations" },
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
      if (activeFilter === "consultations") {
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
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          {/* Editorial Section Header + Google Verified Proof Card */}
          <Reveal>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
                  Radhe Radhe • Devotee Reflections
                </p>
                <h2
                  id="devotee-blessings-heading"
                  className="text-sacred-gradient font-display text-3xl font-semibold leading-tight md:text-4xl"
                >
                  Trusted Across India &amp; Worldwide
                </h2>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#C59B27]/40 bg-[#FAF6F0]/95 px-4 py-3 shadow-[var(--shadow-subtle)] lg:shrink-0">
                <div>
                  <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                    Google Profile
                  </p>
                  <p className="text-xs font-medium text-[#5C534A]">
                    Verified Devotee Reviews
                  </p>
                </div>
                <a
                  href={ACHARYA_PROFILE.socials.googleProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#F2E9DC] px-3.5 py-1.5 text-xs font-semibold text-[#9E3B24] transition-colors hover:border-[#C59B27]"
                >
                  <SocialBrandIcon
                    platform="google"
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>View Reviews</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Compact Horizontally Scrollable Filter Tabs */}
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
                  onClick={() => {
                    setActiveFilter(pill.id);
                    if (trackRef.current) trackRef.current.scrollLeft = 0;
                    scrollToIndex(0);
                  }}
                  activeBgClassName="border border-kumkum bg-kumkum shadow-[var(--shadow-subtle)]"
                  inactiveClassName="border border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                  className="min-h-[42px] shrink-0 px-4 py-1.5 text-xs font-semibold sm:text-sm"
                >
                  {pill.label}
                </SacredTabPill>
              );
            })}
          </div>

          {/* Swipeable Verified Devotee Cards (Horizontal Snap Carousel on Mobile) */}
          {filteredReflections.length > 0 ? (
            <div>
              <div
                ref={trackRef}
                onScroll={onScroll}
                className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
              >
                {filteredReflections.map((item, idx) => {
                  const flagCode = inferFlagFromCountry(item.country);
                  return (
                    <Reveal
                      key={item.id}
                      delay={(idx % 3) * 0.05}
                      className="w-[84vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                    >
                      <SpotlightCard className="temple-card-ivory gold-shimmer-border h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] sm:p-7">
                        <article className="flex h-full flex-col justify-between gap-5">
                          <div>
                            {/* Top Row: Gold Star Rating + Offering Chip */}
                            <div className="flex items-center justify-between gap-2">
                              <SacredStarRatingDisplay rating={item.rating} />

                              <span className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/40 bg-[#FAF6F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#9E3B24]">
                                {item.offeringCategory}
                              </span>
                            </div>

                            {/* Bold 3-Line Editorial Quote */}
                            <blockquote className="mt-4 line-clamp-3 font-display text-xl font-semibold leading-snug text-[#1E1B18] sm:text-[21px]">
                              &ldquo;{item.quote}&rdquo;
                            </blockquote>
                          </div>

                          {/* Devotee Identity & Crisp Country Flag Badge */}
                          <footer className="flex items-center justify-between gap-3 border-t border-[#E2D6C5] pt-4">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#1E1B18]">
                                {item.devoteeName}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#5C534A]">
                                {item.city}, {item.country}
                              </p>
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#1E1B18]">
                              <CountryFlag
                                code={flagCode}
                                className="h-3 w-4 shrink-0 rounded-[2px] border border-black/10"
                              />
                              <span>{flagCode}</span>
                            </span>
                          </footer>
                        </article>
                      </SpotlightCard>
                    </Reveal>
                  );
                })}
              </div>

              <MobileCarouselDots
                count={filteredReflections.length}
                activeIndex={activeIndex}
                onSelectIndex={scrollToIndex}
                label="Devotee reflections carousel indicator"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-border-subtle bg-[#FAF6F0] p-6 text-sm text-umber">
              No published reflections match this filter yet. Select{" "}
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className="font-semibold text-kumkum underline underline-offset-4"
              >
                All
              </button>{" "}
              to view all devotee notes.
            </div>
          )}

          {/* Share Your Reflection Bar */}
          <div className="space-y-5 border-t border-border-subtle pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-[#5C534A]">
                Have you consulted Pujya Shree Raghu Dada or hosted a sacred
                ceremony with your family?
              </p>
              <button
                type="button"
                aria-expanded={isShareOpen}
                onClick={() => setIsShareOpen((prev) => !prev)}
                className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/65 bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-ink shadow-[var(--shadow-subtle)] transition-colors hover:border-kumkum hover:bg-parchment hover:text-kumkum sm:w-auto sm:text-sm"
              >
                {isShareOpen
                  ? "× Close Reflection Form"
                  : "+ Share Your Reflection"}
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
