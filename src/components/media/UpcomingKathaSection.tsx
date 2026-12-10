"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { downloadKathaEventIcs } from "@/lib/calendarIcs";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { KathaEventStatus } from "@/lib/types";

const STATUS_SORT_ORDER: Record<KathaEventStatus, number> = {
  "live-now": 0,
  upcoming: 1,
  completed: 2,
};

function formatEventDateRange(startDateISO: string, endDateISO: string): string {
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

export function UpcomingKathaSection() {
  const { kathaEvents } = useAppStore();

  const publishedEvents = useMemo(() => {
    return kathaEvents
      .filter((event) => event.isPublished)
      .sort((a, b) => {
        const rankDiff =
          STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
        if (rankDiff !== 0) return rankDiff;
        if (a.status === "completed") {
          return b.startDateISO.localeCompare(a.startDateISO);
        }
        return a.startDateISO.localeCompare(b.startDateISO);
      });
  }, [kathaEvents]);

  return (
    <section
      id="katha-yatra"
      aria-labelledby="upcoming-katha-heading"
      className="-mt-px border-t border-border-subtle bg-ivory py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            RADHE RADHE • KATHA YATRA
          </p>
          <h2
            id="upcoming-katha-heading"
            className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl"
          >
            Upcoming Shrimad Bhagwat Katha &amp; Sacred Utsav
          </h2>
          <p className="text-sm leading-relaxed text-umber sm:text-base">
            Open sacred entry for devotees in person, with daily live Katha
            broadcasts streamed globally on Pujya Shree Raghu Dada&apos;s
            official YouTube channel.
          </p>
        </div>

        {/* Katha Event Grid */}
        {publishedEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {publishedEvents.map((event) => {
              const isLive = event.status === "live-now";
              const isUpcoming = event.status === "upcoming";
              const statusLabel = isLive
                ? "LIVE ON YOUTUBE"
                : isUpcoming
                  ? "UPCOMING KATHA"
                  : "COMPLETED ARCHIVE";

              const statusClasses = isLive
                ? "border-kumkum bg-kumkum text-ivory"
                : isUpcoming
                  ? "border-marigold/60 bg-parchment text-[#7A5012]"
                  : "border-border-subtle bg-parchment/70 text-umber";

              const youtubeHref =
                event.youtubeLiveUrl?.trim() || ACHARYA_PROFILE.socials.youtube;

              return (
                <article
                  key={event.id}
                  className="bg-[#FAF6F0] border border-border-subtle p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${statusClasses}`}
                      >
                        {isLive ? (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-ivory"
                          />
                        ) : null}
                        <span>{statusLabel}</span>
                      </span>

                      <span className="border border-border-subtle bg-parchment/60 px-2.5 py-0.5 text-[11px] font-medium text-umber">
                        {event.occasionType}
                      </span>

                      <span className="border border-border-subtle bg-parchment/60 px-2.5 py-0.5 text-[11px] font-medium text-ink">
                        {event.language}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                      {event.title}
                    </h3>

                    <dl className="space-y-1.5 border-t border-border-subtle pt-3 text-xs leading-relaxed text-umber sm:text-sm">
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                        <dt className="font-semibold text-ink">Dates:</dt>
                        <dd>
                          {formatEventDateRange(
                            event.startDateISO,
                            event.endDateISO
                          )}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                        <dt className="font-semibold text-ink">
                          Daily Timing:
                        </dt>
                        <dd>{event.dailyTimingIST}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                        <dt className="font-semibold text-ink">Venue:</dt>
                        <dd>
                          {event.venueName} — {event.city},{" "}
                          {event.stateOrCountry}
                        </dd>
                      </div>
                      {event.hostCommittee ? (
                        <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                          <dt className="font-semibold text-ink">
                            Host Parivar:
                          </dt>
                          <dd>{event.hostCommittee}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                    <span className="text-xs font-medium text-umber">
                      Open Devotee Entry • Sacred Satsang
                    </span>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {isLive || isUpcoming ? (
                        <button
                          type="button"
                          onClick={() => downloadKathaEventIcs(event)}
                          className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
                        >
                          Save Reminder (.ics)
                        </button>
                      ) : null}

                      <a
                        href={youtubeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-parchment px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-kumkum hover:text-ivory"
                      >
                        Watch Live on YouTube ↗
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="border border-border-subtle bg-[#FAF6F0] p-6 text-sm text-umber">
            Upcoming Shrimad Bhagwat Katha dates are currently being
            coordinated with host families and temple samitis. Connect with our
            desk below for upcoming schedules or to invite Pujya Shree Raghu Dada.
          </div>
        )}

        {/* Bottom Host Invitation Strip */}
        <div className="bg-[#F3ECE1] border border-border-subtle p-5 md:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              KATHA &amp; SATSANG INVITATIONS
            </p>
            <p className="text-sm font-medium leading-relaxed text-ink sm:text-base">
              Wish to organize a 7-day Shrimad Bhagwat Katha or Satsang in your
              city or overseas community?
            </p>
          </div>

          <Link
            href="/contact?intent=katha"
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-[#611515]"
          >
            Inquire to Host Katha →
          </Link>
        </div>
      </div>
    </section>
  );
}
