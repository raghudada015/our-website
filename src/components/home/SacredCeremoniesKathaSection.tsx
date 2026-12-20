"use client";

import Link from "next/link";
import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  Reveal,
  SacredTabPill,
} from "@/components/ui/MotionPrimitives";
import { SacredRitualEmblem } from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { downloadKathaEventIcs } from "@/lib/calendarIcs";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  formatKathaDateSpan,
  getPublicActiveKathaEvents,
} from "@/lib/mediaHelpers";
import {
  ACHARYA_PROFILE,
  SACRED_PUJAS_PATHS_LIST,
  SACRED_YAGNAS_LIST,
  SHREEMAD_BHAGWAT_KATHA_SPEC,
} from "@/lib/mockData";
import { mergeInquiryCatalogWithServices } from "@/lib/serviceHelpers";

type TempleShowcaseTab = "yagnas" | "pujas" | "katha";

const YAGNA_PURPOSE_TAGS: Record<string, string> = {
  "yagna-grah-shanti": "Planets & Family Peace",
  "yagna-vastu-shanti": "Home & Land Harmony",
  "yagna-navchandi": "Ninefold Devi Shakti Grace",
  "yagna-ganesh": "Obstacle-Free Auspicious Starts",
  "yagna-vishnu": "Sattvik Abundance & Prosperity",
  "yagna-rudra": "Shiva Abhishek & Wellbeing",
  "yagna-laghurudra": "Elevenfold Rudri Healing Chant",
  "yagna-satchandi": "Supreme Devi Shakti Protection",
};

const PUJA_PURPOSE_TAGS: Record<string, string> = {
  "puja-home": "Calm Griha Pujan Blessings",
  "puja-office": "Workspace Clarity & Growth",
  "puja-showroom": "Auspicious Showroom Opening",
  "puja-factory": "Industrial & Machinery Protection",
  "puja-festival": "Navratri & Diwali Vidhi",
  "path-durga-saptashati": "Complete Devi Chandi Parayan",
  "path-sunderkand": "Devotional Hanuman Bhakti Path",
  "puja-vaidik-marriage": "Sacred Saptapadi Vivah Sanskar",
  "puja-videsh-visa": "Smooth Foreign Journey Sankalp",
};

