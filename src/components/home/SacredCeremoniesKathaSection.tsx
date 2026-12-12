"use client";

import Link from "next/link";
import { useState } from "react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  Reveal,
  SacredTabPill,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

type MinistryTabId = "katha" | "epooja" | "yagya" | "gauseva";

interface MinistryPillar {
  id: MinistryTabId;
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  iconChips: readonly { label: string; kind: "clock" | "altar" | "globe" }[];
  imageSrc: string;
  imageAlt: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
  locationBadge: string;
  ctaHref: string;
}

function ChipIcon({ kind }: { kind: "clock" | "altar" | "globe" }) {
  if (kind === "clock") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-[#9E3B24]" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
        <path d="M8 4.8V8L10.3 9.4" stroke="#C59B27" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "altar") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-[#9E3B24]" aria-hidden="true">
        <path d="M8 2.5C6.8 4.5 6.3 5.8 8 7.5C9.7 5.8 9.2 4.5 8 2.5Z" stroke="#C59B27" strokeWidth="1.3" />
        <path d="M3.5 9.5H12.5L11.2 12.8H4.8L3.5 9.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-[#9E3B24]" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 2C9.8 4 10.6 6 10.6 8C10.6 10 9.8 12 8 14M8 2C6.2 4 5.4 6 5.4 8C5.4 10 6.2 12 8 14M2.4 8H13.6" stroke="#C59B27" strokeWidth="1.1" />
    </svg>
  );
}

const MINISTRY_PILLARS: readonly MinistryPillar[] = [
  {
    id: "katha",
    tabLabel: "Shrimad Bhagwat Katha",
    eyebrow: "7-Day Saptah • India & Global Tours",
    title: "Shrimad Bhagwat Katha & Devotional Satsang",
    description:
      "Seven-day Saptah narrations of Govardhan Leela, Sakubai Prasanga, and Satyanarayan Katha in a clear Yuvakathakar voice across India and abroad.",
    iconChips: [
      { label: "Complete Sangeet & Pothi", kind: "altar" },
      { label: "India & Global Yatra", kind: "clock" },
      { label: "Gujarati • Hindi • English", kind: "globe" },
    ],
    imageSrc: MEDIA_ASSETS.galleryKathaStage.src,
    imageAlt: MEDIA_ASSETS.galleryKathaStage.alt,
    fallbackTitle: MEDIA_ASSETS.galleryKathaStage.fallbackTitle,
    fallbackSubtitle: MEDIA_ASSETS.galleryKathaStage.fallbackSubtitle,
    locationBadge: "India & Overseas Community Tours",
    ctaHref: "/contact?intent=katha",
  },
  {
    id: "epooja",
    tabLabel: "Live NRI E-Pooja",
    eyebrow: "Performed in India • Live HD Video",
    title: "Interactive Live NRI E-Pooja & Family Sankalp",
    description:
      "Conducted authentically in India with every family member's Gotra and Nakshatra recited live over HD video for overseas households.",
    iconChips: [
      { label: "All Samagri Arranged", kind: "altar" },
      { label: "EST / GMT / IST Sync", kind: "clock" },
      { label: "Gujarati • Hindi • English", kind: "globe" },
    ],
    imageSrc: MEDIA_ASSETS.galleryVedicPooja.src,
    imageAlt: MEDIA_ASSETS.galleryVedicPooja.alt,
    fallbackTitle: MEDIA_ASSETS.galleryVedicPooja.fallbackTitle,
    fallbackSubtitle: MEDIA_ASSETS.galleryVedicPooja.fallbackSubtitle,
    locationBadge: "USA • UK • Canada • UAE • Australia",
    ctaHref: "/contact?intent=pooja&service=live-nri-epooja-sankalp-vidhi",
  },
  {
    id: "yagya",
    tabLabel: "Griha Pravesh & Yagya",
    eyebrow: "Vastu Shanti • Navgraha • Aushadhi Yagya",
    title: "Griha Pravesh, Shanti Havan & Aushadhi Yagya",
    description:
      "Vastu Shanti, Navgraha Havan, and sacred herb Aushadhi Yagya planned around your family's Panchang Muhurat with zero superstition.",
    iconChips: [
      { label: "All Samagri Guided", kind: "altar" },
      { label: "Panchang Muhurat First", kind: "clock" },
      { label: "Gujarati • Hindi • English", kind: "globe" },
    ],
    imageSrc: MEDIA_ASSETS.galleryOnlineGuidance.src,
    imageAlt: MEDIA_ASSETS.galleryOnlineGuidance.alt,
    fallbackTitle: MEDIA_ASSETS.galleryOnlineGuidance.fallbackTitle,
    fallbackSubtitle: MEDIA_ASSETS.galleryOnlineGuidance.fallbackSubtitle,
    locationBadge: "On-Site & Guided Rituals",
    ctaHref: "/contact?intent=pooja&service=griha-pravesh-vastu-shanti",
  },
  {
    id: "gauseva",
    tabLabel: "Gau Seva (ગૌ સેવા)",
    eyebrow: "ગૌ સેવા વોહી પ્રભુ સેવા • Vedic Charity Sankalp",
    title: "Compassionate Gau Seva & Family Sankalp",
    description:
      "Sacred cow service and Vedic charity sankalp coordinated for birthdays, anniversaries, Punyatithi remembrance, or heartfelt devotion.",
    iconChips: [
      { label: "Direct Gaushala Seva", kind: "altar" },
      { label: "Family Tithi Sankalp", kind: "clock" },
      { label: "Surat & Global Support", kind: "globe" },
    ],
    imageSrc: MEDIA_ASSETS.mediaSpotlight.src,
    imageAlt:
      "Pujya Shree Raghu Dada inspiring Gau Seva and Sanatan Dharma service",
    fallbackTitle: "Gau Seva (ગૌ સેવા)",
    fallbackSubtitle: "Sacred Cow Care & Sanatan Seva",
    locationBadge: "100% Sacred Seva Coordination",
    ctaHref: "/contact?intent=pooja",
  },
];

