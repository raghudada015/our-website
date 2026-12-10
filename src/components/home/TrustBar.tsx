"use client";

import {
  Reveal,
  SpotlightCard,
  ZAxisScrollStage,
} from "@/components/ui/MotionPrimitives";

const TRUST_PILLARS = [
  {
    id: "lineage",
    title: "Bhagwatacharya Lineage",
    subtitle: "Parampara of Pujya Shree Harshad Dada",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M12 4V20M8 8.5C9.4 7.3 10.7 6.8 12 6.8C13.3 6.8 14.6 7.3 16 8.5M6.5 14C8.2 12.6 10 12 12 12C14 12 15.8 12.6 17.5 14"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="12" cy="4.2" r="1.2" fill="#C88A2B" />
      </svg>
    ),
  },
  {
    id: "global-consultations",
    title: "Worldwide Online Calls",
    subtitle: "India, USA, UK, Canada, UAE & Australia",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 3.5C14.3 5.9 15.5 8.8 15.5 12C15.5 15.2 14.3 18.1 12 20.5M12 3.5C9.7 5.9 8.5 8.8 8.5 12C8.5 15.2 9.7 18.1 12 20.5M3.8 12H20.2"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    id: "live-epooja",
    title: "Live NRI E-Pooja",
    subtitle: "Vedic Sankalp in India via HD Video",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M12 4.5C10.5 7 9.8 8.8 9.8 10.3C9.8 11.7 10.8 12.8 12 12.8C13.2 12.8 14.2 11.7 14.2 10.3C14.2 8.8 13.5 7 12 4.5Z"
          stroke="#C88A2B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 14.5H18.5C18 17.6 15.3 19.5 12 19.5C8.7 19.5 6 17.6 5.5 14.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "bhagwat-katha",
    title: "Shrimad Bhagwat Katha",
    subtitle: "7-Day Sacred Katha & Satsang Globally",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M4.5 6.5C4.5 5.7 5.2 5 6 5H11C11.6 5 12 5.4 12 6V18.5C11.2 17.8 10.1 17.5 9 17.5H6C5.2 17.5 4.5 16.8 4.5 16V6.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 6.5C19.5 5.7 18.8 5 18 5H13C12.4 5 12 5.4 12 6V18.5C12.8 17.8 13.9 17.5 15 17.5H18C18.8 17.5 19.5 16.8 19.5 16V6.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const;

export function TrustBar() {
  return (
    <section
      aria-label="Lineage and global trust pillars"
      className="border-y border-border-subtle bg-parchment/90 py-6 sm:py-8"
    >
      <ZAxisScrollStage className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.id} delay={index * 0.05} y={12}>
              <SpotlightCard className="h-full rounded-2xl border border-border-subtle bg-ivory/90 p-4 shadow-[var(--shadow-subtle)] transition-all hover:border-marigold/80 hover:shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-marigold/50 bg-parchment text-kumkum shadow-[var(--shadow-subtle)]">
                    {pillar.icon}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold leading-snug text-ink">
                      {pillar.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-snug text-umber">
                      {pillar.subtitle}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </ZAxisScrollStage>
    </section>
  );
}
