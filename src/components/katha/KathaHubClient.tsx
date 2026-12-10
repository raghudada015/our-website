"use client";

import Link from "next/link";
import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SACRED_COPY } from "@/lib/i18n";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { KathaEventStatus } from "@/lib/types";

type KathaFilterTab = "upcoming_live" | "completed";

const HOST_GUIDE_PLAQUES = [
  {
    step: "01 • Auspicious Tithi & Sankalpa",
    title: "Sacred Calendar & Milestone Alignment",
    detail:
      "Choosing auspicious Hindu calendar dates across Shravan, Bhadrapad, Kartik, Margashirsha, or family Pitru and temple Utsav milestones directly with Pujya Shree Raghu Dada's desk.",
  },
  {
    step: "02 • Vyaspeeth & Sangeet Mandali",
    title: "Mandap, Sound & Pothi Yatra",
    detail:
      "Thoughtful guidance on sacred Vyaspeeth setup, clear devotional sound acoustics, Bhajan Sangeet accompaniment, and Pothi Yatra traditions in India or overseas.",
  },
  {
    step: "03 • Global Live Telecast Support",
    title: "Multi-Timezone Family Participation",
    detail:
      "Coordinating multi-day YouTube live telecasts so extended family members and community elders across timezones can join daily Katha sessions and Aarti.",
  },
] as const;

function formatYatraDateRange(startDateISO: string, endDateISO: string): string {
  try {
    const startLabel = formatReadableDateInTimezone(
      istDateTimeToUtc(startDateISO, "12:00"),
      ANCHOR_TIMEZONE
    );
    if (!endDateISO || startDateISO === endDateISO) return startLabel;
    const endLabel = formatReadableDateInTimezone(
      istDateTimeToUtc(endDateISO, "12:00"),
      ANCHOR_TIMEZONE
    );
    return `${startLabel} – ${endLabel}`;
  } catch {
    return endDateISO && endDateISO !== startDateISO
      ? `${startDateISO} – ${endDateISO}`
      : startDateISO;
  }
}

function getStatusBadgeInfo(status: KathaEventStatus): {
  label: string;
  classes: string;
} {
  if (status === "live-now") {
    return {
      label: "LIVE SATSANG",
      classes: "border-[#7A1C1C] bg-[#7A1C1C] text-[#FAF6F0]",
    };
  }
  if (status === "upcoming") {
    return {
      label: "UPCOMING YATRA",
      classes: "border-[#C88A2B] bg-[#FAF6F0] text-[#7A1C1C]",
    };
  }
  return {
    label: "COMPLETED",
    classes: "border-border-subtle bg-parchment text-umber",
  };
}

const KATHA_WHATSAPP_URL = `${ACHARYA_PROFILE.whatsappUrl}?text=${encodeURIComponent(
  "Radhe Radhe! I would like to connect with Pujya Shree Raghu Dada's Katha Desk regarding hosting a Shrimad Bhagwat Katha / Sacred Utsav."
)}`;

