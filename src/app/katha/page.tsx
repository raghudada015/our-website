import type { Metadata } from "next";
import Link from "next/link";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import {
  EditorialBackground,
  EditorialPaperGrain,
} from "@/components/ui/EditorialBackground";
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
    eyebrow: "Complete Saptah",
    title: "7-Day Bhagwat Saptah",
    summary: "Daily Vyaspeeth narration, Pothi Yatra, Govardhan Leela & Rukmini Vivah.",
  },
  {
    id: "series",
    eyebrow: "Focused Parayan",
    title: "3–5 Day Ram / Shiv Katha",
    summary: "Multi-day Ram Katha, Shiv Mahapuran & Nani Bai Ro Mayro discourses.",
  },
  {
    id: "nri",
    eyebrow: "Global Samaj",
    title: "Overseas NRI Satsang Tours",
    summary: "Bilingual Bhajan Sandhya & dharma evenings across USA, UK, Canada & UAE.",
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
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-[#FAF6F0]">
      <EditorialPaperGrain />

      {/* Vyaspeeth Editorial Hero */}
      <section aria-labelledby="katha-hero-heading">
        <EditorialBackground
          variant="hero"
          showSwissGrid
          className="border-b border-[#C59B27]/30 pt-10 pb-12 md:pt-16 md:pb-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Copy Column */}
              <div className="lg:col-span-6">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/45 bg-[#F2E9DC] px-3.5 py-1 font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                  Yuvakathakar • Bhagwat Vyaspeeth
                </p>

                <h1
                  id="katha-hero-heading"
                  className="text-sacred-gradient mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl"
                >
                  Connecting Elders &amp; Youth to Shrimad Bhagwatam
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C534A] sm:text-base">
                  Rooted in the Dwarkadhish parampara of{" "}
                  <strong className="font-semibold text-[#1E1B18]">
                    {ACHARYA_PROFILE.lineage}
                  </strong>
                  — classical narration for families and communities worldwide.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/contact?intent=katha"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#9E3B24] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
                  >
                    <span>Request Katha Dates</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/media"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-6 py-3 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#9E3B24]"
                  >
                    <span>Watch Katha Clips</span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>

                <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#C59B27]/25 pt-5 tabular-sacred">
                  <div>
                    <p className="font-display text-2xl font-bold text-[#1E1B18]">
                      7-Day
                    </p>
                    <p className="text-xs text-[#5C534A]">Bhagwat Saptah</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-[#1E1B18]">
                      315+
                    </p>
                    <p className="text-xs text-[#5C534A]">Katha Discourses</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-[#1E1B18]">
                      3 Languages
                    </p>
                    <p className="text-xs text-[#5C534A]">GUJ • HIN • EN</p>
                  </div>
                </div>
              </div>

              {/* Right Visual Showcase Column */}
              <div className="lg:col-span-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-7">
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
                      priority
                      sizes="(max-width: 1024px) 100vw, 35vw"
                    />
                  </div>
                  <div className="flex flex-col justify-between gap-4 sm:col-span-5">
                    <EditorialPhotoFrame
                      src={MEDIA_ASSETS.aboutPortrait.src}
                      alt={MEDIA_ASSETS.aboutPortrait.alt}
                      aspect="4/3"
                      variant="framed"
                      eyebrow={MEDIA_ASSETS.aboutPortrait.eyebrow}
                      fallbackTitle={MEDIA_ASSETS.aboutPortrait.fallbackTitle}
                      fallbackSubtitle={
                        MEDIA_ASSETS.aboutPortrait.fallbackSubtitle
                      }
                      sizes="(max-width: 1024px) 100vw, 22vw"
                    />
                    <a
                      href={ACHARYA_PROFILE.socials.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="temple-card-dark flex flex-col justify-between rounded-2xl p-4 transition-colors hover:border-[#F0D278]"
                    >
                      <span className="inline-flex items-center gap-2 font-ceremonial-eyebrow text-[10px] font-bold text-[#F0D278]">
                        <SocialBrandIcon
                          platform="youtube"
                          className="h-4 w-4"
                        />
                        <span>Vyaspeeth Live</span>
                      </span>
                      <span className="mt-2 font-display text-lg font-semibold text-[#FAF6F0]">
                        {ACHARYA_PROFILE.socials.youtubeHandle}
                      </span>
                      <span className="mt-0.5 text-xs text-[#D8CBB8]">
                        Watch Saptah Streams ↗
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Scannable Visual Katha Highlights */}
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {KATHA_HIGHLIGHTS.map((item) => (
                <div
                  key={item.id}
                  className="temple-card-ivory gold-shimmer-border flex items-start gap-3.5 rounded-2xl p-5"
                >
                  {renderHighlightEmblem(item.id)}
                  <div className="min-w-0">
                    <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                      {item.eyebrow}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[#1E1B18]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-snug text-[#5C534A] sm:text-sm">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </EditorialBackground>
      </section>

      {/* Monumental Vyaspeeth Showcase & Upcoming Kathas */}
      <BhagwatKathaSection />
    </main>
  );
}
