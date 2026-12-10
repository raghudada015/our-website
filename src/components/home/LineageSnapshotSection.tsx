import Link from "next/link";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const ETHOS_POINTS = [
  {
    id: "shastra-aligned",
    title: "Shastra-Aligned Guidance",
    description:
      "Every Kundli reading and Muhurat follows authentic Vedic principles.",
  },
  {
    id: "calm-remedies",
    title: "Calm, Practical Remedies",
    description:
      "Clear, compassionate advice focused on peace and dharma — never fear.",
  },
  {
    id: "youth-global",
    title: "Youth & Global Connection",
    description:
      "Bridging ancient Bhagwat wisdom with today’s families across India and abroad.",
  },
] as const;

export function LineageSnapshotSection() {
  return (
    <section
      aria-labelledby="lineage-snapshot-heading"
      className="bg-ivory py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        {/* Visual / Lineage Plaque Column */}
        <div className="lg:col-span-5">
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-parchment p-3">
            <EditorialPhotoFrame
              src={MEDIA_ASSETS.lineageKatha.src}
              alt={MEDIA_ASSETS.lineageKatha.alt}
              aspect={MEDIA_ASSETS.lineageKatha.aspect}
              variant="framed"
              eyebrow={MEDIA_ASSETS.lineageKatha.eyebrow}
              fallbackTitle={MEDIA_ASSETS.lineageKatha.fallbackTitle}
              fallbackSubtitle={MEDIA_ASSETS.lineageKatha.fallbackSubtitle}
              className="border-0 bg-transparent p-0 sm:p-0"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />

            {/* Anchored Ivory Devotional Inset Card */}
            <div className="rounded-xl border border-border-subtle bg-ivory p-4 text-center sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold">
                Vedic Parampara
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                {ACHARYA_PROFILE.lineage}
              </p>
              <div
                aria-hidden="true"
                className="mx-auto my-2.5 h-px w-16 bg-border-subtle"
              />
              <p
                lang="sa"
                className="font-serif text-sm font-semibold tracking-wide text-kumkum"
              >
                {ACHARYA_PROFILE.mantra}
              </p>
            </div>
          </div>
        </div>

        {/* Narrative & Philosophy Column */}
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Lineage &amp; Philosophy
          </p>
          <h2
            id="lineage-snapshot-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl"
          >
            Rooted in Shrimad Bhagwat Parampara, Built for Modern Seekers
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-relaxed text-umber sm:text-base">
            <p>
              Raised in the sacred Vedic household and Katha parampara of{" "}
              <strong className="font-semibold text-ink">
                Bhagwatacharya Pujya Shree Harshad Dada
              </strong>
              ,{" "}
              <strong className="font-semibold text-ink">
                {ACHARYA_PROFILE.name}
              </strong>{" "}
              serves as a{" "}
              <span className="italic text-ink">Youngster Bhagwatacharya</span>{" "}
              carrying forward the living devotional spirit of{" "}
              <span className="font-medium text-kumkum">Radhe Radhe</span> and{" "}
              <span className="font-medium text-kumkum">Jay Dwarkadhish</span>.
            </p>
            <p>
              His approach to Vedic Astrology, Vastu Shastra, and Pooja Vidhi
              brings calm, scripture-aligned clarity to families across India
              and the global diaspora — offering thoughtful, practical guidance
              free of superstition or fear-based rituals.
            </p>
          </div>

          {/* 3 Scannable Ethos Points */}
          <div className="mt-8 grid grid-cols-1 gap-5 border-t border-border-subtle pt-6 sm:grid-cols-3 sm:gap-6">
            {ETHOS_POINTS.map((point) => (
              <div key={point.id}>
                <h3 className="font-display text-lg font-semibold leading-snug text-ink">
                  {point.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-umber sm:text-sm">
                  {point.description}
                </p>
              </div>
            ))}
          </div>

          {/* Editorial CTA Row */}
          <div className="mt-8">
            <Link
              href="/about"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-ivory px-6 py-3 text-sm font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment sm:w-auto"
            >
              <span>Read Full Lineage &amp; Spiritual Journey</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
