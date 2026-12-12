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
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-[#FAF6F0]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        {isFixedSlot ? (
          <>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C88A2B]">
                {getConsultationSessionLabel(service, preferredCurrency)}
              </p>
              <p className="truncate font-display text-[17px] font-bold leading-tight tabular-nums text-[#7A1C1C]">
                {priceLabel}
              </p>
            </div>

            <Link
              href={`/book?service=${service.id}`}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-[#7A1C1C] px-5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#611515]"
            >
              Book Slot →
            </Link>
          </>
        ) : (
          <>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C88A2B]">
                SACRED ARRANGEMENT
              </p>
              <p className="truncate font-display text-[14px] font-medium leading-tight text-[#231B15]">
                Personalized Muhurat • Desk Coordination
              </p>
            </div>

            <Link
              href={`/contact?intent=${inquiryIntent}&service=${encodeURIComponent(
                service.title
              )}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center bg-[#7A1C1C] px-4 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#611515]"
            >
              Inquire Now →
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