export function SacredCeremoniesKathaSection() {
  const [activeId, setActiveId] = useState<MinistryTabId>("katha");
  const active =
    MINISTRY_PILLARS.find((item) => item.id === activeId) ??
    MINISTRY_PILLARS[0];

  return (
    <section
      id="ceremonies-katha"
      aria-labelledby="ceremonies-katha-heading"
      className="scroll-mt-16"
    >
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        className="border-y border-[#C59B27]/25 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
                  Custom Rituals • Desk Muhurat Finalization
                </p>
                <h2
                  id="ceremonies-katha-heading"
                  className="text-sacred-gradient mt-1.5 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
                >
                  Sacred Ceremonies, Live E-Pooja &amp; Bhagwat Katha
                </h2>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#FAF6F0]/90 px-3.5 py-1.5 text-xs font-semibold text-[#9E3B24]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
                <span>Muhurat &amp; Dakshina Coordinated Directly</span>
              </span>
            </div>
          </Reveal>

          {/* 4 Visual Interactive Tabs */}
          <div
            role="tablist"
            aria-label="Sacred ceremonies and Katha ministry"
            className="mt-7 -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pr-8 pb-1 no-scrollbar mobile-tab-fade sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0"
          >
            {MINISTRY_PILLARS.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <SacredTabPill
                  key={item.id}
                  layoutId="ministry-tab-pill"
                  isActive={isSelected}
                  onClick={() => setActiveId(item.id)}
                  className="min-h-[42px] shrink-0 px-5 py-2 text-xs font-semibold sm:text-sm"
                >
                  {item.tabLabel}
                </SacredTabPill>
              );
            })}
          </div>

          {/* Visual Split Card: Left/Top 4:3 EditorialPhotoFrame + Right/Bottom Icon Highlights */}
          <Reveal delay={0.08} className="mt-7">
            <SpotlightCard className="rounded-3xl border border-[#C59B27]/35 bg-[#FAF6F0]/94 p-5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
                {/* Left / Top: 4:3 Framed Photograph + Floating Desk Badge */}
                <div className="lg:col-span-6">
                  <div className="relative">
                    <EditorialPhotoFrame
                      src={active.imageSrc}
                      alt={active.imageAlt}
                      aspect="4/3"
                      variant="framed"
                      eyebrow={active.eyebrow}
                      fallbackTitle={active.fallbackTitle}
                      fallbackSubtitle={active.fallbackSubtitle}
                      sizes="(max-width: 1024px) 100vw, 48vw"
                    />
                    <div className="relative z-20 mx-3 -mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C59B27]/55 bg-[#FAF6F0]/95 px-3.5 py-2 shadow-[var(--shadow-card)] backdrop-blur-md sm:mx-5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9E3B24] sm:text-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
                        <span>Muhurat &amp; Dakshina Finalized with Desk</span>
                      </span>
                      <span className="hidden text-[11px] font-medium text-[#5C534A] sm:inline">
                        {active.locationBadge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right / Bottom: Bold Heading, 1-Sentence Summary, 3 Icon Chips & Dual Actions */}
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center rounded-full border border-[#C59B27]/45 bg-[#F1E8DC] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-[#9E3B24]">
                    {active.eyebrow}
                  </span>

                  <h3 className="mt-3.5 font-display text-2xl font-semibold leading-snug text-[#1E1B18] sm:text-3xl">
                    {active.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C534A] sm:text-base">
                    {active.description}
                  </p>

                  {/* 3 Visual Icon-Badge Chips */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {active.iconChips.map((chip) => (
                      <span
                        key={chip.label}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E2D6C5] bg-[#FDFBF7] px-3.5 py-1.5 text-xs font-semibold text-[#1E1B18]"
                      >
                        <ChipIcon kind={chip.kind} />
                        <span>{chip.label}</span>
                      </span>
                    ))}
                  </div>

                  {/* Dual Clear Actions */}
                  <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E2D6C5] pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <Link
                      href={active.ctaHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A]"
                    >
                      <span>Plan with Seva Desk</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <a
                      href={ACHARYA_PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#CEBFA8] bg-[#F1E8DC] px-5 py-2.5 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                    >
                      <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                      <span>WhatsApp Inquiry</span>
                    </a>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
