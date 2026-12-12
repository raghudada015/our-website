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

export function HeroSection() {
  const { preferredCurrency } = useAppStore();
  const { currency } = usePreferences();

  const activeCurrency = preferredCurrency || currency;
  const standardFee =
    activeCurrency === "GBP" ? "£20" : activeCurrency === "USD" ? "$25" : "₹501";
  const vastuFee =
    activeCurrency === "GBP" ? "£20" : activeCurrency === "USD" ? "$25" : "₹2,100";

  const QUICK_OFFERINGS = [
    {
      id: "kundli",
      title: "Janma Kundli",
      meta: standardFee,
      href: "/book?service=complete-janma-kundli-life-guidance",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3.5 3.5L20.5 20.5M20.5 3.5L3.5 20.5" stroke="#C59B27" strokeWidth="1.2" />
          <polygon points="12,3.5 20.5,12 12,20.5 3.5,12" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ),
    },
    {
      id: "marriage",
      title: "Marriage Milan",
      meta: standardFee,
      href: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true">
          <circle cx="9.5" cy="13" r="5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="14.5" cy="13" r="5" stroke="#C59B27" strokeWidth="1.5" />
          <path d="M12 4.5C11.1 6 11.1 7.2 12 8.2C12.9 7.2 12.9 6 12 4.5Z" fill="#C59B27" />
        </svg>
      ),
    },
    {
      id: "vastu",
      title: "Vastu Shastra",
      meta: vastuFee,
      href: "/book?service=home-commercial-vastu-shastra-consultation",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9.5 4V20M14.5 4V20M4 9.5H20M4 14.5H20" stroke="#C59B27" strokeWidth="1.15" opacity="0.85" />
        </svg>
      ),
    },
    {
      id: "palmistry",
      title: "Hastrekha Palm",
      meta: standardFee,
      href: "/book?service=palmistry-hastrekha-consultation",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true">
          <path
            d="M8.5 12V6.5a1.2 1.2 0 1 1 2.4 0V11m0-5.5a1.2 1.2 0 1 1 2.4 0V11m0-4.5a1.2 1.2 0 1 1 2.4 0V11m0-2.8a1.2 1.2 0 1 1 2.4 0v5.3c0 3.7-2.6 6.5-6.2 6.5h-.6c-3 0-5.2-2-5.6-5l-.9-4.5a1.2 1.2 0 0 1 2.3-.5L8.5 12Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M9 14c2.2-.4 4.2.5 5.4 2" stroke="#C59B27" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: "epooja",
      title: "Live NRI E-Pooja",
      meta: "Live Video",
      href: "/contact?intent=pooja&service=live-nri-epooja-sankalp-vidhi",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true">
          <path
            d="M12 4.5C10.5 7 9.8 8.8 9.8 10.3C9.8 11.7 10.8 12.8 12 12.8C13.2 12.8 14.2 11.7 14.2 10.3C14.2 8.8 13.5 7 12 4.5Z"
            stroke="#C59B27"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 14.5H18.5C18 17.6 15.3 19.5 12 19.5C8.7 19.5 6 17.6 5.5 14.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: "katha",
      title: "Bhagwat Katha",
      meta: "7-Day Saptah",
      href: "/contact?intent=katha",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true">
          <path
            d="M4.5 6.5C4.5 5.7 5.2 5 6 5H11C11.6 5 12 5.4 12 6V18.5C11.2 17.8 10.1 17.5 9 17.5H6C5.2 17.5 4.5 16.8 4.5 16V6.5ZM19.5 6.5C19.5 5.7 18.8 5 18 5H13C12.4 5 12 5.4 12 6V18.5C12.8 17.8 13.9 17.5 15 17.5H18C18.8 17.5 19.5 16.8 19.5 16V6.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="12" y1="6" x2="12" y2="18.5" stroke="#C59B27" strokeWidth="1.2" />
        </svg>
      ),
    },
  ] as const;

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
                    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
                    <path
                      d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="font-ceremonial-eyebrow tracking-[0.1em] sm:tracking-[0.18em]">
                    Youngster Bhagwatacharya • International Astrologer &amp; Vastu Consultant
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
            <div className="mx-auto w-full max-w-[162px] sm:max-w-[265px] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:max-w-none lg:self-center">
              <Reveal delay={0.12} className="relative mx-auto max-w-[162px] sm:max-w-[265px] lg:max-w-[385px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-5 flex items-center justify-center opacity-75 sm:-inset-9 lg:-inset-12"
                >
                  <SacredMandalaBackdrop className="h-full w-full" />
                </div>

                <div className="relative z-10 mx-auto max-w-[160px] sm:max-w-[260px] lg:max-w-[375px]">
                  <div className="rounded-t-full rounded-b-3xl shadow-[var(--shadow-elevated)]">
                    <EditorialPhotoFrame
                      src={MEDIA_ASSETS.heroPortrait.src}
                      alt={MEDIA_ASSETS.heroPortrait.alt}
                      aspect={MEDIA_ASSETS.heroPortrait.aspect}
                      variant="arch"
                      eyebrow={MEDIA_ASSETS.heroPortrait.eyebrow}
                      fallbackTitle={MEDIA_ASSETS.heroPortrait.fallbackTitle}
                      fallbackSubtitle={MEDIA_ASSETS.heroPortrait.fallbackSubtitle}
                      priority
                      sizes="(max-width: 640px) 162px, (max-width: 1024px) 265px, 400px"
                    />
                  </div>

                  {/* Floating Editorial Mantra Plaque */}
                  <div className="relative z-20 -mx-3 -mt-4 rounded-xl border border-[#C59B27]/65 bg-[#FAF6F0]/95 px-2.5 py-1.5 text-center shadow-[var(--shadow-elevated)] backdrop-blur-md sm:mx-2 sm:-mt-6 sm:rounded-2xl sm:px-5 sm:py-3 lg:mx-5 lg:-mt-9 lg:py-3.5">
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
                      href="/book"
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full border border-[#9E3B24] bg-[#9E3B24] px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#FAF6F0] shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#822E1A] sm:min-h-[48px] sm:px-7 sm:py-3.5 sm:text-sm"
                    >
                      <span>Book Reading</span>
                      <span aria-hidden="true" className="text-[#E5C158]">
                        →
                      </span>
                    </Link>
                  </MagneticGoldButton>

                  <Link
                    href="#sacred-media"
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[#C59B27]/60 bg-[#F1E8DC]/85 px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#1E1B18] transition-all hover:-translate-y-0.5 hover:border-[#9E3B24] hover:bg-[#F1E8DC] sm:min-h-[48px] sm:px-6 sm:py-3.5 sm:text-sm"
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

          {/* Instant Visual Service & Fee Dock (6-Card Quick Launcher) */}
          <Reveal delay={0.22}>
            <div className="mt-4 rounded-2xl border border-[#C59B27]/35 bg-[#FDFBF7]/92 p-2.5 shadow-[var(--shadow-card)] backdrop-blur-md sm:mt-10 sm:p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 sm:mb-3">
                <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24] sm:text-[11px]">
                  Instant Service &amp; Fee Dock • 1-Tap Routing
                </p>
                <Link
                  href="#consultation-matrix"
                  className="text-[11px] font-semibold text-[#5C534A] underline decoration-[#C59B27]/60 underline-offset-4 hover:text-[#9E3B24]"
                >
                  Compare India &amp; NRI ↓
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                {QUICK_OFFERINGS.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group flex min-h-[54px] items-center gap-2 rounded-xl border border-[#E2D6C5] bg-[#FAF6F0]/90 p-2 transition-all hover:-translate-y-0.5 hover:border-[#C59B27] hover:bg-[#FFFFFF] hover:shadow-[var(--shadow-subtle)] sm:gap-2.5 sm:p-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C59B27]/40 bg-[#F1E8DC] text-[#9E3B24] transition-colors group-hover:bg-[#9E3B24] group-hover:text-[#FAF6F0] sm:h-9 sm:w-9">
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[13px] font-semibold leading-tight text-[#1E1B18] group-hover:text-[#9E3B24] sm:text-sm">
                        {item.title}
                      </span>
                      <span className="mt-0.5 inline-block rounded-full bg-[#F1E8DC] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#9E3B24]">
                        {item.meta}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </EditorialBackground>
    </section>
  );
}
