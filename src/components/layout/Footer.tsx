"use client";

import Link from "next/link";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { SACRED_COPY } from "@/lib/i18n";
import { useAppStore } from "./AppStoreProvider";

const SOCIAL_LINKS: ReadonlyArray<{
  platform: SocialPlatformKind;
  name: string;
  handle: string;
  href: string;
}> = [
  {
    platform: "instagram",
    name: "Instagram",
    handle: "@pujya_shree_raghudada",
    href: "https://www.instagram.com/pujya_shree_raghudada/",
  },
  {
    platform: "youtube",
    name: "YouTube",
    handle: "@raghudadaradheradhe",
    href: "https://www.youtube.com/@raghudadaradheradhe",
  },
  {
    platform: "facebook",
    name: "Facebook",
    handle: "Pujya Shree Raghu Dada",
    href: "https://www.facebook.com/search/top?q=Pujya%20Shree%20Raghu%20Dada",
  },
  {
    platform: "google",
    name: "Google Profile",
    handle: "Verified Google Listing",
    href: "https://www.google.com/search?q=Pujya+Shree+Raghu+Dada",
  },
];

export function Footer() {
  const { locale } = useAppStore();
  const copy = SACRED_COPY[locale];

  const quickLinks = [
    { href: "/", label: copy.nav.home },
    { href: "/about", label: copy.nav.about },
    { href: "/services", label: copy.nav.services },
    { href: "/book", label: copy.nav.bookCta },
    { href: "/media", label: copy.nav.media },
    { href: "/faq", label: copy.nav.faqLink },
    { href: "/track", label: copy.nav.trackLink },
    { href: "/contact", label: copy.nav.contact },
  ] as const;

  const sacredOfferings = [
    { href: "/book", label: copy.footer.astrologyTrackLabel },
    { href: "/services#pooja-epooja", label: copy.footer.poojaTrackLabel },
    { href: "/contact?intent=katha", label: copy.footer.kathaHostCtaLabel },
  ] as const;

  return (
    <footer className="border-t border-[#C59B27]/35 bg-[#1E1B18] text-[#FAF6F0] pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Sacred Identity & Lineage */}
          <div className="md:col-span-4">
            <p className="font-serif text-xs font-semibold uppercase tracking-[0.18em] leading-snug text-[#E5C158]">
              {copy.sacredGreeting}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#FAF6F0]">
              {copy.hero.honorificName}
            </h2>
            <p className="mt-1 text-sm font-medium leading-snug text-[#E8C973]">
              {copy.hero.lineageNote}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#DDD0BE]">
              {copy.footer.motto}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#CFC1AF]">
              {copy.footer.deskHoursNote}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h3 className="font-serif text-base font-semibold uppercase tracking-wider leading-snug text-[#FAF6F0]">
              {copy.footer.quickLinksHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-snug">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#DDD0BE] transition-colors hover:text-[#E5C158]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sacred Services */}
          <div className="md:col-span-3">
            <h3 className="font-serif text-base font-semibold uppercase tracking-wider leading-snug text-[#FAF6F0]">
              {copy.footer.sacredServicesHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-snug">
              {sacredOfferings.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#DDD0BE] transition-colors hover:text-[#E5C158]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Katha Desk & Socials */}
          <div className="md:col-span-3">
            <h3 className="font-serif text-base font-semibold uppercase tracking-wider leading-snug text-[#FAF6F0]">
              Katha Contact &amp; Connect
            </h3>
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-[#DDD0BE]">
              <p>
                <span className="font-medium text-[#FAF6F0]">
                  Katha &amp; Seva Desk:{" "}
                </span>
                <a
                  href="tel:+916355580770"
                  className="font-semibold text-[#E5C158] hover:underline"
                >
                  +91 63555 80770
                </a>
              </p>
              <p>
                <a
                  href="https://wa.me/916355580770"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#FAF6F0] underline decoration-[#C59B27]/70 underline-offset-4 transition-colors hover:text-[#E5C158]"
                >
                  <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                  <span>WhatsApp (+91 63555 80770)</span>
                </a>
              </p>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#CFC1AF]">
                Official Channels
              </p>
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
                {SOCIAL_LINKS.map((social) => (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-2.5 rounded-lg border border-[#C59B27]/25 bg-[#2A2521] px-3 py-2 transition-colors hover:border-[#C59B27]/75 hover:bg-[#322C27]"
                    >
                      <SocialBrandIcon
                        platform={social.platform}
                        className="h-5 w-5 shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#FAF6F0] group-hover:text-[#E5C158]">
                          {social.name}
                        </span>
                        <span className="block truncate text-[11px] text-[#CFC1AF]">
                          {social.handle}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#C59B27]/25 pt-6 text-xs text-[#CFC1AF] lg:flex-row lg:items-center">
          <div className="space-y-1">
            <p>© 2026 Pujya Shree Raghu Dada. All rights reserved.</p>
            <p className="font-serif italic text-[#E5C158]/90">
              || कृष्ण प्रेममयी राधा राधा प्रेममयो हरीः ||
            </p>
          </div>

          <nav
            aria-label="Legal and portal links"
            className="flex flex-wrap items-center gap-x-5 gap-y-1"
          >
            <Link
              href="/privacy"
              className="inline-flex min-h-[44px] items-center text-[#CFC1AF] underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-[44px] items-center text-[#CFC1AF] underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/cancellation-policy"
              className="inline-flex min-h-[44px] items-center text-[#CFC1AF] underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline"
            >
              Cancellation &amp; Refunds
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center text-[#CFC1AF] underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline"
            >
              Admin Portal
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
