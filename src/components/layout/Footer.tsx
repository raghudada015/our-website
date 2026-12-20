"use client";

import Image from "next/image";
import Link from "next/link";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const SOCIAL_PILLS: ReadonlyArray<{
  platform: SocialPlatformKind;
  label: string;
  handle: string;
  href: string;
}> = [
  {
    platform: "youtube",
    label: "YouTube",
    handle: ACHARYA_PROFILE.socials.youtubeHandle,
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    platform: "instagram",
    label: "Instagram",
    handle: ACHARYA_PROFILE.socials.instagramHandle,
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    platform: "facebook",
    label: "Facebook",
    handle: "Official Page",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    platform: "google",
    label: "Google",
    handle: "Verified Profile",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
];

const CONSULTATION_LINKS = [
  {
    href: "/book?service=complete-janma-kundli-life-guidance",
    label: "Janma Kundli",
  },
  {
    href: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
    label: "Marriage Milan",
  },
  {
    href: "/book?service=home-commercial-vastu-shastra-consultation",
    label: "Vastu Shastra",
  },
  {
    href: "/book?service=career-business-financial-muhurat",
    label: "Career & Muhurat",
  },
] as const;

const CEREMONY_LINKS = [
  {
    href: "/contact?intent=pooja&service=live-nri-epooja-sankalp-vidhi",
    label: "Live NRI E-Pooja",
  },
  {
    href: "/contact?intent=pooja&service=griha-pravesh-vastu-shanti",
    label: "Griha Pravesh & Yagya",
  },
  {
    href: "/katha",
    label: "7-Day Bhagwat Katha",
  },
  {
    href: "/track",
    label: "Track Booking",
  },
] as const;

const POLICY_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cancellation-policy", label: "Cancellation Policy" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-[#C59B27]/35 bg-[#1E1B18] text-[#FAF6F0]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {/* Structured 4-Column Editorial Layout (2-Column Grid on Mobile) */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand Crest, Greeting, Base & Verified Social Pills */}
          <div className="col-span-2 lg:col-span-5">
            <div className="min-w-0">
              <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#E5C158] sm:text-[11px]">
                {ACHARYA_PROFILE.salutation}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-semibold leading-tight text-[#FAF6F0]">
                {ACHARYA_PROFILE.name}
              </h2>
            </div>

            <p className="mt-3 text-xs font-medium text-[#E8C973] sm:text-sm">
              Surat, Gujarat • India &amp; Global Devotees
            </p>

            {/* Verified Social Pills */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
              {SOCIAL_PILLS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C59B27]/30 bg-[#2A231E] px-3 py-2 transition-colors hover:border-[#C59B27]/80 hover:bg-[#332A24]"
                >
                  <SocialBrandIcon
                    platform={social.platform}
                    className="h-4.5 w-4.5 shrink-0"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[#FAF6F0] group-hover:text-[#E5C158]">
                      {social.label}
                    </span>
                    <span className="block truncate text-[10px] text-[#D2C4B0]">
                      {social.handle}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Consultations */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-ceremonial-eyebrow text-[11px] font-bold text-[#E5C158]">
              Consultations
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {CONSULTATION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[28px] items-center text-[#E4D8C7] transition-colors hover:text-[#E5C158]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Ceremonies & Katha */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-ceremonial-eyebrow text-[11px] font-bold text-[#E5C158]">
              Ceremonies &amp; Katha
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {CEREMONY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[28px] items-center text-[#E4D8C7] transition-colors hover:text-[#E5C158]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Desk & Policies */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="font-ceremonial-eyebrow text-[11px] font-bold text-[#E5C158]">
              Desk &amp; Policies
            </h3>
            <div className="mt-3.5 space-y-3">
              <a
                href={ACHARYA_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#C59B27]/45 bg-[#2A231E] px-3.5 py-2 text-xs font-semibold tabular-nums text-[#FAF6F0] transition-colors hover:border-[#C59B27] hover:text-[#E5C158] sm:w-auto sm:justify-start"
              >
                <SocialBrandIcon
                  platform="whatsapp"
                  className="h-4 w-4 shrink-0"
                />
                <span>WhatsApp {ACHARYA_PROFILE.kathaContactDisplay}</span>
              </a>

              <ul className="grid grid-cols-2 gap-2 text-sm lg:grid-cols-1 lg:space-y-1">
                {POLICY_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[36px] items-center text-[#D8CBB8] transition-colors hover:text-[#E5C158] lg:min-h-[28px]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Mantra Bar */}
        <div className="mt-9 flex flex-col items-start justify-between gap-3 border-t border-[#C59B27]/25 pt-5 text-xs text-[#CFC1AF] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© 2026 {ACHARYA_PROFILE.name}</span>
            <span aria-hidden="true" className="text-[#C59B27]/60">
              •
            </span>
            <span lang="sa" className="font-serif italic text-[#E5C158]/90">
              {ACHARYA_PROFILE.mantra}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <div className="inline-flex items-center gap-2">
              <span className="text-[11px] font-medium text-[#CFC1AF]/85">
                Designed &amp; Built by
              </span>
              <span className="inline-flex items-center rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-2.5 py-1 shadow-[var(--shadow-subtle)]">
                <Image
                  src="/WEBIOX_icon+name1-removebg-preview.png"
                  alt="Webiox Digital Solutions"
                  width={132}
                  height={34}
                  className="h-4.5 w-auto object-contain sm:h-5"
                />
              </span>
            </div>

            <span aria-hidden="true" className="hidden text-[#C59B27]/45 sm:inline">
              •
            </span>

            <Link
              href="/admin"
              className="text-xs font-medium text-[#CFC1AF]/80 underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
