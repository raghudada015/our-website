"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  MobileCarouselDots,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
  isFixedSlotService,
} from "@/lib/currency";
import { getServiceEditorialDetails } from "@/lib/serviceEditorial";
import { siteConfig } from "@/lib/siteConfig";
import { generateSlotsForDate } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  getTimezoneShortCode,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type { DeliveryMode, Service } from "@/lib/types";
import { MobileServiceStickyBar } from "./MobileServiceStickyBar";

interface ServiceDetailClientProps {
  initialService: Service;
}

const MODE_DISPLAY_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person",
  in_person_residence: "In-Person / On-Site",
  on_site_katha: "On-Site Katha",
};

function formatShortClock(utcIso: string, tz: string): string {
  const date = new Date(utcIso);
  const clock = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s+/g, " ")
    .trim();
  const code = getTimezoneShortCode(tz, date);
  return `${clock} ${code}`;
}

function computeNextOpenSlot(params: {
  liveService: Service;
  clientSessionTimestamp: number | null;
  timeZone: string;
  availabilityRules: ReturnType<typeof useAppStore>["availabilityRules"];
  overrides: ReturnType<typeof useAppStore>["overrides"];
  blockedRanges: ReturnType<typeof useAppStore>["blockedRanges"];
  bookings: ReturnType<typeof useAppStore>["bookings"];
}): { istLabel: string; localLabel: string | null } | null {
  const {
    liveService,
    clientSessionTimestamp,
    timeZone,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
  } = params;

  if (!isFixedSlotService(liveService)) {
    return null;
  }

  const nowDate = clientSessionTimestamp
    ? new Date(clientSessionTimestamp)
    : new Date("2026-12-10T04:00:00Z");
  const todayIstISO = formatDateISOInTimezone(nowDate, ANCHOR_TIMEZONE);
  const baseMiddayMs = istDateTimeToUtc(todayIstISO, "12:00").getTime();

  for (let dayOffset = 0; dayOffset < 14; dayOffset += 1) {
    const candidateDateISO = formatDateISOInTimezone(
      new Date(baseMiddayMs + dayOffset * 86_400_000),
      ANCHOR_TIMEZONE
    );

    const daySlots = generateSlotsForDate({
      dateISO: candidateDateISO,
      service: liveService,
      visitorTimeZone: timeZone,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: bookings,
      bufferMinutes: liveService.bufferAfterMinutes ?? 15,
      now: nowDate,
    });

    const firstOpen = daySlots.slots.find((slot) => slot.isAvailable);
    if (firstOpen) {
      const istStart = formatShortClock(
        firstOpen.startTimeUtc,
        ANCHOR_TIMEZONE
      );
      const visitorStart = formatShortClock(firstOpen.startTimeUtc, timeZone);

      return {
        istLabel: `${firstOpen.istDateLabel ?? firstOpen.anchorDate} • ${istStart}`,
        localLabel: firstOpen.isSameZone
          ? null
          : `${firstOpen.visitorDateLabel ?? firstOpen.clientDate} • ${visitorStart}`,
      };
    }
  }

  return null;
}

