"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  BusinessShubhLabhArtwork,
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
} from "@/components/ui/SacredIllustrations";
import { formatServicePriceLabel, isFixedSlotService } from "@/lib/currency";
import { generateSlotsForDate } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  getTimezoneShortCode,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { Service } from "@/lib/types";

export type AstrologyVastuFilter = "all" | "astrology" | "vastu";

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

function renderSupportingArtwork(service: Service) {
  if (service.slug.includes("marriage") || service.slug.includes("milan")) {
    return <MarriageMilanArtwork className="h-9 w-9" />;
  }
  if (service.slug.includes("palm") || service.slug.includes("hastrekha")) {
    return <HastrekhaPalmArtwork className="h-9 w-9" />;
  }
  return <BusinessShubhLabhArtwork className="h-9 w-9" />;
}

function getOneLineCaption(service: Service): string {
  if (service.id === "srv-kundli-life") {
    return "Birth-chart, Mahadasha & calm Sattvik remedies via video or temple.";
  }
  if (service.id === "srv-vastu-consultation") {
    return "Zero-demolition energy balance for homes, offices & factories.";
  }
  if (service.id === "srv-kundli-milan") {
    return "Ashtakoot Milan, Navamsha harmony & auspicious Vivah Muhurat.";
  }
  if (service.id === "srv-palmistry-hastrekha") {
    return "Palm lines & planetary mounts—even without exact birth time.";
  }
  if (service.id === "srv-career-muhurat") {
    return "Dashamsha work clarity, venture timing & Shubh Muhurat.";
  }
  return service.shortDescription;
}

const FLAGSHIP_CHIPS = {
  kundli: ["Birth Chart & Dasha", "Video / Temple", "Sattvik Remedies"],
  vastu: ["Zero Demolition", "Floor Plan / Site", "Home & Factory"],
} as const;

