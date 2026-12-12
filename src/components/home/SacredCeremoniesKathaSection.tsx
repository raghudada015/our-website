"use client";

import Link from "next/link";
import { useState } from "react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  Reveal,
  SacredTabPill,
} from "@/components/ui/MotionPrimitives";
import { SacredRitualEmblem } from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  ACHARYA_PROFILE,
  SACRED_PUJAS_PATHS_LIST,
  SACRED_YAGNAS_LIST,
  SHREEMAD_BHAGWAT_KATHA_SPEC,
} from "@/lib/mockData";

type TempleShowcaseTab = "yagnas" | "pujas" | "katha";

const SHOWCASE_TABS: ReadonlyArray<{ id: TempleShowcaseTab; label: string }> = [
  { id: "yagnas", label: "8 Sacred Yagnas (यज्ञ)" },
  { id: "pujas", label: "9 Pujas & Paths (पूजा / पाठ)" },
  { id: "katha", label: "Shreemad Bhagwat Katha" },
];

const YAGNA_PURPOSE_TAGS: Record<string, string> = {
  "yagna-grah-shanti": "Planetary Peace & Harmony",
  "yagna-vastu-shanti": "Land & Home Purification",
  "yagna-navchandi": "Ninefold Devi Shakti Shield",
  "yagna-ganesh": "Auspicious Vignaharta New Start",
  "yagna-vishnu": "Abundance & Sattvik Grace",
  "yagna-rudra": "Shiva Abhishek & Wellbeing",
  "yagna-laghurudra": "Elevenfold Rudri Sacred Havan",
  "yagna-satchandi": "Supreme Obstacle Removal Vidhi",
};

const PUJA_PURPOSE_TAGS: Record<string, string> = {
  "puja-home": "Griha Peace & Harmony",
  "puja-office": "Workplace Clarity & Growth",
  "puja-showroom": "Auspicious Store Grand Opening",
  "puja-factory": "Machinery & Safe Operations",
  "puja-festival": "Navratri, Diwali & Mahotsav",
  "path-durga-saptashati": "Devi Mahatmyam Sacred Chanting",
  "path-sunderkand": "Hanuman Chalisa & Bhakti",
  "puja-vaidik-marriage": "Pure Saptapadi Vivah Sanskar",
  "puja-videsh-visa": "Foreign Travel & Settlement",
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
                  8 Sacred Yagnas, 9 Pujas &amp; Bhagwat Katha
                </h2>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9B343]/40 bg-[#FAF6F0]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F0D278] backdrop-blur-md">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#D9B343]"
                  aria-hidden="true"
                />
                <span>Panchang Muhurat &amp; Direct Desk Planning</span>
              </span>
            </div>
          </Reveal>

          {/* 3 Visual Interactive Tabs */}
          <div
            role="tablist"
            aria-label="Sacred Yagnas, Pujas and Bhagwat Katha categories"
            className="mt-7 -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pr-8 pb-1 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
          >
            {SHOWCASE_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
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

          {/* Tab 1: 8 Sacred Yagnas */}
          {activeTab === "yagnas" ? (
            <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {SACRED_YAGNAS_LIST.map((item) => {
                const purposeTag = YAGNA_PURPOSE_TAGS[item.id] ?? item.subtitle;
                const inquiryHref = `/contact?intent=pooja&ritual=${encodeURIComponent(
                  item.title
                )}`;

                return (
                  <Link
                    key={item.id}
                    href={inquiryHref}
                    className="temple-card-dark gold-shimmer-border group flex flex-col justify-between rounded-2xl p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#F0D278]/75 sm:p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/55 bg-[#FAF6F0] p-1">
                          <SacredRitualEmblem
                            iconKey={item.iconKey}
                            className="h-full w-full"
                          />
                        </span>
                        <span className="rounded-full border border-[#D9B343]/35 bg-[#D9B343]/12 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F0D278] sm:text-[10px]">
                          Vedic Yagna
                        </span>
                      </div>

                      <h3 className="mt-3.5 font-display text-lg font-semibold leading-snug text-[#FAF6F0] group-hover:text-[#F0D278] sm:text-xl">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium leading-snug text-[#D5C5B2]">
                        {purposeTag}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#C59B27]/20 pt-3">
                      <span className="hidden text-[10px] font-medium text-[#D5C5B2]/80 sm:inline">
                        {item.microTag.split("•")[0]?.trim()}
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

          {/* Tab 2: 9 Pujas & Paths */}
          {activeTab === "pujas" ? (
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-3">
              {SACRED_PUJAS_PATHS_LIST.map((item) => {
                const isVisaHighlight = item.id === "puja-videsh-visa";
                const isNriSankalpBadge =
                  item.id === "puja-videsh-visa" || item.id === "puja-home";
                const purposeTag = PUJA_PURPOSE_TAGS[item.id] ?? item.subtitle;
                const inquiryHref = `/contact?intent=pooja&ritual=${encodeURIComponent(
                  item.title
                )}`;

                return (
                  <Link
                    key={item.id}
                    href={inquiryHref}
                    className={`temple-card-dark gold-shimmer-border group flex flex-col justify-between rounded-2xl p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#F0D278]/80 sm:p-5 ${
                      isVisaHighlight
                        ? "ring-1 ring-[#F0D278]/65 bg-gradient-to-br from-[#3A1E15] to-[#1A120E]"
                        : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/55 bg-[#FAF6F0] p-1">
                          <SacredRitualEmblem
                            iconKey={item.iconKey}
                            className="h-full w-full"
                          />
                        </span>
                        <div className="flex flex-col items-end gap-1">
                          {isVisaHighlight ? (
                            <span className="rounded-full bg-gradient-to-r from-[#F0D278] to-[#D9B343] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#1A120E] sm:text-[10px]">
                              Videsh Visa Special
                            </span>
                          ) : null}
                          {isNriSankalpBadge ? (
                            <span className="rounded-full border border-[#D9B343]/45 bg-[#D9B343]/15 px-2 py-0.5 text-[9px] font-semibold text-[#F0D278] sm:text-[10px]">
                              Live NRI Video Sankalp
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#C59B27]/30 bg-[#FAF6F0]/8 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#D5C5B2] sm:text-[10px]">
                              {item.slug.includes("path")
                                ? "Sacred Path"
                                : "Puja Vidhi"}
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-3.5 font-display text-lg font-semibold leading-snug text-[#FAF6F0] group-hover:text-[#F0D278] sm:text-xl">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium leading-snug text-[#D5C5B2]">
                        {purposeTag}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#C59B27]/20 pt-3">
                      <span className="hidden text-[10px] font-medium text-[#D5C5B2]/80 sm:inline">
                        {item.microTag.split("•")[0]?.trim()}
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

          {/* Tab 3: Shreemad Bhagwat Katha Cinematic Split Feature */}
          {activeTab === "katha" ? (
            <div className="temple-card-dark gold-shimmer-border mt-7 rounded-3xl p-5 sm:p-8 lg:p-10">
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
                        <span>7-Day Saptah • India &amp; Global Tours</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vyaspeeth Details */}
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center rounded-full border border-[#D9B343]/40 bg-[#D9B343]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F0D278]">
                    {SHREEMAD_BHAGWAT_KATHA_SPEC.microTag}
                  </span>

                  <h3 className="mt-3.5 font-display text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-4xl">
                    {SHREEMAD_BHAGWAT_KATHA_SPEC.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#D5C5B2] sm:text-base">
                    {SHREEMAD_BHAGWAT_KATHA_SPEC.subtitle}
                  </p>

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
