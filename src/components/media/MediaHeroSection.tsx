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

        {/* Official Verified Channels Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <a
            href={ACHARYA_PROFILE.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-border-subtle bg-parchment/80 p-4 transition-colors hover:border-marigold"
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
            <div className="mt-2">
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
            className="group flex min-h-[44px] flex-col justify-between rounded-2xl border border-border-subtle bg-parchment/80 p-4 transition-colors hover:border-marigold"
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
            <div className="mt-2">
              <p className="font-serif text-lg font-semibold text-ink group-hover:text-kumkum">
                {ACHARYA_PROFILE.socials.youtubeHandle}
              </p>
              <p className="mt-0.5 text-xs text-umber">
                315+ Videos • 154K+ Views
              </p>
            </div>
          </a>

          <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-parchment/80 p-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-kumkum">
              Facebook &amp; Google
            </span>
            <p className="mt-2 font-serif text-lg font-semibold text-ink">
              Official Devotional Page &amp; Google Reviews
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href={ACHARYA_PROFILE.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
              >
                <SocialBrandIcon platform="facebook" className="h-4 w-4" />
                <span>Facebook Page ↗</span>
              </a>
              <span aria-hidden="true" className="text-border-strong">
                •
              </span>
              <a
                href={ACHARYA_PROFILE.socials.googleProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
              >
                <SocialBrandIcon platform="google" className="h-4 w-4" />
                <span>Google Profile ↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
