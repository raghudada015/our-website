import Link from "next/link";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function MediaClosingCta() {
  return (
    <section
      aria-labelledby="media-cta-heading"
      className="bg-ivory py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-kumkum p-2.5 text-ivory sm:p-3.5">
          <div className="rounded-2xl border border-marigold/45 px-5 py-10 text-center sm:px-10 sm:py-12 md:px-14">
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-bold uppercase tracking-[0.22em] text-marigold sm:text-sm"
            >
              {ACHARYA_PROFILE.salutation}
            </p>

            <h2
              id="media-cta-heading"
              className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ivory md:text-4xl"
            >
              Bring This Sacred Wisdom to Your Family or Community
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/85 sm:text-base">
              Book a 1-on-1 Kundli or Vastu session online, or invite Pujya Shree
              Raghu Dada for a 7-day Shrimad Bhagwat Katha or Satsang.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href="/book"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ivory bg-ivory px-7 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment sm:w-auto"
              >
                <span>Book Astrology / Vastu Slot</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/contact?intent=katha"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-marigold/75 bg-transparent px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10 sm:w-auto"
              >
                Invite for Bhagwat Katha
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
