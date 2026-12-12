"use client";

import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const LINEAGE_MILESTONES = [
  {
    number: "01",
    eyebrow: "Roots & Samskar",
    title: "Vedic Samskar & Katha Upbringing under Pujya Shree Harshad Dada",
    summary:
      "Steeped from childhood in Shrimad Bhagwat Mahapuran, Sanskrit shlokas, Jyotish Shastra, and pure Vaishnav ritual vidhi in Surat, Gujarat.",
    highlight: "Bhagwat Parampara • Valam & Shree Sanatan TV Heritage",
  },
  {
    number: "02",
    eyebrow: "Sacred Vyaspeeth",
    title: "Yuvakathakar Discourses across Vrindavan, Haridwar & Gujarat",
    summary:
      "Connecting modern youth and multi-generation families through Govardhan Leela, Sakubai no Prasanga, Satyanarayan Katha, and Bhakt Charitra.",
    highlight: "Vrindavan • Haridwar • Surat • Live Digital Broadcasts",
  },
  {
    number: "03",
    eyebrow: "Worldwide Seva",
    title: "Global Jyotish, Vastu & Live NRI E-Pooja Seva",
    summary:
      "Serving devotees across India, USA, UK, Canada, UAE, Australia, and New Zealand alongside compassionate Gau Seva (ગૌ સેવા).",
    highlight: "1-on-1 Kundli & Vastu • Live HD Sankalp • Gau Seva",
  },
] as const;

export function LineageStorySection() {
  return (
    <section aria-labelledby="lineage-story-heading">
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        className="border-b border-[var(--gold-hairline)] py-16 md:py-22"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          {/* Left Sticky Sidebar */}
          <Reveal className="lg:sticky lg:top-24 lg:col-span-4">
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
              The Parampara
            </p>
            <h2
              id="lineage-story-heading"
              className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              Rooted in Devotion, Guided by Shastra
            </h2>

            {/* Framed Sanskrit Mantra Card */}
            <div className="mt-6 rounded-2xl border border-[#C59B27]/45 bg-[#FAF6F0]/92 p-6 shadow-[var(--shadow-subtle)]">
              <p
                lang="sa"
                className="font-display text-xl font-semibold leading-snug text-[#9E3B24]"
              >
                {ACHARYA_PROFILE.mantra}
              </p>
              <div className="gold-hairline-divider my-3.5" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-[#5C534A] sm:text-sm">
                Devotion to Shri Radha-Krishna and Shri Dwarkadhish anchors
                every Katha narration, Kundli reading, and family Sankalp.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={ACHARYA_PROFILE.socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#F1E8DC] px-3 py-1 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                >
                  <SocialBrandIcon platform="youtube" className="h-3.5 w-3.5" />
                  <span>{ACHARYA_PROFILE.socials.youtubeHandle}</span>
                </a>
                <a
                  href={ACHARYA_PROFILE.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CEBFA8] bg-[#F1E8DC] px-3 py-1 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
                >
                  <SocialBrandIcon platform="instagram" className="h-3.5 w-3.5" />
                  <span>{ACHARYA_PROFILE.socials.instagramHandle}</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right: 3-Milestone Visual Lineage Timeline */}
          <div className="lg:col-span-8">
            <div className="relative space-y-5 pl-6 sm:pl-9">
              {/* Vertical Gold Hairline Spine */}
              <span
                aria-hidden="true"
                className="absolute bottom-6 left-2.5 top-6 w-px bg-gradient-to-b from-[#C59B27]/80 via-[#9E3B24]/45 to-[#C59B27]/75 sm:left-3.5"
              />

              {LINEAGE_MILESTONES.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.06} className="relative">
                  {/* Timeline Node Marker */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#C59B27] bg-[#FAF6F0] sm:-left-9 sm:h-7 sm:w-7"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#9E3B24]" />
                  </span>

                  <SpotlightCard className="rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0]/92 p-6 shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27]/80 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-ceremonial-eyebrow text-[11px] font-bold text-[#9E3B24]">
                        {step.eyebrow}
                      </span>
                      <span
                        style={{ fontFamily: "var(--font-ceremonial)" }}
                        className="rounded-full border border-[#C59B27]/45 bg-[#F1E8DC] px-3 py-0.5 text-xs font-bold tabular-nums text-[#9E3B24]"
                      >
                        Stage {step.number}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-[#1E1B18]">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#5C534A] sm:text-base">
                      {step.summary}
                    </p>

                    <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E2D6C5] bg-[#FDFBF7] px-3 py-1 text-xs font-semibold text-[#1E1B18]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
                      <span>{step.highlight}</span>
                    </p>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
