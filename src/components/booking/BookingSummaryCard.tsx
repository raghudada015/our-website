"use client";

import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
} from "@/lib/currency";
import type { ComputedSlot, DeliveryMode, Service } from "@/lib/types";

interface BookingSummaryCardProps {
  selectedService: Service | null;
  selectedMode: DeliveryMode | null;
  selectedDateLabel?: string | null;
  selectedSlot?: ComputedSlot | null;
}

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video (Google Meet / WhatsApp)",
  online_audio: "Online Audio Call",
  in_person_temple: "In-Person Consultation",
  in_person_residence: "In-Person Residence / Site Visit",
  on_site_katha: "On-Site Event",
};

export function BookingSummaryCard({
  selectedService,
  selectedMode,
  selectedDateLabel,
  selectedSlot,
}: BookingSummaryCardProps) {
  const { preferredCurrency: currency } = useAppStore();
  const { timezoneShort } = usePreferences();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const feeDisplay = selectedService
    ? formatServicePriceLabel(selectedService, currency)
    : "—";

  const slotPrimaryLine = selectedSlot
    ? `${selectedSlot.istDateLabel ?? selectedDateLabel ?? selectedSlot.anchorDate} • ${selectedSlot.anchorTimeLabel}`
    : "Selected in Step 02";

  const slotLocalSecondaryLine =
    selectedSlot && !selectedSlot.isSameZone
      ? `${selectedSlot.visitorDateLabel ?? selectedSlot.clientDate} • ${selectedSlot.clientTimeLabel}`
      : null;

  const summaryBody = (
    <>
      <dl className="space-y-3 text-sm">
        <div className="flex items-start justify-between gap-4">
          <dt className="text-umber">Consultation</dt>
          <dd className="text-right font-semibold text-ink">
            {selectedService ? selectedService.title : "Not selected yet"}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-4">
          <dt className="text-umber">Mode</dt>
          <dd className="text-right font-medium text-ink">
            {selectedMode ? MODE_LABELS[selectedMode] : "Select mode"}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-4">
          <dt className="text-umber">Session</dt>
          <dd className="text-right font-medium text-ink">
            {selectedService
              ? getConsultationSessionLabel(selectedService, currency)
              : "—"}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-4">
          <dt className="text-umber">Date &amp; Time (IST)</dt>
          <dd className="text-right font-medium text-ink">
            <span className="block">{slotPrimaryLine}</span>
            {slotLocalSecondaryLine ? (
              <span className="mt-0.5 block text-xs text-umber">
                Local: {slotLocalSecondaryLine}
              </span>
            ) : null}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-4">
          <dt className="text-umber">Schedule Timezone</dt>
          <dd className="text-right font-medium text-ink">
            {timezoneShort === "IST"
              ? "IST (India Standard Time)"
              : `IST • Local: ${timezoneShort}`}
          </dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-border-subtle pt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-umber">
            Consultation Fee
          </span>
          <span className="font-display text-2xl font-semibold text-kumkum">
            {feeDisplay}
          </span>
        </div>
        {selectedService && currency === "GBP" ? (
          <p className="mt-1.5 text-right text-[11px] font-medium text-umber">
            International Razorpay checkout settles in{" "}
            <strong className="font-semibold text-ink">
              USD ({formatServicePriceLabel(selectedService, "USD")})
            </strong>
          </p>
        ) : null}
      </div>

      <ul className="mt-5 space-y-1.5 border-t border-border-subtle pt-4 text-xs text-umber">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-marigold" />
          <span>100% Private Consultation</span>
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-marigold" />
          <span>
            IST Master Schedule (
            {timezoneShort === "IST" ? "IST" : `IST + ${timezoneShort}`})
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-marigold" />
          <span>Instant Confirmation</span>
        </li>
      </ul>
    </>
  );

  return (
    <>
      {/* Desktop Sticky Summary Rail */}
      <aside
        aria-label="Consultation booking summary"
        className="hidden rounded-2xl border border-border-subtle bg-parchment/80 p-6 lg:sticky lg:top-24 lg:block"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
          Booking Summary
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
          Consultation Overview
        </h2>
        <div className="mt-5">{summaryBody}</div>
      </aside>

      {/* Mobile Compact Collapsible Summary Bar (< lg) */}
      <div className="rounded-2xl border border-border-subtle bg-parchment/85 p-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              Booking Summary
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              {selectedService
                ? `${selectedService.title} • ${feeDisplay}`
                : "Select a consultation to see fee"}
            </p>
          </div>
          <span className="shrink-0 text-xs font-semibold text-kumkum">
            {mobileExpanded ? "Hide" : "Details"}
          </span>
        </button>

        {mobileExpanded ? (
          <div className="mt-4 border-t border-border-subtle pt-4">
            {summaryBody}
          </div>
        ) : null}
      </div>
    </>
  );
}
