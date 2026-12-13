"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import {
  MagneticGoldButton,
  useSafeReducedMotion,
} from "@/components/ui/MotionPrimitives";
import {
  ConsultationServiceArtwork,
  MorpankhPothiArtwork,
} from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import {
  ENABLE_MULTI_LANGUAGE_SWITCHER,
  LOCALE_OPTIONS,
  SACRED_COPY,
} from "@/lib/i18n";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  formatDualFeePair,
  getActiveConsultations,
  getConsultationFeeRangeLabel,
  getFlagshipServices,
} from "@/lib/serviceHelpers";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";
import { useAppStore } from "./AppStoreProvider";
import { NavbarBrandLockup } from "./NavbarBrandLockup";
import { NetworkStatusBanner } from "./NetworkStatusBanner";
import { usePreferences, type DisplayCurrency } from "./PreferencesProvider";

const WHATSAPP_DESK_URL = ACHARYA_PROFILE.whatsappUrl;

type SanctuaryNavKind =
  | "home"
  | "services"
  | "katha"
  | "media"
  | "about"
  | "contact";

const EXPLORE_SANCTUARY_LINKS: ReadonlyArray<{
  href: string;
  title: string;
  subtitle: string;
  kind: SanctuaryNavKind;
}> = [
  {
    href: "/",
    title: "Home",
    subtitle: "Consultation overview, tracks & highlights",
    kind: "home",
  },
  {
    href: "/services",
    title: "Services & Fees",
    subtitle: "Kundli, Milan, Vastu, Pujas & Katha",
    kind: "services",
  },
  {
    href: "/katha",
    title: "Shrimad Bhagwat Katha",
    subtitle: "7-day Saptah & global community Satsangs",
    kind: "katha",
  },
  {
    href: "/media",
    title: "Sacred Videos",
    subtitle: "315+ YouTube Kathas, Pooja & Gau Seva reels",
    kind: "media",
  },
  {
    href: "/about",
    title: "About Raghu Dada",
    subtitle: "Bhagwatacharya lineage & Sattvik Jyotish ethos",
    kind: "about",
  },
  {
    href: "/contact",
    title: "Contact Desk",
    subtitle: "Plan Live E-Pooja, Yagya & private inquiries",
    kind: "contact",
  },
];

