"use client";

import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  DrawableConnectorSvg,
  Reveal,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Select Discipline & Time",
    caption: "Choose Horoscope, Milan, Vastu, or Hastrekha and pick an open calendar slot.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <rect x="4" y="4.5" width="16" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 9.5H16M8 13.5H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Birth Chart & Dasha Prep",
    caption: "Pujya Shree Raghu Dada reviews your Lagna, Navamsha, and transits prior to the call.",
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
    title: "Calm 1-on-1 Session",
    caption: "Receive clear, fear-free answers and Sattvik remedies via Zoom, WhatsApp, or in person.",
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
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E3B24]"
            >
              How Consultation Works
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
                  <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/30 bg-[#FAF6F0]/88 p-6 shadow-[var(--shadow-subtle)] backdrop-blur-sm transition-colors hover:border-[#C59B27] sm:p-8">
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
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#5C534A]">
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
