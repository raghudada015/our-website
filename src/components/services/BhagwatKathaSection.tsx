"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SACRED_COPY } from "@/lib/i18n";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const KATHA_FORMATS = [
  {
    id: "bhagwat-saptah",
    formatBadge: "7-Day Saptah",
    title: "7-Day Shrimad Bhagwat Saptah",
    description:
      "Complete seven-day sacred narration with daily aarti, devotional kirtan, and timeless Krishna-bhakti insights for families and Samaj committees.",
  },
  {
    id: "focused-discourses",
    formatBadge: "3–5 Day Series",
    title: "3 to 5-Day Spiritual Discourses",
    description:
      "Focused Katha series (Shiv Mahapuran, Ram Katha, or thematic Gita & Bhakti sessions) suited for weekend or festival schedules.",
  },
  {
    id: "international-satsang",
    formatBadge: "Global Diaspora",
    title: "International & NRI Satsang Tours",
    description:
      "Dedicated spiritual evenings, Bhajan Sandhya, and community discourses for Gujarati and Indian diaspora communities in the USA, UK, Canada, UAE, and Australia.",
  },
] as const;

const HOST_CHECKLIST = [
  "Preferred month or tentative date window",
  "City, venue type, and country",
  "Expected devotee gathering size",
  "Host family or Samaj committee contact details",
] as const;

const KATHA_WHATSAPP_URL =
  "https://wa.me/916355580770?text=Radhe%20Radhe%2C%20I%20would%20like%20to%20inquire%20about%20dates%20for%20Shrimad%20Bhagwat%20Katha%20with%20Pujya%20Shree%20Raghu%20Dada.";

export function BhagwatKathaSection() {
  const { locale } = useAppStore();
  const servicesCopy = SACRED_COPY[locale].servicesPage;

  return (
    <section
      id="bhagwat-katha"
      aria-labelledby="bhagwat-katha-heading"
      className="scroll-mt-20 border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Split Header */}
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] leading-relaxed text-marigold">
              {servicesCopy.track2Heading}
            </p>
            <h2
              id="bhagwat-katha-heading"
              className="mt-2.5 font-display text-3xl font-semibold leading-snug tracking-tight text-ink md:text-4xl"
            >
              Invite Pujya Shree Raghu Dada for Shrimad Bhagwat Katha
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
              Carrying forward the sacred Katha lineage of his father,{" "}
              <strong className="font-semibold text-ink">
                Pujya Shree Harshad Dada
              </strong>
              , Pujya Shree Raghu Dada shares heartfelt, youth-connecting
              discourses for family celebrations, temple festivals, and
              international diaspora communities.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border-subtle bg-ivory p-5">
              <p
                lang="sa"
                className="font-serif text-base font-semibold tracking-wide text-kumkum"
              >
                {ACHARYA_PROFILE.mantra}
              </p>
              <div
                aria-hidden="true"
                className="my-3 h-px w-full bg-border-subtle"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-umber">
                  Official Katha Desk:
                </span>
                <a
                  href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
                  className="inline-flex min-h-[44px] items-center font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 transition-colors hover:text-kumkum-hover"
                >
                  {ACHARYA_PROFILE.kathaContactDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Katha & Discourse Formats Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {KATHA_FORMATS.map((format) => (
            <article
              key={format.id}
              className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-ivory p-6"
            >
              <div>
                <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-kumkum">
                  {format.formatBadge}
                </span>

                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                  {format.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-umber">
                  {format.description}
                </p>
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-umber">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-marigold"
                  />
                  <span>{servicesCopy.inquiryPriceNote}</span>
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Host & Organizer Planning Card */}
        <div className="mt-10 rounded-2xl bg-kumkum p-2.5 text-ivory sm:p-3.5">
          <div className="rounded-xl border border-marigold/40 p-6 md:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="font-display text-2xl font-semibold leading-tight text-ivory md:text-3xl">
                  Planning a Katha in India or Abroad?
                </h3>
                <p className="mt-2 text-sm text-ivory/80">
                  When reaching out to our Katha Desk, please share these four
                  details so we can check calendar availability promptly:
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-ivory/85 sm:grid-cols-2">
                  {HOST_CHECKLIST.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5">
                <Link
                  href="/contact?intent=katha"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ivory bg-ivory px-6 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment"
                >
                  <span>Request Katha Dates</span>
                  <span aria-hidden="true">→</span>
                </Link>

                <a
                  href={KATHA_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-marigold/60 bg-transparent px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
                >
                  <span>WhatsApp Katha Desk</span>
                  <span aria-hidden="true">↗</span>
                </a>

                <Link
                  href="/services/shrimad-bhagwat-katha-satsang-invitation"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border border-ivory/35 bg-transparent px-5 py-2.5 text-xs font-semibold text-ivory/95 transition-colors hover:border-ivory hover:bg-ivory/10 sm:text-sm"
                >
                  <span>View Offering Details</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
