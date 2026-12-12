"use client";

import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";

const ETHICS_PILLARS = [
  {
    number: "01",
    title: "Zero Fear",
    summary:
      "Astrology serves as a calm lamp for foresight and timing—never a source of fear, fatalism, or superstition.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path
          d="M12 3.5C10 6.5 9.2 8.5 12 11.2C14.8 8.5 14 6.5 12 3.5Z"
          stroke="#C59B27"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 14H18.5C17.8 17.4 15.2 19.2 12 19.2C8.8 19.2 6.2 17.4 5.5 14Z"
          stroke="#9E3B24"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Transparent Dakshina",
    summary:
      "Fixed consultation fees are published upfront in INR, USD & GBP; rituals and Kathas are agreed openly with our Seva Desk.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="#9E3B24" strokeWidth="1.5" />
        <path d="M8.5 9.5H15.5M8.5 12.5H15M12 9.5C13.8 9.5 14.5 10.6 14.5 11.8C14.5 13 13.5 14 11.5 14L14.5 17.5" stroke="#C59B27" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Strict Confidentiality",
    summary:
      "Personal birth charts, family concerns, marriage compatibility, and business matters remain completely private.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path
          d="M12 3.5L5 6.5V11.8C5 16.2 8 19.6 12 20.8C16 19.6 19 16.2 19 11.8V6.5L12 3.5Z"
          stroke="#9E3B24"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11.8" r="2.5" stroke="#C59B27" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Authentic Shastra Vidhi",
    summary:
      "Every Mantra, Panchang Muhurat, and Live NRI E-Pooja follows authentic Vedic Vidhi without shortcuts.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path
          d="M4.5 6.5A1.5 1.5 0 0 1 6 5H11C11.6 5 12 5.4 12 6V18.5C11.2 17.8 10.1 17.5 9 17.5H6C5.2 17.5 4.5 16.8 4.5 16V6.5ZM19.5 6.5A1.5 1.5 0 0 0 18 5H13C12.4 5 12 5.4 12 6V18.5C12.8 17.8 13.9 17.5 15 17.5H18C18.8 17.5 19.5 16.8 19.5 16V6.5Z"
          stroke="#9E3B24"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <line x1="12" y1="6" x2="12" y2="18.5" stroke="#C59B27" strokeWidth="1.3" />
      </svg>
    ),
  },
] as const;

export function PhilosophyEthicsSection() {
  return (
    <section aria-labelledby="philosophy-ethics-heading">
      <EditorialBackground
        variant="editorial-ivory"
        showSwissGrid
        className="py-16 md:py-22"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
              Sacred Ethical Code
            </p>
            <h2
              id="philosophy-ethics-heading"
              className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              Four Commitments Behind Every Reading &amp; Ritual
            </h2>
          </Reveal>

          {/* 4-Pillar Numbered Gold-Bordered Bento Grid */}
          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ETHICS_PILLARS.map((pillar, index) => (
              <Reveal key={pillar.number} delay={index * 0.05} className="h-full">
                <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/40 bg-[#FAF6F0]/90 p-6 shadow-[var(--shadow-subtle)] transition-colors hover:border-[#C59B27] hover:bg-[#FFFFFF] sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C59B27]/45 bg-[#F1E8DC]">
                      {pillar.icon}
                    </span>
                    <span
                      style={{ fontFamily: "var(--font-ceremonial)" }}
                      className="text-2xl font-bold tabular-nums text-[#C59B27]"
                    >
                      {pillar.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold leading-snug text-[#1E1B18]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C534A]">
                    {pillar.summary}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
