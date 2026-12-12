"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
} from "@/components/ui/SacredIllustrations";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
  isFixedSlotService,
} from "@/lib/currency";
import { SACRED_COPY } from "@/lib/i18n";
import { generateSlotsForDate } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  getTimezoneShortCode,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { Service } from "@/lib/types";

function renderConsultationArtwork(service: Service) {
  if (service.category === "muhurat_vastu" || service.slug.includes("vastu")) {
    return <VastuMandalaArtwork className="h-9 w-9" />;
  }
  if (service.slug.includes("marriage") || service.slug.includes("milan")) {
    return <MarriageMilanArtwork className="h-9 w-9" />;
  }
  if (service.slug.includes("palm") || service.slug.includes("hastrekha")) {
    return <HastrekhaPalmArtwork className="h-9 w-9" />;
  }
  return <KundliChartArtwork className="h-9 w-9" />;
}

function SacredCheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className="mt-0.5 h-4 w-4 shrink-0 text-[#9E3B24]"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.75" stroke="#C59B27" strokeWidth="1.2" />
      <path
        d="M5.2 8.2L7.1 10.1L10.9 6.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatShortClock(utcIso: string, tz: string): string {
  const d = new Date(utcIso);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(d)
    .replace(/\s+/g, " ")
    .trim();
  const code = getTimezoneShortCode(tz, d);
  return `${time} ${code}`;
}

function getDeliveryLabel(service: Service): string {
  const hasOnline = service.deliveryModes.some(
    (mode) => mode === "online_video" || mode === "online_audio"
  );
  const hasResidence = service.deliveryModes.includes("in_person_residence");
  const hasTemple = service.deliveryModes.includes("in_person_temple");

  if (hasOnline && hasResidence) return "Online Video / On-Site";
  if (hasOnline && hasTemple) return "Online Video / In-Person";
  if (hasOnline) return "Online Video";
  return "In-Person";
}

export type AstrologyVastuFilter = "all" | "astrology" | "vastu";

