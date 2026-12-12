"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  MobileCarouselDots,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import {
  BhagwatVyaspeethArtwork,
  KundliChartArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { downloadKathaEventIcs } from "@/lib/calendarIcs";
import { SACRED_COPY } from "@/lib/i18n";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { KathaEvent } from "@/lib/types";

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatKathaDateSpan(startISO: string, endISO: string): string {
  const formatSingle = (iso: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return iso;
    const year = match[1];
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    const monthName = MONTH_ABBR[monthIndex] ?? match[2];
    return `${day} ${monthName} ${year}`;
  };
  if (!endISO || startISO === endISO) {
    return formatSingle(startISO);
  }
  return `${formatSingle(startISO)} – ${formatSingle(endISO)}`;
}

const KATHA_FORMATS = [
  {
    id: "bhagwat-saptah",
    formatBadge: "7-Day Saptah",
    title: "7-Day Bhagwat Saptah",
    description:
      "Complete seven-day sacred narration with Pothi Yatra, daily aarti, devotional kirtan, and Krishna-bhakti wisdom for families & Samaj committees.",
    highlights: [
      "Janmotsav & Govardhan Leela",
      "Rukmini Vivah & Sudama Charitra",
      "Gujarati • Hindi • English",
    ],
  },
  {
    id: "focused-discourses",
    formatBadge: "3–5 Day Series",
    title: "3–5 Day Ram / Shiv Katha",
    description:
      "Inspiring 3 to 5-day Ram Katha, Shiv Mahapuran, or Nani Bai Ro Mayro discourses crafted for mandir mahotsavs and family milestones.",
    highlights: [
      "Shiv Mahapuran & Ram Charit",
      "Nani Bai Ro Mayro & Gita",
      "Weekend & Festival Windows",
    ],
  },
  {
    id: "international-satsang",
    formatBadge: "Global Diaspora",
    title: "Overseas NRI Satsang Tours",
    description:
      "Dedicated spiritual evenings, Bhajan Sandhya, and youth-friendly dharma talks for temples & parivars in the USA, UK, Canada, UAE & Australia.",
    highlights: [
      "Youth & Family Satsang",
      "Bhajan Sandhya & Kirtan",
      "Bilingual Gujarati & English",
    ],
  },
] as const;

function renderFormatEmblem(id: (typeof KATHA_FORMATS)[number]["id"]) {
  switch (id) {
    case "bhagwat-saptah":
      return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C59B27]/50 bg-[#F1E8DC] p-1">
          <BhagwatVyaspeethArtwork className="h-full w-full" />
        </div>
      );
    case "focused-discourses":
      return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/50 bg-[#F1E8DC]">
          <VedicHavanArtwork className="h-9 w-9" />
        </div>
      );
    case "international-satsang":
      return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/50 bg-[#F1E8DC]">
          <KundliChartArtwork className="h-9 w-9" />
        </div>
      );
  }
}

const HOST_CHECKLIST = [
  {
    step: "01",
    title: "Preferred Month",
    detail: "Tentative Hindu Tithi, festival window, or family vacation dates",
  },
  {
    step: "02",
    title: "City & Venue",
    detail: "Mandir hall, Samaj Bhavan, residence lawn, or overseas center",
  },
  {
    step: "03",
    title: "Gathering Size",
    detail: "Expected parivar or Samaj attendance & daily seating plans",
  },
  {
    step: "04",
    title: "Pothi & Samagri Coordination",
    detail: "Vyaspeeth altar, Pothi Yatra, musicians & Gau Seva sankalp",
  },
] as const;

const KATHA_WHATSAPP_URL =
  "https://wa.me/916355580770?text=Radhe%20Radhe%2C%20I%20would%20like%20to%20inquire%20about%20dates%20for%20Shrimad%20Bhagwat%20Katha%20with%20Pujya%20Shree%20Raghu%20Dada.";