export function KathaHubClient() {
  const { kathaEvents, devoteeReflections, locale } = useAppStore();
  const [activeTab, setActiveTab] = useState<KathaFilterTab>("upcoming_live");

  const copy = SACRED_COPY[locale];

  const publishedEvents = kathaEvents.filter((item) => item.isPublished);

  const filteredEvents = publishedEvents
    .filter((item) =>
      activeTab === "completed"
        ? item.status === "completed"
        : item.status === "upcoming" || item.status === "live-now"
    )
    .sort((a, b) => {
      if (activeTab === "completed") {
        return b.startDateISO.localeCompare(a.startDateISO);
      }
      if (a.status !== b.status) {
        return a.status === "live-now" ? -1 : 1;
      }
      return a.startDateISO.localeCompare(b.startDateISO);
    });

  const kathaSpecificReflections = devoteeReflections.filter(
    (item) =>
      item.isPublished && item.offeringCategory === "Shrimad Bhagwat Katha"
  );

  const displayedReflections =
    kathaSpecificReflections.length >= 2
      ? kathaSpecificReflections
      : [
          ...kathaSpecificReflections,
          ...devoteeReflections.filter(
            (item) =>
              item.isPublished &&
              item.offeringCategory !== "Shrimad Bhagwat Katha"
          ),
        ].slice(0, 3);

  return (
    <main className="flex-1 bg-ivory">
      {/* Editorial Hero Banner */}
      <section
        aria-labelledby="katha-hero-heading"
        className="border-b border-border-subtle bg-[#F3ECE1] py-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] leading-relaxed text-[#C88A2B]">
              RADHE RADHE • SHRIMAD BHAGWAT VYASPEETH
            </p>
            <h1
              id="katha-hero-heading"
              className="font-display text-3xl font-semibold leading-snug tracking-tight text-ink md:text-5xl"
            >
              Shrimad Bhagwat Katha &amp; Sacred Utsav Yatra
            </h1>
            <p className="text-sm font-medium text-[#7A1C1C] sm:text-base">
              {copy.hero.lineageNote} • {copy.nav.katha}
            </p>
            <p className="text-base leading-relaxed text-umber md:text-lg">
              Continuing his father&apos;s timeless Vyaspeeth parampara, Pujya
              Shree Raghu Dada shares serene, youth-engaging Shrimad Bhagwat
              Saptah, Shri Ram Katha, and Nani Bai Ro Mayro discourses for host
              families, Samaj mandirs, and global NRI communities. Every Katha
              is arranged personally with our desk—never commercialized with
              online ticket tiers.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/contact?intent=katha"
                className="inline-flex min-h-[48px] items-center justify-center border border-[#7A1C1C] bg-[#7A1C1C] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#611515]"
              >
                Invite for Katha / Utsav →
              </Link>
              <a
                href={KATHA_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center border border-border-strong bg-[#FAF6F0] px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-[#C88A2B] hover:text-[#7A1C1C]"
              >
                Connect with Katha Desk on WhatsApp ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Live & Upcoming Vyaspeeth Schedule Section */}
      <section
        aria-labelledby="vyaspeeth-schedule-heading"
        className="border-b border-border-subtle bg-ivory py-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C88A2B]">
                VYASPEETH CALENDAR • OPEN FOR DEVOTEES
              </p>
              <h2
                id="vyaspeeth-schedule-heading"
                className="mt-1.5 font-display text-2xl font-semibold text-ink md:text-4xl"
              >
                Live &amp; Upcoming Vyaspeeth Schedule
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter Katha Yatra status"
              className="inline-flex border border-border-subtle bg-[#F3ECE1] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "upcoming_live"}
                onClick={() => setActiveTab("upcoming_live")}
                className={`min-h-[44px] px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === "upcoming_live"
                    ? "bg-[#7A1C1C] text-[#FAF6F0]"
                    : "text-ink hover:text-[#7A1C1C]"
                }`}
              >
                Upcoming &amp; Live
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "completed"}
                onClick={() => setActiveTab("completed")}
                className={`min-h-[44px] px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === "completed"
                    ? "bg-[#7A1C1C] text-[#FAF6F0]"
                    : "text-ink hover:text-[#7A1C1C]"
                }`}
              >
                Completed Yatras
              </button>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="border border-border-subtle bg-[#F3ECE1]/60 p-6 text-sm text-umber">
              {activeTab === "upcoming_live"
                ? "Upcoming Vyaspeeth Katha dates are currently being finalized with host committees. Connect via WhatsApp or the inquiry form to invite Pujya Shree Raghu Dada."
                : "No archived completed Yatras listed yet."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredEvents.map((event) => {
                const badge = getStatusBadgeInfo(event.status);
                const hasStreamLink =
                  typeof event.youtubeLiveUrl === "string" &&
                  event.youtubeLiveUrl.trim().startsWith("https://");

                return (
                  <article
                    key={event.id}
                    className="flex flex-col justify-between gap-5 border border-border-subtle bg-[#F3ECE1]/65 p-6"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                        <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-umber">
                          {event.occasionType}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-semibold leading-snug text-ink">
                        {event.title}
                      </h3>

                      <dl className="space-y-1.5 border-t border-border-subtle pt-3 text-sm">
                        <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                          <dt className="text-umber">Dates</dt>
                          <dd className="font-semibold text-ink sm:text-right">
                            {formatYatraDateRange(
                              event.startDateISO,
                              event.endDateISO
                            )}
                          </dd>
                        </div>
                        <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                          <dt className="text-umber">Daily Timing (IST)</dt>
                          <dd className="font-medium text-ink sm:text-right">
                            {event.dailyTimingIST}
                          </dd>
                        </div>
                        <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                          <dt className="text-umber">Venue &amp; City</dt>
                          <dd className="font-medium text-ink sm:text-right">
                            {event.venueName} — {event.city},{" "}
                            {event.stateOrCountry}
                          </dd>
                        </div>
                        {event.hostCommittee ? (
                          <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                            <dt className="text-umber">Host</dt>
                            <dd className="font-medium text-ink sm:text-right">
                              {event.hostCommittee}
                            </dd>
                          </div>
                        ) : null}
                      </dl>
                    </div>

                    <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-4 sm:flex-row">
                      {hasStreamLink ? (
                        <a
                          href={event.youtubeLiveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-[#7A1C1C] bg-[#7A1C1C] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#611515] sm:text-sm"
                        >
                          Watch Live / Highlights ↗
                        </a>
                      ) : null}

                      <Link
                        href={`/contact?intent=katha&service=${encodeURIComponent(
                          event.title
                        )}`}
                        className={`inline-flex min-h-[44px] flex-1 items-center justify-center border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                          hasStreamLink
                            ? "border-border-strong bg-[#FAF6F0] text-ink hover:border-[#C88A2B] hover:text-[#7A1C1C]"
                            : "border-[#7A1C1C] bg-[#FAF6F0] text-[#7A1C1C] hover:bg-[#7A1C1C] hover:text-[#FAF6F0]"
                        }`}
                      >
                        Inquire About This Yatra →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Host Family & Temple Committee Arrangement Guide */}
      <section
        aria-labelledby="host-committee-guide-heading"
        className="border-b border-border-subtle bg-[#F3ECE1]/65 py-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C88A2B]">
              FOR HOST FAMILIES &amp; TEMPLE COMMITTEES
            </p>
            <h2
              id="host-committee-guide-heading"
              className="mt-1.5 font-display text-2xl font-semibold text-ink md:text-4xl"
            >
              How Sacred Katha Coordination Works
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOST_GUIDE_PLAQUES.map((plaque) => (
              <div
                key={plaque.step}
                className="space-y-2.5 border border-border-subtle bg-[#FAF6F0] p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C88A2B]">
                  {plaque.step}
                </p>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {plaque.title}
                </h3>
                <p className="text-sm leading-relaxed text-umber">
                  {plaque.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Katha Devotee Reflections Strip */}
      {displayedReflections.length > 0 ? (
        <section
          aria-labelledby="katha-reflections-heading"
          className="bg-ivory py-12 md:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C88A2B]">
                FAMILY &amp; SAMAJ BLESSINGS
              </p>
              <h2
                id="katha-reflections-heading"
                className="mt-1.5 font-display text-2xl font-semibold text-ink md:text-3xl"
              >
                Words from Katha Hosts &amp; Devotees
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {displayedReflections.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 border border-border-subtle bg-[#F3ECE1]/55 p-6"
                >
                  <div>
                    <span className="inline-flex border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-ink">
                      {item.offeringCategory}
                    </span>
                    <blockquote className="mt-3 text-sm leading-relaxed text-ink/90 sm:text-base">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <footer className="border-t border-border-subtle pt-3">
                    <p className="text-sm font-semibold text-ink">
                      {item.devoteeName}
                    </p>
                    <p className="text-xs text-umber">
                      {item.city}, {item.country}
                    </p>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
