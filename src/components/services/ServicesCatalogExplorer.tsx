"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { AstrologyVastuCatalog } from "@/components/services/AstrologyVastuCatalog";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import { PoojaCatalogSection } from "@/components/services/PoojaCatalogSection";
import {
  SacredTabPill,
  useSafeReducedMotion,
} from "@/components/ui/MotionPrimitives";
import {
  BhagwatVyaspeethArtwork,
  ConsultationServiceArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { formatServicePriceLabel } from "@/lib/currency";
import {
  SACRED_PUJAS_PATHS_LIST,
  SACRED_YAGNAS_LIST,
} from "@/lib/mockData";
import {
  getActiveConsultations,
  getConsultationFeeRangeLabel,
  mergeInquiryCatalogWithServices,
} from "@/lib/serviceHelpers";
import type { Service } from "@/lib/types";

type SacredMenuTab = "consultations" | "yagnas" | "pujas" | "katha";

interface ChooserRecommendation {
  id: string;
  shortLabel: string;
  targetTitle: string;
  badgeText: string;
  primaryHref: string;
  primaryLabel: string;
  switchTab: SacredMenuTab;
  description: string;
  service?: Service;
  kind: "consultation" | "ritual" | "katha";
}

function MenuTabIcon({ id }: { id: SacredMenuTab }) {
  switch (id) {
    case "consultations":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 3.5V16.5M3.5 10H16.5" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="10" cy="10" r="1.9" fill="currentColor" />
        </svg>
      );
    case "yagnas":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M10 3C11.6 5.1 12.4 6.5 12.4 8A2.4 2.4 0 1 1 7.6 8C7.6 6.5 8.4 5.1 10 3Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 12.6H15.5C15 15.1 12.8 16.7 10 16.7C7.2 16.7 5 15.1 4.5 12.6Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "pujas":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M6.8 6.5H13.2L14 10C14 12.9 12.2 14.8 10 14.8C7.8 14.8 6 12.9 6 10L6.8 6.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="4.4" r="1.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M6.5 16.8H13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "katha":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M3.5 5.5A1.5 1.5 0 0 1 5 4H9.2C9.7 4 10 4.3 10 4.8V15.8A1.5 1.5 0 0 0 8.5 14.3H3.5V5.5ZM16.5 5.5A1.5 1.5 0 0 0 15 4H10.8C10.3 4 10 4.3 10 4.8V15.8A1.5 1.5 0 0 1 11.5 14.3H16.5V5.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function SparkleGuideIcon() {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      className="h-3.5 w-3.5 shrink-0 text-[#C59B27]"
      aria-hidden="true"
    >
      <path
        d="M9 1.8L10.7 7.3L16.2 9L10.7 10.7L9 16.2L7.3 10.7L1.8 9L7.3 7.3L9 1.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ChooserArtwork({ item }: { item: ChooserRecommendation }) {
  if (item.kind === "consultation" && item.service) {
    return <ConsultationServiceArtwork service={item.service} className="h-7 w-7" />;
  }
  if (item.kind === "katha") {
    return <BhagwatVyaspeethArtwork className="h-7 w-7" />;
  }
  return <VedicHavanArtwork className="h-7 w-7" />;
}

function getShortChooserNeedLabel(service: Service): string {
  const lower = `${service.slug} ${service.title}`.toLowerCase();
  if (lower.includes("vastu")) return "Home / Office Vastu";
  if (lower.includes("marriage") || lower.includes("milan")) return "Marriage / Milan";
  if (lower.includes("palm") || lower.includes("hastrekha")) return "No Birth Time";
  if (lower.includes("kundli") || lower.includes("horoscope")) return "Birth Chart & Life";
  if (lower.includes("career") || lower.includes("business")) return "Career & Muhurat";
  return service.title.split(/[/•-]/)[0]?.trim() || service.title;
}

export function ServicesCatalogExplorer() {
  const [activeTab, setActiveTab] = useState<SacredMenuTab>("consultations");
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState<string>("");
  const catalogTopRef = useRef<HTMLDivElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useSafeReducedMotion();
  const { services, preferredCurrency } = useAppStore();
  const { currency } = usePreferences();
  const activeCurrency = preferredCurrency || currency;

  useEffect(() => {
    const syncWithHash = () => {
      const hash = window.location.hash;
      if (hash === "#yagnas") {
        setActiveTab("yagnas");
      } else if (hash === "#pujas" || hash === "#pooja-epooja") {
        setActiveTab("pujas");
      } else if (hash === "#bhagwat-katha" || hash === "#katha") {
        setActiveTab("katha");
      } else if (hash === "#astrology-vastu" || hash === "#consultations") {
        setActiveTab("consultations");
      }
    };
    syncWithHash();
    window.addEventListener("hashchange", syncWithHash);
    return () => window.removeEventListener("hashchange", syncWithHash);
  }, []);

  useEffect(() => {
    if (!mobileDropdownOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        mobileDropdownRef.current &&
        !mobileDropdownRef.current.contains(e.target as Node)
      ) {
        setMobileDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileDropdownOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileDropdownOpen]);

  useEffect(() => {
    if (!chooserOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChooserOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [chooserOpen]);

  const handleSelectTab = (nextTab: SacredMenuTab) => {
    setActiveTab(nextTab);
    setMobileDropdownOpen(false);
    if (catalogTopRef.current) {
      const top =
        catalogTopRef.current.getBoundingClientRect().top + window.scrollY - 120;
      if (window.scrollY > top) {
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
  };

  const activeConsultations = getActiveConsultations(services);
  const feeRangeLabel = getConsultationFeeRangeLabel(
    activeConsultations,
    activeCurrency
  );
  const mergedInquiry = mergeInquiryCatalogWithServices({
    services,
    yagnasSeed: SACRED_YAGNAS_LIST,
    pujasSeed: SACRED_PUJAS_PATHS_LIST,
  });

  const consultationsTabLabel = feeRangeLabel
    ? `Consultations (${feeRangeLabel})`
    : "Consultations";

  const MENU_TABS: ReadonlyArray<{
    id: SacredMenuTab;
    label: string;
    subtitle: string;
  }> = [
    {
      id: "consultations",
      label: consultationsTabLabel,
      subtitle:
        activeConsultations.length > 0
          ? activeConsultations
              .slice(0, 4)
              .map((s) => s.title.split("/")[0]?.trim())
              .join(", ")
          : "All consultations currently paused",
    },
    {
      id: "yagnas",
      label: `${mergedInquiry.yagnas.length} Sacred Yagnas`,
      subtitle: mergedInquiry.yagnas
        .slice(0, 3)
        .map((y) => y.title.replace(" Yagna", ""))
        .join(", "),
    },
    {
      id: "pujas",
      label: `${mergedInquiry.pujasPaths.length} Pujas & Paths`,
      subtitle: "Home, Office, Videsh Visa Puja & Live E-Pooja",
    },
    ...(mergedInquiry.hasActiveKatha
      ? [
          {
            id: "katha" as const,
            label: "Shreemad Bhagwat Katha",
            subtitle: "Custom Event & Dates • 7-Day Saptah & Global Satsang Tours",
          },
        ]
      : []),
  ];

  const effectiveActiveTab =
    activeTab === "katha" && !mergedInquiry.hasActiveKatha
      ? "consultations"
      : activeTab;

  const activeMenuTab =
    MENU_TABS.find((tab) => tab.id === effectiveActiveTab) ?? MENU_TABS[0];

  const primaryKathaService = mergedInquiry.kathaServices[0];

  const CHOOSER_OPTIONS: readonly ChooserRecommendation[] = [
    ...activeConsultations.slice(0, 4).map((service) => {
      const priceText = formatServicePriceLabel(service, activeCurrency);
      return {
        id: service.id,
        shortLabel: getShortChooserNeedLabel(service),
        targetTitle: service.title,
        badgeText: `${priceText} • ${service.isFeatured ? "Flagship" : "Fixed Slot"}`,
        primaryHref: `/book?service=${service.slug}`,
        primaryLabel: `Book Now (${priceText})`,
        switchTab: "consultations" as const,
        description: service.shortDescription,
        service,
        kind: "consultation" as const,
      };
    }),
    ...(mergedInquiry.yagnas.length > 0 || mergedInquiry.pujasPaths.length > 0
      ? [
          {
            id: "yagnas-pujas",
            shortLabel: "Yagnas & Visa Puja",
            targetTitle: `${mergedInquiry.yagnas.length} Yagnas & ${mergedInquiry.pujasPaths.length} Pujas`,
            badgeText: "Muhurat & Dakshina on Call",
            primaryHref: "/contact?intent=pooja",
            primaryLabel: "Connect with Seva Desk",
            switchTab: "yagnas" as const,
            description:
              "Grah Shanti, Vastu Shanti, Navchandi, Videsh Visa Puja & Live NRI E-Pooja arranged personally.",
            kind: "ritual" as const,
          },
        ]
      : []),
    ...(mergedInquiry.hasActiveKatha
      ? [
          {
            id: "katha",
            shortLabel: "Shreemad Bhagwat Katha",
            targetTitle:
              primaryKathaService?.title || "Shreemad Bhagwat Katha",
            badgeText: "Custom Event & Dates",
            primaryHref: "/contact?intent=katha",
            primaryLabel: "Request Katha Dates",
            switchTab: "katha" as const,
            description:
              primaryKathaService?.shortDescription ||
              "7-Day Saptah, 3–5 Day discourses & Overseas NRI Satsang invitations for families and Samaj.",
            kind: "katha" as const,
          },
        ]
      : []),
  ];

  const activeRecommendation =
    CHOOSER_OPTIONS.find((item) => item.id === selectedNeed) ??
    CHOOSER_OPTIONS[0];

  return (
    <div>
      {/* Unified Sticky App-Like Visual Sacred Filter Strip */}
      <div
        role="region"
        aria-label="Sacred menu categories"
        className="sticky top-[60px] z-30 border-b border-[#C59B27]/35 bg-[#FAF6F0]/95 backdrop-blur-xl md:top-[69px]"
      >
        <div className="mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          {/* Mobile View (< md): Clean Custom Category Dropdown + Guide Button in 1 Row */}
          <div className="flex items-center gap-2 md:hidden">
            <div ref={mobileDropdownRef} className="relative min-w-0 flex-1">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={mobileDropdownOpen}
                aria-label={`Selected offering category: ${activeMenuTab.label}`}
                onClick={() => setMobileDropdownOpen((prev) => !prev)}
                className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#C59B27]/55 bg-[#FAF6F0] px-3 py-2 text-left shadow-[var(--shadow-subtle)] transition-colors hover:border-[#9E3B24]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#9E3B24] text-[#FAF6F0]">
                    <MenuTabIcon id={activeMenuTab.id} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-ceremonial-eyebrow text-[9px] font-bold tracking-[0.16em] text-[#9E3B24]">
                      Browse Category
                    </span>
                    <span className="block truncate text-xs font-semibold text-[#1E1B18]">
                      {activeMenuTab.label}
                    </span>
                  </span>
                </span>

                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-[#9E3B24] transition-transform duration-200 ${
                    mobileDropdownOpen ? "rotate-180" : ""
                  }`}
                >
                  <path
                    d="M5.5 7.75L10 12.25L14.5 7.75"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <AnimatePresence>
                {mobileDropdownOpen ? (
                  <motion.div
                    role="listbox"
                    aria-label="Offering categories"
                    initial={prefersReduced ? false : { opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: prefersReduced ? 0 : 0.16 }}
                    className="gold-shimmer-border absolute inset-x-0 top-[calc(100%+0.45rem)] z-40 overflow-hidden rounded-2xl border border-[#C59B27]/65 bg-[#FAF6F0] p-1.5 shadow-[var(--shadow-elevated)]"
                  >
                    <div className="space-y-1">
                      {MENU_TABS.map((tab) => {
                        const isSelected = effectiveActiveTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelectTab(tab.id)}
                            className={`flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                              isSelected
                                ? "bg-[#9E3B24] text-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                                : "text-[#1E1B18] hover:bg-[#F2E9DC]"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                  isSelected
                                    ? "border-[#E5C158]/55 bg-[#7A2715] text-[#F0D278]"
                                    : "border-[#C59B27]/35 bg-[#F2E9DC] text-[#9E3B24]"
                                }`}
                              >
                                <MenuTabIcon id={tab.id} />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-xs font-semibold leading-tight">
                                  {tab.label}
                                </span>
                                <span
                                  className={`mt-0.5 block truncate text-[10.5px] ${
                                    isSelected
                                      ? "text-[#FAF6F0]/80"
                                      : "text-[#5C534A]"
                                  }`}
                                >
                                  {tab.subtitle}
                                </span>
                              </span>
                            </span>

                            {isSelected ? (
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-xs font-bold text-[#F0D278]"
                              >
                                ✓
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileDropdownOpen(false);
                setChooserOpen(true);
              }}
              className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#C59B27]/60 bg-[#F2E9DC]/90 px-3 py-2 text-xs font-semibold text-[#9E3B24] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#9E3B24]"
            >
              <SparkleGuideIcon />
              <span>Guide</span>
            </button>
          </div>

          {/* Desktop & Tablet View (md+): Horizontal Animated Pill Tabs + Guide CTA */}
          <div className="hidden flex-col gap-2.5 md:flex lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Choose sacred offering category"
              className="flex flex-wrap items-center gap-2"
            >
              {MENU_TABS.map((tab) => {
                const isSelected = effectiveActiveTab === tab.id;
                return (
                  <SacredTabPill
                    key={tab.id}
                    layoutId="services-sacred-menu-tab"
                    isActive={isSelected}
                    onClick={() => handleSelectTab(tab.id)}
                    activeBgClassName="border border-[#C59B27]/60 bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
                    inactiveClassName="border border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                    activeTextClassName="text-[#FAF6F0]"
                    className="min-h-[42px] shrink-0 px-4 py-1.5 text-sm font-semibold"
                  >
                    <MenuTabIcon id={tab.id} />
                    <span>{tab.label}</span>
                  </SacredTabPill>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setChooserOpen(true)}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#C59B27]/60 bg-[#FAF6F0] px-4 py-1.5 text-xs font-semibold text-[#9E3B24] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27] hover:bg-[#F2E9DC]"
            >
              <SparkleGuideIcon />
              <span>Not sure? Help me choose</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Anchor Target Above Catalog Content */}
      <div ref={catalogTopRef} />

      {/* Active Category Panel */}
      {effectiveActiveTab === "consultations" && (
        <AstrologyVastuCatalog categoryFilter="all" />
      )}

      {effectiveActiveTab === "yagnas" && (
        <PoojaCatalogSection sectionFilter="yagnas" />
      )}

      {effectiveActiveTab === "pujas" && (
        <PoojaCatalogSection sectionFilter="pujas" />
      )}

      {effectiveActiveTab === "katha" && mergedInquiry.hasActiveKatha && (
        <BhagwatKathaSection />
      )}

      {/* Compact Quick Chooser Drawer / Modal */}
      {chooserOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sacred Offering Chooser"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120A07]/85 p-3 backdrop-blur-md sm:p-5"
          onClick={() => setChooserOpen(false)}
        >
          <div
            className="relative flex max-h-[85dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#C59B27]/60 bg-[#FAF6F0] shadow-[var(--shadow-temple-dark)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E2D6C5] px-5 py-4">
              <div>
                <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                  Instant Path Finder
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#1E1B18]">
                  What brings you here today?
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setChooserOpen(false)}
                aria-label="Close service chooser"
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CEBFA8] bg-[#F2E9DC] text-[#1E1B18] transition-colors hover:border-[#9E3B24] hover:text-[#9E3B24]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6L18 18" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CHOOSER_OPTIONS.map((option) => {
                  const isActive =
                    activeRecommendation?.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedNeed(option.id)}
                      aria-pressed={isActive}
                      className={`flex min-h-[78px] cursor-pointer flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all ${
                        isActive
                          ? "border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                          : "border-[#C59B27]/35 bg-[#FFFFFF]/80 text-[#1E1B18] hover:border-[#C59B27]"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                          isActive
                            ? "border-[#F0D278]/60 bg-[#FAF6F0]"
                            : "border-[#C59B27]/40 bg-[#F2E9DC]"
                        }`}
                      >
                        <ChooserArtwork item={option} />
                      </span>
                      <span className="mt-2 block text-xs font-semibold leading-tight">
                        {option.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Recommendation Card */}
              {activeRecommendation ? (
                <div className="temple-card-dark rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-ceremonial-eyebrow text-[10px] font-bold text-[#F0D278]">
                      Recommended Path
                    </span>
                    <span className="rounded-full border border-[#F0D278]/50 bg-[#120A07]/85 px-2.5 py-0.5 text-[11px] font-semibold tabular-sacred text-[#F0D278]">
                      {activeRecommendation.badgeText}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#FAF6F0]">
                    {activeRecommendation.targetTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#E8DCCB] sm:text-sm">
                    {activeRecommendation.description}
                  </p>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <Link
                      href={activeRecommendation.primaryHref}
                      onClick={() => setChooserOpen(false)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                    >
                      <span>{activeRecommendation.primaryLabel}</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        handleSelectTab(activeRecommendation.switchTab);
                        setChooserOpen(false);
                      }}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#281712] px-4 py-2 text-xs font-semibold text-[#F0D278] transition-colors hover:border-[#F0D278]"
                    >
                      View in Menu
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
