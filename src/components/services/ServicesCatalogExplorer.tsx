"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { AstrologyVastuCatalog } from "@/components/services/AstrologyVastuCatalog";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import { PoojaCatalogSection } from "@/components/services/PoojaCatalogSection";
import { SacredGuidanceFinder } from "@/components/services/SacredGuidanceFinder";
import {
  MagneticGoldButton,
  SacredTabPill,
} from "@/components/ui/MotionPrimitives";
import { formatServicePriceLabel, isFixedSlotService } from "@/lib/currency";

type ServiceCategoryTab = "all" | "astrology" | "vastu" | "pooja" | "katha";

interface FilterTabConfig {
  id: ServiceCategoryTab;
  label: string;
  tagline: string;
}

const FILTER_TABS: readonly FilterTabConfig[] = [
  {
    id: "all",
    label: "All",
    tagline: "Complete Sacred Catalog",
  },
  {
    id: "astrology",
    label: "Astrology",
    tagline: "Horoscope • Milan • Hastrekha",
  },
  {
    id: "vastu",
    label: "Vastu",
    tagline: "Zero-Demolition Alignment",
  },
  {
    id: "pooja",
    label: "Pooja & E-Pooja",
    tagline: "Live Sankalp • Yagya • Shanti",
  },
  {
    id: "katha",
    label: "Bhagwat Katha",
    tagline: "7-Day Saptah • Global Tours",
  },
];

type ServiceCurrencyCode = "INR" | "USD" | "GBP";

const CURRENCY_PILLS: ReadonlyArray<{
  code: ServiceCurrencyCode;
  shortLabel: string;
}> = [
  { code: "INR", shortLabel: "₹ INR" },
  { code: "USD", shortLabel: "$ USD" },
  { code: "GBP", shortLabel: "£ GBP" },
];

