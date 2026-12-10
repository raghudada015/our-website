"use client";

import Link from "next/link";
import { useMemo } from "react";
import { FourPillarsSection } from "@/components/home/FourPillarsSection";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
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

export function AstrologyVastuCatalog() {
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
        .filter((service) => service.isActive && isFixedSlotService(service))
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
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
        <FourPillarsSection compact />

        {/* Section Header Row */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] leading-relaxed text-marigold">
            {servicesCopy.track1Heading}
          </p>
          <h2
            id="astrology-vastu-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-snug tracking-tight text-ink md:text-4xl"
          >
            Vedic Astrology &amp; Vastu Shastra Consultations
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
            const alternateFormatted = formatServicePriceLabel(
              service,
              alternateCurrency
            );
            const nextSlotLabel = nextOpenSlotByServiceId.get(service.id);
            const sessionLabel = getConsultationSessionLabel(
              service,
              preferredCurrency
            );
            const checklistItems = [
              ...service.highlights,
              ...(service.preparationNotes ?? []),
            ].slice(0, 4);

            return (
              <article
                key={service.id}
                className="group relative flex flex-col rounded-2xl border border-border-subtle bg-ivory p-6 transition-colors hover:border-marigold/80 md:p-8"
              >
                {/* Subtle top marigold hairline accent on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-[2px] rounded-full bg-marigold opacity-0 transition-opacity group-hover:opacity-100"
                />

                {/* Card Header: Tags + Live Price & Duration */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-kumkum">
                      {categoryTag}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-marigold/40 bg-parchment/50 px-3 py-0.5 text-[11px] font-medium text-umber">
                      {getDeliveryLabel(service)}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-2xl font-semibold leading-none text-kumkum sm:text-3xl">
                      {priceFormatted}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-umber">
                      {preferredCurrency === "INR"
                        ? `${sessionLabel} • NRI ${alternateFormatted}`
                        : `${sessionLabel} • India ${alternateFormatted}`}
                    </p>
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="mt-5 font-display text-2xl font-semibold leading-snug text-ink sm:text-[26px]">
                  {service.title}
                </h3>
                {service.sanskritSubtitle ? (
                  <p
                    lang="sa"
                    className="mt-1 font-serif text-sm text-umber/90"
                  >
                    {service.sanskritSubtitle}
                  </p>
                ) : null}
                <p className="mt-3 text-sm leading-relaxed text-umber sm:text-[15px]">
                  {service.fullDescription}
                </p>

                {/* Next Open Slot Badge */}
                {nextSlotLabel ? (
                  <div className="mt-4 bg-[#F3ECE1] border border-border-subtle px-3 py-1.5 text-xs text-umber">
                    <span className="font-medium text-ink">{nextSlotLabel}</span>
                  </div>
                ) : null}

                {/* What You Receive / Prepare Checklist */}
                <div className="mt-5 rounded-xl border border-border-subtle bg-parchment/50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                    What You Receive &amp; Prepare
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {checklistItems.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-ink/90 sm:text-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Full-Width Mobile-First CTA */}
                <div className="mt-auto space-y-2.5 pt-6">
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                  >
                    <span>Book Fixed Slot</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border border-border-subtle bg-transparent px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:bg-parchment/60 sm:text-sm"
                  >
                    <span>View Offering Details</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