function SanctuaryLinkArtwork({ kind }: { kind: SanctuaryNavKind }) {
  switch (kind) {
    case "home":
      return (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.5" />
          <path
            d="M10.5 18L18 11.2L25.5 18"
            stroke="#9E3B24"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 17.5V24.5H23V17.5"
            stroke="#9E3B24"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M18 14.5V16.8"
            stroke="#C59B27"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "services":
      return (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7" aria-hidden="true">
          <rect x="4" y="4" width="12" height="12" rx="3" stroke="#9E3B24" strokeWidth="1.5" fill="#FAF6F0" />
          <rect x="20" y="4" width="12" height="12" rx="3" stroke="#C59B27" strokeWidth="1.5" fill="#FAF6F0" />
          <rect x="4" y="20" width="12" height="12" rx="3" stroke="#C59B27" strokeWidth="1.5" fill="#FAF6F0" />
          <rect x="20" y="20" width="12" height="12" rx="3" stroke="#9E3B24" strokeWidth="1.5" fill="#9E3B24" fillOpacity="0.12" />
        </svg>
      );
    case "katha":
      return <MorpankhPothiArtwork className="h-7 w-7" />;
    case "media":
      return (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.5" />
          <path d="M14.5 12L24.5 18L14.5 24V12Z" fill="#9E3B24" />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.5" />
          <path
            d="M15 9C15 16 14 21 18 25C22 21 21 16 21 9"
            stroke="#9E3B24"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="18" cy="17.5" r="2.2" fill="#9E3B24" />
          <circle cx="18" cy="11.5" r="1.4" fill="#C59B27" />
        </svg>
      );
    case "contact":
      return (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.5" />
          <rect
            x="9.5"
            y="12"
            width="17"
            height="12"
            rx="2.5"
            stroke="#9E3B24"
            strokeWidth="1.5"
          />
          <path
            d="M10.5 13.2L18 19L25.5 13.2"
            stroke="#9E3B24"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function isActiveRoute(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReduced = useSafeReducedMotion();
  const { currency, setCurrency, timezoneShort } = usePreferences();
  const {
    services,
    locale,
    setLocale,
    preferredCurrency,
    setPreferredCurrency,
  } = useAppStore();
  const copy = SACRED_COPY[locale];

  const activeCurrency = preferredCurrency || currency;

  const activeConsultations = getActiveConsultations(services);
  const { flagshipList, secondaryList } = getFlagshipServices(services);
  const fastBookTiles = [...flagshipList, ...secondaryList].slice(0, 2);
  const consultationsRangeLabel = getConsultationFeeRangeLabel(
    activeConsultations,
    activeCurrency
  );
  const servicesNavSubtitle = consultationsRangeLabel
    ? `Consultations (${consultationsRangeLabel}) • Yagnas & Pujas`
    : "Yagnas, Pujas & Bhagwat Katha Inquiries";

  const selectCurrency = (next: DisplayCurrency) => {
    setCurrency(next);
    setPreferredCurrency(next);
  };

  const navLinks = [
    { href: "/", label: copy.nav.home },
    { href: "/about", label: copy.nav.about },
    { href: "/services", label: copy.nav.services },
    { href: "/media", label: copy.nav.media },
    { href: "/contact", label: copy.nav.contact },
  ] as const;

  useDrawerBehavior(mobileMenuOpen, () => setMobileMenuOpen(false));

  return (
    <>
      <header className="sticky top-0 z-40 min-h-[60px] border-b border-[var(--gold-hairline)] bg-[#FAF6F0]/90 py-2 backdrop-blur-xl md:min-h-0 md:py-0">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 md:h-auto md:gap-3 md:py-3 lg:px-8">
          {/* Sacred Brand Lockup */}
          <NavbarBrandLockup
            honorificName={copy.hero.honorificName}
            eyebrow={copy.hero.eyebrow}
            onNavigate={() => setMobileMenuOpen(false)}
          />

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-3 md:flex lg:gap-5"
          >
            {navLinks.map((item) => {
              const active = isActiveRoute(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative whitespace-nowrap py-2 text-xs font-medium leading-snug transition-colors lg:text-sm ${
                    active
                      ? "font-semibold text-kumkum"
                      : "text-umber hover:text-ink"
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-kumkum via-marigold to-kumkum"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Mobile Menu Button Only | Desktop Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Desktop Currency Switcher (INR / USD / GBP) */}
            <div
              role="group"
              aria-label="Display currency"
              className="hidden items-center rounded-full border border-border-subtle bg-parchment/90 p-0.5 tabular-nums shadow-[var(--shadow-subtle)] md:inline-flex"
            >
              <button
                type="button"
                onClick={() => selectCurrency("INR")}
                aria-pressed={activeCurrency === "INR"}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  activeCurrency === "INR"
                    ? "bg-kumkum text-ivory"
                    : "text-umber hover:text-ink"
                }`}
              >
                <CountryFlag
                  code="IN"
                  className="h-2.5 w-3.5 shrink-0 rounded-[1px]"
                />
                <span>INR ₹</span>
              </button>
              <button
                type="button"
                onClick={() => selectCurrency("USD")}
                aria-pressed={activeCurrency === "USD"}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  activeCurrency === "USD"
                    ? "bg-kumkum text-ivory"
                    : "text-umber hover:text-ink"
                }`}
              >
                <CountryFlag
                  code="US"
                  className="h-2.5 w-3.5 shrink-0 rounded-[1px]"
                />
                <span>USD $</span>
              </button>
              <button
                type="button"
                onClick={() => selectCurrency("GBP")}
                aria-pressed={activeCurrency === "GBP"}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  activeCurrency === "GBP"
                    ? "bg-kumkum text-ivory"
                    : "text-umber hover:text-ink"
                }`}
              >
                <CountryFlag
                  code="UK"
                  className="h-2.5 w-3.5 shrink-0 rounded-[1px]"
                />
                <span>GBP £</span>
              </button>
            </div>

            {ENABLE_MULTI_LANGUAGE_SWITCHER ? (
              <div
                role="group"
                aria-label="Language switcher"
                className="hidden items-center rounded-full border border-border-subtle bg-[#F3ECE1] p-0.5 md:inline-flex"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const active = locale === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLocale(opt.code)}
                      aria-pressed={active}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold leading-snug transition-colors ${
                        active
                          ? "bg-[#7A1C1C] text-[#FAF6F0]"
                          : "text-umber hover:text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="hidden shrink-0 md:block">
              <MagneticGoldButton>
                <Link
                  href="/book"
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-kumkum bg-kumkum px-3.5 py-2 text-xs font-semibold leading-snug text-ivory shadow-[var(--shadow-subtle)] transition-all hover:border-marigold hover:bg-kumkum-hover lg:px-4 lg:text-sm"
                >
                  {copy.nav.bookCta}
                </Link>
              </MagneticGoldButton>
            </div>

            {/* Mobile 44x44px Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#C59B27]/45 bg-parchment text-ink transition-colors hover:border-marigold md:hidden"
            >
              {mobileMenuOpen ? (
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                  <path
                    d="M4 7H20M4 12H20M4 17H20"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
        <NetworkStatusBanner />
      </header>

      {/* Luxury Full-Height Mobile Slide-Over Sheet (Sibling of <header> so backdrop-filter never clips fixed viewport) */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Scrim */}
            <motion.button
              type="button"
              aria-label="Close mobile navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            />

            {/* Full-Height Slide-Over Sheet */}
            <motion.div
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation drawer"
              initial={prefersReduced ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 34 }
              }
              className="fixed inset-y-0 right-0 flex w-full max-w-[385px] flex-col border-l border-[var(--gold-hairline)] bg-[#FAF6F0] shadow-[var(--shadow-elevated)]"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-3 border-b border-[var(--gold-hairline)] bg-parchment/75 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-ceremonial-eyebrow text-[10px] font-bold text-kumkum">
                    {ACHARYA_PROFILE.salutation}
                  </p>
                  <p className="truncate font-display text-lg font-semibold text-ink">
                    {copy.hero.honorificName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation drawer"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#C59B27]/45 bg-ivory text-xl font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
                >
                  ×
                </button>
              </div>

              {/* Scrollable Visual Card-Grid App Sheet */}
              <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
                {/* Top 2 Flagship Fast-Book Tiles */}
                {fastBookTiles.length > 0 ? (
                  <div>
                    <p className="font-ceremonial-eyebrow mb-2 px-0.5 text-[10px] font-bold text-marigold">
                      Flagship Fast-Book
                    </p>
                    <div
                      className={`grid gap-2.5 ${
                        fastBookTiles.length === 1 ? "grid-cols-1" : "grid-cols-2"
                      }`}
                    >
                      {fastBookTiles.map((tile, idx) => {
                        const isDarkTile = idx === 0;
                        const feeBadge = formatDualFeePair(
                          tile,
                          activeCurrency === "GBP" ? "GBP" : "USD"
                        );
                        return (
                          <Link
                            key={tile.id}
                            href={`/book?service=${tile.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`${
                              isDarkTile ? "temple-card-dark" : "temple-card-ivory"
                            } flex min-h-[104px] flex-col justify-between rounded-2xl p-3.5 transition-transform active:scale-[0.99]`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-[#FAF6F0] ${
                                  isDarkTile
                                    ? "border-[#C59B27]/40"
                                    : "border-[#C59B27]/45"
                                }`}
                              >
                                <ConsultationServiceArtwork
                                  service={tile}
                                  className="h-6 w-6"
                                />
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                                  isDarkTile
                                    ? "bg-[#C59B27]/20 text-[#F0D278]"
                                    : "bg-[#9E3B24]/12 text-kumkum"
                                }`}
                              >
                                {feeBadge}
                              </span>
                            </div>
                            <div className="mt-2.5">
                              <p
                                className={`line-clamp-2 font-display text-sm font-semibold leading-tight sm:text-base ${
                                  isDarkTile ? "text-[#FAF6F0]" : "text-ink"
                                }`}
                              >
                                {tile.title}
                              </p>
                              <p
                                className={`mt-0.5 text-[10px] ${
                                  isDarkTile ? "text-[#D5C5B2]" : "text-umber"
                                }`}
                              >
                                {tile.durationMinutes > 0
                                  ? `${tile.durationMinutes} min • Book →`
                                  : "Book Slot →"}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Explore Sanctuary Vertical Navigation List */}
                <nav aria-label="Mobile navigation">
                  <p className="font-ceremonial-eyebrow mb-2 px-0.5 text-[10px] font-bold text-marigold">
                    Explore Sanctuary
                  </p>
                  <div className="space-y-2">
                    {EXPLORE_SANCTUARY_LINKS.map((item) => {
                      const active = isActiveRoute(pathname, item.href);
                      const subtitleText =
                        item.kind === "services"
                          ? servicesNavSubtitle
                          : item.subtitle;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${
                            active
                              ? "border-kumkum bg-parchment shadow-[var(--shadow-subtle)]"
                              : "border-[#C59B27]/35 bg-ivory hover:border-marigold hover:bg-parchment/60"
                          }`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/30 bg-parchment/60">
                            <SanctuaryLinkArtwork kind={item.kind} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block font-display text-sm font-semibold leading-tight ${
                                active ? "text-kumkum" : "text-ink"
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-[11px] leading-snug text-umber">
                              {subtitleText}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`shrink-0 text-sm font-semibold transition-transform group-hover:translate-x-0.5 ${
                              active ? "text-kumkum" : "text-marigold"
                            }`}
                          >
                            →
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </nav>

                {/* Currency & Region Sync Box */}
                <div className="rounded-2xl border border-[var(--gold-hairline)] bg-parchment/80 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink">Display Currency</span>
                    <span className="tabular-nums text-umber">
                      Timezone: {timezoneShort}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label="Drawer currency selector"
                    className="mt-2 grid grid-cols-3 gap-1 rounded-full border border-border-subtle bg-ivory p-0.5 tabular-nums"
                  >
                    <button
                      type="button"
                      onClick={() => selectCurrency("INR")}
                      aria-pressed={activeCurrency === "INR"}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold transition-colors ${
                        activeCurrency === "INR"
                          ? "bg-kumkum text-ivory"
                          : "text-umber hover:text-ink"
                      }`}
                    >
                      <CountryFlag code="IN" className="h-2.5 w-3.5 rounded-[1px]" />
                      <span>INR ₹</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCurrency("USD")}
                      aria-pressed={activeCurrency === "USD"}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold transition-colors ${
                        activeCurrency === "USD"
                          ? "bg-kumkum text-ivory"
                          : "text-umber hover:text-ink"
                      }`}
                    >
                      <CountryFlag code="US" className="h-2.5 w-3.5 rounded-[1px]" />
                      <span>USD $</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCurrency("GBP")}
                      aria-pressed={activeCurrency === "GBP"}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold transition-colors ${
                        activeCurrency === "GBP"
                          ? "bg-kumkum text-ivory"
                          : "text-umber hover:text-ink"
                      }`}
                    >
                      <CountryFlag code="UK" className="h-2.5 w-3.5 rounded-[1px]" />
                      <span>GBP £</span>
                    </button>
                  </div>

                  {ENABLE_MULTI_LANGUAGE_SWITCHER ? (
                    <div
                      role="group"
                      aria-label="Mobile language switcher"
                      className="mt-2.5 grid grid-cols-3 gap-1 rounded-full border border-border-subtle bg-[#F3ECE1] p-0.5"
                    >
                      {LOCALE_OPTIONS.map((opt) => {
                        const active = locale === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => setLocale(opt.code)}
                            aria-pressed={active}
                            className={`min-h-[38px] rounded-full px-2 text-xs font-semibold transition-colors ${
                              active
                                ? "bg-[#7A1C1C] text-[#FAF6F0]"
                                : "text-umber hover:text-ink"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Sticky Drawer Bottom Bar: 1-Tap Track Booking + WhatsApp Desk */}
              <div className="border-t border-[var(--gold-hairline)] bg-parchment/90 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Link
                    href="/track"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-[#C59B27]/55 bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum"
                  >
                    <span>Track Booking (RD-...)</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  <a
                    href={WHATSAPP_DESK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory shadow-[var(--shadow-subtle)] transition-colors hover:bg-kumkum-hover"
                  >
                    <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                    <span>WhatsApp Desk ({ACHARYA_PROFILE.kathaContactDisplay})</span>
                  </a>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                  <Link
                    href="/faq"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs font-semibold text-umber underline decoration-[#C59B27]/50 underline-offset-4 hover:text-kumkum"
                  >
                    Common Questions (FAQ)
                  </Link>
                  <div className="flex items-center gap-2">
                    <a
                      href={ACHARYA_PROFILE.socials.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Official YouTube channel"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B27]/40 bg-ivory text-ink transition-colors hover:border-kumkum"
                    >
                      <SocialBrandIcon platform="youtube" className="h-4 w-4" />
                    </a>
                    <a
                      href={ACHARYA_PROFILE.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Official Instagram profile"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B27]/40 bg-ivory text-ink transition-colors hover:border-kumkum"
                    >
                      <SocialBrandIcon platform="instagram" className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
