"use client";

import Link from "next/link";
import {
  EditorialBackground,
  TempleCornerOrnaments,
} from "@/components/ui/EditorialBackground";
import { MagneticGoldButton, Reveal } from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function AboutCtaSection() {
  return (
    <section aria-labelledby="about-cta-heading">
      <EditorialBackground
        variant="sandalwood-cta"
        showSwissGrid
        className="py-16 md:py-22"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-3xl border border-[#C59B27]/70 bg-[#9E3B24] p-2.5 text-[#FAF6F0] shadow-[var(--shadow-elevated)] sm:p-3.5">
              <div className="relative rounded-2xl border border-[#C59B27]/55 px-6 py-11 text-center sm:px-12 sm:py-14">
                <TempleCornerOrnaments />

                <p className="font-ceremonial-eyebrow text-xs font-bold text-[#E5C158]">
                  {ACHARYA_PROFILE.salutation}
                </p>

                <h2
                  id="about-cta-heading"
                  className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-[#FAF6F0] sm:text-4xl"
                >
                  Seek Guidance or Invite Pujya Shree Raghu Dada
                </h2>

                <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#FAF6F0]/88 sm:text-base">
                  Reserve a fixed-slot consultation online or plan sacred Pooja &amp;
                  Shrimad Bhagwat Katha directly with our Seva Desk.
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                  <MagneticGoldButton className="w-full sm:w-auto">
                    <Link
                      href="/book"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#FAF6F0] bg-[#FAF6F0] px-7 py-3 text-sm font-semibold text-[#9E3B24] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#E5C158] hover:bg-[#EFE5D6] sm:w-auto"
                    >
                      <span>Book Consultation</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </MagneticGoldButton>

                  <Link
                    href="/contact?intent=pooja"
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#E5C158]/75 bg-transparent px-7 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#FAF6F0] hover:bg-[#FAF6F0]/10 sm:w-auto"
                  >
                    Connect for Pooja &amp; Katha
                  </Link>
                </div>

                <div className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[#FAF6F0]/20 pt-5 text-xs text-[#FAF6F0]/88 sm:text-sm">
                  <span>Seva Desk:</span>
                  <a
                    href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
                    className="font-semibold tabular-nums text-[#E5C158] underline decoration-[#E5C158]/50 underline-offset-4 transition-colors hover:text-[#FAF6F0]"
                  >
                    {ACHARYA_PROFILE.kathaContactDisplay}
                  </a>
                  <span aria-hidden="true" className="text-[#FAF6F0]/40">
                    •
                  </span>
                  <a
                    href={ACHARYA_PROFILE.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#FAF6F0] underline decoration-[#E5C158]/60 underline-offset-4 transition-colors hover:text-[#E5C158]"
                  >
                    <SocialBrandIcon platform="whatsapp" className="h-3.5 w-3.5" />
                    <span>WhatsApp Desk ↗</span>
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
