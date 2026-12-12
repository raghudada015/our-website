"use client";

import Link from "next/link";
import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { Reveal } from "@/components/ui/MotionPrimitives";
import {
  BhagwatVyaspeethArtwork,
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
  isFixedSlotService,
} from "@/lib/currency";
import type { DevotionalLocale } from "@/lib/i18n";
import { generateSlotsForDate } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  getTimezoneShortCode,
} from "@/lib/timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  ComputedSlot,
  DateAvailabilityOverride,
  DeliveryMode,
  Service,
} from "@/lib/types";

type GuidanceNeedId =
  | "career"
  | "marriage"
  | "vastu"
  | "palmistry"
  | "pooja"
  | "katha";

function renderNeedArtwork(id: GuidanceNeedId, sizeClass = "h-7 w-7") {
  switch (id) {
    case "career":
      return <KundliChartArtwork className={sizeClass} />;
    case "marriage":
      return <MarriageMilanArtwork className={sizeClass} />;
    case "vastu":
      return <VastuMandalaArtwork className={sizeClass} />;
    case "palmistry":
      return <HastrekhaPalmArtwork className={sizeClass} />;
    case "pooja":
      return <VedicHavanArtwork className={sizeClass} />;
    case "katha":
      return <BhagwatVyaspeethArtwork className={sizeClass} />;
  }
}

interface GuidanceCopy {
  eyebrow: string;
  heading: string;
  subtitle: string;
  stepOneLabel: string;
  stepTwoLabel: string;
  fixedBadge: string;
  inquiryBadge: string;
  feeLabel: string;
  durationLabel: string;
  modeLabel: string;
  nextSlotLabel: string;
  bookCta: string;
  readDetails: string;
  inquireCta: string;
  dakshinaPolicyTitle: string;
  dakshinaPolicyBadge: string;
}

const FINDER_COPY: Record<DevotionalLocale, GuidanceCopy> = {
  en: {
    eyebrow: "SACRED GUIDANCE FINDER",
    heading: "Not sure where to begin?",
    subtitle:
      "Select your family's current spiritual or Vedic need to reach the right consultation slot or seva desk directly.",
    stepOneLabel: "1. Choose what brings you here",
    stepTwoLabel: "2. Recommended path",
    fixedBadge: "Fixed-Slot Consultation",
    inquiryBadge: "Personalized Desk Inquiry",
    feeLabel: "Consultation Fee",
    durationLabel: "Duration",
    modeLabel: "Format",
    nextSlotLabel: "Earliest Open Slot",
    bookCta: "Book Consultation Slot →",
    readDetails: "Read Details",
    inquireCta: "Connect to Inquire →",
    dakshinaPolicyTitle:
      "Personalized Tithi, Muhurat, Samagri & Dakshina Coordinated via Desk",
    dakshinaPolicyBadge: "No Fixed Online Price",
  },
  gu: {
    eyebrow: "પવિત્ર માર્ગદર્શન શોધક",
    heading: "ક્યાંથી શરૂઆત કરવી તે નક્કી નથી?",
    subtitle:
      "તમારા પરિવારની જરૂરિયાત મુજબ પવિત્ર સેવા અથવા વૈદિક પરામર્શ પસંદ કરો અને સીધું યોગ્ય માર્ગદર્શન મેળવો.",
    stepOneLabel: "૧. તમારી વર્તમાન જરૂરિયાત પસંદ કરો",
    stepTwoLabel: "૨. યોગ્ય માર્ગદર્શન",
    fixedBadge: "નિશ્ચિત સ્લોટ પરામર્શ",
    inquiryBadge: "વ્યક્તિગત પૂછપરછ",
    feeLabel: "પરામર્શ શુલ્ક",
    durationLabel: "સમયગાળો",
    modeLabel: "માધ્યમ",
    nextSlotLabel: "નજીકનો ઉપલબ્ધ સમય",
    bookCta: "પરામર્શ સ્લોટ બુક કરો →",
    readDetails: "વિગતો વાંચો",
    inquireCta: "પૂછપરછ માટે જોડાઓ →",
    dakshinaPolicyTitle:
      "શુભ તિથિ, મુહૂર્ત, સામગ્રી અને દક્ષિણાની વિગત કાર્યાલય દ્વારા સીધી નક્કી થાય છે",
    dakshinaPolicyBadge: "ઓનલાઈન નિશ્ચિત દર નથી",
  },
  hi: {
    eyebrow: "पावन मार्गदर्शन खोजक",
    heading: "कहाँ से प्रारंभ करें, यह तय नहीं है?",
    subtitle:
      "अपने परिवार की आवश्यकता के अनुसार वैदिक परामर्श या पावन अनुष्ठान चुनें और सीधे सही मार्गदर्शन प्राप्त करें।",
    stepOneLabel: "1. अपनी वर्तमान आवश्यकता चुनें",
    stepTwoLabel: "2. अनुशंसित मार्ग",
    fixedBadge: "निश्चित स्लॉट परामर्श",
    inquiryBadge: "व्यक्तिगत संवाद एवं मुहुर्त",
    feeLabel: "परामर्श शुल्क",
    durationLabel: "अवधि",
    modeLabel: "माध्यम",
    nextSlotLabel: "अगला उपलब्ध स्लॉट",
    bookCta: "परामर्श स्लॉट बुक करें →",
    readDetails: "विवरण देखें",
    inquireCta: "पूछताछ हेतु जुड़ें →",
    dakshinaPolicyTitle:
      "शुभ तिथि, मुहूर्त, सामग्री एवं दक्षिणा का समन्वय सीधे कार्यालय द्वारा किया जाता है",
    dakshinaPolicyBadge: "कोई निश्चित ऑनलाइन मूल्य नहीं",
  },
};