function PublishedKathaCard({ event }: { event: KathaEvent }) {
  const isLiveNow = event.status === "live-now";
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#C59B27]/45 bg-ivory p-5 shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27]/80 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
              isLiveNow
                ? "border border-[#9E3B24] bg-[#9E3B24] text-ivory"
                : "border border-[#C59B27]/45 bg-[#F1E8DC] text-kumkum"
            }`}
          >
            {isLiveNow ? (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-ivory"
              />
            ) : null}
            <span>{isLiveNow ? "Live Katha Now" : "Upcoming Katha"}</span>
          </span>
          <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[10px] font-medium text-umber">
            {event.language}
          </span>
        </div>

        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-marigold">
          {event.occasionType}
        </p>
        <h4 className="mt-1 font-display text-xl font-semibold leading-snug text-ink">
          {event.title}
        </h4>

        <dl className="mt-3 space-y-1.5 border-t border-border-subtle pt-3 text-xs text-umber">
          <div className="flex items-start justify-between gap-3">
            <dt className="font-semibold text-ink">Dates:</dt>
            <dd className="text-right tabular-nums">
              {formatKathaDateSpan(event.startDateISO, event.endDateISO)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="font-semibold text-ink">Timing:</dt>
            <dd className="text-right tabular-nums">{event.dailyTimingIST}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="font-semibold text-ink">Venue:</dt>
            <dd className="text-right">
              {event.venueName}, {event.city}, {event.stateOrCountry}
            </dd>
          </div>
          {event.hostCommittee ? (
            <div className="flex items-start justify-between gap-3">
              <dt className="font-semibold text-ink">Host Parivar:</dt>
              <dd className="text-right">{event.hostCommittee}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
        <button
          type="button"
          onClick={() => downloadKathaEventIcs(event)}
          className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/50 bg-parchment px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
        >
          Save Reminder (.ics)
        </button>
        {event.youtubeLiveUrl ? (
          <a
            href={event.youtubeLiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full bg-kumkum px-3.5 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-kumkum-hover"
          >
            <span>Watch on YouTube</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function BhagwatKathaSection() {
  const { locale, kathaEvents } = useAppStore();
  const servicesCopy = SACRED_COPY[locale].servicesPage;

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    KATHA_FORMATS.length
  );

  const upcomingKathas = useMemo(
    () =>
      kathaEvents
        .filter(
          (event) =>
            event.isPublished &&
            (event.status === "live-now" || event.status === "upcoming")
        )
        .sort((a, b) => {
          if (a.status === "live-now" && b.status !== "live-now") return -1;
          if (b.status === "live-now" && a.status !== "live-now") return 1;
          return a.startDateISO.localeCompare(b.startDateISO);
        }),
    [kathaEvents]
  );

  return (
    <section
      id="bhagwat-katha"
      aria-labelledby="bhagwat-katha-heading"
      className="scroll-mt-20 border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Split Header */}
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-bold uppercase tracking-[0.18em] leading-relaxed text-marigold"
            >
              {servicesCopy.track2Heading}
            </p>
            <h2
              id="bhagwat-katha-heading"
              className="mt-2.5 font-display text-3xl font-semibold leading-snug tracking-tight text-ink md:text-4xl"
            >
              Katha Formats &amp; Vyaspeeth Planning
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
              Carrying forward the sacred Katha lineage of{" "}
              <strong className="font-semibold text-ink">
                {ACHARYA_PROFILE.lineage}
              </strong>
              , Pujya Shree Raghu Dada partners with families, temple trusts,
              and Samaj committees across India and abroad.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#C59B27]/40 bg-ivory p-5 shadow-[var(--shadow-subtle)]">
              <p
                lang="sa"
                className="font-serif text-base font-semibold tracking-wide text-kumkum"
              >
                {ACHARYA_PROFILE.mantra}
              </p>
              <div
                aria-hidden="true"
                className="my-3 h-px w-full bg-border-subtle"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-umber">
                  Official Katha Desk:
                </span>
                <a
                  href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
                  className="inline-flex min-h-[44px] items-center font-semibold tabular-nums text-kumkum underline decoration-marigold/60 underline-offset-4 transition-colors hover:text-kumkum-hover"
                >
                  {ACHARYA_PROFILE.kathaContactDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Visual Katha Format Cards (Snap Carousel on Mobile) */}
        <div className="mt-10">
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
          >
            {KATHA_FORMATS.map((format) => (
              <article
                key={format.id}
                className="group flex w-[82vw] max-w-[330px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#C59B27]/35 bg-ivory p-6 shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27]/80 md:w-auto md:max-w-none md:shrink"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-4">
                    {renderFormatEmblem(format.id)}
                    <span className="inline-flex items-center rounded-full border border-[#C59B27]/45 bg-parchment px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-kumkum">
                      {format.formatBadge}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                    {format.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-umber line-clamp-3">
                    {format.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-border-subtle pt-3.5">
                    {format.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs font-medium text-ink/90"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-umber">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-kumkum"
                    />
                    <span>{servicesCopy.inquiryPriceNote}</span>
                  </span>
                  <Link
                    href="/contact?intent=katha"
                    className="text-xs font-semibold text-kumkum hover:underline"
                  >
                    Inquire →
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <MobileCarouselDots
            count={KATHA_FORMATS.length}
            activeIndex={activeIndex}
            onSelectIndex={scrollToIndex}
            label="Katha formats carousel indicator"
          />
        </div>

        {/* 4-Step Host Committee Checklist Plaque */}
        <div className="mt-10 rounded-3xl bg-kumkum p-2.5 text-ivory sm:p-3.5">
          <div className="rounded-2xl border border-marigold/45 p-6 md:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-marigold"
                >
                  4-Step Host Committee Checklist
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-ivory md:text-3xl">
                  Planning a Katha in India or Overseas?
                </h3>
                <p className="mt-2 text-sm text-ivory/80">
                  Keep these four committee details ready when requesting Vyaspeeth
                  dates:
                </p>
                <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {HOST_CHECKLIST.map((item) => (
                    <li
                      key={item.step}
                      className="flex items-start gap-3 rounded-xl border border-ivory/15 bg-ivory/5 p-3.5"
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-marigold/60 bg-ivory/10 font-display text-xs font-semibold tabular-nums text-marigold">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ivory">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ivory/75">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5">
                <Link
                  href="/contact?intent=katha"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ivory bg-ivory px-6 py-3 text-sm font-semibold text-kumkum shadow-sm transition-colors hover:border-marigold hover:bg-parchment"
                >
                  <span>Request Katha Dates</span>
                  <span aria-hidden="true">→</span>
                </Link>

                <a
                  href={KATHA_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-marigold/60 bg-transparent px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
                >
                  <span>WhatsApp Katha Desk</span>
                  <span aria-hidden="true">↗</span>
                </a>

                <Link
                  href="/services/shrimad-bhagwat-katha-satsang-invitation"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-ivory/35 bg-transparent px-5 py-2.5 text-xs font-semibold text-ivory/95 transition-colors hover:border-ivory hover:bg-ivory/10 sm:text-sm"
                >
                  <span>View Offering Details</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Scheduled Kathas Published via /admin */}
        {upcomingKathas.length > 0 ? (
          <div className="mt-12 border-t border-border-subtle pt-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-sindoor"
                >
                  Radhe Radhe • Katha Yatra Calendar
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Upcoming Scheduled Kathas
                </h3>
              </div>
              <Link
                href="/media#katha-schedule"
                className="text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover sm:text-sm"
              >
                Full Katha Archive &amp; Recordings →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {upcomingKathas.map((event) => (
                <PublishedKathaCard key={event.id} event={event} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
