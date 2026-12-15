"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { getConsultationFeeRangeLabel } from "@/lib/serviceHelpers";
import { siteConfig } from "@/lib/siteConfig";

const OFFICIAL_CHANNELS: ReadonlyArray<{
  platform: SocialPlatformKind;
  name: string;
  detail: string;
  href: string;
}> = [
  {
    platform: "youtube",
    name: "YouTube",
    detail: `${ACHARYA_PROFILE.socials.youtubeHandle} • 315+ Videos`,
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    platform: "instagram",
    name: "Instagram",
    detail: ACHARYA_PROFILE.socials.instagramHandle,
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    platform: "facebook",
    name: "Facebook",
    detail: "Satsang & Katha Highlights",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    platform: "google",
    name: "Google Profile",
    detail: "Verified Devotee Reviews",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
];

export function ContactDeskInfo() {
  const { services } = useAppStore();
  const inrRange = getConsultationFeeRangeLabel(services, "INR");
  const usdRange = getConsultationFeeRangeLabel(services, "USD");
  const livePricingSummary =
    inrRange && usdRange
      ? `India ${inrRange} • NRI ${usdRange}`
      : "Live India (INR) & NRI (USD) transparent slots";

  return (
    <aside aria-label="Official desk contact information" className="space-y-6">
      {/* Dark-Temple Direct Desk Card */}
      <div className="temple-card-dark gold-shimmer-border rounded-3xl p-6 sm:p-7">
        <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
          {ACHARYA_PROFILE.salutation} • Direct Desk
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-[#FAF6F0] sm:text-3xl">
          Official Katha &amp; Pooja Desk
        </h2>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full border border-[#C59B27]/55 bg-[#120A07]/85 px-4 py-2 text-sm font-semibold tabular-sacred text-[#F0D278] transition-colors hover:border-[#F0D278]"
          >
            Call {ACHARYA_PROFILE.kathaContactDisplay}
          </a>

          <a
            href={ACHARYA_PROFILE.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-4 py-2 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
          >
            <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
            <span>WhatsApp Desk ↗</span>
          </a>
        </div>

        {/* Scannable Desk Meta Chips */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#C59B27]/25 pt-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#C59B27]/30 bg-[#120A07]/70 p-3">
            <p className="font-ceremonial-eyebrow text-[9px] font-bold text-[#E8C973]">
              Desk Hours
            </p>
            <p className="mt-1 text-xs font-semibold tabular-sacred text-[#FAF6F0]">
              Mon – Sun • 9 AM – 8 PM IST
            </p>
          </div>
          <div className="rounded-xl border border-[#C59B27]/30 bg-[#120A07]/70 p-3">
            <p className="font-ceremonial-eyebrow text-[9px] font-bold text-[#E8C973]">
              Languages
            </p>
            <p className="mt-1 text-xs font-semibold text-[#FAF6F0]">
              Gujarati • Hindi • English
            </p>
          </div>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="rounded-xl border border-[#C59B27]/30 bg-[#120A07]/70 p-3 transition-colors hover:border-[#F0D278]"
          >
            <p className="font-ceremonial-eyebrow text-[9px] font-bold text-[#E8C973]">
              Official Email
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-[#FAF6F0]">
              {siteConfig.supportEmail}
            </p>
          </a>
          <div className="rounded-xl border border-[#C59B27]/30 bg-[#120A07]/70 p-3">
            <p className="font-ceremonial-eyebrow text-[9px] font-bold text-[#E8C973]">
              Base Location
            </p>
            <p className="mt-1 text-xs font-semibold text-[#FAF6F0]">
              {siteConfig.locationDisplay}
            </p>
          </div>
        </div>
      </div>

      {/* Verified Official Channels */}
      <div className="temple-card-ivory gold-shimmer-border rounded-2xl p-6">
        <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
          Verified Channels
        </p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-[#1E1B18]">
          Connect Across Platforms
        </h3>
        <ul className="mt-3 divide-y divide-[#E2D6C5]">
          {OFFICIAL_CHANNELS.map((channel) => (
            <li key={channel.name}>
              <a
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[46px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#9E3B24]"
              >
                <span className="flex items-center gap-3">
                  <SocialBrandIcon
                    platform={channel.platform}
                    className="h-5 w-5 shrink-0"
                  />
                  <span>
                    <span className="block font-semibold text-[#1E1B18] group-hover:text-[#9E3B24]">
                      {channel.name}
                    </span>
                    <span className="block text-xs text-[#5C534A]">
                      {channel.detail}
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold text-[#C59B27] transition-transform group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Instant 1-on-1 Fixed-Slot Shortcut */}
      <div className="temple-card-ivory gold-shimmer-border rounded-2xl p-6">
        <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
          Instant Fixed-Slot Booking
        </p>
        <p className="mt-1 font-display text-xl font-semibold text-[#1E1B18]">
          Need a Kundli, Milan, Career or Vastu session?
        </p>
        <p className="mt-1 text-xs font-medium tabular-sacred text-[#5C534A]">
          {livePricingSummary}
        </p>
        <Link
          href="/book"
          className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#9E3B24] px-4 py-2 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
        >
          <span>Book Fixed Slot Directly</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </aside>
  );
}
