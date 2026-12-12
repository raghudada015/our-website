"use client";

import Link from "next/link";
import { useMemo } from "react";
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
import type { DeliveryMode, Service } from "@/lib/types";

function renderBookingArtwork(service: Service) {
  if (service.category === "muhurat_vastu" || service.slug.includes("vastu")) {
    return <VastuMandalaArtwork className="h-8 w-8" />;
  }
  if (service.slug.includes("marriage") || service.slug.includes("milan")) {
    return <MarriageMilanArtwork className="h-8 w-8" />;
  }
  if (service.slug.includes("palm") || service.slug.includes("hastrekha")) {
    return <HastrekhaPalmArtwork className="h-8 w-8" />;
  }
  return <KundliChartArtwork className="h-8 w-8" />;
}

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
    title: "Online Video (Zoom / WhatsApp Video)",
    guidance: "Recommended for India & Worldwide • Private 1-on-1 call",
  },
  online_audio: {
    title: "Online Audio Consultation",
    guidance: "Private voice consultation across any timezone",
  },
  in_person_temple: {
    title: "In-Person Consultation",
    guidance: "Scheduled personal visit at Pujya Shree Raghu Dada's desk",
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

  const handleCurrencyPick = (nextCurrency: "INR" | "USD" | "GBP") => {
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
        <div className="rounded-2xl border border-marigold/60 bg-parchment p-4 text-sm text-ink">
          <p className="font-semibold text-kumkum">
            {nonFixedNoticeServiceTitle} is coordinated directly with our Seva
            Desk
          </p>
          <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
            Fixed-slot checkout below is exclusively for Astrology &amp; Vastu
            consultations. To finalize Muhurat, Samagri, and Dakshina for{" "}
            {nonFixedNoticeServiceTitle}, please use our inquiry desk.
          </p>
          <Link
            href="/contact?intent=pooja"
            className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-kumkum underline decoration-marigold/70 underline-offset-4 sm:text-sm"
          >
            <span>Go to Pooja &amp; Katha Inquiry Form</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : null}

      {/* Top Utility Bar: Active Currency & Timezone + 1-Tap Switcher */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-parchment/75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
            Step 01 • Select Consultation
          </p>
          <p className="mt-1 text-xs text-umber sm:text-sm">
            Showing fees in{" "}
            <strong className="font-semibold text-ink">
              {currency === "INR"
                ? "INR (₹)"
                : currency === "GBP"
                  ? "GBP (£)"
                  : "USD ($)"}
            </strong>{" "}
            • Slots adapt to{" "}
            <strong className="font-semibold text-ink">{timezoneShort}</strong>
          </p>
        </div>

        <div
          role="group"
          aria-label="Consultation display currency"
          className="inline-flex self-start rounded-full border border-border-subtle bg-ivory p-1 sm:self-auto"
        >
          <button
            type="button"
            onClick={() => handleCurrencyPick("INR")}
            aria-pressed={currency === "INR"}
            className={`min-h-[42px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
              currency === "INR"
                ? "bg-kumkum text-ivory"
                : "text-umber hover:text-ink"
            }`}
          >
            INR ₹
          </button>
          <button
            type="button"
            onClick={() => handleCurrencyPick("USD")}
            aria-pressed={currency === "USD"}
            className={`min-h-[42px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
              currency === "USD"
                ? "bg-kumkum text-ivory"
                : "text-umber hover:text-ink"
            }`}
          >
            USD $
          </button>
          <button
            type="button"
            onClick={() => handleCurrencyPick("GBP")}
            aria-pressed={currency === "GBP"}
            className={`min-h-[42px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
              currency === "GBP"
                ? "bg-kumkum text-ivory"
                : "text-umber hover:text-ink"
            }`}
          >
            GBP £
          </button>
        </div>
      </div>

      {/* Service Selection Radio Cards */}
      <div>
        <h2 className="font-display text-2xl font-semibold text-ink">
          Choose Astrology or Vastu Consultation
        </h2>
        <div
          role="radiogroup"
          aria-label="Available fixed-slot consultations"
          className="mt-4 grid grid-cols-1 gap-4"
        >
          {fixedSlotServices.map((service) => {
            const isSelected = service.id === selectedServiceId;
            const categoryLabel =
              service.category === "muhurat_vastu" ? "Vastu" : "Astrology";
            const priceFormatted = formatServicePriceLabel(service, currency);

            return (
              <button
                key={service.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectService(service)}
                className={`flex min-h-[88px] w-full cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center sm:gap-5 sm:p-5 ${
                  isSelected
                    ? "border-kumkum bg-ivory shadow-[var(--shadow-subtle)] ring-1 ring-[#C59B27]/50"
                    : "border-[#C59B27]/30 bg-parchment/45 hover:border-marigold/80 hover:bg-ivory/80"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#F1E8DC]">
                    {renderBookingArtwork(service)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-kumkum">
                        {categoryLabel}
                      </span>
                      <span className="text-xs font-medium text-umber">
                        {getConsultationSessionLabel(service, currency)}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                      {service.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-umber sm:text-sm">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border-subtle pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-umber">
                      Fee
                    </p>
                    <p className="font-display text-2xl font-semibold leading-none tabular-nums text-kumkum">
                      {priceFormatted}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? "border-marigold bg-marigold text-ivory"
                        : "border-border-strong bg-ivory text-transparent"
                    }`}
                  >
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Consultation Mode Picker */}
      {selectedService ? (
        <div className="rounded-2xl border border-border-subtle bg-parchment/50 p-5">
          <h3 className="font-display text-xl font-semibold text-ink">
            Choose Consultation Mode
          </h3>
          <p className="mt-1 text-xs text-umber sm:text-sm">
            Select how you would like to connect with Pujya Shree Raghu Dada.
          </p>

          <div
            role="radiogroup"
            aria-label="Consultation delivery mode"
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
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
                  className={`flex min-h-[52px] items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                    isModeSelected
                      ? "border-kumkum bg-ivory ring-1 ring-kumkum/20"
                      : "border-border-subtle bg-ivory/75 hover:border-marigold"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isModeSelected
                        ? "border-marigold bg-marigold text-ivory"
                        : "border-border-strong bg-parchment"
                    }`}
                  >
                    {isModeSelected ? (
                      <span className="h-2 w-2 rounded-full bg-ivory" />
                    ) : null}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">
                      {meta.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-umber">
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
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-parchment p-4 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-umber sm:text-sm">
          Looking to plan a{" "}
          <strong className="font-semibold text-ink">
            Vedic Pooja, Live NRI E-Pooja, or Shrimad Bhagwat Katha
          </strong>
          ? Those rituals are customized to your Muhurat &amp; Dakshina —
        </p>
        <Link
          href="/contact?intent=pooja"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment/80 sm:text-sm"
        >
          <span>Connect with Desk</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
