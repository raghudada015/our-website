import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const DEVOTIONAL_BADGES = [
  "Radhe Radhe",
  "Jay Dwarkadhish",
  "English • Gujarati • Hindi",
] as const;

export function AboutHeroSection() {
  return (
    <section
      aria-labelledby="about-hero-heading"
      className="border-b border-border-subtle bg-ivory pt-12 pb-16 md:pt-20 md:pb-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        {/* Left Column: Editorial Intro */}
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Lineage &amp; Spiritual Journey
          </p>

          <h1
            id="about-hero-heading"
            className="mt-3 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink md:text-5xl"
          >
            {ACHARYA_PROFILE.name} — Carrying Forward a Timeless Bhagwat
            Parampara
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-umber md:text-lg">
            Youngster Bhagwatacharya, Vedic Astrologer, and Ritual Guide — son
            of revered Bhagwatacharya{" "}
            <strong className="font-semibold text-ink">
              Pujya Shree Harshad Dada
            </strong>{" "}
            — serving devotees across India and the global diaspora with calm,
            scripture-grounded wisdom.
          </p>

          {/* Subtle Devotional Badge Row */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {DEVOTIONAL_BADGES.map((badge, index) => (
              <span
                key={badge}
                className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-parchment/75 px-3.5 py-1.5 text-xs font-medium text-ink"
              >
                {index < 2 ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-marigold"
                  />
                ) : null}
                <span>{badge}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Hairline-Framed Portrait Container */}
        <div className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-parchment p-3">
            <EditorialPhotoFrame
              src={MEDIA_ASSETS.aboutPortrait.src}
              alt={MEDIA_ASSETS.aboutPortrait.alt}
              aspect={MEDIA_ASSETS.aboutPortrait.aspect}
              variant="framed"
              eyebrow={MEDIA_ASSETS.aboutPortrait.eyebrow}
              fallbackTitle={MEDIA_ASSETS.aboutPortrait.fallbackTitle}
              fallbackSubtitle={MEDIA_ASSETS.aboutPortrait.fallbackSubtitle}
              priority
              className="border-0 bg-transparent p-0 sm:p-0"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />

            {/* Subtle Caption Footer */}
            <div className="rounded-lg border border-border-subtle bg-ivory px-4 py-3 text-center">
              <p className="font-serif text-sm font-semibold text-ink sm:text-base">
                {ACHARYA_PROFILE.name} • Youngster Bhagwatacharya
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