export function ServiceDetailClient({
  initialService,
}: ServiceDetailClientProps) {
  const {
    services,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    preferredCurrency,
    setPreferredCurrency,
  } = useAppStore();
  const { timeZone, clientSessionTimestamp } = usePreferences();

  const liveService = useMemo(
    () =>
      services.find(
        (item) =>
          item.id === initialService.id || item.slug === initialService.slug
      ) ?? initialService,
    [services, initialService]
  );

  const editorial = useMemo(
    () => getServiceEditorialDetails(liveService),
    [liveService]
  );

  const relatedServices = useMemo(
    () =>
      services
        .filter((item) => item.isActive && item.id !== liveService.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .slice(0, 4),
    [liveService.id, services]
  );

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    relatedServices.length
  );

  const isFixedSlot = isFixedSlotService(liveService);
  const alternateCurrency = preferredCurrency === "INR" ? "USD" : "INR";

  const nextOpenSlot = useMemo(
    () =>
      computeNextOpenSlot({
        liveService,
        clientSessionTimestamp,
        timeZone,
        availabilityRules,
        overrides,
        blockedRanges,
        bookings,
      }),
    [
      liveService,
      clientSessionTimestamp,
      timeZone,
      availabilityRules,
      overrides,
      blockedRanges,
      bookings,
    ]
  );

  const modeLabels = Array.from(
    new Set(
      liveService.deliveryModes.map(
        (mode) => MODE_DISPLAY_LABELS[mode] ?? "Consultation"
      )
    )
  );

  const inquiryIntent =
    liveService.category === "bhagwat_katha"
      ? "katha"
      : liveService.category === "online_pooja"
        ? "e-pooja"
        : "pooja";

  const canonicalUrl = `${siteConfig.siteUrl}/services/${liveService.slug}`;
  const shareWhatsAppUrl = `https://wa.me/?text=${encodeURIComponent(
    `Radhe Radhe — ${liveService.title} by ${siteConfig.brandName}:\n${canonicalUrl}`
  )}`;

  const primaryPrice = formatServicePriceLabel(liveService, preferredCurrency);
  const alternatePrice = formatServicePriceLabel(
    liveService,
    alternateCurrency
  );

  return (
    <>
      <main className="flex-1 bg-ivory pt-8 pb-24 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Bar */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle pb-3 text-xs font-medium text-umber sm:text-sm"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center px-1 text-umber transition-colors hover:text-kumkum"
          >
            Home
          </Link>
          <span aria-hidden="true" className="text-border-strong">
            /
          </span>
          <Link
            href="/services"
            className="inline-flex min-h-[44px] items-center px-1 text-umber transition-colors hover:text-kumkum"
          >
            Sacred Offerings
          </Link>
          <span aria-hidden="true" className="text-border-strong">
            /
          </span>
          <span className="truncate font-semibold text-ink">
            {liveService.title}
          </span>
        </nav>

        {/* 2-Column Editorial Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Main Column */}
          <div className="lg:col-span-7 space-y-8">
            <header className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
                {editorial.sanskritEyebrow}
              </p>
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
                {liveService.title}
              </h1>
              {liveService.sanskritSubtitle ? (
                <p lang="sa" className="font-serif text-base text-kumkum/90">
                  {liveService.sanskritSubtitle}
                </p>
              ) : null}
              <p className="text-base leading-relaxed text-umber sm:text-lg">
                {liveService.fullDescription || liveService.shortDescription}
              </p>
            </header>

            {/* Framed What Is Covered Card */}
            <section
              aria-labelledby="what-is-covered-heading"
              className="border border-border-subtle bg-[#FAF6F0] p-6 space-y-3"
            >
              <h2
                id="what-is-covered-heading"
                className="font-display text-2xl font-semibold text-ink"
              >
                What Is Covered in This Guidance
              </h2>
              <ul className="space-y-3 pt-1">
                {editorial.whatIsCovered.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm leading-relaxed text-ink/90 sm:text-base"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Framed 3-Step Unfolding Progression */}
            <section
              aria-labelledby="how-it-unfolds-heading"
              className="border border-border-subtle bg-[#F3ECE1] p-6 space-y-4"
            >
              <h2
                id="how-it-unfolds-heading"
                className="font-display text-2xl font-semibold text-ink"
              >
                {isFixedSlot
                  ? "How the Session Unfolds"
                  : "How the Sacred Arrangement Unfolds"}
              </h2>
              <ol className="space-y-4">
                {editorial.howItWorks.map((item) => (
                  <li
                    key={item.step}
                    className="flex items-start gap-3.5 border-t border-border-subtle pt-4 first:border-t-0 first:pt-0"
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-border-strong bg-ivory font-display text-xs font-semibold text-kumkum">
                      {item.step}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-ink sm:text-base">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-umber">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Quiet Devotional Assurance Note */}
            <div className="border-l-2 border-marigold bg-parchment/50 px-5 py-4 text-sm leading-relaxed text-umber">
              {editorial.devoteeNote}
            </div>
          </div>

          {/* Right Sticky Action Plaque */}
          <aside className="lg:col-span-5">
            <div className="border border-border-subtle bg-[#F3ECE1] p-6 space-y-5 lg:sticky lg:top-24">
              {isFixedSlot ? (
                <>
                  {/* Currency Switcher Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                      Fixed-Slot Consultation
                    </span>
                    <div
                      role="group"
                      aria-label="Consultation fee currency"
                      className="inline-flex border border-border-strong bg-ivory p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setPreferredCurrency("INR")}
                        aria-pressed={preferredCurrency === "INR"}
                        className={`min-h-[44px] px-3 text-xs font-semibold transition-colors ${
                          preferredCurrency === "INR"
                            ? "bg-kumkum text-ivory"
                            : "text-ink hover:text-kumkum"
                        }`}
                      >
                        INR ₹
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreferredCurrency("USD")}
                        aria-pressed={preferredCurrency === "USD"}
                        className={`min-h-[44px] px-3 text-xs font-semibold transition-colors ${
                          preferredCurrency === "USD"
                            ? "bg-kumkum text-ivory"
                            : "text-ink hover:text-kumkum"
                        }`}
                      >
                        USD $
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreferredCurrency("GBP")}
                        aria-pressed={preferredCurrency === "GBP"}
                        className={`min-h-[44px] px-3 text-xs font-semibold transition-colors ${
                          preferredCurrency === "GBP"
                            ? "bg-kumkum text-ivory"
                            : "text-ink hover:text-kumkum"
                        }`}
                      >
                        GBP £
                      </button>
                    </div>
                  </div>

                  {/* Fee & Track Label */}
                  <div className="space-y-2">
                    <p className="font-display text-3xl font-semibold text-kumkum sm:text-4xl">
                      {primaryPrice}
                    </p>
                    <p className="text-xs font-medium text-umber sm:text-sm">
                      or {alternatePrice} •{" "}
                      {getConsultationSessionLabel(
                        liveService,
                        preferredCurrency
                      )}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {modeLabels.map((label) => (
                        <span
                          key={label}
                          className="border border-border-subtle bg-ivory px-3 py-1 text-xs font-medium text-ink"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Live Next Open Consultation Slot */}
                  <div className="border border-border-subtle bg-ivory p-4 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                      Next Open Consultation Slot
                    </p>
                    {nextOpenSlot ? (
                      <>
                        {nextOpenSlot.localLabel ? (
                          <p className="text-sm font-semibold text-ink">
                            {nextOpenSlot.localLabel}
                          </p>
                        ) : null}
                        <p
                          className={
                            nextOpenSlot.localLabel
                              ? "text-xs text-umber"
                              : "text-sm font-semibold text-ink"
                          }
                        >
                          {nextOpenSlot.istLabel}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-umber">
                        Select a date on the live calendar to view upcoming IST
                        &amp; local slots.
                      </p>
                    )}
                  </div>

                  {!liveService.isActive ? (
                    <p className="border border-kumkum/35 bg-ivory px-3.5 py-2.5 text-xs font-medium text-kumkum">
                      This offering is currently paused by the desk. Contact us
                      on WhatsApp for assistance.
                    </p>
                  ) : null}

                  <Link
                    href={`/book?service=${liveService.id}`}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-[#611515]"
                  >
                    <span>Proceed to Slot Booking</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                    <span className="border border-marigold/60 bg-ivory px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                      Personalized Muhurat &amp; Samagri
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="font-display text-2xl font-semibold text-ink">
                      Muhurat, Samagri &amp; Dakshina Finalized Personally
                    </h2>
                    <p className="text-sm leading-relaxed text-umber">
                      Pujya Shree Raghu Dada&apos;s desk connects personally
                      with your family to review auspicious Panchang Tithi,
                      venue or Live E-Pooja video setup, Samagri checklist, and
                      mutually agreed Dakshina.
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {modeLabels.map((label) => (
                        <span
                          key={label}
                          className="border border-border-subtle bg-ivory px-3 py-1 text-xs font-medium text-ink"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={`/contact?intent=${inquiryIntent}&service=${encodeURIComponent(
                      liveService.title
                    )}`}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-[#611515]"
                  >
                    <span>Connect to Inquire</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </>
              )}

              <a
                href={shareWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border border-border-strong bg-ivory px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-marigold sm:text-sm"
              >
                <span>Share Offering on WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </aside>
        </div>

        {/* Related Sacred Offerings (Swipe Carousel on Mobile) */}
        {relatedServices.length > 0 ? (
          <section
            aria-labelledby="related-services-heading"
            className="border-t border-border-subtle pt-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-marigold"
                >
                  Continue Exploring
                </p>
                <h2
                  id="related-services-heading"
                  className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl"
                >
                  Related Sacred Offerings
                </h2>
              </div>
              <Link
                href="/services"
                className="text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover sm:text-sm"
              >
                View Full Catalog →
              </Link>
            </div>

            <div className="mt-6">
              <div
                ref={trackRef}
                onScroll={onScroll}
                className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4"
              >
                {relatedServices.map((item) => {
                  const itemIsFixed = isFixedSlotService(item);
                  const itemFee = itemIsFixed
                    ? formatServicePriceLabel(item, preferredCurrency)
                    : "Desk Inquiry";
                  return (
                    <Link
                      key={item.id}
                      href={`/services/${item.slug}`}
                      className="group flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-border-subtle bg-[#FAF6F0] p-5 transition-colors hover:border-marigold md:w-auto md:max-w-none md:shrink"
                    >
                      <div>
                        <span className="inline-block rounded-full border border-[#C59B27]/40 bg-parchment px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-kumkum">
                          {itemIsFixed ? "Fixed Slot" : "Personalized Vidhi"}
                        </span>
                        <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink group-hover:text-kumkum">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-umber">
                          {item.shortDescription}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                        <span className="font-display text-base font-semibold tabular-nums text-kumkum">
                          {itemFee}
                        </span>
                        <span className="text-xs font-semibold text-ink group-hover:text-kumkum">
                          Explore →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <MobileCarouselDots
                count={relatedServices.length}
                activeIndex={activeIndex}
                onSelectIndex={scrollToIndex}
                label="Related sacred offerings carousel indicator"
              />
            </div>
          </section>
        ) : null}
      </div>
    </main>

    <MobileServiceStickyBar service={liveService} />
    </>
  );
}
