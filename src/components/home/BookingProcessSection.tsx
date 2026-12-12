"use client";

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

const SUPPORTED_COUNTRY_CODES: ReadonlyArray<{
  code: CountryFlagCode;
  label: string;
}> = [
  { code: "IN", label: "India" },
  { code: "US", label: "USA" },
  { code: "UK", label: "UK" },
  { code: "CA", label: "Canada" },
  { code: "AU", label: "Australia" },
  { code: "AE", label: "UAE" },
];

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Pick Service & Local Time",
    caption: "Choose your offering and reserve an IST-synced slot.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <rect x="3.5" y="4.5" width="13.5" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 2.5V5.5M13.5 2.5V5.5M3.5 9H17" stroke="#C59B27" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="17.5" cy="17.5" r="4" fill="#FAF6F0" stroke="currentColor" strokeWidth="1.4" />
        <path d="M17.5 15.6V17.5L18.8 18.4" stroke="#C59B27" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Personal Kundli & Dasha Study",
    caption: "Dada studies your North Indian chart, Navamsha, and transits.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3.5 3.5L20.5 20.5M20.5 3.5L3.5 20.5" stroke="#C59B27" strokeWidth="1.15" />
        <polygon points="12,3.5 20.5,12 12,20.5 3.5,12" stroke="currentColor" strokeWidth="1.35" />
        <circle cx="12" cy="12" r="1.5" fill="#C59B27" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "1-on-1 Call & Sattvik Remedies",
    caption: "Calm, fear-free clarity via Zoom, WhatsApp, or in person.",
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

export function BookingProcessSection() {
  return (
    <section aria-labelledby="booking-process-heading">
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        className="border-y border-[#C59B27]/25 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
              How Consultation Works
            </p>
            <h2
              id="booking-process-heading"
              className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
            >
              Three Calm Steps to Sacred Clarity
            </h2>

            {/* Supported Country Flags Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {SUPPORTED_COUNTRY_CODES.map((country) => (
                <span
                  key={country.code}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/35 bg-[#FAF6F0]/90 px-2.5 py-1 text-[11px] font-semibold text-[#1E1B18]"
                >
                  <CountryFlag
                    code={country.code}
                    className="h-2.5 w-3.5 shrink-0 rounded-[1px]"
                  />
                  <span>{country.label}</span>
                </span>
              ))}
            </div>
          </Reveal>

          {/* Horizontal 3-Step Layout with Anime.js Drawable SVG Connector */}
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-11 hidden md:block"
            >
              <DrawableConnectorSvg className="h-8 w-full" />
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {BOOKING_STEPS.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.08}>
                  <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/30 bg-[#FAF6F0]/90 p-6 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27] sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C59B27]/50 bg-[#F1E8DC] text-[#9E3B24]">
                        {step.icon}
                      </span>
                      <span
                        style={{ fontFamily: "var(--font-ceremonial)" }}
                        className="text-3xl font-bold leading-none tabular-nums text-[#C59B27]"
                      >
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold leading-snug text-[#1E1B18]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 truncate text-sm text-[#5C534A] sm:whitespace-normal sm:line-clamp-2">
                      {step.caption}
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
