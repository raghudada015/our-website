import type { Metadata } from "next";
import Link from "next/link";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import { EditorialPaperGrain } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  BhagwatVyaspeethArtwork,
  KundliChartArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export const metadata: Metadata = {
  title: "Shrimad Bhagwat Katha & Satsang | Pujya Shree Raghu Dada",
  description:
    "Invite Youngster Bhagwatacharya Pujya Shree Raghu Dada for 7-Day Bhagwat Saptah, 3–5 Day Ram / Shiv Katha, or Overseas NRI Satsang Tours.",
};

const KATHA_HIGHLIGHTS = [
  {
    id: "saptah",
    eyebrow: "Complete Saptah Yagna",
    title: "7-Day Bhagwat Saptah",
    summary:
      "Daily Vyaspeeth narration, Pothi Yatra, Janmotsav, Govardhan Leela & Rukmini Vivah uniting elders and youth in shared Bhakti.",
  },
  {
    id: "series",
    eyebrow: "Focused Katha Parayan",
    title: "3–5 Day Ram / Shiv Katha",
    summary:
      "Inspiring multi-day Ram Katha, Shiv Mahapuran & Nani Bai Ro Mayro discourses crafted for temple utsavs and family milestones.",
  },
  {
    id: "nri",
    eyebrow: "Global Samaj Gatherings",
    title: "Overseas NRI Satsang Tours",
    summary:
      "Sacred Bhajan Sandhya and Gujarati, Hindi & English satsang evenings for temples and parivars in the USA, UK, Canada, UAE & Australia.",
  },
] as const;

function renderHighlightEmblem(id: (typeof KATHA_HIGHLIGHTS)[number]["id"]) {
  switch (id) {
    case "saptah":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0] p-1">
          <BhagwatVyaspeethArtwork className="h-full w-full" />
        </div>
      );
    case "series":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0]">
          <VedicHavanArtwork className="h-8 w-8" />
        </div>
      );
    case "nri":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0]">
          <KundliChartArtwork className="h-8 w-8" />
        </div>
      );
  }
}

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
            {/* Left Copy Column: Yuvakathakar Vision */}
            <div className="lg:col-span-6">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-parchment px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-sindoor"
              >
                <span>Yuvakathakar • Bhagwat Vyaspeeth</span>
              </p>

              <h1
                id="katha-hero-heading"
                className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl"
              >
                Connecting Elders &amp; Youth to Shrimad Bhagwatam
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-umber md:text-lg">
                Rooted in the sacred Dwarkadhish parampara of{" "}
                <strong className="font-semibold text-ink">
                  {ACHARYA_PROFILE.lineage}
                </strong>
                , Pujya Shree Raghu Dada brings classical scripture alive with
                devotional warmth for elders and relatable dharma clarity for
                the next generation.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/contact?intent=katha"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sindoor px-6 py-3 text-sm font-semibold text-ivory shadow-sm transition-colors hover:bg-ink"
                >
                  <span>Request Katha Dates</span>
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

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-gold/25 pt-6 tabular-nums">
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
                  <p className="text-xs text-umber">Katha Discourses</p>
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
                      <span>Vyaspeeth Live</span>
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
                key={item.id}
                className="flex items-start gap-3.5 rounded-2xl border border-gold/30 bg-sandstone/55 p-5 transition-colors hover:border-gold/70 hover:bg-parchment/80"
              >
                {renderHighlightEmblem(item.id)}
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sindoor">
                    {item.eyebrow}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-ink">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-umber sm:text-sm">
                    {item.summary}
                  </p>
                </div>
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
