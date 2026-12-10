"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import {
  ENABLE_MULTI_LANGUAGE_SWITCHER,
  LOCALE_OPTIONS,
  SACRED_COPY,
} from "@/lib/i18n";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";
import { useAppStore } from "./AppStoreProvider";
// import { LiveKathaRibbon } from "./LiveKathaRibbon";
import { NetworkStatusBanner } from "./NetworkStatusBanner";
import { usePreferences } from "./PreferencesProvider";

const WHATSAPP_DESK_URL = "https://wa.me/916355580770";

function isActiveRoute(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currency, setCurrency, timezone, timezoneShort } = usePreferences();
  const { locale, setLocale } = useAppStore();
  const copy = SACRED_COPY[locale];

  const navLinks = [
    { href: "/", label: copy.nav.home },
    { href: "/about", label: copy.nav.about },
    { href: "/services", label: copy.nav.services },
    // { href: "/katha", label: copy.nav.katha },
    { href: "/media", label: copy.nav.media },
    { href: "/contact", label: copy.nav.contact },
  ] as const;

  useDrawerBehavior(mobileMenuOpen, () => setMobileMenuOpen(false));

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-ivory/95 backdrop-blur-md">
      {/* <LiveKathaRibbon /> */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Identity Lockup */}
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group flex shrink-0 items-center gap-2.5 focus-visible:rounded-md"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-marigold/60 bg-parchment text-kumkum shadow-[var(--shadow-subtle)] transition-colors group-hover:border-marigold group-hover:bg-kumkum group-hover:text-ivory"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
              <path
                d="M12 3.5C10.2 6.4 9.5 9.1 9.5 11.4C9.5 13.7 10.6 15.5 12 16.5C13.4 15.5 14.5 13.7 14.5 11.4C14.5 9.1 13.8 6.4 12 3.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M6.2 14.2C7.4 11.9 9.1 11 10.6 11.4M17.8 14.2C16.6 11.9 14.9 11 13.4 11.4M7.5 18.2C9.1 17.5 10.6 17.1 12 17.1C13.4 17.1 14.9 17.5 16.5 18.2"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="12" cy="19.8" r="1.1" fill="#C88A2B" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-base font-semibold leading-snug tracking-tight text-ink sm:text-lg xl:text-xl">
              {copy.hero.honorificName}
            </span>
            <span className="hidden text-[11px] font-medium leading-snug tracking-wide text-umber xl:block">
              {copy.hero.eyebrow}
            </span>
          </span>
        </Link>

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

        {/* Desktop Currency Switcher, CTA & Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          {/* Desktop Currency Switcher (INR / USD / GBP) */}
          <div
            role="group"
            aria-label="Display currency"
            className="hidden items-center rounded-full border border-border-subtle bg-parchment/90 p-0.5 shadow-[var(--shadow-subtle)] md:inline-flex"
          >
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              aria-pressed={currency === "INR"}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currency === "INR"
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
              onClick={() => setCurrency("USD")}
              aria-pressed={currency === "USD"}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currency === "USD"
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
              onClick={() => setCurrency("GBP")}
              aria-pressed={currency === "GBP"}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currency === "GBP"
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

          <Link
            href="/book"
            className="hidden shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-kumkum bg-kumkum px-3.5 py-2 text-xs font-semibold leading-snug text-ivory shadow-[var(--shadow-subtle)] transition-all hover:border-marigold hover:bg-kumkum-hover md:inline-flex lg:px-4 lg:text-sm"
          >
            {copy.nav.bookCta}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-parchment text-ink transition-colors hover:border-marigold md:hidden"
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

      {/* Accessible Mobile Slide-Down Drawer */}
      {mobileMenuOpen ? (
        <>
          <button
            type="button"
            aria-label="Close mobile navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-x-0 bottom-0 top-16 z-30 bg-ink/30 md:hidden"
          />
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation drawer"
            className="relative z-40 border-t border-border-subtle bg-ivory px-4 pb-5 pt-3 shadow-[var(--shadow-card)] md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium leading-snug transition-colors ${
                      active
                        ? "border-l-2 border-kumkum bg-parchment font-semibold text-kumkum"
                        : "text-ink hover:bg-parchment/70"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-marigold"
                      />
                    ) : null}
                  </Link>
                );
              })}

              <Link
                href="/faq"
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActiveRoute(pathname, "/faq") ? "page" : undefined}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium leading-snug transition-colors ${
                  isActiveRoute(pathname, "/faq")
                    ? "border-l-2 border-kumkum bg-parchment font-semibold text-kumkum"
                    : "text-ink hover:bg-parchment/70"
                }`}
              >
                <span>{copy.nav.faqLink}</span>
                {isActiveRoute(pathname, "/faq") ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-marigold"
                  />
                ) : null}
              </Link>

              <Link
                href="/track"
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActiveRoute(pathname, "/track") ? "page" : undefined}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium leading-snug transition-colors ${
                  isActiveRoute(pathname, "/track")
                    ? "border-l-2 border-kumkum bg-parchment font-semibold text-kumkum"
                    : "text-ink hover:bg-parchment/70"
                }`}
              >
                <span>{copy.nav.trackLink}</span>
                {isActiveRoute(pathname, "/track") ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-marigold"
                  />
                ) : null}
              </Link>
            </nav>

            {/* Mobile Language Switcher */}
            {ENABLE_MULTI_LANGUAGE_SWITCHER ? (
              <div className="mt-3 flex flex-col gap-2 rounded-xl border border-border-subtle bg-parchment px-3.5 py-2.5">
                <p className="text-xs font-semibold text-ink">
                  Language / ભાષા / भाषा
                </p>
                <div
                  role="group"
                  aria-label="Mobile language switcher"
                  className="grid grid-cols-3 gap-1 rounded-full border border-border-subtle bg-[#F3ECE1] p-0.5"
                >
                  {LOCALE_OPTIONS.map((opt) => {
                    const active = locale === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setLocale(opt.code)}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-full px-2 py-1 text-xs font-semibold leading-snug transition-colors ${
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
              </div>
            ) : null}

            {/* Mobile Currency & Timezone Switcher */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-border-subtle bg-parchment px-3.5 py-2.5">
              <div className="text-xs">
                <p className="font-semibold text-ink">Region &amp; Currency</p>
                <p className="text-umber" title={timezone}>
                  Timezone: {timezoneShort}
                </p>
              </div>
              <div
                role="group"
                aria-label="Mobile display currency"
                className="inline-flex items-center rounded-full border border-border-subtle bg-ivory p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  aria-pressed={currency === "INR"}
                  className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currency === "INR"
                      ? "bg-kumkum text-ivory"
                      : "text-umber hover:text-ink"
                  }`}
                >
                  <CountryFlag code="IN" className="h-2.5 w-3.5 rounded-[1px]" />
                  <span>INR ₹</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  aria-pressed={currency === "USD"}
                  className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currency === "USD"
                      ? "bg-kumkum text-ivory"
                      : "text-umber hover:text-ink"
                  }`}
                >
                  <CountryFlag code="US" className="h-2.5 w-3.5 rounded-[1px]" />
                  <span>USD $</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("GBP")}
                  aria-pressed={currency === "GBP"}
                  className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currency === "GBP"
                      ? "bg-kumkum text-ivory"
                      : "text-umber hover:text-ink"
                  }`}
                >
                  <CountryFlag code="UK" className="h-2.5 w-3.5 rounded-[1px]" />
                  <span>GBP £</span>
                </button>
              </div>
            </div>

            {/* Mobile Primary CTA + WhatsApp Katha Desk */}
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-4 py-2.5 text-sm font-semibold leading-snug text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
              >
                {copy.nav.bookCta}
              </Link>
              <a
                href={WHATSAPP_DESK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border-strong bg-parchment px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold"
              >
                <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                <span>WhatsApp Katha Desk</span>
                <span className="text-xs font-medium text-umber">
                  +91 63555 80770
                </span>
              </a>
            </div>
          </div>
        </>
      ) : null}
      <NetworkStatusBanner />
    </header>
  );
}
