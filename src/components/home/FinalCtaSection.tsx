"use client";

import Link from "next/link";
import {
  ParallaxLayer,
  SacredMandalaBackdrop,
  ZAxisScrollStage,
} from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function FinalCtaSection() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-celestial-aura bg-ivory py-14 md:py-20"
    >
      <ZAxisScrollStage className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#611414] via-[#7A1C1C] to-[#4E1010] p-2.5 text-ivory shadow-[var(--shadow-elevated)] sm:p-3.5">
          {/* Parallax rotating mandala watermark */}
          <ParallaxLayer
            offset={-24}
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 opacity-25"
          >
            <SacredMandalaBackdrop className="h-full w-full" />
          </ParallaxLayer>

          <div className="relative z-10 rounded-2xl border border-marigold/45 px-5 py-10 text-center sm:px-10 sm:py-14 md:px-14">
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-semibold uppercase tracking-[0.22em] text-marigold sm:text-sm"
            >
              {ACHARYA_PROFILE.salutation}
            </p>

            <h2
              id="final-cta-heading"
              className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ivory md:text-4xl"
            >
              Begin with Authentic Vedic Clarity
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/85 sm:text-base">
              Book an India (₹501) or Overseas / NRI (~$25 / ~£20) slot, or
              connect directly for Pooja &amp; Bhagwat Katha.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/book"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ivory bg-ivory px-7 py-3 text-sm font-semibold text-kumkum shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-marigold hover:bg-parchment sm:w-auto"
              >
                <span>Book Consultation Slot</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/contact?intent=pooja"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-marigold/75 bg-transparent px-7 py-3 text-sm font-semibold text-ivory transition-all hover:-translate-y-0.5 hover:border-ivory hover:bg-ivory/10 sm:w-auto"
              >
                Connect for Pooja &amp; Katha
              </Link>
            </div>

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
                className="inline-flex items-center gap-1.5 font-medium text-ivory underline decoration-marigold/60 underline-offset-4 transition-colors hover:text-marigold"
              >
                <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                <span>WhatsApp Desk ↗</span>
              </a>
            </div>
          </div>
        </div>
      </ZAxisScrollStage>
    </section>
  );
}
