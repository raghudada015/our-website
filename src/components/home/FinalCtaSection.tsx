"use client";

import Link from "next/link";
import {
  EditorialBackground,
  TempleCornerOrnaments,
} from "@/components/ui/EditorialBackground";
import { MagneticGoldButton, Reveal } from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function FinalCtaSection() {
  return (
    <section aria-labelledby="final-cta-heading">
      <EditorialBackground
        variant="sandalwood-cta"
        showSwissGrid
        ticks={["ॐ", "राधे", "शान्ति"]}
        className="py-16 md:py-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            {/* Warm Sandalwood Card with Ornate Double-Line Temple Border */}
            <div className="rounded-3xl border border-[#C59B27]/70 bg-[#EFE5D6] p-2.5 shadow-[var(--shadow-elevated)] sm:p-3.5">
              <div className="relative rounded-2xl border border-[#C59B27]/60 bg-[#FAF6F0]/92 px-6 py-12 text-center backdrop-blur-sm sm:px-14 sm:py-16">
                <TempleCornerOrnaments />

                <p
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E3B24]"
                >
                  {ACHARYA_PROFILE.salutation}
                </p>

                <h2
                  id="final-cta-heading"
                  className="text-sacred-gradient mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
                >
                  Begin Your Consultation with Calm Clarity
                </h2>

                <div
                  aria-hidden="true"
                  className="mx-auto mt-4 flex items-center justify-center gap-2.5"
                >
                  <span className="h-px w-12 bg-[#C59B27]/55" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C59B27]" />
                  <span className="h-px w-12 bg-[#C59B27]/55" />
                </div>

                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#5C534A] sm:text-base">
                  Schedule your private Vedic consultation online from anywhere
                  in the world, or connect directly with our Seva Desk on
                  WhatsApp.
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                  <MagneticGoldButton className="w-full sm:w-auto">
                    <Link
                      href="/book"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-8 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A] sm:w-auto"
                    >
                      <span>Book Consultation</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </MagneticGoldButton>

                  <a
                    href={ACHARYA_PROFILE.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#CEBFA8] bg-[#EFE5D6] px-7 py-3 text-sm font-semibold tabular-nums text-[#1E1B18] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#E8DAC6] sm:w-auto"
                  >
                    <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                    <span>
                      WhatsApp Seva Desk ({ACHARYA_PROFILE.kathaContactDisplay})
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
