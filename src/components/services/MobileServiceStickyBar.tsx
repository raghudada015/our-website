"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
  isFixedSlotService,
} from "@/lib/currency";
import type { Service } from "@/lib/types";

interface MobileServiceStickyBarProps {
  service: Service;
}

export function MobileServiceStickyBar({
  service,
}: MobileServiceStickyBarProps) {
  const { preferredCurrency } = useAppStore();
  const isFixedSlot = isFixedSlotService(service);

  const inquiryIntent =
    service.category === "bhagwat_katha"
      ? "katha"
      : service.category === "online_pooja"
        ? "e-pooja"
        : "pooja";

  const priceLabel = isFixedSlot
    ? formatServicePriceLabel(service, preferredCurrency)
    : null;

  return (
    <div
      role="region"
      aria-label="Quick offering action bar"
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#C59B27]/45 bg-[#FAF6F0]/95 px-4 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_-12px_rgba(26,18,14,0.22)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        {isFixedSlot ? (
          <>
            <div className="min-w-0">
              <p className="font-ceremonial-eyebrow text-[9px] font-bold text-[#9E3B24]">
                {getConsultationSessionLabel(service, preferredCurrency)}
              </p>
              <p className="truncate font-display text-xl font-bold leading-tight tabular-sacred text-[#1E1B18]">
                {priceLabel}
              </p>
            </div>

            <Link
              href={`/book?service=${service.slug}`}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
            >
              <span>Book Slot</span>
              <span aria-hidden="true">→</span>
            </Link>
          </>
        ) : (
          <>
            <div className="min-w-0">
              <p className="font-ceremonial-eyebrow text-[9px] font-bold text-[#9E3B24]">
                Custom Muhurat
              </p>
              <p className="truncate font-display text-sm font-semibold leading-tight text-[#1E1B18]">
                Muhurat &amp; Dakshina on Call
              </p>
            </div>

            <Link
              href={`/contact?intent=${inquiryIntent}&service=${encodeURIComponent(
                service.slug
              )}`}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
            >
              <span>Inquire Now</span>
              <span aria-hidden="true">→</span>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
