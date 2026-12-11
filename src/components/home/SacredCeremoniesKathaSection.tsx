"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";
import { ACHARYA_PROFILE } from "@/lib/mockData";

type MinistryTabId = "katha" | "epooja" | "yagya" | "gauseva";

interface MinistryPillar {
  id: MinistryTabId;
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights: readonly string[];
  imageSrc: string;
  imageAlt: string;
  badgeText: string;
  ctaLabel: string;
  ctaHref: string;
}

const MINISTRY_PILLARS: readonly MinistryPillar[] = [
  {
    id: "katha",
    tabLabel: "Shrimad Bhagwat Katha",
    eyebrow: "Vyaspeeth • 7-Day Saptah & Bhakt Charitra",
    title: "Shrimad Bhagwat Katha & Devotional Discourses",
    description:
      "Carrying forward the Katha parampara of Pujya Shree Harshad Dada from Surat across India and overseas communities—blending Govardhan Leela, Sakubai no Prasanga, and Satyanarayan Katha for elders and youth alike.",
    highlights: [
      "Gujarati, Hindi & English narration",
      "Youth-connect Yuvakathakar style",
      "Full Vyaspeeth & Sangeet coordination",
    ],
    imageSrc: "/images/katha-stage.jpg",
    imageAlt:
      "Pujya Shree Raghu Dada narrating Shrimad Bhagwat Katha from the Vyaspeeth",
    badgeText: "India & Overseas Invitations",
    ctaLabel: "Inquire for Katha Dates",
    ctaHref: "/contact?intent=katha",
  },
  {
    id: "epooja",
    tabLabel: "Live NRI E-Pooja",
    eyebrow: "Global Families • Live HD Video Sankalp",
    title: "Interactive Live NRI E-Pooja Conducted from India",
    description:
      "Families in the USA, UK, Canada, UAE, Australia, and New Zealand join live via Zoom or WhatsApp Video while Pujya Shree Raghu Dada recites every family member's Gotra, Nakshatra, and Sankalp at the sacred altar.",
    highlights: [
      "Scheduled in EST / GMT / GST / AEST",
      "All Vedic Samagri prepared in India",
      "Step-by-step bilingual mantra clarity",
    ],
    imageSrc: "/images/vedic-pooja.jpg",
    imageAlt:
      "Sacred Shivling and Kalash altar prepared by Pujya Shree Raghu Dada for Live NRI E-Pooja",
    badgeText: "Live from Gujarat, India",
    ctaLabel: "Schedule Live E-Pooja",
    ctaHref: "/contact?intent=pooja&service=live-nri-epooja-sankalp-vidhi",
  },
  {
    id: "yagya",
    tabLabel: "Griha Pravesh & Yagya",
    eyebrow: "Samskar & Shanti • Zero Superstition",
    title: "Griha Pravesh, Vastu Shanti & Aushadhi Yagya",
    description:
      "From new-home Griha Pravesh and Kalash Pujan to planetary Navgraha Havan and sacred herb Aushadhi Yagya, every ritual follows authentic Panchang Muhurat with serene guidance and no unnecessary rituals.",
    highlights: [
      "Auspicious Tithi & Muhurat finalized first",
      "Advance Samagri checklist provided",
      "Respectful, transparent Dakshina",
    ],
    imageSrc: "/images/vedic-pooja.jpg",
    imageAlt:
      "Authentic Vedic Pooja and Yagya arrangement with floral rangoli and Bilva patra",
    badgeText: "On-Site & Guided Rituals",
    ctaLabel: "Plan Your Pooja Vidhi",
    ctaHref: "/contact?intent=pooja&service=griha-pravesh-vastu-shanti",
  },
  {
    id: "gauseva",
    tabLabel: "Gau Seva (ગૌ સેવા)",
    eyebrow: "ગૌ સેવા વોહી પ્રભુ સેવા • Living Dharma",
    title: "Devoted Gau Seva & Sanatan Sanskar Initiative",
    description:
      "Beyond consultations and stage discourses, Pujya Shree Raghu Dada actively inspires families—especially younger generations—to honor Gaumata through compassionate Gau Seva and mindful charitable giving.",
    highlights: [
      "Dedicated Gau Seva media archive",
      "Family Sankalp & anniversary seva",
      "Community devotional inspiration",
    ],
    imageSrc: "/images/katha-lineage.jpg",
    imageAlt:
      "Pujya Shree Raghu Dada sharing devotional teachings and Sanatan Dharma values",
    badgeText: "Seva & Sanatan Sanskar",
    ctaLabel: "Watch Gau Seva Glimpses",
    ctaHref: "/#sacred-media",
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
                  Beyond Readings • Ceremonies &amp; Katha
                </p>
                <h2
                  id="ceremonies-katha-heading"
                  className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
                >
                  Sacred Rituals, Live E-Pooja &amp; Bhagwat Katha
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#5C534A]">
                Alongside personal chart readings, Pujya Shree Raghu Dada leads
                authentic Vedic ceremonies, 7-day Bhagwat Saptahs, and Gau Seva
                from his base in Surat, Gujarat.
              </p>
            </div>
          </Reveal>

          {/* Interactive 4-Pillar Tabs */}
          <div
            role="tablist"
            aria-label="Sacred ceremonies and Katha ministry"
            className="mt-7 -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {MINISTRY_PILLARS.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(item.id)}
                  className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    isSelected
                      ? "border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                      : "border-[#C59B27]/35 bg-[#FAF6F0]/85 text-[#1E1B18] hover:border-[#C59B27] hover:bg-[#FDFBF7]"
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Editorial Split Showcase Panel */}
          <Reveal delay={0.08} className="mt-7">
            <SpotlightCard className="rounded-3xl border border-[#C59B27]/35 bg-[#FAF6F0]/90 p-5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Narrative Content Column */}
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

                  <ul className="mt-5 space-y-2.5 border-t border-[#E2D6C5] pt-5">
                    {active.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2.5 text-sm font-medium text-[#1E1B18]"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C59B27]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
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
                      Desk WhatsApp: {ACHARYA_PROFILE.kathaContactDisplay}
                    </a>
                  </div>
                </div>

                {/* Curated Visual Column */}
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

          {/* Grounded Profile Authority Metrics Row (Surat Base, Languages, Format) */}
          <Reveal delay={0.14}>
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Sacred Base",
                  value: "Surat, Gujarat • Worldwide",
                },
                {
                  label: "Consultation Languages",
                  value: "English • ગુજરાતી • हिन्दी",
                },
                {
                  label: "Katha Heritage",
                  value: "Vrindavan • Haridwar • Gujarat",
                },
                {
                  label: "Digital Satsang",
                  value: "315+ Videos • Yuvakathakar",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#C59B27]/30 bg-[#FAF6F0]/80 px-4 py-3.5 backdrop-blur-sm"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3B24]">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-[#1E1B18]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
