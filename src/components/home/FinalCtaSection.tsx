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
            {/* Ornate Gold-Framed Dark-Temple Invitation Card */}
            <div className="gold-shimmer-border rounded-3xl border border-[#C59B27]/65 bg-gradient-to-br from-[#D9B343]/25 via-[#9E7416]/20 to-[#9E3B24]/25 p-2 shadow-[var(--shadow-temple-dark)] sm:p-2.5">
              <div className="temple-card-dark relative overflow-hidden rounded-[20px] px-6 py-12 text-center sm:px-14 sm:py-16">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 68% 58% at 50% 0%, rgba(240, 210, 120, 0.14), transparent 70%), radial-gradient(ellipse 55% 48% at 50% 100%, rgba(158, 59, 36, 0.2), transparent 70%)",
                  }}
                />
                <TempleCornerOrnaments />

                <div className="relative z-10">
                  <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                    {ACHARYA_PROFILE.salutation}
                  </p>

                  <h2
                    id="final-cta-heading"
                    className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-[#FAF6F0] sm:text-4xl lg:text-[2.6rem]"
                  >
                    Begin Your Consultation with Calm Clarity
                  </h2>

                  <div
                    aria-hidden="true"
                    className="mx-auto mt-4 flex items-center justify-center gap-2.5"
                  >
                    <span className="h-px w-12 bg-[#C59B27]/60" />
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#F0D278]" />
                    <span className="h-px w-12 bg-[#C59B27]/60" />
                  </div>

                  <p className="mx-auto mt-4 max-w-xl text-sm text-[#E8DCCB] sm:text-base">
                    Reserve an IST-synced session online or message our Seva
                    Desk directly on WhatsApp.
                  </p>

                  <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                    <MagneticGoldButton className="w-full sm:w-auto">
                      <Link
                        href="/book"
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-8 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#F0D278] hover:bg-[#822E1A] sm:w-auto"
                      >
                        <span>Book Consultation</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </MagneticGoldButton>

                    <a
                      href={ACHARYA_PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#C59B27]/55 bg-[#281712]/90 px-7 py-3 text-sm font-semibold tabular-sacred text-[#FAF6F0] transition-all hover:-translate-y-0.5 hover:border-[#F0D278] hover:bg-[#332019] sm:w-auto"
                    >
                      <SocialBrandIcon
                        platform="whatsapp"
                        className="h-4 w-4 shrink-0"
                      />
                      <span>
                        WhatsApp Desk ({ACHARYA_PROFILE.kathaContactDisplay})
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
