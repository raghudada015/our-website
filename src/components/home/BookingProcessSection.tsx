"use client";

import Link from "next/link";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import {
  Reveal,
  SpotlightCard,
  ZAxisScrollStage,
} from "@/components/ui/MotionPrimitives";

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Select Consultation",
    caption: "Horoscope, Marriage, Vastu or Hastrekha",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 9.5H16M8 13.5H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Pick Local Time Slot",
    caption: "Auto-converted from IST to your clock",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 7.5V12L15 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Confirm & Connect",
    caption: "Instant Razorpay pass & direct call link",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M5 12.5L9.5 17L19 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
    <section
      aria-labelledby="booking-process-heading"
      className="bg-sacred-lattice border-y border-border-subtle bg-parchment py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
          >
            Simple 3-Step Booking
          </p>
          <h2
            id="booking-process-heading"
            className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
          >
            From Selection to Guidance in Minutes
          </h2>
        </Reveal>

        {/* 3 Visual Step Cards in Z-Axis Stage */}
        <ZAxisScrollStage className="relative mt-10">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {BOOKING_STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.08}>
              <SpotlightCard className="h-full rounded-2xl border border-border-subtle bg-ivory p-6 shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-marigold">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-marigold/50 bg-parchment text-kumkum">
                    {step.icon}
                  </span>
                  <span
                    style={{ fontFamily: "var(--font-ceremonial)" }}
                    className="text-3xl font-bold leading-none text-marigold/85 tabular-nums"
                  >
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold leading-snug text-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-umber">{step.caption}</p>
              </SpotlightCard>
            </Reveal>
          ))}
          </div>
        </ZAxisScrollStage>

        {/* Visual Global Assurance Strip */}
        <Reveal delay={0.2}>
          <div className="mt-8 flex flex-col items-center justify-between gap-6 rounded-2xl border border-border-strong bg-ivory p-5 shadow-[var(--shadow-subtle)] sm:flex-row sm:px-7">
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
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink sm:text-sm">
                <span className="rounded-full border border-border-subtle bg-parchment px-3 py-1">
                  Clock: <span className="text-kumkum">{timezoneShort}</span>
                </span>
                <span className="rounded-full border border-border-subtle bg-parchment px-3 py-1">
                  Currency: <span className="text-kumkum">{currency}</span>
                </span>
                <span className="rounded-full border border-border-subtle bg-parchment px-3 py-1">
                  UPI • Cards • Global
                </span>
              </div>
            </div>

            <Link
              href="/book"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
            >
              <span>Check Open Slots</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