const NEED_OPTIONS: Array<{
  id: GuidanceNeedId;
  trackType: "fixed" | "inquiry";
  targetSlug?: string;
  fallbackCategory?: "vedic_astrology" | "muhurat_vastu";
  shortTag: string;
  title: Record<DevotionalLocale, string>;
  summary: Record<DevotionalLocale, string>;
}> = [
  {
    id: "career",
    trackType: "fixed",
    targetSlug: "career-business-financial-muhurat",
    fallbackCategory: "vedic_astrology",
    shortTag: "Kundli • Dasha",
    title: {
      en: "Career & Business",
      gu: "કારકિર્દી અને વ્યવસાય",
      hi: "करियर एवं व्यवसाय",
    },
    summary: {
      en: "Dasha timing, job or venture transitions, and Shubh Muhurat.",
      gu: "દશા સમય, નોકરી-વ્યવસાય ફેરફાર અને શુભ મુહૂર્ત.",
      hi: "दशा समय, कार्य-व्यवसाय निर्णय एवं शुभ मुहूर्त।",
    },
  },
  {
    id: "marriage",
    trackType: "fixed",
    targetSlug: "marriage-compatibility-kundli-milan-vivah-muhurat",
    fallbackCategory: "vedic_astrology",
    shortTag: "Ashtakoot Milan",
    title: {
      en: "Marriage & Kundli Milan",
      gu: "વિવાહ અને કુંડળી મિલાન",
      hi: "विवाह एवं कुंडली मिलान",
    },
    summary: {
      en: "Ashtakoot Guna Milan, Navamsha harmony & Vivah Muhurat.",
      gu: "અષ્ટકૂટ ગુણ મિલાન, નવાંશ સમન્વય અને વિવાહ મુહૂર્ત.",
      hi: "अष्टकूट गुण मिलान, नवांश एवं विवाह मुहूर्त।",
    },
  },
  {
    id: "vastu",
    trackType: "fixed",
    targetSlug: "home-commercial-vastu-shastra-consultation",
    fallbackCategory: "muhurat_vastu",
    shortTag: "Zero Demolition",
    title: {
      en: "New Home / Vastu",
      gu: "નવું ઘર / વાસ્તુ શાસ્ત્ર",
      hi: "नया घर / वास्तु शास्त्र",
    },
    summary: {
      en: "Floor-plan directional energy alignment for home & office.",
      gu: "ઘર કે ઓફિસના નકશાની દિશા અને ઉર્જા સંતુલન.",
      hi: "घर व कार्यालय मानचित्र की दिशा एवं ऊर्जा संतुलन।",
    },
  },
  {
    id: "palmistry",
    trackType: "fixed",
    targetSlug: "palmistry-hastrekha-consultation",
    fallbackCategory: "vedic_astrology",
    shortTag: "Hastrekha",
    title: {
      en: "No Exact Birth Time (Palmistry)",
      gu: "જન્મ સમય વિના (હસ્તરેખા)",
      hi: "बिना जन्म समय (हस्तरेखा)",
    },
    summary: {
      en: "Sacred palm line & mount reading when birth details are unavailable.",
      gu: "જન્મ સમય ન હોય ત્યારે હાથની રેખાઓ દ્વારા માર્ગદર્શન.",
      hi: "जन्म समय न होने पर हस्तरेखा द्वारा सटीक मार्गदर्शन।",
    },
  },
  {
    id: "pooja",
    trackType: "inquiry",
    targetSlug: "live-nri-epooja-sankalp-vidhi",
    shortTag: "HD Live / On-Site",
    title: {
      en: "Family Pooja / Live E-Pooja",
      gu: "પરિવાર પૂજા / લાઇવ ઈ-પૂજા",
      hi: "परिवार पूजा / लाइव ई-पूजा",
    },
    summary: {
      en: "Gotra-Nakshatra Sankalp Vidhi in India or live over video.",
      gu: "ગોત્ર-નક્ષત્ર સંકલ્પ સાથે ઘરે કે વિદેશમાં લાઇવ પૂજા.",
      hi: "गोत्र-नक्षत्र संकल्प सहित प्रत्यक्ष या लाइव वीडियो पूजा।",
    },
  },
  {
    id: "katha",
    trackType: "inquiry",
    shortTag: "7-Day Saptah",
    title: {
      en: "Host Bhagwat Katha",
      gu: "શ્રીમદ્ ભાગવત કથા આયોજન",
      hi: "श्रीमद्भागवत कथा आयोजन",
    },
    summary: {
      en: "Organize a 7-day Bhagwat Saptah or satsang for your parivar.",
      gu: "પરિવાર કે સમાજ માટે ૭ દિવસીય ભાગવત સપ્તાહ આયોજન.",
      hi: "परिवार या समाज हेतु सप्तदिवसीय भागवत कथा आयोजन।",
    },
  },
];

