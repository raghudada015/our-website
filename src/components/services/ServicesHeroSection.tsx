"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { SACRED_COPY } from "@/lib/i18n";

const SECTION_JUMP_LINKS = [
  { href: "#astrology-vastu", label: "Astrology & Vastu" },
  { href: "#pooja-epooja", label: "Pooja & Live E-Pooja" },
  { href: "#bhagwat-katha", label: "Shrimad Bhagwat Katha" },
] as const;

export function ServicesHeroSection() {
  const { locale } = useAppStore();
  const { currency, timezoneShort } = usePreferences();
  const copy = SACRED_COPY[locale].servicesPage;
  const dualTrackCopy = SACRED_COPY[locale].dualTrack;

  return (
    <section
      aria-labelledby="services-hero-heading"
      className="border-b border-border-subtle bg-ivory pt-12 pb-12 md:pt-20 md:pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] leading-relaxed text-marigold">
            {copy.eyebrow}
          </p>

          <h1
            id="services-hero-heading"
            className="mt-3 font-display text-4xl font-semibold leading-snug tracking-tight text-ink md:text-5xl"
          >
            {copy.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-umber md:text-lg">
            {copy.subtitle}
          </p>
        </div>

        {/* Two-Track Mini Overview Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border-subtle bg-parchment/80 p-5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-kumkum"
              />
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                {dualTrackCopy.track1Badge}
              </p>
            </div>
            <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
              {dualTrackCopy.track1Title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-umber tabular-nums">
              {currency === "INR"
                ? "INR (₹)"
                : currency === "GBP"
                  ? "GBP (£)"
                  : "USD ($)"} • {timezoneShort} —{" "}
              {dualTrackCopy.track1Description}
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-parchment/80 p-5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-marigold"
              />
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-umber">
                {dualTrackCopy.track2Badge}
              </p>
            </div>
            <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
              {dualTrackCopy.track2Title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-umber">
              {copy.inquiryPriceNote}. {dualTrackCopy.track2Description}
            </p>
          </div>
        </div>

        {/* Mobile-Friendly Section Jump Links */}
        <div className="-mx-4 overflow-x-auto px-4 pr-8 pt-6 no-scrollbar mobile-tab-fade sm:mx-0 sm:px-0 sm:pr-0">
          <nav
            aria-label="Service category jump links"
            className="inline-flex min-w-full flex-nowrap items-center gap-2.5 pb-1 sm:flex-wrap"
          >
            {SECTION_JUMP_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-[#C59B27]/35 bg-parchment/70 px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-marigold hover:bg-parchment hover:text-kumkum"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
