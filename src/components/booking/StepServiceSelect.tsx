"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import { ConsultationServiceArtwork } from "@/components/ui/SacredIllustrations";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
  isFixedSlotService,
} from "@/lib/currency";
import {
  getConsultationFeeRangeLabel,
  getFlagshipServices,
} from "@/lib/serviceHelpers";
import type { DeliveryMode, Service } from "@/lib/types";

interface StepServiceSelectProps {
  selectedServiceId: string;
  selectedMode: DeliveryMode | null;
  onSelectService: (service: Service) => void;
  onSelectMode: (mode: DeliveryMode) => void;
  nonFixedNoticeServiceTitle?: string | null;
}

const DELIVERY_MODE_META: Record<
  DeliveryMode,
  { title: string; guidance: string }
> = {
  online_video: {
    title: "Online Video (Google Meet / WhatsApp Video)",
    guidance: "Recommended worldwide • Private 1-on-1 call",
  },
  online_audio: {
    title: "Online Audio Consultation",
    guidance: "Private voice consultation across any timezone",
  },
  in_person_temple: {
    title: "In-Person Consultation",
    guidance: "Personal visit at Pujya Shree Raghu Dada's Surat desk",
  },
  in_person_residence: {
    title: "In-Person Residence / Site Visit",
    guidance: "On-site visit in India (coordinated after confirmation)",
  },
  on_site_katha: {
    title: "On-Site Katha",
    guidance: "Scheduled community event",
  },
};

