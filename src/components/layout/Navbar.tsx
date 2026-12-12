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
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import {
  ENABLE_MULTI_LANGUAGE_SWITCHER,
  LOCALE_OPTIONS,
  SACRED_COPY,
} from "@/lib/i18n";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";
import { useAppStore } from "./AppStoreProvider";
import { NavbarBrandLockup } from "./NavbarBrandLockup";
import { NetworkStatusBanner } from "./NetworkStatusBanner";
import { usePreferences, type DisplayCurrency } from "./PreferencesProvider";

const WHATSAPP_DESK_URL = ACHARYA_PROFILE.whatsappUrl;

type DrawerLinkIcon =
  | "home"
  | "services"
  | "katha"
  | "media"
  | "about"
  | "contact";

const MOBILE_DRAWER_LINKS: ReadonlyArray<{
  href: string;
  title: string;
  subtitle: string;
  icon: DrawerLinkIcon;
}> = [
  {
    href: "/",
    title: "Home",
    subtitle: "Consultation overview, tracks & highlights",
    icon: "home",
  },
  {
    href: "/services",
    title: "Services & Fees",
    subtitle: "Kundli, Milan, Vastu & Palmistry • ₹501 / $25",
    icon: "services",
  },
  {
    href: "/katha",
    title: "Shrimad Bhagwat Katha",
    subtitle: "7-day Saptah & global community Satsangs",
    icon: "katha",
  },
  {
    href: "/media",
    title: "Sacred Videos",
    subtitle: "315+ YouTube Kathas, Pooja & Gau Seva reels",
    icon: "media",
  },
  {
    href: "/about",
    title: "About Raghu Dada",
    subtitle: "Bhagwatacharya lineage & Sattvik Jyotish ethos",
    icon: "about",
  },
  {
    href: "/contact",
    title: "Contact Desk",
    subtitle: "Plan Live E-Pooja, Yagya & private inquiries",
    icon: "contact",
  },
];

