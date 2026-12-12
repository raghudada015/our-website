"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import {
  FAQ_CATEGORY_LABELS,
  FAQ_ITEMS,
  type FaqItem,
} from "@/lib/faqData";
import { ACHARYA_PROFILE } from "@/lib/mockData";

type FilterCategory =
  | "all"
  | "nri"
  | "astrology_vastu"
  | "pooja"
  | "katha";

const FILTER_PILLS: ReadonlyArray<{ id: FilterCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "nri", label: "NRI & Timezones" },
  { id: "astrology_vastu", label: "Astrology & Vastu" },
  { id: "pooja", label: "Pooja & E-Pooja" },
  { id: "katha", label: "Bhagwat Katha" },
];

function matchesFaqCategory(item: FaqItem, filter: FilterCategory): boolean {
  switch (filter) {
    case "all":
      return true;
    case "nri":
      return (
        item.id.includes("nri") ||
        `${item.question} ${item.answer}`.toLowerCase().includes("nri") ||
        `${item.question} ${item.answer}`.toLowerCase().includes("timezone")
      );
    case "astrology_vastu":
      return item.category === "astrology" || item.category === "vastu";
    case "pooja":
      return item.category === "pooja";
    case "katha":
      return item.category === "katha";
  }
}

export function DevoteeFaqClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return FAQ_ITEMS.filter((item) => {
      if (!matchesFaqCategory(item, activeCategory)) {
        return false;
      }

      if (!query) return true;

      const haystack = [item.question, item.answer, item.prepTip ?? ""]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [searchQuery, activeCategory]);

  const getPillCount = (filter: FilterCategory) =>
    FAQ_ITEMS.filter((item) => matchesFaqCategory(item, filter)).length;

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-8">
      {/* Search & Category Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-border-subtle bg-parchment/70 p-4 sm:p-5">
        <div className="relative">
          <label htmlFor="faq-search-input" className="sr-only">
            Search questions and preparation tips
          </label>
          <input
            id="faq-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search birth details, NRI timezones, Vastu floor plans, Live E-Pooja, or Katha..."
            className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-ivory py-2.5 pl-4 pr-12 text-base text-ink placeholder:text-umber/65 focus:border-kumkum focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-lg font-semibold text-umber hover:text-kumkum"
            >
              ×
            </button>
          ) : null}
        </div>

        <div className="-mx-4 overflow-x-auto px-4 pr-8 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
          <div
            role="group"
            aria-label="Filter FAQs by topic"
            className="inline-flex min-w-full flex-nowrap items-center gap-2 pb-1 sm:flex-wrap"
          >
            {FILTER_PILLS.map((pill) => {
              const active = activeCategory === pill.id;
              return (
                <SacredTabPill
                  key={pill.id}
                  layoutId="faq-category-pill"
                  role="button"
                  isActive={active}
                  onClick={() => setActiveCategory(pill.id)}
                  activeBgClassName="border border-kumkum bg-kumkum shadow-xs"
                  inactiveClassName="border border-[#C59B27]/35 bg-ivory text-umber hover:border-marigold hover:text-ink"
                  activeTextClassName="text-ivory"
                  className="min-h-[42px] shrink-0 px-4 py-1.5 text-xs font-semibold sm:text-sm"
                >
                  <span className="whitespace-nowrap">{pill.label}</span>
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? "bg-ivory/20 text-ivory"
                        : "bg-parchment text-umber"
                    }`}
                  >
                    {getPillCount(pill.id)}
                  </span>
                </SacredTabPill>
              );
            })}
          </div>
        </div>
      </div>

      {/* Accessible Editorial Accordion */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-ivory p-8 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No matching questions found
          </p>
          <p className="mt-1.5 text-sm text-umber">
            Clear your search or switch topics, or message our WhatsApp Desk
            directly at {ACHARYA_PROFILE.kathaContactDisplay}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("all");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-6 text-sm font-semibold text-ivory"
          >
            Reset Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-ivory">
          {filteredItems.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div key={item.id} className="px-5 py-2 sm:px-7">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="flex min-h-[52px] w-full items-start justify-between gap-4 py-4 text-left"
                >
                  <div className="space-y-1">
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                      {FAQ_CATEGORY_LABELS[item.category]}
                    </span>
                    <h2 className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                      {item.question}
                    </h2>
                  </div>

                  <span
                    aria-hidden="true"
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-parchment text-lg font-semibold leading-none text-kumkum"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="space-y-4 pb-5 pt-1"
                  >
                    <p className="text-base leading-relaxed text-umber">
                      {item.answer}
                    </p>

                    {item.prepTip ? (
                      <div className="rounded-xl border border-border-subtle bg-parchment p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                          Preparation Tip
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink">
                          {item.prepTip}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Dual-Track Action Card */}
      <section
        aria-labelledby="faq-next-steps-heading"
        className="rounded-2xl border border-border-subtle bg-parchment p-6 md:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
              Ready When You Are
            </p>
            <h2
              id="faq-next-steps-heading"
              className="mt-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl"
            >
              Choose Your Consultation or Sacred Inquiry Track
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-umber">
              Astrology &amp; Vastu consultations use instant fixed-slot booking
              in your timezone, while Poojas and Bhagwat Kathas begin with a
              direct conversation with our Seva Desk.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-6">
            <Link
              href="/book"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
            >
              <span>Book Astrology or Vastu Slot</span>
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href="/contact"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum/45 bg-ivory px-6 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment"
            >
              <span>Inquire for Pooja or Bhagwat Katha</span>
              <span aria-hidden="true">→</span>
            </Link>

            <a
              href={ACHARYA_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center text-xs font-medium text-umber underline decoration-marigold/60 underline-offset-4 transition-colors hover:text-kumkum sm:text-sm"
            >
              Questions? Message WhatsApp Desk ({ACHARYA_PROFILE.kathaContactDisplay}) ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
