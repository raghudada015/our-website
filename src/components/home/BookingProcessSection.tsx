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

const SUPPORTED_COUNTRIES: ReadonlyArray<{
  code: CountryFlagCode;
  name: string;
}> = [
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
  { code: "UK", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "AE", name: "United Arab Emirates" },
];

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Pick Service & Local Time",
    caption: "Reserve an IST-synced slot in seconds.",
    icon: (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="5.5"
          width="15"
          height="15"
          rx="3"
          stroke="#FAF6F0"
          strokeWidth="1.6"
        />
        <path
          d="M8.5 3.5V7M14.5 3.5V7M4 10.5H19"
          stroke="#F0D278"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle
          cx="19.5"
          cy="19.5"
          r="5"
          fill="#1A120E"
          stroke="#F0D278"
          strokeWidth="1.5"
        />
        <path
          d="M19.5 17.2V19.5L21 20.6"
          stroke="#F0D278"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Personal Chart & Shastra Study",
    caption: "Dada studies your Lagna chart and Dashas.",
    icon: (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <rect
          x="4.5"
          y="4.5"
          width="19"
          height="19"
          rx="2.5"
          stroke="#FAF6F0"
          strokeWidth="1.6"
        />
        <path
          d="M4.5 4.5L23.5 23.5M23.5 4.5L4.5 23.5"
          stroke="#F0D278"
          strokeWidth="1.2"
        />
        <polygon
          points="14,4.5 23.5,14 14,23.5 4.5,14"
          stroke="#F0D278"
          strokeWidth="1.45"
        />
        <circle cx="14" cy="14" r="2" fill="#F0D278" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "1-on-1 Video Call & Sattvik Guidance",
    caption: "Calm clarity via Google Meet, call, or temple.",
    icon: (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path
          d="M14 5C11.6 8.6 10.6 11 14 14C17.4 11 16.4 8.6 14 5Z"
          fill="#F0D278"
          fillOpacity="0.28"
          stroke="#F0D278"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 16.5H21.5C20.7 20.2 17.6 22 14 22C10.4 22 7.3 20.2 6.5 16.5Z"
          stroke="#FAF6F0"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 24H17.5"
          stroke="#F0D278"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
] as const;

export function BookingProcessSection() {
  return (
    <section aria-labelledby="booking-process-heading">
      <EditorialBackground
        variant="temple-obsidian"
        className="border-y border-[#C59B27]/35 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
              How Consultation Works
            </p>
            <h2
              id="booking-process-heading"
              className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#FAF6F0] sm:text-4xl"
            >
              Three Calm Steps to Sacred Clarity
            </h2>

            {/* Crisp Global Flag Row (IN, US, UK, CA, AU, AE) */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {SUPPORTED_COUNTRIES.map((country) => (
                <span
                  key={country.code}
                  title={country.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#281712]/90 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                >
                  <CountryFlag
                    code={country.code}
                    className="h-3 w-4 shrink-0 rounded-[2px] border border-white/15"
                  />
                  <span>{country.code}</span>
                </span>
              ))}
            </div>
          </Reveal>

          {/* 3 Sculptural Graphic Cards Linked by Animated Gold SVG Connector */}
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-14 top-12 hidden md:block"
            >
              <DrawableConnectorSvg className="h-8 w-full" />
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {BOOKING_STEPS.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.08}>
                  <SpotlightCard
                    spotlightColor="rgba(217, 179, 67, 0.16)"
                    className="temple-card-dark gold-shimmer-border group flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-temple-dark)] sm:p-7"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C59B27]/55 bg-[#120A07]/90 shadow-[var(--shadow-subtle)] transition-transform duration-300 group-hover:scale-105">
                        {step.icon}
                      </span>
                      <span
                        style={{ fontFamily: "var(--font-ceremonial)" }}
                        className="gold-foil-text text-3xl font-bold leading-none tabular-sacred sm:text-4xl"
                      >
                        {step.number}
                      </span>
                    </div>

                    <div className="mt-6">
                      <h3 className="font-display text-2xl font-semibold leading-snug text-[#FAF6F0]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm font-medium text-[#D8CBB8]">
                        {step.caption}
                      </p>
                    </div>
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
