import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const CHANNEL_CARDS = [
  {
    id: "youtube",
    platform: "youtube" as const,
    name: "YouTube",
    handle: ACHARYA_PROFILE.socials.youtubeHandle,
    stat: "315+ Videos • 154K+ Views",
    href: ACHARYA_PROFILE.socials.youtube,
  },
  {
    id: "instagram",
    platform: "instagram" as const,
    name: "Instagram",
    handle: ACHARYA_PROFILE.socials.instagramHandle,
    stat: "Viral Reels & Daily Insights",
    href: ACHARYA_PROFILE.socials.instagram,
  },
  {
    id: "facebook",
    platform: "facebook" as const,
    name: "Facebook",
    handle: "Facebook Satsang",
    stat: "Official Devotional Clips",
    href: ACHARYA_PROFILE.socials.facebook,
  },
  {
    id: "google",
    platform: "google" as const,
    name: "Google Profile",
    handle: "Google Verified Profile",
    stat: "5.0 ★ Devotee Reviews",
    href: ACHARYA_PROFILE.socials.googleProfile,
  },
] as const;

export function MediaHeroSection() {
  return (
    <section
      aria-labelledby="media-hero-heading"
      className="border-b border-border-subtle bg-[radial-gradient(circle_at_80%_15%,rgba(232,185,100,0.14),rgba(250,246,240,0)_58%)] bg-ivory pt-10 pb-10 md:pt-16 md:pb-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
          >
            Official Discourse &amp; Video Archive
          </p>
          <h1
            id="media-hero-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl md:text-5xl"
          >
            Shrimad Bhagwat Katha, Pooja &amp; Gau Seva Archive
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base md:text-lg">
            Watch Pujya Shree Raghu Dada&apos;s authentic Vedic Pooja rituals,
            Bhagwat Katha prasangs, Astrology insights, and Gau Seva moments in
            one fast archive.
          </p>
        </div>

        {/* Verified Channels & Stats Bar (4 Crisp Channel Cards) */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {CHANNEL_CARDS.map((channel) => (
            <a
              key={channel.id}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-[#C59B27]/35 bg-[#F1E8DC]/75 p-3.5 shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-[#C59B27]/85 hover:bg-[#FAF6F0] sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-kumkum">
                  <SocialBrandIcon
                    platform={channel.platform}
                    className="h-4 w-4 shrink-0"
                  />
                  <span className="truncate">{channel.name}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="text-xs font-semibold text-marigold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:text-sm"
                >
                  ↗
                </span>
              </div>
              <div className="mt-2.5">
                <p className="truncate font-serif text-sm font-semibold text-ink group-hover:text-kumkum sm:text-base lg:text-lg">
                  {channel.handle}
                </p>
                <p className="mt-0.5 truncate text-[11px] tabular-nums text-umber sm:text-xs">
                  {channel.stat}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
