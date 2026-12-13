"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  EditorialBackground,
  HeroSuryaMandalaLayer,
} from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  MagneticGoldButton,
  MaskedLineReveal,
  Reveal,
  SacredMandalaBackdrop,
} from "@/components/ui/MotionPrimitives";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  getActiveConsultations,
  getStartingConsultationFee,
} from "@/lib/serviceHelpers";

export function HeroSection() {
  const { services, preferredCurrency } = useAppStore();
  const { currency } = usePreferences();
  const activeCurrency = preferredCurrency || currency;
  const activeConsultations = getActiveConsultations(services);
  const startingFee = getStartingConsultationFee(services, activeCurrency);
  const hasBookableConsultations = activeConsultations.length > 0;
  return (
    <section aria-labelledby="hero-heading">
      <EditorialBackground
        variant="hero"
        showSwissGrid
        backdropSlot={<HeroSuryaMandalaLayer />}
        className="pt-4 pb-8 sm:pt-11 sm:pb-14 lg:pt-14 lg:pb-16"
      >
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-y-3.5 sm:gap-y-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-4">
            {/* Block A: Authority Header (Top on Mobile, Top-Left on Desktop) */}
            <div className="text-center lg:col-span-7 lg:col-start-1 lg:self-end lg:text-left">
              <Reveal delay={0.02} y={10}>
                <div className="inline-flex max-w-full items-center gap-1.5 rounded-2xl border border-[#C59B27]/45 bg-[#F1E8DC]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.11em] leading-tight text-[#9E3B24] sm:rounded-full sm:px-3.5 sm:py-1.5 sm:text-xs sm:tracking-[0.18em]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-3.5 w-3.5 shrink-0 text-[#C59B27] sm:h-4 sm:w-4"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="4.2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="font-ceremonial-eyebrow tracking-[0.1em] sm:tracking-[0.18em]">
                    Youngster Bhagwatacharya • International Astrologer &amp;
                    Vastu Consultant
                  </span>
                </div>
              </Reveal>

              <h1
                id="hero-heading"
                className="mt-2 font-display tracking-tight text-[#1E1B18] sm:mt-4"
              >
                <MaskedLineReveal delay={0.1}>
                  <span className="text-sacred-gradient block text-[1.95rem] font-semibold leading-[1.06] sm:text-5xl lg:text-[3.9rem]">
                    {ACHARYA_PROFILE.name}
                  </span>
                </MaskedLineReveal>
              </h1>

              <Reveal delay={0.18}>
                <p className="mx-auto mt-1.5 max-w-xl text-xs leading-snug text-[#5C534A] sm:mt-3.5 sm:text-lg sm:leading-relaxed lg:mx-0">
                  {ACHARYA_PROFILE.lineage} • Guidance from Surat, Gujarat for
                  India &amp; NRI families worldwide.
                </p>
              </Reveal>
            </div>

            {/* Block B: Single Arch-Framed Portrait + Rotating Mandala + Mantra Plaque */}
            <div className="mx-auto w-full max-w-[265px] sm:max-w-[335px] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:max-w-none lg:self-center">
              <Reveal
                delay={0.12}
                className="relative mx-auto max-w-[265px] sm:max-w-[335px] lg:max-w-[450px] xl:max-w-[475px]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 flex items-center justify-center opacity-75 sm:-inset-10 lg:-inset-12"
                >
                  <SacredMandalaBackdrop className="h-full w-full" />
                </div>

                <div className="relative z-10 mx-auto max-w-[265px] sm:max-w-[335px] lg:max-w-[450px] xl:max-w-[475px]">
                  <div className="rounded-t-full rounded-b-3xl shadow-[var(--shadow-elevated)]">
                    <EditorialPhotoFrame
                      src={MEDIA_ASSETS.heroPortrait.src}
                      alt={MEDIA_ASSETS.heroPortrait.alt}
                      aspect={MEDIA_ASSETS.heroPortrait.aspect}
                      variant="arch"
                      eyebrow={MEDIA_ASSETS.heroPortrait.eyebrow}
                      fallbackTitle={MEDIA_ASSETS.heroPortrait.fallbackTitle}
                      fallbackSubtitle={
                        MEDIA_ASSETS.heroPortrait.fallbackSubtitle
                      }
                      priority
                      sizes="(max-width: 640px) 265px, (max-width: 1024px) 335px, 475px"
                    />
                  </div>

                  {/* Floating Editorial Mantra Plaque */}
                  <div className="relative z-20 mx-1.5 -mt-5 rounded-xl border border-[#C59B27]/65 bg-[#FAF6F0]/95 px-3 py-2 text-center shadow-[var(--shadow-elevated)] backdrop-blur-md sm:mx-3 sm:-mt-6 sm:rounded-2xl sm:px-5 sm:py-3 lg:mx-5 lg:-mt-9 lg:py-3.5">
                    <p className="font-ceremonial-eyebrow hidden text-[10px] font-bold text-[#9E3B24] lg:block">
                      {ACHARYA_PROFILE.salutation}
                    </p>
                    <p className="mt-0.5 hidden font-display text-xl font-semibold leading-snug tracking-tight text-[#1E1B18] lg:block">
                      {ACHARYA_PROFILE.name}
                    </p>
                    <p
                      lang="sa"
                      className="truncate font-serif text-[10.5px] font-semibold tracking-wide text-[#9E3B24] sm:text-xs lg:mt-1 lg:text-[13px]"
                    >
                      {ACHARYA_PROFILE.mantra}
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Block C: Dual Side-by-Side CTAs + Desktop Trust Strip */}
            <div className="lg:col-span-7 lg:col-start-1 lg:self-start">
              <Reveal delay={0.24}>
                <div className="grid grid-cols-2 gap-2.5 sm:mx-auto sm:max-w-md lg:mx-0 lg:flex lg:max-w-none lg:items-center lg:gap-3.5">
                  <MagneticGoldButton className="w-full lg:w-auto">
                    <Link
                      href={hasBookableConsultations ? "/book" : "/contact?intent=pooja"}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#9E3B24] bg-[#9E3B24] px-3 py-2.5 text-xs font-semibold leading-snug text-[#FAF6F0] shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A] sm:min-h-[48px] sm:px-7 sm:py-3.5 sm:text-sm"
                    >
                      <span>
                        {hasBookableConsultations
                          ? "Book Reading"
                          : "Schedule Guidance"}
                      </span>
                      {startingFee ? (
                        <span className="hidden rounded-full bg-[#FAF6F0]/15 px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#F0D278] sm:inline-flex">
                          From {startingFee}
                        </span>
                      ) : null}
                      <span aria-hidden="true" className="text-[#E5C158]">
                        →
                      </span>
                    </Link>
                  </MagneticGoldButton>

                  <Link
                    href="#sacred-media"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#C59B27]/60 bg-[#F1E8DC]/85 px-3 py-2.5 text-xs font-semibold leading-snug text-[#1E1B18] transition-all hover:-translate-y-0.5 hover:border-[#9E3B24] hover:bg-[#F1E8DC] sm:min-h-[48px] sm:px-6 sm:py-3.5 sm:text-sm lg:w-auto"
                  >
                    <span>Watch Katha</span>
                    <span aria-hidden="true" className="text-[#9E3B24]">
                      ▷
                    </span>
                  </Link>
                </div>
              </Reveal>

              {/* Editorial Trust Strip (Desktop & Tablet) */}
              <Reveal delay={0.3} className="hidden md:block">
                <div className="mt-8 grid grid-cols-3 divide-x divide-[#C59B27]/40 border-t border-[#C59B27]/35 pt-5 text-left">
                  <div className="pr-4">
                    <p className="font-display text-lg font-semibold text-[#1E1B18]">
                      Surat &amp; Worldwide
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C534A]">
                      India • USA • UK • CA • AU • UAE
                    </p>
                  </div>
                  <div className="px-4">
                    <p className="font-display text-lg font-semibold tabular-nums text-[#1E1B18]">
                      315+ Sacred Videos
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C534A]">
                      Yuvakathakar • YouTube &amp; Reels
                    </p>
                  </div>
                  <div className="pl-4">
                    <p className="font-display text-lg font-semibold text-[#1E1B18]">
                      3 Languages
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C534A]">
                      English • ગુજરાતી • हिन्दी
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
