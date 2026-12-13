"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { downloadKathaEventIcs } from "@/lib/calendarIcs";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  formatKathaDateSpan,
  getPublicActiveKathaEvents,
} from "@/lib/mediaHelpers";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { KathaEvent } from "@/lib/types";

const KATHA_CHIPS = [
  {
    id: "pothi",
    label: "Pothi Yatra & Sangeet",
    icon: (
      <svg
        viewBox="0 0 18 18"
        fill="none"
        className="h-4 w-4 shrink-0 text-[#F0D278]"
        aria-hidden="true"
      >
        <path
          d="M3 5A1.2 1.2 0 0 1 4.2 3.8H8.4C8.8 3.8 9 4 9 4.4V14.2A1.2 1.2 0 0 0 7.8 13H3V5ZM15 5A1.2 1.2 0 0 0 13.8 3.8H9.6C9.2 3.8 9 4 9 4.4V14.2A1.2 1.2 0 0 1 10.2 13H15V5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "langs",
    label: "Gujarati • Hindi • English",
    icon: (
      <svg
        viewBox="0 0 18 18"
        fill="none"
        className="h-4 w-4 shrink-0 text-[#F0D278]"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="6.75" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M9 2.25C10.8 4.2 11.7 6.45 11.7 9C11.7 11.55 10.8 13.8 9 15.75M2.5 9H15.5"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    ),
  },
  {
    id: "satsang",
    label: "Youth & Elder Satsang",
    icon: (
      <svg
        viewBox="0 0 18 18"
        fill="none"
        className="h-4 w-4 shrink-0 text-[#F0D278]"
        aria-hidden="true"
      >
        <path
          d="M9 2.5L10.7 7L15.2 7.4L11.8 10.4L12.8 14.8L9 12.4L5.2 14.8L6.2 10.4L2.8 7.4L7.3 7L9 2.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const;

const KATHA_WHATSAPP_URL =
  "https://wa.me/916355580770?text=Radhe%20Radhe%2C%20I%20would%20like%20to%20inquire%20about%20dates%20for%20Shrimad%20Bhagwat%20Katha%20with%20Pujya%20Shree%20Raghu%20Dada.";

function PublishedKathaCard({ event }: { event: KathaEvent }) {
  const isLiveNow = event.status === "live-now";
  return (
    <article className="temple-card-ivory gold-shimmer-border flex flex-col justify-between rounded-2xl p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
              isLiveNow
                ? "border border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0]"
                : "border border-[#C59B27]/45 bg-[#FAF6F0] text-[#9E3B24]"
            }`}
          >
            <span>{isLiveNow ? "Live Katha Now" : "Upcoming Katha"}</span>
          </span>
          <span className="rounded-full border border-[#C59B27]/35 bg-[#FAF6F0] px-2.5 py-0.5 text-[10px] font-medium text-[#5C534A]">
            {event.language}
          </span>
        </div>

        <h4 className="mt-3 font-display text-xl font-semibold leading-snug text-[#1E1B18]">
          {event.title}
        </h4>

        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9E3B24]">
          {event.occasionType}
        </p>

        <div className="mt-2.5 space-y-1 text-xs font-medium text-[#5C534A]">
          <p className="text-[#1E1B18]">
            {event.venueName} • {event.city}, {event.stateOrCountry}
          </p>
          <p className="tabular-sacred">
            {formatKathaDateSpan(event.startDateISO, event.endDateISO)} •{" "}
            {event.dailyTimingIST}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[#E2D6C5] pt-3.5">
        <button
          type="button"
          onClick={() => downloadKathaEventIcs(event)}
          className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
        >
          Save (.ics)
        </button>
        {event.youtubeLiveUrl ? (
          <a
            href={event.youtubeLiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full bg-[#9E3B24] px-3 py-1.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
          >
            <span>YouTube Live</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function BhagwatKathaSection() {
  const { services, kathaEvents } = useAppStore();

  const activeKathaServices = useMemo(
    () =>
      services
        .filter((s) => s.isActive && s.category === "bhagwat_katha")
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const primaryKathaService = activeKathaServices[0] ?? null;

  const upcomingKathas = useMemo(
    () => getPublicActiveKathaEvents(kathaEvents),
    [kathaEvents]
  );

  return (
    <section
      id="bhagwat-katha"
      aria-labelledby="bhagwat-katha-heading"
      className="scroll-mt-32"
    >
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        className="py-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Monumental Full-Width Visual Split Banner */}
          <div className="temple-card-dark gold-shimmer-border overflow-hidden rounded-3xl p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
              {/* Left 50%: Vyaspeeth Photography */}
              <div className="relative lg:col-span-6">
                <EditorialPhotoFrame
                  src={MEDIA_ASSETS.galleryKathaStage.src}
                  alt={MEDIA_ASSETS.galleryKathaStage.alt}
                  aspect="4/3"
                  variant="framed"
                  eyebrow={MEDIA_ASSETS.galleryKathaStage.eyebrow}
                  fallbackTitle={MEDIA_ASSETS.galleryKathaStage.fallbackTitle}
                  fallbackSubtitle={
                    MEDIA_ASSETS.galleryKathaStage.fallbackSubtitle
                  }
                  sizes="(max-width: 1024px) 100vw, 48vw"
                />
                <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center rounded-full border border-[#F0D278]/65 bg-[#120A07]/85 px-3 py-1 font-ceremonial-eyebrow text-[10px] font-bold text-[#F0D278] backdrop-blur-md">
                  7-Day Saptah • India &amp; Global Tours
                </span>
              </div>

              {/* Right 50%: Ultra-Scannable Vyaspeeth Details */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                  Shrimad Bhagwat Vyaspeeth • Yuvakathakar
                </p>

                <h2
                  id="bhagwat-katha-heading"
                  className="mt-2 font-display text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-4xl lg:text-[2.6rem]"
                >
                  {primaryKathaService?.title || "Shreemad Bhagwat Katha"}
                </h2>

                <p className="mt-2 text-sm text-[#D8CBB8] sm:text-base">
                  {primaryKathaService?.shortDescription ||
                    `${ACHARYA_PROFILE.lineage} — uniting elders and youth across India & global Samaj committees.`}
                </p>

                {/* 3 Icon Chips */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {(primaryKathaService?.highlights?.length
                    ? primaryKathaService.highlights.slice(0, 3)
                    : KATHA_CHIPS.map((c) => c.label)
                  ).map((label, idx) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/45 bg-[#120A07]/80 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0]"
                    >
                      {KATHA_CHIPS[idx % KATHA_CHIPS.length].icon}
                      <span>{label}</span>
                    </span>
                  ))}
                </div>

                {/* Dates & Dakshina Micro-Note */}
                <p className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-[#C59B27]/35 bg-[#281712] px-3.5 py-1.5 text-xs font-medium text-[#E8C973]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#F0D278]"
                  />
                  <span>
                    {primaryKathaService?.pricingLabel ||
                      "7-Day Saptah • India & Global Tours • Dates via Desk Call"}
                  </span>
                </p>

                {activeKathaServices.length > 1 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeKathaServices.map((item) => (
                      <Link
                        key={item.id}
                        href={`/contact?intent=katha&service=${encodeURIComponent(item.slug)}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#F0D278]/45 bg-[#281712] px-3 py-1 text-xs font-semibold text-[#F0D278] hover:border-[#F0D278]"
                      >
                        <span>{item.title}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    ))}
                  </div>
                ) : null}

                {/* Dual Action CTAs */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={
                      primaryKathaService
                        ? `/contact?intent=katha&service=${encodeURIComponent(primaryKathaService.slug)}`
                        : "/contact?intent=katha"
                    }
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
                  >
                    <span>Request Katha Dates</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  <a
                    href={KATHA_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/55 bg-[#120A07]/85 px-6 py-3 text-sm font-semibold tabular-sacred text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:bg-[#281712]"
                  >
                    <SocialBrandIcon
                      platform="whatsapp"
                      className="h-4 w-4 shrink-0"
                    />
                    <span>
                      WhatsApp Desk ({ACHARYA_PROFILE.kathaContactDisplay})
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Scheduled Kathas Published via /admin */}
          {upcomingKathas.length > 0 ? (
            <div className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-ceremonial-eyebrow text-[11px] font-bold text-[#9E3B24]">
                    Katha Yatra Calendar
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#1E1B18] sm:text-3xl">
                    Upcoming Scheduled Kathas
                  </h3>
                </div>
                <Link
                  href="/media"
                  className="text-xs font-semibold text-[#9E3B24] underline decoration-[#C59B27]/60 underline-offset-4 hover:text-[#1E1B18] sm:text-sm"
                >
                  Full Katha Archive →
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingKathas.map((event) => (
                  <PublishedKathaCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </EditorialBackground>
    </section>
  );
}
