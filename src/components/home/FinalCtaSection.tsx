import Link from "next/link";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function FinalCtaSection() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-ivory py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-kumkum p-2.5 text-ivory sm:p-3.5">
          <div className="rounded-xl border border-marigold/40 px-5 py-10 text-center sm:px-10 sm:py-14 md:px-14">
            <p className="font-serif text-xs font-semibold uppercase tracking-[0.22em] text-marigold sm:text-sm">
              {ACHARYA_PROFILE.salutation}
            </p>

            <h2
              id="final-cta-heading"
              className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ivory md:text-4xl"
            >
              Begin with Authentic Vedic Clarity
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
              Reserve an instant fixed-slot Astrology or Vastu consultation in
              your local timezone, or connect directly with our desk to plan a
              sacred Pooja, Live E-Pooja, or Shrimad Bhagwat Katha.
            </p>

            {/* Dual-Path CTAs */}
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/book"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ivory bg-ivory px-7 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment sm:w-auto"
              >
                <span>Book Astrology / Vastu Slot</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/contact?intent=pooja"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-marigold/75 bg-transparent px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10 sm:w-auto"
              >
                Connect for Pooja &amp; Katha
              </Link>
            </div>

            {/* Direct Katha & Pooja Desk */}
            <div className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-ivory/15 pt-6 text-xs text-ivory/85 sm:text-sm">
              <span>Direct Katha &amp; Pooja Desk:</span>
              <a
                href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
                className="font-semibold text-marigold underline decoration-marigold/50 underline-offset-4 transition-colors hover:text-ivory"
              >
                {ACHARYA_PROFILE.kathaContactDisplay}
              </a>
              <span aria-hidden="true" className="text-ivory/40">
                •
              </span>
              <a
                href={ACHARYA_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ivory underline decoration-marigold/60 underline-offset-4 transition-colors hover:text-marigold"
              >
                WhatsApp Desk ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