function formatDeliveryModesLabel(modes: DeliveryMode[]): string {
  const hasOnline = modes.some(
    (m) => m === "online_video" || m === "online_audio"
  );
  const hasInPerson = modes.some(
    (m) => m === "in_person_residence" || m === "in_person_temple"
  );
  if (hasOnline && hasInPerson) {
    return "Online Video / In-Person";
  }
  if (hasOnline) {
    return "Online Video (Zoom / Google Meet)";
  }
  return "In-Person Session";
}

function findEarliestOpenSlot(params: {
  service: Service;
  visitorTimeZone: string;
  availabilityRules: AvailabilityRule[];
  overrides: DateAvailabilityOverride[];
  blockedRanges: BlockedDateRange[];
  bookings: Booking[];
  now: Date;
}): ComputedSlot | null {
  const {
    service,
    visitorTimeZone,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    now,
  } = params;

  for (let dayOffset = 0; dayOffset < 14; dayOffset += 1) {
    const candidateDate = new Date(
      now.getTime() + dayOffset * 24 * 60 * 60 * 1000
    );
    const dateISO = formatDateISOInTimezone(candidateDate, ANCHOR_TIMEZONE);
    const result = generateSlotsForDate({
      dateISO,
      service,
      visitorTimeZone,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: bookings,
      bufferMinutes: service.bufferAfterMinutes ?? 15,
      now,
    });
    const openSlot = result.slots.find((slot) => slot.isAvailable);
    if (openSlot) {
      return openSlot;
    }
  }

  return null;
}

