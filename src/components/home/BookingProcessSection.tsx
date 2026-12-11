"use client";

import Link from "next/link";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  DrawableConnectorSvg,
  Reveal,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Share Birth Details",
    caption: "Choose Horoscope, Marriage, Vastu or Hastrekha and local time.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <rect x="4" y="4.5" width="16" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 9.5H16M8 13.5H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Deep Chart & Dasha Study",
    caption: "Lagna, Navamsha, Dasha & planetary transits studied with care.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
        <polygon points="12,6 16.8,15.2 7.2,15.2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="12" cy="12" r="1.5" fill="#C59B27" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Clear Guidance & Remedies",
    caption: "Calm 1-on-1 call & practical Sattvik remedies free of fear.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path
          d="M12 4.5C10 7.5 9.2 9.5 12 12C14.8 9.5 14 7.5 12 4.5Z"
          stroke="#C59B27"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 14.5H18.5C17.8 17.6 15.2 19.2 12 19.2C8.8 19.2 6.2 17.6 5.5 14.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const;

const GLOBAL_FLAGS: readonly CountryFlagCode[] = [
  "IN",
  "US",
  "UK",
  "CA",
  "AU",
  "AE",
];

export function BookingProcessSection() {
  const { timezoneShort, currency } = usePreferences();

  return (
    <section aria-labelledby="booking-process-heading">
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        ticks={["01", "02", "03"]}
        className="border-y border-[#C59B27]/25 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E3B24]"
          >
            The Consultation Process
          </p>
          <h2
            id="booking-process-heading"
            className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
          >
            Three Calm Steps to Sacred Clarity
          </h2>
        </Reveal>

        {/* Horizontal 3-Step Layout with Anime.js Drawable SVG Connector */}
        <div className="relative mt-11">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-11 hidden md:block"
          >
            <DrawableConnectorSvg className="h-8 w-full" />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {BOOKING_STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08}>
            <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/30 bg-[#FAF6F0]/85 p-6 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C59B27]/50 bg-[#F1E8DC] text-[#9E3B24]">
                      {step.icon}
                    </span>
                    <span
                      style={{ fontFamily: "var(--font-ceremonial)" }}
                      className="text-3xl font-bold leading-none text-[#C59B27] tabular-nums"
                    >
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold leading-snug text-[#1E1B18]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5C534A]">
                    {step.caption}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Visual Global Assurance Strip */}
        <Reveal delay={0.18}>
          <div className="mt-8 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#CEBFA8] bg-[#FAF6F0] p-5 shadow-[var(--shadow-subtle)] sm:flex-row sm:px-7">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
              <div className="flex items-center gap-1.5">
                {GLOBAL_FLAGS.map((code) => (
                  <CountryFlag
                    key={code}
                    code={code}
                    className="h-4 w-6 rounded-[2px] border border-black/10 shadow-xs"
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1E1B18] sm:text-sm">
                <span className="rounded-full border border-[#E2D6C5] bg-[#F1E8DC] px-3 py-1">
                  Clock: <span className="text-[#9E3B24]">{timezoneShort}</span>
                </span>
                <span className="rounded-full border border-[#E2D6C5] bg-[#F1E8DC] px-3 py-1">
                  Currency: <span className="text-[#9E3B24]">{currency}</span>
                </span>
                <span className="rounded-full border border-[#E2D6C5] bg-[#F1E8DC] px-3 py-1">
                  UPI • Cards • Global
                </span>
              </div>
            </div>

            <Link
              href="/book"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#C59B27] hover:bg-[#822E1A]"
            >
              <span>Check Open Slots</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
