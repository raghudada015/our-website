"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { AstrologyVastuCatalog } from "@/components/services/AstrologyVastuCatalog";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import { PoojaCatalogSection } from "@/components/services/PoojaCatalogSection";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import {
  BhagwatVyaspeethArtwork,
  HastrekhaPalmArtwork,
  KundliChartArtwork,
  MarriageMilanArtwork,
  VastuMandalaArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";

type SacredMenuTab = "consultations" | "yagnas" | "pujas" | "katha";
type ChooserNeedId =
  | "kundli"
  | "vastu"
  | "milan"
  | "palmistry"
  | "yagnas-pujas"
  | "katha";

interface ChooserRecommendation {
  id: ChooserNeedId;
  shortLabel: string;
  needHint: string;
  targetTitle: string;
  badgeText: string;
  primaryHref: string;
  primaryLabel: string;
  switchTab: SacredMenuTab;
  description: string;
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

function ChooserArtwork({ id }: { id: ChooserNeedId }) {
  switch (id) {
    case "kundli":
      return <KundliChartArtwork className="h-7 w-7" />;
    case "vastu":
      return <VastuMandalaArtwork className="h-7 w-7" />;
    case "milan":
      return <MarriageMilanArtwork className="h-7 w-7" />;
    case "palmistry":
      return <HastrekhaPalmArtwork className="h-7 w-7" />;
    case "yagnas-pujas":
      return <VedicHavanArtwork className="h-7 w-7" />;
    case "katha":
      return <BhagwatVyaspeethArtwork className="h-7 w-7" />;
  }
}

export function ServicesCatalogExplorer() {
  const [activeTab, setActiveTab] = useState<SacredMenuTab>("consultations");
  const [chooserOpen, setChooserOpen] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState<ChooserNeedId>("kundli");
  const catalogTopRef = useRef<HTMLDivElement>(null);
  const { preferredCurrency } = useAppStore();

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
    if (catalogTopRef.current) {
      const top =
        catalogTopRef.current.getBoundingClientRect().top + window.scrollY - 125;
      if (window.scrollY > top) {
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
  };

  const consultationsTabLabel =
    preferredCurrency === "INR"
      ? "Consultations (₹501 / ₹2,100)"
      : preferredCurrency === "GBP"
        ? "Consultations (£20 / £40)"
        : "Consultations ($25 / $51)";

  const kundliFee =
    preferredCurrency === "INR"
      ? "₹501"
      : preferredCurrency === "GBP"
        ? "£20"
        : "$25";
  const vastuFee =
    preferredCurrency === "INR"
      ? "₹2,100"
      : preferredCurrency === "GBP"
        ? "£40"
        : "$51";

  const MENU_TABS: ReadonlyArray<{ id: SacredMenuTab; label: string }> = [
    { id: "consultations", label: consultationsTabLabel },
    { id: "yagnas", label: "8 Sacred Yagnas" },
    { id: "pujas", label: "9 Pujas & Paths" },
    { id: "katha", label: "Bhagwat Katha" },
  ];

  const CHOOSER_OPTIONS: readonly ChooserRecommendation[] = [
    {
      id: "kundli",
      shortLabel: "Birth Chart & Life",
      needHint: "Dashas, Career & Clarity",
      targetTitle: "Complete Janma Kundli / Horoscope",
      badgeText: `${kundliFee} • Fixed Slot`,
      primaryHref: "/book?service=complete-janma-kundli-life-guidance",
      primaryLabel: `Book Kundli (${kundliFee})`,
      switchTab: "consultations",
      description:
        "Complete birth chart, current Mahadasha analysis & Sattvik remedies via video or in person.",
    },
    {
      id: "vastu",
      shortLabel: "Home / Office Vastu",
      needHint: "Zero-Demolition Alignment",
      targetTitle: "Vastu Shastra Consultation",
      badgeText: `${vastuFee} • Flagship`,
      primaryHref: "/book?service=home-commercial-vastu-shastra-consultation",
      primaryLabel: `Book Vastu (${vastuFee})`,
      switchTab: "consultations",
      description:
        "Compass floor-plan evaluation & non-structural harmony for residences, shops & factories.",
    },
    {
      id: "milan",
      shortLabel: "Marriage / Milan",
      needHint: "Ashtakoot & Vivah Dates",
      targetTitle: "Marriage Compatibility / Kundli Milan",
      badgeText: `${kundliFee} • Fixed Slot`,
      primaryHref: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
      primaryLabel: `Book Milan (${kundliFee})`,
      switchTab: "consultations",
      description:
        "Ashtakoot Guna score, Navamsha strength & timezone-aware Vivah Muhurat dates.",
    },
    {
      id: "palmistry",
      shortLabel: "No Birth Time",
      needHint: "Palm & Mount Reading",
      targetTitle: "Palmistry / Hastrekha",
      badgeText: `${kundliFee} • Photo Friendly`,
      primaryHref: "/book?service=palmistry-hastrekha-consultation",
      primaryLabel: `Book Hastrekha (${kundliFee})`,
      switchTab: "consultations",
      description:
        "Hastrekha & Samudrika Shastra palm reading even if exact birth time is unknown.",
    },
    {
      id: "yagnas-pujas",
      shortLabel: "Yagnas & Visa Puja",
      needHint: "Live Sankalp & On-Site",
      targetTitle: "8 Sacred Yagnas & 9 Pujas",
      badgeText: "Muhurat & Dakshina on Call",
      primaryHref: "/contact?intent=pooja",
      primaryLabel: "Connect with Seva Desk",
      switchTab: "yagnas",
      description:
        "Grah Shanti, Vastu Shanti, Navchandi, Videsh Visa Puja & Live NRI E-Pooja arranged personally.",
    },
    {
      id: "katha",
      shortLabel: "Bhagwat Katha",
      needHint: "7-Day Saptah & Satsang",
      targetTitle: "Shreemad Bhagwat Katha",
      badgeText: "Date Inquiry",
      primaryHref: "/contact?intent=katha",
      primaryLabel: "Request Katha Dates",
      switchTab: "katha",
      description:
        "7-Day Saptah, 3–5 Day discourses & Overseas NRI Satsang invitations for families and Samaj.",
    },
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
        <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Choose sacred offering category"
              className="-mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pr-8 pb-0.5 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
            >
              {MENU_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <SacredTabPill
                    key={tab.id}
                    layoutId="services-sacred-menu-tab"
                    isActive={isSelected}
                    onClick={() => handleSelectTab(tab.id)}
                    activeBgClassName="border border-[#C59B27]/60 bg-[#9E3B24] shadow-[var(--shadow-subtle)]"
                    inactiveClassName="border border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                    activeTextClassName="text-[#FAF6F0]"
                    className="min-h-[42px] shrink-0 px-3.5 py-1.5 text-xs font-semibold sm:px-4 sm:text-sm"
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
              className="inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#C59B27]/60 bg-[#FAF6F0] px-4 py-1.5 text-xs font-semibold text-[#9E3B24] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27] hover:bg-[#F2E9DC] lg:w-auto"
            >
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
              <span>Not sure? Help me choose</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Anchor Target Above Catalog Content */}
      <div ref={catalogTopRef} />

      {/* Active Category Panel */}
      {activeTab === "consultations" && (
        <AstrologyVastuCatalog categoryFilter="all" />
      )}

      {activeTab === "yagnas" && <PoojaCatalogSection sectionFilter="yagnas" />}

      {activeTab === "pujas" && <PoojaCatalogSection sectionFilter="pujas" />}

      {activeTab === "katha" && <BhagwatKathaSection />}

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
                  const isActive = selectedNeed === option.id;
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
                        <ChooserArtwork id={option.id} />
                      </span>
                      <span className="mt-2 block text-xs font-semibold leading-tight">
                        {option.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Recommendation Card */}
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
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