export function SacredGuidanceFinder() {
  const {
    services,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    preferredCurrency,
    locale,
  } = useAppStore();
  const { timeZone, clientSessionTimestamp } = usePreferences();

  const [selectedNeed, setSelectedNeed] = useState<GuidanceNeedId>("career");

  const copy = FINDER_COPY[locale] ?? FINDER_COPY.en;
  const activeTimeZone = timeZone || ANCHOR_TIMEZONE;
  const localTzShort = getTimezoneShortCode(activeTimeZone);
  const referenceNow = clientSessionTimestamp
    ? new Date(clientSessionTimestamp)
    : new Date("2026-12-10T04:00:00Z");

  const activeOption =
    NEED_OPTIONS.find((item) => item.id === selectedNeed) ?? NEED_OPTIONS[0];
  const isConsultationTrack = activeOption.trackType === "fixed";

  const matchedService: Service | null = isConsultationTrack
    ? services.find(
        (item) =>
          item.isActive &&
          isFixedSlotService(item) &&
          item.slug === activeOption.targetSlug
      ) ??
      services.find(
        (item) =>
          item.isActive &&
          isFixedSlotService(item) &&
          item.category === activeOption.fallbackCategory
      ) ??
      services.find((item) => item.isActive && isFixedSlotService(item)) ??
      null
    : services.find(
        (item) => item.isActive && item.slug === activeOption.targetSlug
      ) ?? null;

  const earliestSlot =
    isConsultationTrack && matchedService !== null
      ? findEarliestOpenSlot({
          service: matchedService,
          visitorTimeZone: activeTimeZone,
          availabilityRules,
          overrides,
          blockedRanges,
          bookings,
          now: referenceNow,
        })
      : null;

  const scriptLeading =
    locale === "en" ? "leading-snug" : "leading-relaxed";

  return (
    <Reveal y={14}>
      <div
        className="rounded-3xl border border-marigold/45 bg-parchment/75 p-5 shadow-[var(--shadow-card)] sm:p-7 md:p-9"
        aria-labelledby="sacred-guidance-finder-heading"
      >
        {/* Header */}
        <div className="max-w-3xl">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-[11px] font-bold uppercase tracking-[0.2em] text-kumkum"
          >
            {copy.eyebrow}
          </p>
          <h2
            id="sacred-guidance-finder-heading"
            className={`text-sacred-gradient mt-2 font-display text-2xl font-semibold sm:text-3xl ${scriptLeading}`}
          >
            {copy.heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-umber sm:text-base">
            {copy.subtitle}
          </p>
        </div>

      {/* Step 1: Six Visual Goal Chips */}
      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-umber">
          {copy.stepOneLabel}
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
          {NEED_OPTIONS.map((option) => {
            const isSelected = selectedNeed === option.id;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedNeed(option.id)}
                className={`group flex min-h-[104px] w-full cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40 sm:p-4 ${
                  isSelected
                    ? "border-[#9E3B24] bg-ivory shadow-[var(--shadow-subtle)] ring-1 ring-[#C59B27]/45"
                    : "border-[#C59B27]/30 bg-ivory/80 hover:border-[#C59B27]/75 hover:bg-ivory"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isSelected
                        ? "border-[#C59B27]/55 bg-[#F1E8DC]"
                        : "border-border-subtle bg-parchment/70 group-hover:border-[#C59B27]/45"
                    }`}
                  >
                    {renderNeedArtwork(option.id, "h-7 w-7")}
                  </span>
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] sm:text-[10px] ${
                      option.trackType === "fixed"
                        ? "border-[#C59B27]/45 bg-parchment text-kumkum"
                        : "border-border-subtle bg-parchment/70 text-umber"
                    }`}
                  >
                    {option.shortTag}
                  </span>
                </div>

                <div className="mt-3">
                  <p
                    className={`font-display text-sm font-semibold text-ink sm:text-base ${scriptLeading}`}
                  >
                    {option.title[locale] ?? option.title.en}
                  </p>
                  <p className="mt-1 hidden text-xs leading-relaxed text-umber line-clamp-2 sm:block">
                    {option.summary[locale] ?? option.summary.en}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Recommended Path Card */}
      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-umber">
          {copy.stepTwoLabel}
        </p>

        {isConsultationTrack && matchedService ? (
          <div className="rounded-2xl border border-[#C59B27]/55 bg-ivory p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#F1E8DC]">
                    {renderNeedArtwork(selectedNeed, "h-8 w-8")}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-marigold/50 bg-parchment px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                        {copy.fixedBadge}
                      </span>
                      {matchedService.sanskritSubtitle ? (
                        <span className="text-xs font-medium text-umber">
                          {matchedService.sanskritSubtitle}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
                      {matchedService.title}
                    </h3>
                  </div>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-umber line-clamp-2">
                  {matchedService.shortDescription}
                </p>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                  <div className="rounded-xl border border-border-subtle bg-parchment/55 px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
                      {copy.durationLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {getConsultationSessionLabel(
                        matchedService,
                        preferredCurrency
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border-subtle bg-parchment/55 px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
                      {copy.modeLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {formatDeliveryModesLabel(matchedService.deliveryModes)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#C59B27]/50 bg-parchment px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                      {copy.feeLabel}
                    </p>
                    <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-kumkum">
                      {formatServicePriceLabel(matchedService, preferredCurrency)}
                    </p>
                  </div>
                </div>

                {/* Next Available Slot Strip */}
                <div className="rounded-xl border border-border-subtle bg-parchment/45 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                    {copy.nextSlotLabel}
                  </p>
                  {earliestSlot ? (
                    <div className="mt-1 flex flex-col gap-0.5 text-xs tabular-nums text-ink sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
                      <span className="font-semibold">
                        {earliestSlot.visitorDateLabel || earliestSlot.clientDate}{" "}
                        • {earliestSlot.clientTimeLabel} ({localTzShort})
                      </span>
                      {!earliestSlot.isSameZone ? (
                        <span className="text-umber">
                          IST: {earliestSlot.istDateLabel || earliestSlot.anchorDate}{" "}
                          • {earliestSlot.anchorTimeLabel}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-umber">
                      Open consultation dates can be selected directly inside the slot calendar.
                    </p>
                  )}
                </div>
              </div>

              {/* Action Column */}
              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-64 lg:flex-col">
                <Link
                  href={`/book?service=${matchedService.slug}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-kumkum px-5 py-3 text-center text-sm font-semibold text-ivory transition-colors hover:bg-kumkum-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/50"
                >
                  {copy.bookCta}
                </Link>
                <Link
                  href={`/services/${matchedService.slug}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-border-subtle bg-parchment/70 px-5 py-2.5 text-center text-sm font-medium text-ink transition-colors hover:border-marigold hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40"
                >
                  {copy.readDetails}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#C59B27]/45 bg-ivory p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#F1E8DC]">
                    {renderNeedArtwork(selectedNeed, "h-8 w-8")}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
                        {copy.dakshinaPolicyBadge}
                      </span>
                      <span className="text-xs font-medium text-kumkum">
                        {selectedNeed === "katha"
                          ? "Vyaspeeth & Samiti Planning"
                          : "India In-Person & Live NRI E-Pooja"}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
                      {selectedNeed === "katha"
                        ? "Shrimad Bhagwat Katha, Nani Bai Ro Mayro & Sacred Utsavs"
                        : matchedService?.title ??
                          "Vedic Pooja, Rudrabhishek, Vastu Shanti & Live NRI E-Pooja"}
                    </h3>
                  </div>
                </div>

                <div className="rounded-xl border border-marigold/45 bg-parchment/75 px-4 py-3">
                  <p className="text-sm font-semibold text-kumkum">
                    {copy.dakshinaPolicyTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-umber line-clamp-2 sm:text-sm">
                    {selectedNeed === "katha"
                      ? "Share your preferred month, city, and committee details so Pujya Shree Raghu Dada's desk coordinates auspicious dates and Vyaspeeth planning directly."
                      : "Families in India or abroad connect directly with the Seva Desk to finalize Panchang Muhurat, Gotra Sankalp, live video link, Samagri, and respectful Dakshina."}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-64 lg:flex-col">
                <Link
                  href={`/contact?intent=${
                    selectedNeed === "katha" ? "katha" : "pooja"
                  }${matchedService ? `&service=${matchedService.slug}` : ""}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-kumkum px-5 py-3 text-center text-sm font-semibold text-ivory transition-colors hover:bg-kumkum-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/50"
                >
                  {copy.inquireCta}
                </Link>
                <Link
                  href={
                    matchedService
                      ? `/services/${matchedService.slug}`
                      : selectedNeed === "katha"
                        ? "/services#bhagwat-katha"
                        : "/services#pooja-epooja"
                  }
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-border-subtle bg-parchment/70 px-5 py-2.5 text-center text-sm font-medium text-ink transition-colors hover:border-marigold hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40"
                >
                  {selectedNeed === "katha"
                    ? "Explore Katha Overview"
                    : "View Pooja Details"}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
    </Reveal>
  );
}