export function StepServiceSelect({
  selectedServiceId,
  selectedMode,
  onSelectService,
  onSelectMode,
  nonFixedNoticeServiceTitle,
}: StepServiceSelectProps) {
  const {
    services,
    preferredCurrency: currency,
    setPreferredCurrency: setCurrency,
  } = useAppStore();
  const { timezoneShort, setCurrency: setPrefCurrency } = usePreferences();

  const isIndiaRegion = currency === "INR";
  const isGbpDisplay = currency === "GBP";
  const displayCurrency = currency;

  const handleRegionCurrencyPick = (nextCurrency: "INR" | "USD") => {
    setCurrency(nextCurrency);
    setPrefCurrency(nextCurrency);
  };

  const fixedSlotServices = useMemo(
    () =>
      services
        .filter((service) => service.isActive && isFixedSlotService(service))
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const {
    flagshipServices,
    secondaryServices,
    inrFeeRange,
    usdFeeRange,
    gbpFeeRange,
    secondaryFeeLabel,
  } = useMemo(() => {
    const partitioned = getFlagshipServices(fixedSlotServices);
    return {
      flagshipServices: partitioned.flagshipList,
      secondaryServices: partitioned.secondaryList,
      inrFeeRange: getConsultationFeeRangeLabel(fixedSlotServices, "INR"),
      usdFeeRange: getConsultationFeeRangeLabel(fixedSlotServices, "USD"),
      gbpFeeRange: getConsultationFeeRangeLabel(fixedSlotServices, "GBP"),
      secondaryFeeLabel: getConsultationFeeRangeLabel(
        partitioned.secondaryList,
        displayCurrency
      ),
    };
  }, [displayCurrency, fixedSlotServices]);

  const selectedService = useMemo(
    () =>
      fixedSlotServices.find((service) => service.id === selectedServiceId) ??
      null,
    [fixedSlotServices, selectedServiceId]
  );

  return (
    <div className="space-y-6">
      {/* Inquiry-Only Redirect Banner if user landed from a Pooja/Katha URL */}
      {nonFixedNoticeServiceTitle ? (
        <div className="temple-card-ivory gold-shimmer-border rounded-2xl p-4 text-sm text-[#1E1B18]">
          <p className="font-semibold text-[#9E3B24]">
            {nonFixedNoticeServiceTitle} is coordinated directly with our Desk
          </p>
          <p className="mt-1 text-xs text-[#5C534A] sm:text-sm">
            Fixed-slot checkout is for Astrology &amp; Vastu consultations. Plan
            Muhurat, Samagri &amp; Dakshina directly via our inquiry form.
          </p>
          <Link
            href="/contact?intent=pooja"
            className="mt-2 inline-flex min-h-[42px] items-center gap-1.5 text-xs font-semibold text-[#9E3B24] underline decoration-[#C59B27]/70 underline-offset-4 sm:text-sm"
          >
            <span>Go to Pooja &amp; Katha Inquiry Form</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : null}

      {/* Synchronized India (₹) vs Overseas NRI ($) Region Switcher */}
      <div className="temple-card-dark gold-shimmer-border flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#F0D278]">
            Step 01 • Region &amp; Consultation
          </p>
          <p className="mt-1 text-xs text-[#D8CBB8] sm:text-sm">
            {isIndiaRegion
              ? `India Residents${inrFeeRange ? ` • INR ${inrFeeRange}` : ""} • Timezone: ${timezoneShort}`
              : isGbpDisplay
                ? `UK GBP Preview${gbpFeeRange ? ` (${gbpFeeRange})` : ""} • Razorpay checkout settles in USD${usdFeeRange ? ` (${usdFeeRange})` : ""}`
                : `Overseas NRI${usdFeeRange ? ` • USD ${usdFeeRange}` : ""} • Auto-syncs to ${timezoneShort}`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Consultation region currency"
          className="inline-flex self-start rounded-full border border-[#C59B27]/55 bg-[#120A07]/85 p-1 sm:self-auto"
        >
          <SacredTabPill
            layoutId="booking-step1-currency-pill"
            isActive={isIndiaRegion}
            onClick={() => handleRegionCurrencyPick("INR")}
            activeBgClassName="border border-[#F0D278]/70 bg-[#9E3B24] shadow-sm"
            inactiveClassName="border border-transparent bg-transparent text-[#D8CBB8] hover:text-[#FAF6F0]"
            activeTextClassName="text-[#FAF6F0]"
            className="min-h-[38px] px-3.5 py-1 text-xs font-semibold"
          >
            <CountryFlag
              code="IN"
              className="h-3 w-4 shrink-0 rounded-[2px] border border-white/15"
            />
            <span>India (₹)</span>
          </SacredTabPill>

          <SacredTabPill
            layoutId="booking-step1-currency-pill"
            isActive={!isIndiaRegion}
            onClick={() => handleRegionCurrencyPick("USD")}
            activeBgClassName="border border-[#F0D278]/70 bg-[#9E3B24] shadow-sm"
            inactiveClassName="border border-transparent bg-transparent text-[#D8CBB8] hover:text-[#FAF6F0]"
            activeTextClassName="text-[#FAF6F0]"
            className="min-h-[38px] px-3.5 py-1 text-xs font-semibold"
          >
            <svg
              viewBox="0 0 18 18"
              fill="none"
              className="h-3.5 w-3.5 shrink-0 text-[#F0D278]"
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
                d="M9 2.25C10.9 4.2 11.8 6.45 11.8 9C11.8 11.55 10.9 13.8 9 15.75M2.5 9H15.5"
                stroke="currentColor"
                strokeWidth="1.15"
              />
            </svg>
            <span>Overseas NRI ($)</span>
          </SacredTabPill>
        </div>
      </div>

      {fixedSlotServices.length === 0 ? (
        <div className="temple-card-ivory gold-shimmer-border rounded-2xl p-6 text-center">
          <p className="font-display text-2xl font-semibold text-[#1E1B18]">
            Consultation Slots Are Currently Paused
          </p>
          <p className="mt-1.5 text-sm text-[#5C534A]">
            Please reach out directly to schedule your personal consultation with
            our Seva Desk.
          </p>
          <Link
            href="/contact?intent=general"
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#9E3B24] px-6 text-xs font-semibold text-[#FAF6F0]"
          >
            Contact Seva Desk →
          </Link>
        </div>
      ) : (
        <div role="radiogroup" aria-label="Available fixed-slot consultations">
          {flagshipServices.length > 0 ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[#1E1B18]">
                  Flagship Consultations
                </h2>
                <span className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                  Most Popular
                </span>
              </div>

              {/* Row 1: Flagship Consultations */}
              <div
                className={`mt-3 grid grid-cols-1 gap-4 ${
                  flagshipServices.length > 1 ? "sm:grid-cols-2" : ""
                }`}
              >
                {flagshipServices.map((service) => {
                  const isSelected = service.id === selectedServiceId;
                  const priceFormatted = formatServicePriceLabel(
                    service,
                    displayCurrency
                  );
                  const isKundli = service.id === "srv-kundli-life";

                  return (
                    <button
                      key={service.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectService(service)}
                      className={`gold-shimmer-border flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                        isSelected
                          ? "border-[#9E3B24] bg-[#1A120E] text-[#FAF6F0] shadow-[var(--shadow-temple-dark)] ring-2 ring-[#F0D278]/70"
                          : "border-[#C59B27]/45 bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27] hover:shadow-[var(--shadow-card)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border p-1.5 ${
                            isSelected
                              ? "border-[#F0D278]/60 bg-[#281712]"
                              : "border-[#C59B27]/50 bg-[#F2E9DC]"
                          }`}
                        >
                          <ConsultationServiceArtwork
                            service={service}
                            className="h-full w-full"
                          />
                        </span>

                        <div className="text-right">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 font-ceremonial-eyebrow text-[9px] font-bold ${
                              isSelected
                                ? "bg-[#9E3B24] text-[#FAF6F0]"
                                : "border border-[#C59B27]/45 bg-[#F2E9DC] text-[#9E3B24]"
                            }`}
                          >
                            {service.badge ||
                              (isKundli ? "Most Requested" : "Home & Commercial")}
                          </span>
                          <p
                            className={`mt-1.5 font-display text-3xl font-bold leading-none tabular-sacred ${
                              isSelected ? "text-[#F0D278]" : "text-[#9E3B24]"
                            }`}
                          >
                            {priceFormatted}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <h3
                          className={`font-display text-2xl font-semibold leading-snug ${
                            isSelected ? "text-[#FAF6F0]" : "text-[#1E1B18]"
                          }`}
                        >
                          {service.title}
                        </h3>
                        <p
                          className={`mt-1 line-clamp-2 text-xs leading-snug ${
                            isSelected ? "text-[#D8CBB8]" : "text-[#5C534A]"
                          }`}
                        >
                          {service.shortDescription}
                        </p>
                      </div>

                      <div
                        className={`mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold ${
                          isSelected
                            ? "border-[#C59B27]/25 text-[#E8C973]"
                            : "border-[#E2D6C5] text-[#5C534A]"
                        }`}
                      >
                        <span>
                          {getConsultationSessionLabel(service, displayCurrency)}
                        </span>
                        <span
                          className={
                            isSelected ? "text-[#FAF6F0]" : "text-[#9E3B24]"
                          }
                        >
                          {isSelected ? "Selected ✓" : "Select →"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          {/* Row 2: Secondary Consultations (Live Fees & Newly Added Services) */}
          {secondaryServices.length > 0 ? (
            <div className={flagshipServices.length > 0 ? "mt-6" : ""}>
              <p className="font-ceremonial-eyebrow text-[11px] font-bold text-[#9E3B24]">
                {secondaryFeeLabel
                  ? `Additional Sacred Consultations (${secondaryFeeLabel})`
                  : "Additional Sacred Consultations"}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {secondaryServices.map((service) => {
                  const isSelected = service.id === selectedServiceId;
                  const priceFormatted = formatServicePriceLabel(
                    service,
                    displayCurrency
                  );

                  return (
                    <button
                      key={service.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectService(service)}
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        isSelected
                          ? "border-[#9E3B24] bg-[#1A120E] text-[#FAF6F0] shadow-[var(--shadow-subtle)] ring-2 ring-[#F0D278]/70"
                          : "border-[#C59B27]/35 bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border p-1 ${
                            isSelected
                              ? "border-[#F0D278]/60 bg-[#281712]"
                              : "border-[#C59B27]/45 bg-[#F2E9DC]"
                          }`}
                        >
                          <ConsultationServiceArtwork
                            service={service}
                            className="h-full w-full"
                          />
                        </span>
                        <span
                          className={`font-display text-xl font-bold tabular-sacred ${
                            isSelected ? "text-[#F0D278]" : "text-[#9E3B24]"
                          }`}
                        >
                          {priceFormatted}
                        </span>
                      </div>

                      <div className="mt-3">
                        <h3
                          className={`font-display text-lg font-semibold leading-snug ${
                            isSelected ? "text-[#FAF6F0]" : "text-[#1E1B18]"
                          }`}
                        >
                          {service.title}
                        </h3>
                        <p
                          className={`mt-1 line-clamp-2 text-xs leading-snug ${
                            isSelected ? "text-[#D8CBB8]" : "text-[#5C534A]"
                          }`}
                        >
                          {service.shortDescription}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Consultation Mode Picker */}
      {selectedService ? (
        <div className="temple-card-ivory gold-shimmer-border rounded-2xl p-5">
          <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
            Choose Consultation Mode
          </h3>
          <div
            role="radiogroup"
            aria-label="Consultation delivery mode"
            className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {selectedService.deliveryModes.map((mode) => {
              const meta = DELIVERY_MODE_META[mode];
              const isModeSelected = selectedMode === mode;

              return (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={isModeSelected}
                  onClick={() => onSelectMode(mode)}
                  className={`flex min-h-[54px] cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                    isModeSelected
                      ? "border-[#9E3B24] bg-[#FAF6F0] ring-1 ring-[#C59B27]"
                      : "border-[#CEBFA8] bg-[#FAF6F0]/70 hover:border-[#C59B27]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isModeSelected
                        ? "border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0]"
                        : "border-[#CEBFA8] bg-[#F2E9DC]"
                    }`}
                  >
                    {isModeSelected ? (
                      <span className="h-2 w-2 rounded-full bg-[#FAF6F0]" />
                    ) : null}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[#1E1B18]">
                      {meta.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#5C534A]">
                      {meta.guidance}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Pooja & Katha Redirect Note */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#C59B27]/35 bg-[#F2E9DC]/75 p-4 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-[#5C534A] sm:text-sm">
          Planning a{" "}
          <strong className="font-semibold text-[#1E1B18]">
            Yagna, Puja, Videsh Visa Puja, or Bhagwat Katha
          </strong>
          ? Those ceremonies have custom Panchang Muhurat &amp; Dakshina.
        </p>
        <Link
          href="/contact?intent=pooja"
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#9E3B24] transition-colors hover:border-[#C59B27] sm:text-sm"
        >
          <span>Connect with Desk</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
