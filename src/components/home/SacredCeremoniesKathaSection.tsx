"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  Reveal,
  SacredTabPill,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";
import { ACHARYA_PROFILE } from "@/lib/mockData";

type MinistryTabId = "katha" | "epooja" | "yagya" | "gauseva";

interface MinistryPillar {
  id: MinistryTabId;
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  iconPills: readonly { label: string; kind: "clock" | "altar" | "globe" }[];
  imageSrc: string;
  imageAlt: string;
  badgeText: string;
  ctaLabel: string;
  ctaHref: string;
}

function PillIcon({ kind }: { kind: "clock" | "altar" | "globe" }) {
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
    eyebrow: "7-Day Saptah • Bhakt Charitra",
    title: "Shrimad Bhagwat Katha & Vyaspeeth Satsang",
    description:
      "Seven-day narrations weaving Govardhan Leela, Sakubai no Prasanga, and Satyanarayan Katha in an engaging Yuvakathakar voice for families and Samaj communities.",
    iconPills: [
      { label: "Gujarati • Hindi • English", kind: "globe" },
      { label: "7-Day & 3-Day Formats", kind: "clock" },
      { label: "Complete Sangeet & Pothi", kind: "altar" },
    ],
    imageSrc: "/images/katha-stage.jpg",
    imageAlt:
      "Pujya Shree Raghu Dada narrating Shrimad Bhagwat Katha from the Vyaspeeth",
    badgeText: "India & Global Yatra",
    ctaLabel: "Plan with Seva Desk",
    ctaHref: "/contact?intent=katha",
  },
  {
    id: "epooja",
    tabLabel: "Live NRI E-Pooja",
    eyebrow: "HD Video Sankalp • Conducted in India",
    title: "Interactive Live NRI E-Pooja via Video",
    description:
      "Families in the USA, UK, Canada, UAE, and Australia join live while Pujya Shree Raghu Dada recites every member's Gotra, Nakshatra, and Sankalp at the sacred altar.",
    iconPills: [
      { label: "EST • GMT • GST • AEST", kind: "globe" },
      { label: "90-Min Live HD Video", kind: "clock" },
      { label: "Samagri Arranged in India", kind: "altar" },
    ],
    imageSrc: "/images/vedic-pooja.jpg",
    imageAlt:
      "Sacred Shivling and Kalash altar arranged for Live NRI E-Pooja Sankalp",
    badgeText: "Live Over Zoom / WhatsApp",
    ctaLabel: "Plan with Seva Desk",
    ctaHref: "/contact?intent=pooja&service=live-nri-epooja-sankalp-vidhi",
  },
  {
    id: "yagya",
    tabLabel: "Griha Pravesh & Yagya",
    eyebrow: "Panchang Muhurat • Sattvik Vidhi",
    title: "Griha Pravesh, Vastu Shanti & Aushadhi Yagya",
    description:
      "New-home Griha Pravesh, Kalash Pujan, Navgraha Shanti, and sacred herb Aushadhi Yagya guided strictly by Shastra without superstition or fear.",
    iconPills: [
      { label: "On-Site & Guided Setup", kind: "globe" },
      { label: "Panchang Muhurat First", kind: "clock" },
      { label: "Itemized Samagri List", kind: "altar" },
    ],
    imageSrc: "/images/online-guidance.jpg",
    imageAlt:
      "Vedic astrology charts, brass kalash, and ritual instruments for Yagya and Griha Pravesh",
    badgeText: "Pure Vedic Tradition",
    ctaLabel: "Plan with Seva Desk",
    ctaHref: "/contact?intent=pooja&service=griha-pravesh-vastu-shanti",
  },
  {
    id: "gauseva",
    tabLabel: "Gau Seva (ગૌ સેવા)",
    eyebrow: "ગૌ સેવા વોહી પ્રભુ સેવા • Living Dharma",
    title: "Compassionate Gau Seva & Family Sankalp",
    description:
      "Honoring Gaumata through dedicated Gau Seva initiatives, inspiring youth and families in India and overseas toward selfless Sanatan Dharma service.",
    iconPills: [
      { label: "Surat & Global Support", kind: "globe" },
      { label: "Birthday & Punyatithi Seva", kind: "clock" },
      { label: "Direct Cow Care Focus", kind: "altar" },
    ],
    imageSrc: "/images/katha-spotlight.jpg",
    imageAlt:
      "Pujya Shree Raghu Dada sharing devotional teachings on Gau Seva and Sanatan Dharma",
    badgeText: "Seva & Sanatan Sanskar",
    ctaLabel: "Plan with Seva Desk",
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
                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E3B24]"
                >
                  Interactive Ministry Showcase
                </p>
                <h2
                  id="ceremonies-katha-heading"
                  className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
                >
                  Sacred Rituals, Live E-Pooja &amp; Bhagwat Katha
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#5C534A]">
                Tailored to your family&apos;s Gotra, Tithi, and tradition—all
                ritual details and Dakshina are finalized directly with our
                Seva Desk.
              </p>
            </div>
          </Reveal>

          {/* Interactive 4-Pillar Tabs */}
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

          {/* Visual Tabbed Showcase Panel */}
          <Reveal delay={0.08} className="mt-7">
            <SpotlightCard className="rounded-3xl border border-[#C59B27]/35 bg-[#FAF6F0]/92 p-6 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Concise Content + 3 Visual Icon Pills */}
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center rounded-full border border-[#C59B27]/45 bg-[#F1E8DC] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E3B24]">
                    {active.eyebrow}
                  </span>

                  <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-[#1E1B18] sm:text-3xl">
                    {active.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#5C534A] sm:text-base">
                    {active.description}
                  </p>

                  {/* 3 Scannable Icon Pills */}
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {active.iconPills.map((pill) => (
                      <span
                        key={pill.label}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E2D6C5] bg-[#FDFBF7] px-3.5 py-1.5 text-xs font-semibold text-[#1E1B18]"
                      >
                        <PillIcon kind={pill.kind} />
                        <span>{pill.label}</span>
                      </span>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5 border-t border-[#E2D6C5] pt-6">
                    <Link
                      href={active.ctaHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A]"
                    >
                      <span>{active.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <a
                      href={ACHARYA_PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CEBFA8] bg-[#F1E8DC] px-5 py-2.5 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                    >
                      WhatsApp {ACHARYA_PROFILE.kathaContactDisplay}
                    </a>
                  </div>
                </div>

                {/* Distinct Photography Showcase */}
                <div className="lg:col-span-6">
                  <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-[#C59B27]/50 bg-[#261712] shadow-[var(--shadow-elevated)]">
                    <Image
                      src={active.imageSrc}
                      alt={active.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1B18]/75 via-transparent to-transparent"
                    />
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                      <span className="rounded-full border border-[#C59B27]/55 bg-[#1E1B18]/85 px-3.5 py-1 text-xs font-semibold text-[#FAF6F0] backdrop-blur-sm">
                        {active.badgeText}
                      </span>
                      <span
                        lang="sa"
                        className="hidden font-serif text-xs font-medium italic text-[#E8C973] sm:inline"
                      >
                        {ACHARYA_PROFILE.salutation}
                      </span>
                    </div>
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
