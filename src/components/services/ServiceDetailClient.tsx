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
  BhagwatVyaspeethArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
  isFixedSlotService,
} from "@/lib/currency";
import { ACHARYA_PROFILE } from "@/lib/mockData";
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

function renderServiceArtwork(service: Service, sizeClass = "h-24 w-24") {
  if (service.category === "bhagwat_katha" || service.slug.includes("katha")) {
    return <BhagwatVyaspeethArtwork className={sizeClass} />;
  }
  if (service.kind === "pooja_vidhi" || service.slug.includes("pooja")) {
    return <VedicHavanArtwork className={sizeClass} />;
  }
  if (service.category === "muhurat_vastu" || service.slug.includes("vastu")) {
    return <VastuMandalaArtwork className={sizeClass} />;
  }
  if (service.slug.includes("marriage") || service.slug.includes("milan")) {
    return <MarriageMilanArtwork className={sizeClass} />;
  }
  return <KundliChartArtwork className={sizeClass} />;
}

const MODE_DISPLAY_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Audio / Phone",
  in_person_temple: "Temple Visit",
  in_person_residence: "Residence / On-Site",
  on_site_katha: "On-Site Vyaspeeth",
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

  if (!isFixedSlotService(liveService)) return null;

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
}: {
  initialService: Service;
}) {
  const {
    services,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    preferredCurrency,
    setPreferredCurrency,
  } = useAppStore();
  const { timeZone, clientSessionTimestamp, setCurrency } = usePreferences();

  const handleCurrencyChange = (nextCurrency: "INR" | "USD" | "GBP") => {
    setPreferredCurrency(nextCurrency);
    setCurrency(nextCurrency);
  };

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

  const modeSummary = Array.from(
    new Set(
      liveService.deliveryModes.map(
        (mode) => MODE_DISPLAY_LABELS[mode] ?? "Consultation"
      )
    )
  )
    .slice(0, 2)
    .join(" / ");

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
  const inrOrUsdOther = formatServicePriceLabel(
    liveService,
    preferredCurrency === "INR" ? "USD" : "INR"
  );

  const whatYouReceiveItems = editorial.whatIsCovered.slice(0, 3);
  const prepItems = (
    liveService.preparationNotes && liveService.preparationNotes.length > 0
      ? liveService.preparationNotes
      : isFixedSlot
        ? [
            "Date, exact time & birthplace (or approximate timing if unknown)",
            "2–3 focused questions you want clarity on",
            "Quiet video space 5 minutes ahead of your slot",
          ]
        : [
            "Family head & members' names with Gotra",
            "Preferred Tithi or date window",
            "Venue city or overseas video timezone",
          ]
  ).slice(0, 4);

  return (
    <>
      <main className="flex-1 overflow-x-clip bg-[#FAF6F0] pt-5 pb-24 md:py-10">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          {/* Compact Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#5C534A] sm:text-sm"
          >
            <Link
              href="/"
              className="inline-flex min-h-[36px] items-center px-1 hover:text-[#9E3B24]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/services"
              className="inline-flex min-h-[36px] items-center px-1 hover:text-[#9E3B24]"
            >
              Sacred Offerings
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-semibold text-[#1E1B18]">
              {liveService.title}
            </span>
          </nav>

          {/* Top Split Visual Hero Header */}
          <section
            aria-labelledby="service-detail-heading"
            className="temple-card-dark gold-shimmer-border overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
              {/* Left Visual Artwork & Price Pillar */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#C59B27]/40 bg-[#120A07]/75 p-6 text-center lg:col-span-5">
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-[#C59B27]/45 bg-[#1A120E] p-3 shadow-[var(--shadow-temple-dark)] sm:h-32 sm:w-32">
                  {renderServiceArtwork(
                    liveService,
                    "h-full w-full"
                  )}
                </div>

                {isFixedSlot ? (
                  <div className="mt-5 flex flex-col items-center gap-2.5">
                    <div className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/45 bg-[#1A120E] p-0.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => handleCurrencyChange("INR")}
                        aria-pressed={preferredCurrency === "INR"}
                        className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                          preferredCurrency === "INR"
                            ? "bg-[#9E3B24] text-[#FAF6F0]"
                            : "text-[#D8CBB8] hover:text-[#FAF6F0]"
                        }`}
                      >
                        India ₹
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCurrencyChange("USD")}
                        aria-pressed={preferredCurrency === "USD"}
                        className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                          preferredCurrency === "USD"
                            ? "bg-[#9E3B24] text-[#FAF6F0]"
                            : "text-[#D8CBB8] hover:text-[#FAF6F0]"
                        }`}
                      >
                        NRI $
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCurrencyChange("GBP")}
                        aria-pressed={preferredCurrency === "GBP"}
                        className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                          preferredCurrency === "GBP"
                            ? "bg-[#9E3B24] text-[#FAF6F0]"
                            : "text-[#D8CBB8] hover:text-[#FAF6F0]"
                        }`}
                      >
                        UK £
                      </button>
                    </div>

                    <p className="gold-foil-text font-display text-4xl font-bold leading-none tabular-sacred sm:text-5xl">
                      {primaryPrice}
                    </p>
                    <p className="text-xs font-medium tabular-sacred text-[#E8C973]">
                      {preferredCurrency === "INR"
                        ? `Overseas NRI: ${inrOrUsdOther}`
                        : preferredCurrency === "GBP"
                          ? `Checkout settles in ${formatServicePriceLabel(liveService, "USD")} USD`
                          : `India Fee: ${inrOrUsdOther}`}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <span className="inline-flex rounded-full border border-[#F0D278]/65 bg-[#9E3B24] px-4 py-1.5 font-ceremonial-eyebrow text-[11px] font-bold text-[#FAF6F0]">
                      Muhurat &amp; Dakshina on Call
                    </span>
                  </div>
                )}
              </div>

              {/* Right Scannable Authority + 3 Icon Badges + Immediate CTA */}
              <div className="lg:col-span-7">
                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                  {editorial.sanskritEyebrow}
                </p>
                <h1
                  id="service-detail-heading"
                  className="mt-2 font-display text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-4xl lg:text-5xl"
                >
                  {liveService.title}
                </h1>
                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#D8CBB8] sm:text-base">
                  {liveService.shortDescription}
                </p>

                {/* 3 Icon Badges: Duration, Mode, Languages */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#C59B27]/35 bg-[#120A07]/70 px-3.5 py-2.5">
                    <svg
                      viewBox="0 0 18 18"
                      fill="none"
                      className="h-4 w-4 shrink-0 text-[#F0D278]"
                      aria-hidden="true"
                    >
                      <circle
                        cx="9"
                        cy="9"
                        r="6.75"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M9 5.5V9L11.5 10.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#E8C973]">
                        Duration
                      </p>
                      <p className="truncate text-xs font-semibold text-[#FAF6F0]">
                        {isFixedSlot
                          ? getConsultationSessionLabel(
                              liveService,
                              preferredCurrency
                            )
                          : `${liveService.durationMinutes}+ Mins Vidhi`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-xl border border-[#C59B27]/35 bg-[#120A07]/70 px-3.5 py-2.5">
                    <svg
                      viewBox="0 0 18 18"
                      fill="none"
                      className="h-4 w-4 shrink-0 text-[#F0D278]"
                      aria-hidden="true"
                    >
                      <rect
                        x="2.25"
                        y="4"
                        width="9.5"
                        height="10"
                        rx="1.8"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M11.75 7.5L15.75 5.5V12.5L11.75 10.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#E8C973]">
                        Mode
                      </p>
                      <p className="truncate text-xs font-semibold text-[#FAF6F0]">
                        {modeSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-xl border border-[#C59B27]/35 bg-[#120A07]/70 px-3.5 py-2.5">
                    <svg
                      viewBox="0 0 18 18"
                      fill="none"
                      className="h-4 w-4 shrink-0 text-[#F0D278]"
                      aria-hidden="true"
                    >
                      <circle
                        cx="9"
                        cy="9"
                        r="6.75"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M9 2.25C10.8 4.2 11.7 6.45 11.7 9C11.7 11.55 10.8 13.8 9 15.75M2.5 9H15.5"
                        stroke="currentColor"
                        strokeWidth="1.15"
                      />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#E8C973]">
                        Languages
                      </p>
                      <p className="truncate text-xs font-semibold text-[#FAF6F0]">
                        Gujarati • Hindi • EN
                      </p>
                    </div>
                  </div>
                </div>

                {/* Immediate Hero CTA Strip */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {isFixedSlot ? (
                    <Link
                      href={`/book?service=${liveService.slug}`}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-7 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
                    >
                      <span>Book Slot Now</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/contact?intent=${inquiryIntent}&service=${encodeURIComponent(
                        liveService.slug
                      )}`}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-7 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
                    >
                      <span>Connect to Set Muhurat</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}

                  <a
                    href={ACHARYA_PROFILE.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/55 bg-[#120A07]/80 px-6 py-3 text-sm font-semibold tabular-sacred text-[#FAF6F0] transition-colors hover:border-[#F0D278]"
                  >
                    <SocialBrandIcon
                      platform="whatsapp"
                      className="h-4 w-4 shrink-0"
                    />
                    <span>Desk ({ACHARYA_PROFILE.kathaContactDisplay})</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 3 Compact Visual Modules */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Module 1: What You Receive (3 Visual Check-Tiles) */}
            <section
              aria-labelledby="what-you-receive-heading"
              className="temple-card-ivory gold-shimmer-border flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                  01 • Guidance Scope
                </p>
                <h2
                  id="what-you-receive-heading"
                  className="mt-1 font-display text-2xl font-semibold text-[#1E1B18]"
                >
                  What You Receive
                </h2>

                <div className="mt-4 space-y-2.5">
                  {whatYouReceiveItems.map((point, idx) => (
                    <div
                      key={point}
                      className="flex items-start gap-3 rounded-xl border border-[#C59B27]/35 bg-[#FAF6F0] p-3"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#F2E9DC] font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                        {idx + 1}
                      </span>
                      <p className="text-xs font-medium leading-snug text-[#1E1B18] sm:text-sm">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Module 2: What to Keep Ready (Icon Checklist) */}
            <section
              aria-labelledby="keep-ready-heading"
              className="temple-card-ivory gold-shimmer-border flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                  02 • Before Session
                </p>
                <h2
                  id="keep-ready-heading"
                  className="mt-1 font-display text-2xl font-semibold text-[#1E1B18]"
                >
                  What to Keep Ready
                </h2>

                <ul className="mt-4 space-y-2.5">
                  {prepItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-[#C59B27]/35 bg-[#FAF6F0] p-3 text-xs font-medium leading-snug text-[#1E1B18] sm:text-sm"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#9E3B24]"
                        aria-hidden="true"
                      >
                        <circle
                          cx="8"
                          cy="8"
                          r="6.75"
                          stroke="#C59B27"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M5.2 8.2L7.1 10.1L10.9 6.2"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Module 3: Instant Booking CTA */}
            <section
              aria-labelledby="instant-booking-heading"
              className="temple-card-ivory gold-shimmer-border flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                  03 • Reserve &amp; Confirm
                </p>
                <h2
                  id="instant-booking-heading"
                  className="mt-1 font-display text-2xl font-semibold text-[#1E1B18]"
                >
                  {isFixedSlot ? "Instant Slot Booking" : "Desk Coordination"}
                </h2>

                {isFixedSlot ? (
                  <div className="mt-4 rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0] p-4">
                    <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                      Earliest Open Slot
                    </p>
                    {nextOpenSlot ? (
                      <div className="mt-1.5 space-y-0.5 tabular-sacred">
                        <p className="text-sm font-semibold text-[#1E1B18]">
                          {nextOpenSlot.istLabel}
                        </p>
                        {nextOpenSlot.localLabel ? (
                          <p className="text-xs font-medium text-[#5C534A]">
                            Local: {nextOpenSlot.localLabel}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs font-medium text-[#5C534A]">
                        Open calendar dates available online.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0] p-4">
                    <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                      Personal Muhurat
                    </p>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#5C534A]">
                      Auspicious Panchang Tithi, Samagri &amp; Dakshina finalized
                      directly on a brief desk call.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2.5">
                {isFixedSlot ? (
                  <Link
                    href={`/book?service=${liveService.slug}`}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#9E3B24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                  >
                    <span>Proceed to Book ({primaryPrice})</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <Link
                    href={`/contact?intent=${inquiryIntent}&service=${encodeURIComponent(
                      liveService.slug
                    )}`}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#9E3B24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                  >
                    <span>Connect with Desk</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )}

                <a
                  href={shareWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                >
                  <span>Share via WhatsApp ↗</span>
                </a>
              </div>
            </section>
          </div>

          {/* Related Offerings Horizontal Strip */}
          {relatedServices.length > 0 ? (
            <section
              aria-labelledby="related-services-heading"
              className="border-t border-[#E2D6C5] pt-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-ceremonial-eyebrow text-[11px] font-bold text-[#9E3B24]">
                    Continue Exploring
                  </p>
                  <h2
                    id="related-services-heading"
                    className="mt-1 font-display text-2xl font-semibold text-[#1E1B18] sm:text-3xl"
                  >
                    Related Sacred Offerings
                  </h2>
                </div>
                <Link
                  href="/services"
                  className="text-xs font-semibold text-[#9E3B24] underline decoration-[#C59B27]/60 underline-offset-4 hover:text-[#1E1B18] sm:text-sm"
                >
                  View Full Menu →
                </Link>
              </div>

              <div className="mt-5">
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
                        className="temple-card-ivory gold-shimmer-border group flex w-[80vw] max-w-[300px] shrink-0 snap-start flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5 md:w-auto md:max-w-none md:shrink"
                      >
                        <div>
                          <span className="inline-block rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-2.5 py-0.5 font-ceremonial-eyebrow text-[9px] font-bold text-[#9E3B24]">
                            {itemIsFixed ? "Fixed Slot" : "Custom Muhurat"}
                          </span>
                          <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-[#1E1B18] group-hover:text-[#9E3B24]">
                            {item.title}
                          </h3>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-[#E2D6C5] pt-3">
                          <span className="font-display text-base font-bold tabular-sacred text-[#9E3B24]">
                            {itemFee}
                          </span>
                          <span className="text-xs font-semibold text-[#1E1B18]">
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
