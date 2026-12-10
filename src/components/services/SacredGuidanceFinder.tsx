"use client";

import Link from "next/link";
import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { ZAxisScrollStage } from "@/components/ui/MotionPrimitives";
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

type GuidanceNeedId = "kundli" | "vastu" | "pooja" | "katha";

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
  title: Record<DevotionalLocale, string>;
  summary: Record<DevotionalLocale, string>;
}> = [
  {
    id: "kundli",
    trackType: "fixed",
    title: {
      en: "Birth Chart & Life Guidance",
      gu: "જન્મકુંડળી અને જીવન માર્ગદર્શન",
      hi: "जन्म कुंडली एवं जीवन मार्गदर्शन",
    },
    summary: {
      en: "Janam Kundli reading, marriage compatibility, career decisions, and planetary dasha clarity.",
      gu: "જન્મકુંડળી વિશ્લેષણ, વિવાહ મેળાપક, કારકિર્દી અને ગ્રહ દશા માર્ગદર્શન.",
      hi: "जन्मपत्रिका विश्लेषण, विवाह मिलान, करियर एवं ग्रह दशा स्पष्टता।",
    },
  },
  {
    id: "vastu",
    trackType: "fixed",
    title: {
      en: "Home & Office Vastu",
      gu: "ઘર અને ઓફિસ વાસ્તુ",
      hi: "गृह एवं कार्यालय वास्तु",
    },
    summary: {
      en: "Directional floor-plan review, practical non-structural remedies, and Muhurat alignment.",
      gu: "નકશા મુજબ દિશા વિશ્લેષણ, સરળ વાસ્તુ ઉપાય અને શુભ મુહૂર્ત પરામર્શ.",
      hi: "मानचित्र दिशा समीक्षा, सरल वास्तु सुधार एवं शुभ मुहूर्त परामर्श।",
    },
  },
  {
    id: "pooja",
    trackType: "inquiry",
    title: {
      en: "Pooja & Live NRI E-Pooja",
      gu: "પૂજા અને લાઇવ NRI ઈ-પૂજા",
      hi: "पूजा एवं लाइव NRI ई-पूजा",
    },
    summary: {
      en: "Rudrabhishek, Griha Pravesh, Vastu Shanti, or Satyanarayan Puja — in person or via live video.",
      gu: "રુદ્રાભિષેક, ગૃહપ્રવેશ, વાસ્તુ શાંતિ કે સત્યનારાયણ પૂજા — પ્રત્યક્ષ અથવા લાઇવ વીડિયોથી.",
      hi: "रुद्राभिषेक, गृहप्रवेश, वास्तु शांति या सत्यनारायण पूजा — प्रत्यक्ष या लाइव वीडियो द्वारा।",
    },
  },
  {
    id: "katha",
    trackType: "inquiry",
    title: {
      en: "Host a Shrimad Bhagwat Katha",
      gu: "શ્રીમદ્ ભાગવત કથા આયોજન",
      hi: "श्रीमद्भागवत कथा आयोजन",
    },
    summary: {
      en: "7-day Shrimad Bhagwat Saptah, Nani Bai Ro Mayro, or devotional Satsang with committee support.",
      gu: "સપ્તાહ જ્ઞાનયજ્ઞ, નાની બાઈ રો માયરો અથવા સત્સંગ આયોજન માટે સમિતિ સંપર્ક.",
      hi: "सप्तदिवसीय श्रीमद्भागवत सप्ताह, नानी बाई रो मायरो अथवा सत्संग निमंत्रण।",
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

  const [selectedNeed, setSelectedNeed] = useState<GuidanceNeedId>("kundli");

  const copy = FINDER_COPY[locale] ?? FINDER_COPY.en;
  const activeTimeZone = timeZone || ANCHOR_TIMEZONE;
  const localTzShort = getTimezoneShortCode(activeTimeZone);
  const referenceNow = clientSessionTimestamp
    ? new Date(clientSessionTimestamp)
    : new Date("2026-12-10T04:00:00Z");

  const isConsultationTrack =
    selectedNeed === "kundli" || selectedNeed === "vastu";

  const matchedService: Service | null = isConsultationTrack
    ? services.find(
        (item) =>
          item.isActive &&
          isFixedSlotService(item) &&
          item.category ===
            (selectedNeed === "kundli" ? "vedic_astrology" : "muhurat_vastu")
      ) ??
      services.find((item) => item.isActive && isFixedSlotService(item)) ??
      null
    : null;

  const earliestSlot =
    matchedService !== null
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
    <ZAxisScrollStage>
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

      {/* Step 1: Four Need Cards */}
      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-umber">
          {copy.stepOneLabel}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NEED_OPTIONS.map((option) => {
            const isSelected = selectedNeed === option.id;
            const badgeText =
              option.trackType === "fixed"
                ? copy.fixedBadge
                : copy.inquiryBadge;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedNeed(option.id)}
                className={`flex min-h-[56px] w-full flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40 ${
                  isSelected
                    ? "border-marigold bg-ivory"
                    : "border-border-subtle bg-ivory/75 hover:border-marigold/70 hover:bg-ivory"
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      option.trackType === "fixed"
                        ? "border-marigold/40 bg-parchment text-kumkum"
                        : "border-border-subtle bg-parchment/70 text-umber"
                    }`}
                  >
                    {badgeText}
                  </span>
                  <p
                    className={`mt-2.5 font-display text-base font-semibold text-ink ${scriptLeading}`}
                  >
                    {option.title[locale] ?? option.title.en}
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-umber">
                  {option.summary[locale] ?? option.summary.en}
                </p>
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
          <div className="rounded-xl border border-marigold/60 bg-ivory p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-marigold/50 bg-parchment px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                    {copy.fixedBadge}
                  </span>
                  {matchedService.sanskritSubtitle ? (
                    <span className="text-xs font-medium text-umber">
                      {matchedService.sanskritSubtitle}
                    </span>
                  ) : null}
                </div>

                <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                  {matchedService.title}
                </h3>

                <p className="max-w-2xl text-sm leading-relaxed text-umber">
                  {matchedService.shortDescription}
                </p>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                  <div className="rounded-lg border border-border-subtle bg-parchment/55 px-3.5 py-2.5">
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

                  <div className="rounded-lg border border-border-subtle bg-parchment/55 px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
                      {copy.modeLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {formatDeliveryModesLabel(matchedService.deliveryModes)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-marigold/50 bg-parchment px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                      {copy.feeLabel}
                    </p>
                    <p className="mt-0.5 font-display text-lg font-semibold text-kumkum">
                      {formatServicePriceLabel(matchedService, preferredCurrency)}
                    </p>
                  </div>
                </div>

                {/* Next Available Slot Strip */}
                <div className="rounded-lg border border-border-subtle bg-parchment/45 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-kumkum">
                    {copy.nextSlotLabel}
                  </p>
                  {earliestSlot ? (
                    <div className="mt-1 flex flex-col gap-0.5 text-xs text-ink sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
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
                  href={`/book?service=${matchedService.id}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-kumkum px-5 py-3 text-center text-sm font-semibold text-ivory transition-colors hover:bg-kumkum/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/50"
                >
                  {copy.bookCta}
                </Link>
                <Link
                  href={`/services/${matchedService.slug}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-border-subtle bg-parchment/70 px-5 py-2.5 text-center text-sm font-medium text-ink transition-colors hover:border-marigold hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40"
                >
                  {copy.readDetails}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border-subtle bg-ivory p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
                    {copy.dakshinaPolicyBadge}
                  </span>
                  <span className="text-xs font-medium text-kumkum">
                    {selectedNeed === "katha"
                      ? "Vyaspeeth & Samiti Planning"
                      : "India In-Person & Live NRI E-Pooja"}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                  {selectedNeed === "katha"
                    ? "Shrimad Bhagwat Katha, Nani Bai Ro Mayro & Sacred Utsavs"
                    : "Vedic Pooja, Rudrabhishek, Vastu Shanti & Live NRI E-Pooja"}
                </h3>

                <div className="rounded-lg border border-marigold/45 bg-parchment/75 px-4 py-3">
                  <p className="text-sm font-semibold text-kumkum">
                    {copy.dakshinaPolicyTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
                    {selectedNeed === "katha"
                      ? "There is no fixed online ticket or fee. Share your preferred month, city, and organizing committee details so Pujya Shree Raghu Dada's Katha desk can coordinate auspicious dates, Vyaspeeth arrangements, and community Satsang logistics personally."
                      : "Pooja & E-Pooja ceremonies never carry fixed online pricing. Families in India or abroad (US, UK, Canada, UAE, Australia) connect directly with the desk to finalize Panchang Muhurat, Gotra Sankalpam, live video participation, Samagri checklist, and respectful Dakshina."}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-64 lg:flex-col">
                <Link
                  href={`/contact?intent=${
                    selectedNeed === "katha" ? "katha" : "pooja"
                  }`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-kumkum px-5 py-3 text-center text-sm font-semibold text-ivory transition-colors hover:bg-kumkum/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/50"
                >
                  {copy.inquireCta}
                </Link>
                <Link
                  href={
                    selectedNeed === "katha"
                      ? "/services#bhagwat-katha" // Commented out /katha schedule route
                      : "/services#pooja-epooja"
                  }
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-border-subtle bg-parchment/70 px-5 py-2.5 text-center text-sm font-medium text-ink transition-colors hover:border-marigold hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40"
                >
                  {selectedNeed === "katha"
                    ? "Explore Katha Overview"
                    : "Explore Pooja Vidhis"}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
    </ZAxisScrollStage>
  );
}