function FilterTabIcon({ id }: { id: ServiceCategoryTab }) {
  switch (id) {
    case "all":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "astrology":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="10" cy="10" r="2" fill="currentColor" />
        </svg>
      );
    case "vastu":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M3.5 9.5L10 3.5l6.5 6v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M10 7.5v6M7 10.5h6" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "pooja":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M10 3c1.6 2 2.4 3.4 2.4 4.8a2.4 2.4 0 1 1-4.8 0C7.6 6.4 8.4 5 10 3Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M4.5 12.5c0 2.5 2.5 4.2 5.5 4.2s5.5-1.7 5.5-4.2H4.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "katha":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M3.5 5.5A1.5 1.5 0 0 1 5 4h4.2c.5 0 .8.3.8.8v11a1.5 1.5 0 0 0-1.5-1.5H3.5v-8.8Zm13 0A1.5 1.5 0 0 0 15 4h-4.2c-.5 0-.8.3-.8.8v11a1.5 1.5 0 0 1 1.5-1.5h5v-8.8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function ServicesCatalogExplorer() {
  const [activeTab, setActiveTab] = useState<ServiceCategoryTab>("all");
  const { services, preferredCurrency, setPreferredCurrency } = useAppStore();
  const { setCurrency } = usePreferences();

  const handleCurrencyChange = (nextCurrency: ServiceCurrencyCode) => {
    setPreferredCurrency(nextCurrency);
    setCurrency(nextCurrency);
  };

  useEffect(() => {
    const syncWithHash = () => {
      const hash = window.location.hash;
      if (hash === "#pooja-epooja") {
        setActiveTab((prev) => (prev === "all" ? "all" : "pooja"));
      } else if (hash === "#bhagwat-katha") {
        setActiveTab((prev) => (prev === "all" ? "all" : "katha"));
      } else if (hash === "#astrology-vastu") {
        setActiveTab((prev) => (prev === "all" ? "all" : "astrology"));
      }
    };
    window.addEventListener("hashchange", syncWithHash);
    return () => window.removeEventListener("hashchange", syncWithHash);
  }, []);

  const activeServices = services.filter((service) => service.isActive);
  const astrologyCount = activeServices.filter(
    (s) => isFixedSlotService(s) && s.category === "vedic_astrology"
  ).length;
  const vastuCount = activeServices.filter(
    (s) => isFixedSlotService(s) && s.category === "muhurat_vastu"
  ).length;
  const poojaCount = activeServices.filter((s) => s.kind === "pooja_vidhi").length;

  const getTabCount = (tabId: ServiceCategoryTab): number | string => {
    switch (tabId) {
      case "all":
        return activeServices.length + 1;
      case "astrology":
        return astrologyCount;
      case "vastu":
        return vastuCount;
      case "pooja":
        return poojaCount;
      case "katha":
        return 3;
    }
  };

  const primaryKundliService = activeServices.find(
    (s) => isFixedSlotService(s) && s.category === "vedic_astrology"
  );
  const resolvedFeeLabel = primaryKundliService
    ? formatServicePriceLabel(primaryKundliService, preferredCurrency)
    : preferredCurrency === "INR"
      ? "₹501"
      : preferredCurrency === "GBP"
        ? "£20"
        : "$25";

  const trackLabel =
    preferredCurrency === "INR"
      ? `India Kundli Track • ${resolvedFeeLabel}`
      : `Overseas NRI Track • ${resolvedFeeLabel} (15-Min Call)`;

  return (
    <div>
      {/* Sticky Mobile & Desktop Category Filter + Live Currency Bar */}
      <div
        role="region"
        aria-label="Filter sacred services by discipline"
        className="sticky top-16 z-30 border-b border-[var(--gold-hairline)] bg-[#FAF6F0]/95 backdrop-blur-md md:top-[69px]"
      >
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="-mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pr-8 pb-0.5 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
              role="tablist"
              aria-label="Service discipline filters"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <SacredTabPill
                    key={tab.id}
                    layoutId="services-category-tab-pill"
                    isActive={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    radiusClassName="rounded-xl"
                    activeBgClassName="border border-sindoor bg-sindoor shadow-sm"
                    inactiveClassName="border border-gold/30 bg-ivory text-ink hover:border-sindoor/50 hover:bg-ivory/90"
                    activeTextClassName="text-ivory"
                    className="min-h-[42px] shrink-0 px-3 py-1.5 text-left"
                  >
                    <span className={isSelected ? "text-ivory" : "text-sindoor"}>
                      <FilterTabIcon id={tab.id} />
                    </span>
                    <span className="text-left">
                      <span className="block whitespace-nowrap text-xs font-semibold leading-tight sm:text-sm">
                        {tab.label}
                      </span>
                      <span
                        className={`hidden text-[10px] xl:block ${
                          isSelected ? "text-ivory/80" : "text-umber"
                        }`}
                      >
                        {tab.tagline}
                      </span>
                    </span>
                    <span
                      className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                        isSelected
                          ? "bg-ivory/20 text-ivory"
                          : "bg-sandstone text-umber"
                      }`}
                    >
                      {getTabCount(tab.id)}
                    </span>
                  </SacredTabPill>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:justify-end">
              <div
                role="group"
                aria-label="Select fee display currency"
                className="inline-flex items-center rounded-full border border-[#C59B27]/40 bg-[#F1E8DC]/75 p-0.5"
              >
                {CURRENCY_PILLS.map((item) => {
                  const active = preferredCurrency === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleCurrencyChange(item.code)}
                      className={`min-h-[34px] cursor-pointer rounded-full px-3 text-[11px] font-semibold tabular-nums transition-colors ${
                        active
                          ? "bg-[#9E3B24] text-[#FAF6F0] shadow-xs"
                          : "text-ink hover:text-[#9E3B24]"
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </div>

              <span className="hidden items-center gap-1.5 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 font-medium tabular-nums text-ink sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                {trackLabel}
              </span>

              <MagneticGoldButton>
                <Link
                  href="/book"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-ink px-4 py-1.5 font-semibold text-ivory transition-colors hover:bg-sindoor"
                >
                  Book Slot
                  <span aria-hidden="true">→</span>
                </Link>
              </MagneticGoldButton>
            </div>
          </div>
        </div>
      </div>

      {/* Guidance Finder appears in All Offerings view for quick orientation */}
      {activeTab === "all" && (
        <div className="bg-ivory py-8 md:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SacredGuidanceFinder />
          </div>
        </div>
      )}

      {(activeTab === "all" || activeTab === "astrology" || activeTab === "vastu") && (
        <AstrologyVastuCatalog
          categoryFilter={
            activeTab === "astrology"
              ? "astrology"
              : activeTab === "vastu"
                ? "vastu"
                : "all"
          }
        />
      )}

      {(activeTab === "all" || activeTab === "pooja") && <PoojaCatalogSection />}

      {(activeTab === "all" || activeTab === "katha") && <BhagwatKathaSection />}
    </div>
  );
}
