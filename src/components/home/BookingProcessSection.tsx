"use client";

import Link from "next/link";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Choose Consultation & Share Details",
    description:
      "Select Janma Kundli, Muhurat, Kundli Milan, or Vastu Shastra and enter birth details or floor-plan notes in a guided form.",
  },
  {
    number: "02",
    title: "Pick a Fixed Slot in Your Local Time",
    description:
      "View real-time open slots automatically converted from IST into your local timezone so there is never AM/PM confusion.",
  },
  {
    number: "03",
    title: "Instant Payment & Confirmed Session",
    description:
      "Complete payment securely in INR or USD and receive immediate confirmation along with your private video call link.",
  },
] as const;

export function BookingProcessSection() {
  const { timezone, timezoneShort, currency } = usePreferences();

  return (
    <section
      aria-labelledby="booking-process-heading"
      className="border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Instant Astrology &amp; Vastu Booking
          </p>
          <h2
            id="booking-process-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
          >
            From Booking to Sacred Guidance in Three Clear Steps
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
            Astrology and Vastu consultations feature instant fixed-slot booking
            across India, the USA, UK, Canada, UAE, and Australia — private and
            confirmed immediately.
          </p>
        </div>

        {/* 3-Step Editorial Layout */}
        <div className="relative mt-12">
          {/* Desktop subtle horizontal connecting hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-6 hidden h-px bg-border-subtle md:block"
          />

          <ol className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8">
            {BOOKING_STEPS.map((step) => (
              <li
                key={step.number}
                className="relative border-l border-border-subtle pl-5 md:border-l-0 md:pl-0"
              >
                {/* Step numeral + hairline rule */}
                <div className="relative inline-flex items-center gap-3 bg-parchment pr-4">
                  <span className="font-display text-4xl font-semibold leading-none tracking-tight text-marigold tabular-nums">
                    {step.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-10 bg-kumkum/60"
                  />
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-umber">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Global / NRI Devotee Assurance Card */}
        <div className="mt-12 rounded-2xl border border-border-subtle bg-ivory p-6 md:mt-14 md:p-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-marigold"
                />
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kumkum">
                  NRI &amp; Domestic Devotee Assurance
                </p>
              </div>

              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                Designed for Global Devotees &amp; NRIs
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
                <div className="border-t border-border-subtle pt-3">
                  <p className="text-sm font-semibold text-ink">
                    Live Timezone Sync
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
                    Currently showing times for{" "}
                    <strong className="font-semibold text-kumkum">
                      {timezoneShort}
                    </strong>{" "}
                    <span className="break-words">({timezone})</span>.
                  </p>
                </div>

                <div className="border-t border-border-subtle pt-3">
                  <p className="text-sm font-semibold text-ink">
                    Online &amp; In-Person Consultations
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
                    Private 1-on-1 Kundli, Muhurat, and Vastu guidance via HD
                    video worldwide or in person in India.
                  </p>
                </div>

                <div className="border-t border-border-subtle pt-3">
                  <p className="text-sm font-semibold text-ink">
                    Transparent INR &amp; USD Checkout
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
                    Supports Indian UPI/Cards as well as International
                    Visa/Mastercard/Amex ({currency} display active).
                  </p>
                </div>
              </div>

              {/* Dignified Note for Inquiry-First Pooja & Bhagwat Katha */}
              <div className="mt-6 rounded-xl border border-border-subtle bg-parchment/60 px-4 py-3 text-xs leading-relaxed text-umber sm:text-sm">
                <strong className="font-semibold text-ink">
                  Planning a Pooja, Live E-Pooja, or Shrimad Bhagwat Katha?
                </strong>{" "}
                No fixed fees are listed online — families connect directly with
                our Seva Desk (
                <a
                  href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
                  className="font-semibold text-kumkum underline decoration-marigold/60 underline-offset-2 hover:text-kumkum-hover"
                >
                  {ACHARYA_PROFILE.kathaContactDisplay}
                </a>{" "}
                or via{" "}
                <Link
                  href="/contact?intent=pooja"
                  className="font-semibold text-kumkum underline decoration-marigold/60 underline-offset-2 hover:text-kumkum-hover"
                >
                  Inquiry Form
                </Link>
                ) to finalize auspicious Muhurat, Vidhi Samagri, and Dakshina.
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 lg:pl-4">
              <Link
                href="/book"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:w-auto"
              >
                <span>Check Astrology / Vastu Slots</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/contact?intent=pooja"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment/70 px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold hover:bg-parchment sm:w-auto"
              >
                <span>Inquire for Pooja / Katha</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