export function AstrologyVastuCatalog({
  categoryFilter = "all",
}: {
  categoryFilter?: AstrologyVastuFilter;
}) {
  const [playingYagya, setPlayingYagya] = useState(false);

  useEffect(() => {
    if (!playingYagya) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlayingYagya(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playingYagya]);

  const {
    services,
    preferredCurrency,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    locale,
  } = useAppStore();
  const { timeZone, clientSessionTimestamp } = usePreferences();
  const servicesCopy = SACRED_COPY[locale].servicesPage;

  const consultationServices = useMemo(
    () =>
      services
        .filter((service) => {
          if (!service.isActive || !isFixedSlotService(service)) return false;
          if (categoryFilter === "astrology") {
            return service.category === "vedic_astrology";
          }
          if (categoryFilter === "vastu") {
            return service.category === "muhurat_vastu";
          }
          return true;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categoryFilter, services]
  );

  const nextOpenSlotByServiceId = useMemo(() => {
    const map = new Map<string, string>();
    const nowDate = clientSessionTimestamp
      ? new Date(clientSessionTimestamp)
      : new Date("2026-12-10T04:00:00Z");
    const todayIstISO = formatDateISOInTimezone(nowDate, ANCHOR_TIMEZONE);
    const baseMiddayMs = istDateTimeToUtc(todayIstISO, "12:00").getTime();

    for (const service of consultationServices) {
      let foundLabel: string | null = null;

      for (let dayOffset = 0; dayOffset < 14; dayOffset += 1) {
        const candidateDateISO = formatDateISOInTimezone(
          new Date(baseMiddayMs + dayOffset * 86_400_000),
          ANCHOR_TIMEZONE
        );

        const daySlots = generateSlotsForDate({
          dateISO: candidateDateISO,
          service,
          visitorTimeZone: timeZone,
          availabilityRules,
          overrides,
          blockedRanges,
          existingBookings: bookings,
          bufferMinutes: service.bufferAfterMinutes ?? 15,
          now: nowDate,
        });

        const firstOpen = daySlots.slots.find((slot) => slot.isAvailable);
        if (firstOpen) {
          const istStart = formatShortClock(
            firstOpen.startTimeUtc,
            ANCHOR_TIMEZONE
          );
          if (firstOpen.isSameZone) {
            foundLabel = `Next Open Slot: ${firstOpen.istDateLabel ?? firstOpen.anchorDate} • ${istStart}`;
          } else {
            const visitorStart = formatShortClock(
              firstOpen.startTimeUtc,
              timeZone
            );
            foundLabel = `Next Open Slot: ${firstOpen.visitorDateLabel ?? firstOpen.clientDate} • ${visitorStart} (${istStart})`;
          }
          break;
        }
      }

      map.set(
        service.id,
        foundLabel ?? "Next Open Slot: View calendar for upcoming dates"
      );
    }

    return map;
  }, [
    consultationServices,
    clientSessionTimestamp,
    timeZone,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
  ]);

  const alternateCurrency = preferredCurrency === "INR" ? "USD" : "INR";

  return (
    <section
      id="astrology-vastu"
      aria-labelledby="astrology-vastu-heading"
      className="-mt-px scroll-mt-20 border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header Row */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] leading-relaxed text-marigold">
            {servicesCopy.track1Heading}
          </p>
          <h2
            id="astrology-vastu-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-snug tracking-tight text-ink md:text-4xl"
          >
            {categoryFilter === "astrology"
              ? "Vedic Astrology, Kundli Milan & Palmistry"
              : categoryFilter === "vastu"
                ? "Vastu Shastra & Auspicious Muhurat Guidance"
                : "Vedic Astrology & Vastu Shastra Consultations"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
            Private 1-on-1 sessions via Zoom / WhatsApp Video or in person,
            conducted fluently in English, Gujarati, or Hindi.
          </p>
        </div>

        {/* Detailed Consultation Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {consultationServices.map((service) => {
            const categoryTag =
              service.category === "muhurat_vastu"
                ? "Vastu Shastra"
                : "Astrology";
            const priceFormatted = formatServicePriceLabel(
              service,
              preferredCurrency
            );
            const nextSlotLabel = nextOpenSlotByServiceId.get(service.id);
            const sessionLabel = getConsultationSessionLabel(
              service,
              preferredCurrency
            );
            const altPrice = formatServicePriceLabel(service, alternateCurrency);
            const checklistItems = service.highlights.slice(0, 3);

            return (
              <article
                key={service.id}
                className="group relative flex flex-col rounded-2xl border border-[#C59B27]/35 bg-ivory p-6 shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27]/80 hover:shadow-[var(--shadow-card)] md:p-7"
              >
                {/* Top marigold hairline accent */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-[2px] rounded-full bg-marigold opacity-0 transition-opacity group-hover:opacity-100"
                />

                {/* Card Header: Sacred Emblem + Badges + Live Price */}
                <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#F1E8DC]">
                      {renderConsultationArtwork(service)}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-kumkum">
                        {categoryTag}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#C59B27]/40 bg-parchment/50 px-2.5 py-0.5 text-[10px] font-medium text-umber">
                        {getDeliveryLabel(service)}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[10px] font-medium text-umber">
                        {sessionLabel}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-display text-2xl font-semibold leading-none tabular-nums text-kumkum sm:text-3xl">
                      {priceFormatted}
                    </p>
                    <p className="mt-1 text-[10px] font-medium tabular-nums text-umber">
                      {preferredCurrency === "INR"
                        ? `NRI ${altPrice}`
                        : `India ${altPrice}`}
                    </p>
                  </div>
                </div>

                {/* Title & Concise 2-Line Description */}
                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink sm:text-[26px]">
                  {service.title}
                </h3>
                {service.sanskritSubtitle ? (
                  <p
                    lang="sa"
                    className="mt-0.5 font-serif text-xs text-kumkum/90 sm:text-sm"
                  >
                    {service.sanskritSubtitle}
                  </p>
                ) : null}
                <p className="mt-2.5 text-sm leading-relaxed text-umber line-clamp-2 sm:text-[15px]">
                  {service.shortDescription || service.fullDescription}
                </p>

                {/* Next Open Slot Pill */}
                {nextSlotLabel ? (
                  <div className="mt-4 rounded-xl border border-[#C59B27]/30 bg-[#F3ECE1]/85 px-3.5 py-2 text-xs tabular-nums text-umber">
                    <span className="font-semibold text-ink">{nextSlotLabel}</span>
                  </div>
                ) : null}

                {/* What's Included (3 Checkmarks) */}
                <div className="mt-4 rounded-xl border border-border-subtle bg-parchment/45 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                    What&apos;s Included
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {checklistItems.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-ink/90 sm:text-sm"
                      >
                        <SacredCheckIcon />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Full-Width Mobile-First CTA */}
                <div className="mt-auto space-y-2 pt-5">
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                  >
                    <span>Book Slot</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-transparent px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:bg-parchment/60 sm:text-sm"
                  >
                    <span>View Offering Details</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Kundli Yagya & Aushadhi Yagya Video Strip (as requested by Pujya Shree Raghu Dada) */}
        <div className="mt-10 rounded-2xl border border-[#C59B27]/40 bg-ivory p-5 shadow-[var(--shadow-subtle)] sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <button
              type="button"
              onClick={() => setPlayingYagya(true)}
              aria-label="Play Vedic Astrology Puja and Aushadhi Yagya Vidhi video"
              className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl border border-[#C59B27]/45 bg-ink lg:col-span-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://i.ytimg.com/vi/wVgN7TJ-tks/hqdefault.jpg"
                alt="Vedic Astrology Puja and Aushadhi Yagya Vidhi by Pujya Shree Raghu Dada"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent"
              />
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-marigold bg-ink/70 text-ivory transition-transform group-hover:scale-110 group-hover:bg-kumkum"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-5 w-5">
                  <path d="M8 6.5V17.5L17.5 12L8 6.5Z" />
                </svg>
              </span>
            </button>

            <div className="lg:col-span-8">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9E3B24]"
              >
                Kundli Remedies &amp; Vedic Yagya
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
                Vedic Astrology Puja &amp; Aushadhi Yagya Vidhi
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-umber">
                Watch how scripture-guided planetary remedies and sacred Aushadhi
                Yagya support Kundli consultations for lasting peace and clarity.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlayingYagya(true)}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:text-sm"
                >
                  <span>Play Yagya Video</span>
                  <span aria-hidden="true">▶</span>
                </button>
                <Link
                  href="/media"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment/75 px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum sm:text-sm"
                >
                  <span>More Pooja &amp; Gau Seva Videos</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {playingYagya ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vedic Astrology Puja & Aushadhi Yagya Vidhi"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
          onClick={() => setPlayingYagya(false)}
        >
          <div
            className="relative flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-marigold/60 bg-ivory p-4 shadow-[var(--shadow-elevated)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex shrink-0 items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-kumkum">
                  Kundli &amp; Yagya Remedy
                </p>
                <h3 className="font-display text-xl font-semibold text-ink">
                  Vedic Astrology Puja &amp; Aushadhi Yagya
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayingYagya(false)}
                aria-label="Close video player"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-parchment text-lg font-semibold text-ink hover:border-kumkum hover:text-kumkum"
              >
                ×
              </button>
            </div>
            <div className="aspect-[9/16] min-h-0 flex-1 overflow-hidden rounded-2xl bg-ink">
              <iframe
                src="https://www.youtube.com/embed/wVgN7TJ-tks?autoplay=1"
                title="Vedic Astrology Puja & Aushadhi Yagya Vidhi"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
