import Link from "next/link";
import {
  SocialBrandIcon,
  type SocialPlatformKind,
} from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const OFFICIAL_CHANNELS: ReadonlyArray<{
  platform: SocialPlatformKind;
  name: string;
  detail: string;
  href: string;
}> = [
  {
    platform: "instagram",
    name: "Instagram",
    detail: ACHARYA_PROFILE.socials.instagramHandle,
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    platform: "youtube",
    name: "YouTube",
    detail: `${ACHARYA_PROFILE.socials.youtubeHandle} • 315+ Videos`,
    href: ACHARYA_PROFILE.socials.youtube,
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
    detail: "Verified Reviews & Listing",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
];

export function ContactDeskInfo() {
  return (
    <aside aria-label="Official desk contact information" className="space-y-6">
      {/* Official Katha & Pooja Desk Card */}
      <div className="rounded-2xl border border-[#C59B27]/35 bg-parchment p-6 shadow-[var(--shadow-subtle)]">
        <p
          style={{ fontFamily: "var(--font-ceremonial)" }}
          className="text-xs font-bold uppercase tracking-[0.18em] text-marigold"
        >
          Radhe Radhe • Direct Desk
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
          Official Katha &amp; Pooja Desk
        </h2>

        <div className="mt-5 space-y-4 border-t border-border-subtle pt-4 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-umber">
              Phone &amp; WhatsApp
            </p>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a
                href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-4 py-2 text-sm font-semibold tabular-nums text-kumkum transition-colors hover:border-marigold"
              >
                Call {ACHARYA_PROFILE.kathaContactDisplay}
              </a>

              <a
                href={ACHARYA_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-4 py-2 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
              >
                <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                <span>WhatsApp Desk</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="border-t border-border-subtle pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-umber">
              Desk Hours
            </p>
            <p className="mt-1 font-semibold tabular-nums text-ink">
              Mon – Sun • 9:00 AM – 8:00 PM IST
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-umber">
              Leave a WhatsApp message or submit this form anytime across
              timezones — our desk responds within 12–24 hours.
            </p>
          </div>

          <div className="border-t border-border-subtle pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-umber">
              Languages Supported
            </p>
            <p className="mt-1 font-medium text-ink">
              English • Gujarati • Hindi
            </p>
          </div>
        </div>
      </div>

      {/* Verified Official Channels Card */}
      <div className="rounded-2xl border border-border-subtle bg-parchment p-6">
        <h3 className="font-display text-xl font-semibold text-ink">
          Verified Official Channels
        </h3>
        <ul className="mt-4 divide-y divide-border-subtle">
          {OFFICIAL_CHANNELS.map((channel) => (
            <li key={channel.name}>
              <a
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[44px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-kumkum"
              >
                <span className="flex items-center gap-3">
                  <SocialBrandIcon
                    platform={channel.platform}
                    className="h-5 w-5 shrink-0"
                  />
                  <span>
                    <span className="block font-semibold text-ink group-hover:text-kumkum">
                      {channel.name}
                    </span>
                    <span className="block text-xs text-umber">
                      {channel.detail}
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold text-marigold transition-transform group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Instant Astrology / Vastu Shortcut Card */}
      <div className="rounded-2xl border border-[#C59B27]/40 bg-ivory p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
          Instant Fixed-Slot Booking
        </p>
        <p className="mt-1.5 font-display text-xl font-semibold text-ink">
          Looking for a 1-on-1 Kundli or Vastu reading?
        </p>
        <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
          Astrology, Kundli Milan, Palmistry, and Vastu consultations have fixed
          slots and instant online booking in INR, USD &amp; GBP.
        </p>
        <Link
          href="/book"
          className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum bg-ivory px-4 py-2 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment"
        >
          <span>Book a Fixed Slot Directly</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </aside>
  );
}
