import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function MediaHeroSection() {
  return (
    <section
      aria-labelledby="media-hero-heading"
      className="border-b border-border-subtle bg-ivory pt-12 pb-12 md:pt-20 md:pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Media &amp; Discourse Archive
          </p>
          <h1
            id="media-hero-heading"
            className="mt-3 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink md:text-5xl"
          >
            Shrimad Bhagwat Katha, Viral Reels &amp; Vedic Insights
          </h1>
          <p className="mt-4 text-base leading-relaxed text-umber md:text-lg">
            Explore Pujya Shree Raghu Dada&apos;s official YouTube discourses,
            viral Instagram messages, and devotional Facebook clips in one
            verified archive.
          </p>
        </div>

        {/* Official Verified Channels Strip (4 Separate Cards) */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={ACHARYA_PROFILE.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-[#C59B27]/30 bg-[#F1E8DC]/65 p-4 shadow-[var(--shadow-subtle)] transition-all hover:border-[#C59B27]/80 hover:bg-[#FAF6F0]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-kumkum">
                <SocialBrandIcon platform="instagram" className="h-4 w-4" />
                <span>Instagram</span>
              </span>
              <span
                aria-hidden="true"
                className="text-sm font-semibold text-marigold"
              >
                ↗
              </span>
            </div>
            <div className="mt-2.5">
              <p className="font-serif text-lg font-semibold text-ink group-hover:text-kumkum">
                {ACHARYA_PROFILE.socials.instagramHandle}
              </p>
              <p className="mt-0.5 text-xs text-umber">
                Viral Daily Reels &amp; Guidance
              </p>
            </div>
          </a>

          <a
            href={ACHARYA_PROFILE.socials.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-[#C59B27]/30 bg-[#F1E8DC]/65 p-4 shadow-[var(--shadow-subtle)] transition-all hover:border-[#C59B27]/80 hover:bg-[#FAF6F0]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-kumkum">
                <SocialBrandIcon platform="youtube" className="h-4 w-4" />
                <span>YouTube</span>
              </span>
              <span
                aria-hidden="true"
                className="text-sm font-semibold text-marigold"
              >
                ↗
              </span>
            </div>
            <div className="mt-2.5">
              <p className="font-serif text-lg font-semibold text-ink group-hover:text-kumkum">
                {ACHARYA_PROFILE.socials.youtubeHandle}
              </p>
              <p className="mt-0.5 text-xs text-umber">
                315+ Videos • 154K+ Views
              </p>
            </div>
          </a>

          <a
            href={ACHARYA_PROFILE.socials.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-[#C59B27]/30 bg-[#F1E8DC]/65 p-4 shadow-[var(--shadow-subtle)] transition-all hover:border-[#C59B27]/80 hover:bg-[#FAF6F0]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-kumkum">
                <SocialBrandIcon platform="facebook" className="h-4 w-4" />
                <span>Facebook</span>
              </span>
              <span
                aria-hidden="true"
                className="text-sm font-semibold text-marigold"
              >
                ↗
              </span>
            </div>
            <div className="mt-2.5">
              <p className="font-serif text-lg font-semibold text-ink group-hover:text-kumkum">
                Official Devotional Page
              </p>
              <p className="mt-0.5 text-xs text-umber">
                Satsang &amp; Katha Highlights
              </p>
            </div>
          </a>

          <a
            href={ACHARYA_PROFILE.socials.googleProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-[#C59B27]/30 bg-[#F1E8DC]/65 p-4 shadow-[var(--shadow-subtle)] transition-all hover:border-[#C59B27]/80 hover:bg-[#FAF6F0]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-kumkum">
                <SocialBrandIcon platform="google" className="h-4 w-4" />
                <span>Google Profile</span>
              </span>
              <span
                aria-hidden="true"
                className="text-sm font-semibold text-marigold"
              >
                ↗
              </span>
            </div>
            <div className="mt-2.5">
              <p className="font-serif text-lg font-semibold text-ink group-hover:text-kumkum">
                Verified Google Reviews
              </p>
              <p className="mt-0.5 text-xs text-umber">
                Official Listing &amp; Directions
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
