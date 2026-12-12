"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { MagneticGoldButton } from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import {
  ENABLE_MULTI_LANGUAGE_SWITCHER,
  LOCALE_OPTIONS,
  SACRED_COPY,
} from "@/lib/i18n";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";
import { useAppStore } from "./AppStoreProvider";
import { NavbarBrandLockup } from "./NavbarBrandLockup";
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
    { href: "/media", label: copy.nav.media },
    { href: "/contact", label: copy.nav.contact },
  ] as const;

  useDrawerBehavior(mobileMenuOpen, () => setMobileMenuOpen(false));

  return (
    <header className="sticky top-0 z-40 border-b border-[#C59B27]/35 bg-[#FAF6F0]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Identity Lockup */}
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

        {/* Desktop Currency Switcher, CTA & Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          {/* Desktop Currency Switcher (INR / USD / GBP) */}
          <div
            role="group"
            aria-label="Display currency"
            className="hidden items-center rounded-full border border-border-subtle bg-parchment/90 p-0.5 tabular-nums shadow-[var(--shadow-subtle)] md:inline-flex"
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

          <MagneticGoldButton className="hidden shrink-0 md:inline-block">
            <Link
              href="/book"
              className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-kumkum bg-kumkum px-3.5 py-2 text-xs font-semibold leading-snug text-ivory shadow-[var(--shadow-subtle)] transition-all hover:border-marigold hover:bg-kumkum-hover lg:px-4 lg:text-sm"
            >
              {copy.nav.bookCta}
            </Link>
          </MagneticGoldButton>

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
            className="relative z-40 max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain border-t border-border-subtle bg-ivory px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-3.5 shadow-[var(--shadow-card)] md:hidden"
          >
            {/* Thumb-Reachable Priority Shortcuts */}
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-marigold"
            >
              Quick Sacred Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-kumkum bg-kumkum px-3.5 py-2.5 text-xs font-semibold text-ivory shadow-[var(--shadow-subtle)]"
              >
                <span>Book Consultation</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/services"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-[#C59B27]/45 bg-parchment px-3.5 py-2.5 text-xs font-semibold text-ink"
              >
                <span>Services</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/katha"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-border-subtle bg-parchment/80 px-3.5 py-2.5 text-xs font-semibold text-ink"
              >
                <span>Katha &amp; E-Pooja</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/media"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-border-subtle bg-parchment/80 px-3.5 py-2.5 text-xs font-semibold text-ink"
              >
                <span>Sacred Videos</span>
                <span aria-hidden="true">▶</span>
              </Link>
              <Link
                href="/track"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 flex min-h-[46px] items-center justify-between rounded-xl border border-border-subtle bg-ivory px-3.5 py-2.5 text-xs font-semibold text-ink"
              >
                <span>Track Booking / Reschedule Slot</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* 1-Tap Currency Selector */}
            <div className="mt-4 rounded-xl border border-border-subtle bg-parchment px-3.5 py-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <p className="font-semibold text-ink">1-Tap Currency</p>
                <p className="tabular-nums text-umber" title={timezone}>
                  TZ: {timezoneShort}
                </p>
              </div>
              <div
                role="group"
                aria-label="Mobile display currency"
                className="mt-2 grid grid-cols-3 gap-1 rounded-full border border-border-subtle bg-ivory p-0.5 tabular-nums"
              >
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  aria-pressed={currency === "INR"}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition-colors ${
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
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition-colors ${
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
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition-colors ${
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

            <nav aria-label="Mobile navigation" className="mt-4 flex flex-col gap-1 border-t border-border-subtle pt-3">
              {navLinks.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium leading-snug transition-colors ${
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
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium leading-snug transition-colors ${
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

            {/* WhatsApp Katha Desk */}
            <div className="mt-4">
              <a
                href={WHATSAPP_DESK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-parchment px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold"
              >
                <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                <span>WhatsApp Katha Desk</span>
                <span className="text-xs font-medium tabular-nums text-umber">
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