function DrawerNavIcon({ kind }: { kind: DrawerLinkIcon }) {
  switch (kind) {
    case "home":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
          <path
            d="M3.5 9.2L10 3.5l6.5 5.7v6.8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V9.2Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M8 17v-5h4v5" stroke="#C59B27" strokeWidth="1.3" />
        </svg>
      );
    case "services":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
          <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.4" />
          <polygon points="10,3 17,10 10,17 3,10" stroke="#C59B27" strokeWidth="1.3" />
        </svg>
      );
    case "katha":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
          <path
            d="M3.5 5.5A1.5 1.5 0 0 1 5 4h4.2c.5 0 .8.3.8.8v11a1.5 1.5 0 0 0-1.5-1.5H3.5v-8.8Zm13 0A1.5 1.5 0 0 0 15 4h-4.2c-.5 0-.8.3-.8.8v11a1.5 1.5 0 0 1 1.5-1.5h5v-8.8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "media":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
          <rect x="2.5" y="4" width="15" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8.5 7.5L13 10l-4.5 2.5V7.5Z" fill="#C59B27" />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
          <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M4.5 16.5c.8-2.8 2.8-4.2 5.5-4.2s4.7 1.4 5.5 4.2"
            stroke="#C59B27"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "contact":
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
          <path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v7A1.5 1.5 0 0 1 14.5 14H8l-4 3v-3.5"
            stroke="currentColor"
            strokeWidth="1.4"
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
  const { locale, setLocale, preferredCurrency, setPreferredCurrency } =
    useAppStore();
  const copy = SACRED_COPY[locale];

  const activeCurrency = preferredCurrency || currency;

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
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--gold-hairline)] bg-[#FAF6F0]/92 backdrop-blur-md md:h-auto">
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

          {/* Right Controls: Mobile Compact Toggle + Desktop Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Compact Mobile Currency Pill (₹ / $ / £) */}
            <div
              role="group"
              aria-label="Mobile currency toggle"
              className="inline-flex items-center rounded-full border border-[#C59B27]/45 bg-parchment/90 p-0.5 tabular-nums shadow-[var(--shadow-subtle)] md:hidden"
            >
              {(
                [
                  { code: "INR", symbol: "₹", label: "Indian Rupees" },
                  { code: "USD", symbol: "$", label: "US Dollars" },
                  { code: "GBP", symbol: "£", label: "British Pounds" },
                ] as const
              ).map((item) => {
                const isSelected = activeCurrency === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={isSelected}
                    onClick={() => selectCurrency(item.code)}
                    className={`inline-flex h-7 min-w-[26px] cursor-pointer items-center justify-center rounded-full px-1.5 text-xs font-bold transition-colors ${
                      isSelected
                        ? "bg-kumkum text-ivory"
                        : "text-umber hover:text-ink"
                    }`}
                  >
                    {item.symbol}
                  </button>
                );
              })}
            </div>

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

            <MagneticGoldButton className="hidden shrink-0 md:inline-block">
              <Link
                href="/book"
                className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-kumkum bg-kumkum px-3.5 py-2 text-xs font-semibold leading-snug text-ivory shadow-[var(--shadow-subtle)] transition-all hover:border-marigold hover:bg-kumkum-hover lg:px-4 lg:text-sm"
              >
                {copy.nav.bookCta}
              </Link>
            </MagneticGoldButton>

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

              {/* Scrollable Sheet Content */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
                {/* Top 2 Large Visual Quick-Action Tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/book"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[82px] flex-col justify-between rounded-2xl border border-[#9E3B24] bg-[#9E3B24] p-3.5 text-[#FAF6F0] shadow-[var(--shadow-card)] transition-colors hover:bg-[#822E1A]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF6F0]/15 text-[#E5C158]">
                        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                          <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M6.5 2.75V5.5M13.5 2.75V5.5M3 8.25H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </span>
                      <span className="rounded-full bg-[#FAF6F0]/18 px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#E5C158]">
                        ₹501 / $25
                      </span>
                    </div>
                    <div className="mt-2">
                      <p className="font-display text-base font-semibold leading-tight">
                        Book Consultation
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#FAF6F0]/80">
                        Live calendar slot →
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/track"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[82px] flex-col justify-between rounded-2xl border border-[var(--gold-hairline)] bg-parchment p-3.5 text-ink shadow-[var(--shadow-subtle)] transition-colors hover:border-marigold"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#C59B27]/40 bg-ivory text-kumkum">
                        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                          <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.4" />
                          <path d="M10 6.5V10l2.5 1.5" stroke="#C59B27" strokeWidth="1.4" strokeLinecap="round" />
                        </svg>
                      </span>
                      <span className="rounded-full border border-[#C59B27]/45 bg-ivory px-2 py-0.5 text-[10px] font-semibold tabular-nums text-kumkum">
                        RD-...
                      </span>
                    </div>
                    <div className="mt-2">
                      <p className="font-display text-base font-semibold leading-tight text-ink">
                        Track / Reschedule
                      </p>
                      <p className="mt-0.5 text-[11px] text-umber">
                        Manage booking →
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Icon-Led Navigation Links with Subtitles */}
                <nav aria-label="Mobile navigation" className="space-y-1.5">
                  <p className="font-ceremonial-eyebrow px-1 text-[10px] font-bold text-marigold">
                    Explore Sanctuary
                  </p>
                  {MOBILE_DRAWER_LINKS.map((item) => {
                    const active = isActiveRoute(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-[54px] items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${
                          active
                            ? "border-[#C59B27]/65 bg-parchment shadow-[var(--shadow-subtle)]"
                            : "border-transparent bg-ivory/70 hover:border-[#C59B27]/35 hover:bg-parchment/60"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            active
                              ? "border-kumkum bg-kumkum text-ivory"
                              : "border-[#C59B27]/35 bg-parchment text-kumkum"
                          }`}
                        >
                          <DrawerNavIcon kind={item.icon} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block font-display text-base font-semibold leading-tight ${
                              active ? "text-kumkum" : "text-ink"
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-umber">
                            {item.subtitle}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`text-xs font-semibold ${
                            active ? "text-kumkum" : "text-marigold"
                          }`}
                        >
                          →
                        </span>
                      </Link>
                    );
                  })}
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

              {/* Sticky Drawer Bottom Bar: WhatsApp + Official YouTube & Instagram */}
              <div className="border-t border-[var(--gold-hairline)] bg-parchment/90 px-4 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
                <a
                  href={WHATSAPP_DESK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-ivory px-4 py-2 text-sm font-semibold text-ink shadow-[var(--shadow-subtle)] transition-colors hover:border-marigold hover:text-kumkum"
                >
                  <SocialBrandIcon platform="whatsapp" className="h-4.5 w-4.5 shrink-0" />
                  <span>WhatsApp Desk</span>
                  <span className="text-xs font-medium tabular-nums text-umber">
                    {ACHARYA_PROFILE.kathaContactDisplay}
                  </span>
                </a>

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