function KathaPillIcon({ kind }: { kind: "pothi" | "lang" | "youth" }) {
  if (kind === "pothi") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-[#F0D278]" aria-hidden="true">
        <path d="M2.5 4.2C4.5 3.6 6.5 3.9 8 5C9.5 3.9 11.5 3.6 13.5 4.2V12C11.5 11.4 9.5 11.7 8 12.6C6.5 11.7 4.5 11.4 2.5 12V4.2Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        <line x1="8" y1="5" x2="8" y2="12.6" stroke="#9E3B24" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === "lang") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-[#F0D278]" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
        <path d="M8 2C9.8 4 10.6 6 10.6 8C10.6 10 9.8 12 8 14M8 2C6.2 4 5.4 6 5.4 8C5.4 10 6.2 12 8 14M2.4 8H13.6" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-[#F0D278]" aria-hidden="true">
      <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.25" />
      <path d="M3.5 13.5C4.2 11 5.9 9.8 8 9.8C10.1 9.8 11.8 11 12.5 13.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

export function SacredCeremoniesKathaSection() {
  const [activeTab, setActiveTab] = useState<TempleShowcaseTab>("yagnas");
  const { services, kathaEvents } = useAppStore();

  const merged = mergeInquiryCatalogWithServices({
    services,
    yagnasSeed: SACRED_YAGNAS_LIST,
    pujasSeed: SACRED_PUJAS_PATHS_LIST,
  });

  const upcomingKathas = getPublicActiveKathaEvents(kathaEvents);
  const nextScheduledKatha = upcomingKathas[0] ?? null;

  const liveYagnas = merged.yagnas;
  const livePujasPaths = merged.pujasPaths;
  const primaryKathaService = merged.kathaServices[0] ?? null;

  const SHOWCASE_TABS: ReadonlyArray<{ id: TempleShowcaseTab; label: string }> =
    [
      { id: "yagnas", label: `${liveYagnas.length} Sacred Yagnas (यज्ञ)` },
      {
        id: "pujas",
        label: `${livePujasPaths.length} Pujas & Paths (पूजा / पाठ)`,
      },
      ...(merged.hasActiveKatha
        ? [
            {
              id: "katha" as const,
              label: "Shreemad Bhagwat Katha",
            },
          ]
        : []),
    ];

  const effectiveTab =
    activeTab === "katha" && !merged.hasActiveKatha ? "yagnas" : activeTab;

  return (
    <section
      id="ceremonies-katha"
      aria-labelledby="ceremonies-katha-heading"
      className="scroll-mt-16"
    >
      <EditorialBackground
        variant="temple-obsidian"
        showSwissGrid
        className="border-y border-[#C59B27]/30 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <Reveal>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#D9B343]">
                  Pure Vedic Anushthan • Zero Fixed Online Fees
                </p>
                <h2
                  id="ceremonies-katha-heading"
                  className="gold-foil-text mt-1.5 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.65rem]"
                >
                  {liveYagnas.length} Sacred Yagnas, {livePujasPaths.length}{" "}
                  Pujas &amp; Bhagwat Katha
                </h2>
              </div>

              {nextScheduledKatha ? (
                <button
                  type="button"
                  onClick={() => setActiveTab("katha")}
                  className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-[#F0D278]/55 bg-[#281712]/90 px-3.5 py-1.5 text-xs font-semibold text-[#F0D278] backdrop-blur-md transition-colors hover:border-[#F0D278] hover:bg-[#3A1E15]"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      nextScheduledKatha.status === "live-now"
                        ? "animate-pulse bg-[#E5C158]"
                        : "bg-[#D9B343]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {nextScheduledKatha.status === "live-now"
                      ? `Live Now: ${nextScheduledKatha.city}`
                      : `Next Katha: ${nextScheduledKatha.city} • ${formatKathaDateSpan(
                          nextScheduledKatha.startDateISO,
                          nextScheduledKatha.endDateISO
                        )}`}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              ) : (
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9B343]/40 bg-[#FAF6F0]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F0D278] backdrop-blur-md">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#D9B343]"
                    aria-hidden="true"
                  />
                  <span>Panchang Muhurat &amp; Direct Desk Planning</span>
                </span>
              )}
            </div>
          </Reveal>

          {/* 3 Visual Interactive Tabs */}
          <div
            role="tablist"
            aria-label="Sacred Yagnas, Pujas and Bhagwat Katha categories"
            className="mt-7 -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pr-8 pb-1 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
          >
            {SHOWCASE_TABS.map((tab) => {
              const isSelected = effectiveTab === tab.id;
              return (
                <SacredTabPill
                  key={tab.id}
                  layoutId="dark-temple-ceremonies-tab"
                  isActive={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  activeBgClassName="border border-[#F0D278] bg-gradient-to-r from-[#D9B343] to-[#9E7416] shadow-[var(--shadow-gold-glow)]"
                  inactiveClassName="border border-[#C59B27]/35 bg-[#281712]/80 text-[#FAF6F0]/85 hover:border-[#D9B343] hover:text-[#FAF6F0]"
                  activeTextClassName="text-[#1A120E]"
                  className="min-h-[44px] shrink-0 px-5 py-2 text-xs font-bold sm:text-sm"
                >
                  {tab.label}
                </SacredTabPill>
              );
            })}
          </div>

          {/* Tab 1: Sacred Yagnas */}
          {effectiveTab === "yagnas" ? (
            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {liveYagnas.map((item) => {
                const purposeTag = YAGNA_PURPOSE_TAGS[item.id] ?? item.subtitle;
                const inquiryHref = `/contact?intent=pooja&ritual=${encodeURIComponent(
                  item.title
                )}`;

                return (
                  <Link
                    key={item.id}
                    href={inquiryHref}
                    className="temple-card-dark gold-shimmer-border group flex flex-col justify-between rounded-2xl p-3 transition-all hover:-translate-y-0.5 hover:border-[#F0D278]/75 sm:p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/55 bg-[#FAF6F0] p-1 sm:h-11 sm:w-11">
                          <SacredRitualEmblem
                            iconKey={item.iconKey}
                            className="h-full w-full"
                          />
                        </span>
                        <span className="rounded-full border border-[#D9B343]/35 bg-[#D9B343]/12 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-[#F0D278] sm:px-2 sm:text-[10px]">
                          Yagna Vidhi
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-base font-semibold leading-snug text-[#FAF6F0] group-hover:text-[#F0D278] sm:mt-3.5 sm:text-xl">
                        {item.title}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-[#D5C5B2]">
                        {purposeTag}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#C59B27]/20 pt-3">
                      <span className="hidden truncate text-[10px] font-medium text-[#D5C5B2]/85 sm:inline">
                        Connect for Muhurat
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F0D278] transition-transform group-hover:translate-x-0.5">
                        <span>Inquire</span>
                        <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : null}

          {/* Tab 2: 9 Sacred Pujas, Paths & Events */}
          {effectiveTab === "pujas" ? (
            <div className="mt-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F0D278]/45 bg-[#281712]/85 px-4 py-3 text-[#FAF6F0]">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F0D278]"
                  />
                  <span className="text-xs font-semibold sm:text-sm">
                    Live NRI Video Sankalp Available Worldwide
                  </span>
                </div>
                <Link
                  href="/contact?intent=e-pooja"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-4 py-1 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                >
                  <span>Plan E-Pooja</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-3">
                {livePujasPaths.map((item) => {
                  const isVisaSpecial = item.slug === "videsh-visa-puja";
                  const purposeTag = PUJA_PURPOSE_TAGS[item.id] ?? item.subtitle;
                  const inquiryHref = `/contact?intent=pooja&ritual=${encodeURIComponent(
                    item.title
                  )}`;

                  return (
                    <Link
                      key={item.id}
                      href={inquiryHref}
                      className={`temple-card-dark gold-shimmer-border group flex flex-col justify-between rounded-2xl p-3 transition-all hover:-translate-y-0.5 hover:border-[#F0D278]/80 sm:p-5 ${
                        isVisaSpecial
                          ? "ring-1 ring-[#F0D278]/65 bg-gradient-to-br from-[#3A1E15] to-[#1A120E]"
                          : ""
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-1.5 sm:gap-2">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/55 bg-[#FAF6F0] p-1 sm:h-11 sm:w-11">
                            <SacredRitualEmblem
                              iconKey={item.iconKey}
                              className="h-full w-full"
                            />
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider sm:px-2.5 sm:text-[10px] ${
                              isVisaSpecial
                                ? "bg-gradient-to-r from-[#F0D278] to-[#D9B343] text-[#1A120E]"
                                : "border border-[#C59B27]/35 bg-[#FAF6F0]/10 text-[#E8C973]"
                            }`}
                          >
                            {isVisaSpecial ? "NRI Sankalp" : "On Call"}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-base font-semibold leading-snug text-[#FAF6F0] group-hover:text-[#F0D278] sm:mt-3.5 sm:text-xl">
                          {item.title}
                        </h3>

                        <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-[#D5C5B2]">
                          {purposeTag}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#C59B27]/20 pt-3">
                        <span className="hidden truncate text-[10px] font-medium text-[#D5C5B2]/85 sm:inline">
                          Connect for Muhurat
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F0D278] transition-transform group-hover:translate-x-0.5">
                          <span>Inquire</span>
                          <span aria-hidden="true">→</span>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Tab 3: Shreemad Bhagwat Katha Cinematic Split Feature */}
          {effectiveTab === "katha" && merged.hasActiveKatha ? (
            <div className="temple-card-dark gold-shimmer-border mt-7 rounded-3xl p-4 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
                {/* Vyaspeeth Stage Photo */}
                <div className="lg:col-span-6">
                  <div className="relative">
                    <EditorialPhotoFrame
                      src={MEDIA_ASSETS.galleryKathaStage.src}
                      alt={MEDIA_ASSETS.galleryKathaStage.alt}
                      aspect="4/3"
                      variant="framed"
                      eyebrow={MEDIA_ASSETS.galleryKathaStage.eyebrow}
                      fallbackTitle={MEDIA_ASSETS.galleryKathaStage.fallbackTitle}
                      fallbackSubtitle={
                        MEDIA_ASSETS.galleryKathaStage.fallbackSubtitle
                      }
                      sizes="(max-width: 1024px) 100vw, 48vw"
                    />
                    <div className="relative z-20 mx-3 -mt-5 flex flex-wrap items-center justify-between gap-2 rounded-full border border-[#D9B343]/60 bg-[#1A120E]/92 px-4 py-2 backdrop-blur-md shadow-[var(--shadow-temple-dark)] sm:mx-5">
                      <span className="inline-flex items-center gap-2 text-[11px] font-bold text-[#F0D278] sm:text-xs">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#D9B343]"
                          aria-hidden="true"
                        />
                        <span>Custom Event &amp; Dates</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vyaspeeth Details */}
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center rounded-full border border-[#D9B343]/40 bg-[#D9B343]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F0D278]">
                    {SHREEMAD_BHAGWAT_KATHA_SPEC.microTag}
                  </span>

                  <h3 className="mt-3.5 font-display text-2xl font-semibold leading-tight text-[#FAF6F0] sm:text-4xl">
                    {primaryKathaService?.title ||
                      SHREEMAD_BHAGWAT_KATHA_SPEC.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#D5C5B2] sm:text-base">
                    {primaryKathaService?.shortDescription ||
                      SHREEMAD_BHAGWAT_KATHA_SPEC.subtitle}
                  </p>

                  {merged.kathaServices.length > 1 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {merged.kathaServices.map((extra) => (
                        <Link
                          key={extra.id}
                          href={`/contact?intent=katha&service=${encodeURIComponent(extra.slug)}`}
                          className="rounded-full border border-[#F0D278]/45 bg-[#281712] px-3 py-1 text-xs font-semibold text-[#F0D278] hover:border-[#F0D278]"
                        >
                          {extra.title} →
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {/* 3 Icon Pills */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/35 bg-[#FAF6F0]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0]">
                      <KathaPillIcon kind="pothi" />
                      <span>Pothi Yatra &amp; Sangeet</span>
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/35 bg-[#FAF6F0]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0]">
                      <KathaPillIcon kind="lang" />
                      <span>Gujarati / Hindi / English</span>
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/35 bg-[#FAF6F0]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0]">
                      <KathaPillIcon kind="youth" />
                      <span>Youth-Engaging Yuvakathakar</span>
                    </span>
                  </div>

                  {/* Next Scheduled Katha Live Card */}
                  {nextScheduledKatha ? (
                    <div className="mt-5 rounded-2xl border border-[#F0D278]/45 bg-[#120A07]/80 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9E3B24] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FAF6F0]">
                          {nextScheduledKatha.status === "live-now"
                            ? "Live Katha Now"
                            : "Next Scheduled Katha"}
                        </span>
                        <span className="text-[11px] font-medium text-[#E8C973]">
                          {nextScheduledKatha.language}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-xl font-semibold leading-snug text-[#FAF6F0]">
                        {nextScheduledKatha.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#D5C5B2]">
                        {nextScheduledKatha.venueName} •{" "}
                        {nextScheduledKatha.city},{" "}
                        {nextScheduledKatha.stateOrCountry}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold tabular-sacred text-[#F0D278]">
                        {formatKathaDateSpan(
                          nextScheduledKatha.startDateISO,
                          nextScheduledKatha.endDateISO
                        )}{" "}
                        • {nextScheduledKatha.dailyTimingIST}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadKathaEventIcs(nextScheduledKatha)}
                          className="inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#281712] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] hover:border-[#F0D278]"
                        >
                          Save (.ics)
                        </button>
                        {nextScheduledKatha.youtubeLiveUrl ? (
                          <a
                            href={nextScheduledKatha.youtubeLiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full bg-[#9E3B24] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] hover:bg-[#822E1A]"
                          >
                            <span>YouTube Live</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                        <Link
                          href="/katha"
                          className="ml-auto text-[11px] font-semibold text-[#F0D278] underline decoration-[#C59B27]/60 underline-offset-4 hover:text-[#FAF6F0]"
                        >
                          Full Yatra Calendar →
                        </Link>
                      </div>
                    </div>
                  ) : null}

                  {/* CTAs */}
                  <div className="mt-6 flex flex-col gap-3 border-t border-[#C59B27]/25 pt-5 sm:flex-row sm:flex-wrap sm:items-center">
                    <Link
                      href="/contact?intent=katha"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F0D278] bg-gradient-to-r from-[#D9B343] to-[#A8811B] px-6 py-3 text-sm font-bold text-[#1A120E] shadow-[var(--shadow-gold-glow)] transition-all hover:-translate-y-0.5 hover:from-[#F0D278] hover:to-[#D9B343]"
                    >
                      <span>Request Katha Dates</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <a
                      href={ACHARYA_PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/45 bg-[#281712] px-5 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#F0D278]"
                    >
                      <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                      <span>WhatsApp Desk ({ACHARYA_PROFILE.kathaContactDisplay})</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Bottom Translucent Notice Strip */}
          <Reveal delay={0.1}>
            <div className="mt-7 rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0]/8 px-4 py-3.5 text-center backdrop-blur-md sm:px-6">
              <p className="text-xs font-medium leading-relaxed text-[#F0D278] sm:text-sm">
                Muhurat, Samagri &amp; Dakshina for all Yagnas, Pujas &amp; Katha are
                finalized personally with Pujya Shree Raghu Dada&apos;s Desk — no fixed
                online fees.
              </p>
            </div>
          </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