export function AstrologyVastuCatalog({
  categoryFilter = "all",
}: {
  categoryFilter?: AstrologyVastuFilter;
}) {
  const {
    services,
    preferredCurrency,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
  } = useAppStore();
  const { timeZone, clientSessionTimestamp } = usePreferences();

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
            foundLabel = `${firstOpen.istDateLabel ?? firstOpen.anchorDate} • ${istStart}`;
          } else {
            const visitorStart = formatShortClock(
              firstOpen.startTimeUtc,
              timeZone
            );
            foundLabel = `${firstOpen.visitorDateLabel ?? firstOpen.clientDate} • ${visitorStart}`;
          }
          break;
        }
      }

      map.set(service.id, foundLabel ?? "View Live Slots");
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

  const flagshipKundli = consultationServices.find(
    (s) => s.id === "srv-kundli-life"
  );
  const flagshipVastu = consultationServices.find(
    (s) => s.id === "srv-vastu-consultation"
  );
  const supportingServices = consultationServices.filter(
    (s) => s.id !== "srv-kundli-life" && s.id !== "srv-vastu-consultation"
  );

  return (
    <section
      id="astrology-vastu"
      aria-labelledby="astrology-vastu-heading"
      className="scroll-mt-32 bg-[#FAF6F0] py-12 md:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
              Fixed-Slot 1-on-1 Consultations
            </p>
            <h2
              id="astrology-vastu-heading"
              className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              Astrology, Vastu, Milan &amp; Hastrekha
            </h2>
          </div>

          <p className="text-xs font-medium text-[#5C534A] sm:text-sm">
            IST-anchored slots convert automatically to your timezone
          </p>
        </div>

        {/* Row 1: 2 Flagship Visual Hero Cards */}
        {(flagshipKundli || flagshipVastu) && (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
            {flagshipKundli ? (
              <article className="temple-card-dark gold-shimmer-border group flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-7">
                <div>
                  {/* 50% Visual Artwork + Giant Fee Stage */}
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#C59B27]/35 bg-[#120A07]/75 p-4 sm:p-5">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#C59B27]/40 bg-[#1A120E] p-2 sm:h-28 sm:w-28">
                      <KundliChartArtwork className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                    </div>

                    <div className="text-right">
                      <span className="inline-flex rounded-full border border-[#F0D278]/60 bg-[#9E3B24] px-2.5 py-0.5 font-ceremonial-eyebrow text-[9px] font-bold text-[#FAF6F0]">
                        Most Requested
                      </span>
                      <p className="gold-foil-text mt-2 font-display text-4xl font-bold leading-none tabular-sacred sm:text-5xl">
                        {formatServicePriceLabel(
                          flagshipKundli,
                          preferredCurrency
                        )}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium tabular-sacred text-[#E8C973]">
                        {preferredCurrency === "INR"
                          ? "India Dakshina • Video / Call"
                          : "NRI 15-Min Call & Chart"}
                      </p>
                    </div>
                  </div>

                  {/* Ultra-Scannable Title + 1 Line */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold text-[#FAF6F0] sm:text-3xl">
                        Horoscope / Janma Kundli
                      </h3>
                    </div>
                    <p className="mt-1 truncate text-sm text-[#D8CBB8]">
                      {getOneLineCaption(flagshipKundli)}
                    </p>
                  </div>

                  {/* 3 Short Icon Chips */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {FLAGSHIP_CHIPS.kundli.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/35 bg-[#281712] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0]"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#F0D278]"
                        />
                        <span>{chip}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Slot Bar + Dual CTA */}
                <div className="mt-6 space-y-3 border-t border-[#C59B27]/25 pt-4">
                  <div className="flex items-center justify-between text-xs tabular-sacred text-[#E8C973]">
                    <span>Next Open Slot</span>
                    <span className="font-semibold text-[#FAF6F0]">
                      {nextOpenSlotByServiceId.get(flagshipKundli.id)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/book?service=${flagshipKundli.slug}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                    >
                      <span>Book Slot</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                      href={`/services/${flagshipKundli.slug}`}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#281712] px-4 py-2.5 text-xs font-semibold text-[#F0D278] transition-colors hover:border-[#F0D278]"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            ) : null}

            {flagshipVastu ? (
              <article className="temple-card-ivory gold-shimmer-border group flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-7">
                <div>
                  {/* 50% Visual Vastu Mandala + Giant Fee Stage */}
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#C59B27]/40 bg-[#FAF6F0]/90 p-4 sm:p-5">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#C59B27]/45 bg-[#F2E9DC] p-2 sm:h-28 sm:w-28">
                      <VastuMandalaArtwork className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                    </div>

                    <div className="text-right">
                      <span className="inline-flex rounded-full border border-[#C59B27]/50 bg-[#F2E9DC] px-2.5 py-0.5 font-ceremonial-eyebrow text-[9px] font-bold text-[#9E3B24]">
                        Home &amp; Commercial
                      </span>
                      <p className="mt-2 font-display text-4xl font-bold leading-none tabular-sacred text-[#9E3B24] sm:text-5xl">
                        {formatServicePriceLabel(
                          flagshipVastu,
                          preferredCurrency
                        )}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium tabular-sacred text-[#5C534A]">
                        {preferredCurrency === "INR"
                          ? "India Consultation • Blueprint"
                          : "Global NRI Vastu Review"}
                      </p>
                    </div>
                  </div>

                  {/* Ultra-Scannable Title + 1 Line */}
                  <div className="mt-5">
                    <h3 className="font-display text-2xl font-semibold text-[#1E1B18] sm:text-3xl">
                      Vastu Shastra
                    </h3>
                    <p className="mt-1 truncate text-sm text-[#5C534A]">
                      {getOneLineCaption(flagshipVastu)}
                    </p>
                  </div>

                  {/* 3 Short Icon Chips */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {FLAGSHIP_CHIPS.vastu.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/35 bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#1E1B18]"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#9E3B24]"
                        />
                        <span>{chip}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Slot Bar + Dual CTA */}
                <div className="mt-6 space-y-3 border-t border-[#E2D6C5] pt-4">
                  <div className="flex items-center justify-between text-xs tabular-sacred text-[#5C534A]">
                    <span>Next Open Slot</span>
                    <span className="font-semibold text-[#1E1B18]">
                      {nextOpenSlotByServiceId.get(flagshipVastu.id)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/book?service=${flagshipVastu.slug}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#C59B27] hover:bg-[#822E1A]"
                    >
                      <span>Book Slot</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                      href={`/services/${flagshipVastu.slug}`}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-2.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            ) : null}
          </div>
        )}

        {/* Row 2: 3 Compact Supporting Consultation Cards */}
        {supportingServices.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {supportingServices.map((service) => (
              <article
                key={service.id}
                className="temple-card-ivory gold-shimmer-border group flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/50 bg-[#FAF6F0] p-1.5">
                      {renderSupportingArtwork(service)}
                    </span>
                    <span className="rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-3 py-1 font-display text-xl font-bold leading-none tabular-sacred text-[#9E3B24]">
                      {formatServicePriceLabel(service, preferredCurrency)}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold text-[#1E1B18]">
                    {service.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs font-medium text-[#5C534A]">
                    {getOneLineCaption(service)}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#E2D6C5] pt-3.5">
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-full bg-[#9E3B24] px-3.5 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                  >
                    <span>Book Slot</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                  >
                    Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
