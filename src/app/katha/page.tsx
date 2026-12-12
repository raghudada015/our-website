import type { Metadata } from "next";
import Link from "next/link";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import { EditorialPaperGrain } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export const metadata: Metadata = {
  title: "Shrimad Bhagwat Katha & Satsang | Pujya Shree Raghu Dada",
  description:
    "Invite Youngster Bhagwatacharya Pujya Shree Raghu Dada for 7-Day Shrimad Bhagwat Saptah, Ram Katha, or NRI Satsang gatherings across India and worldwide.",
};

const KATHA_HIGHLIGHTS = [
  {
    eyebrow: "Yuvakathakar Voice",
    title: "Youth-Relatable & Shastra-Rooted",
    summary:
      "Narration that bridges timeless Shrimad Bhagwat prasangs with calm clarity for youth, families, and elders alike.",
  },
  {
    eyebrow: "Global Satsang Reach",
    title: "India & Overseas Community Tours",
    summary:
      "Seven-day Saptahs and 3–5 day spiritual conventions across Gujarat, India, UK, USA, Canada, and East Africa.",
  },
  {
    eyebrow: "Sacred Samagri & Desk",
    title: "Complete Pothi & Mandap Planning",
    summary:
      "Guided Muhurat dates, Pothi Yatra protocols, musician coordination, and Gau Seva sankalp from start to Purnahuti.",
  },
] as const;

export default function KathaPage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-ivory">
      <EditorialPaperGrain />

      {/* Vyaspeeth Editorial Hero */}
      <section
        aria-labelledby="katha-hero-heading"
        className="relative border-b border-gold/25 bg-[radial-gradient(circle_at_80%_20%,rgba(232,185,100,0.14),rgba(250,246,240,0)_60%)] pt-12 pb-14 md:pt-20 md:pb-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-parchment px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sindoor">
                <span>Radhe Radhe • Bhagwat Vyaspeeth</span>
              </p>

              <h1
                id="katha-hero-heading"
                className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl"
              >
                Shrimad Bhagwat Katha &amp; Devotional Satsang
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-umber md:text-lg">
                Experience transformative seven-day Saptah Gyan Yagna led by{" "}
                <strong className="font-semibold text-ink">
                  Pujya Shree Raghu Dada
                </strong>{" "}
                — carrying forward the sacred Dwarkadhish parampara of{" "}
                {ACHARYA_PROFILE.lineage} for families in India and worldwide.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/contact?intent=katha"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sindoor px-6 py-3 text-sm font-semibold text-ivory shadow-sm transition-colors hover:bg-ink"
                >
                  <span>Invite for Katha Dates</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/media"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-gold/45 bg-parchment px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-sindoor hover:bg-ivory"
                >
                  <span>Watch Katha Clips</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-gold/25 pt-6">
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">
                    7-Day
                  </p>
                  <p className="text-xs text-umber">Bhagwat Saptah</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">
                    315+
                  </p>
                  <p className="text-xs text-umber">Discourse Videos</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">
                    3 Languages
                  </p>
                  <p className="text-xs text-umber">Gujarati • Hindi • EN</p>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase Column */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <EditorialPhotoFrame
                    src={MEDIA_ASSETS.galleryKathaStage.src}
                    alt={MEDIA_ASSETS.galleryKathaStage.alt}
                    aspect="4/3"
                    variant="framed"
                    eyebrow={MEDIA_ASSETS.galleryKathaStage.eyebrow}
                    fallbackTitle={MEDIA_ASSETS.galleryKathaStage.fallbackTitle}
                    fallbackSubtitle={
                      MEDIA_ASSETS.galleryKathaStage.fallbackSubtitle
                    }
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
                <div className="flex flex-col justify-between gap-4 sm:col-span-4">
                  <EditorialPhotoFrame
                    src={MEDIA_ASSETS.lineageKatha.src}
                    alt={MEDIA_ASSETS.lineageKatha.alt}
                    aspect="4/3"
                    variant="framed"
                    eyebrow={MEDIA_ASSETS.lineageKatha.eyebrow}
                    fallbackTitle={MEDIA_ASSETS.lineageKatha.fallbackTitle}
                    fallbackSubtitle={
                      MEDIA_ASSETS.lineageKatha.fallbackSubtitle
                    }
                    sizes="(max-width: 1024px) 100vw, 20vw"
                  />
                  <a
                    href={ACHARYA_PROFILE.socials.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col justify-between rounded-2xl border border-gold/35 bg-sandstone/75 p-4 transition-colors hover:border-sindoor/50 hover:bg-ivory"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sindoor">
                      <SocialBrandIcon platform="youtube" className="h-4 w-4" />
                      <span>Official Channel</span>
                    </span>
                    <span className="mt-2 font-display text-lg font-semibold leading-snug text-ink">
                      {ACHARYA_PROFILE.socials.youtubeHandle}
                    </span>
                    <span className="mt-1 text-xs font-medium text-umber">
                      Full Saptah &amp; Bhajan Streams ↗
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Visual Katha Highlights */}
          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
            {KATHA_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gold/25 bg-sandstone/50 p-5"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sindoor">
                  {item.eyebrow}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-semibold text-ink">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-umber">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Formats, Host Checklist & Seva Desk Planning */}
      <BhagwatKathaSection />
    </main>
  );
}
