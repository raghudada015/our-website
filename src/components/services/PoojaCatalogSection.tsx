"use client";

import Link from "next/link";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { SacredRitualEmblem } from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import {
  ACHARYA_PROFILE,
  SACRED_PUJAS_PATHS_LIST,
  SACRED_YAGNAS_LIST,
} from "@/lib/mockData";
import { mergeInquiryCatalogWithServices } from "@/lib/serviceHelpers";

export type PoojaSectionFilter = "all" | "yagnas" | "pujas";

const YAGNA_BLESSING_TAGS: Record<string, string> = {
  "yagna-grah-shanti": "Planets & Family Peace",
  "yagna-vastu-shanti": "Home & Land Harmony",
  "yagna-navchandi": "Ninefold Devi Shakti Grace",
  "yagna-ganesh": "Obstacle-Free Auspicious Starts",
  "yagna-vishnu": "Sattvik Abundance & Prosperity",
  "yagna-rudra": "Shiva Abhishek & Wellbeing",
  "yagna-laghurudra": "Elevenfold Rudri Healing Chant",
  "yagna-satchandi": "Supreme Devi Shakti Protection",
};

const PUJA_BLESSING_TAGS: Record<string, string> = {
  "puja-home": "Calm Griha Pujan Blessings",
  "puja-office": "Workspace Clarity & Growth",
  "puja-showroom": "Auspicious Showroom Opening",
  "puja-factory": "Industrial & Machinery Protection",
  "puja-festival": "Navratri & Diwali Vidhi",
  "path-durga-saptashati": "Complete Devi Chandi Parayan",
  "path-sunderkand": "Devotional Hanuman Bhakti Path",
  "puja-vaidik-marriage": "Sacred Saptapadi Vivah Sanskar",
  "puja-videsh-visa": "Smooth Foreign Journey Sankalp",
};

export function PoojaCatalogSection({
  sectionFilter = "all",
}: {
  sectionFilter?: PoojaSectionFilter;
}) {
  const { services } = useAppStore();
  const merged = mergeInquiryCatalogWithServices({
    services,
    yagnasSeed: SACRED_YAGNAS_LIST,
    pujasSeed: SACRED_PUJAS_PATHS_LIST,
  });
  const liveYagnas = merged.yagnas;
  const livePujasPaths = merged.pujasPaths;
  const showYagnas = sectionFilter === "all" || sectionFilter === "yagnas";
  const showPujas = sectionFilter === "all" || sectionFilter === "pujas";

  return (
    <div className="flex flex-col">
      {/* Block A: 8 Sacred Yagnas */}
      {showYagnas ? (
        <section
          id="yagnas"
          aria-labelledby="yagnas-catalog-heading"
          className="scroll-mt-32"
        >
          <EditorialBackground
            variant="sandstone-process"
            showSwissGrid
            className="border-b border-[#C59B27]/30 py-12 md:py-16"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {/* Visual Dark-Gold Header */}
              <div className="temple-card-dark gold-shimmer-border rounded-3xl p-6 sm:p-8">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                      Block A • {liveYagnas.length} Sacred Yagnas (यज्ञ विधी)
                    </p>
                    <h2
                      id="yagnas-catalog-heading"
                      className="mt-2 font-display text-3xl font-semibold leading-tight text-[#FAF6F0] md:text-4xl"
                    >
                      {liveYagnas.length} Scriptural Vedic Yagnas
                    </h2>
                    <p className="mt-1.5 text-sm text-[#D8CBB8]">
                      No rigid online pricing — Muhurat, Samagri &amp; Dakshina
                      coordinated personally with our Desk.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0D278]/50 bg-[#120A07]/85 px-3.5 py-2 text-xs font-semibold text-[#F0D278]">
                      Connect for Muhurat &amp; Dakshina
                    </span>
                    <a
                      href={ACHARYA_PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                    >
                      <SocialBrandIcon
                        platform="whatsapp"
                        className="h-4 w-4 shrink-0"
                      />
                      <span>WhatsApp Desk</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Live Yagna Illustrated Cards (grid-cols-2 md:grid-cols-4) */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-4">
                {liveYagnas.map((item) => {
                  const blessingTag =
                    YAGNA_BLESSING_TAGS[item.id] ?? item.subtitle;
                  const inquiryHref = `/contact?intent=pooja&ritual=${encodeURIComponent(
                    item.title
                  )}`;

                  return (
                    <article
                      key={item.id}
                      className="temple-card-ivory gold-shimmer-border group flex flex-col justify-between rounded-2xl p-3 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] sm:p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/50 bg-[#FAF6F0] p-1 sm:h-12 sm:w-12">
                            <SacredRitualEmblem
                              iconKey={item.iconKey}
                              className="h-full w-full"
                            />
                          </span>
                          <span className="font-ceremonial-eyebrow text-[8.5px] font-bold text-[#9E3B24] sm:text-[9px]">
                            Yagna Vidhi
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-base font-semibold leading-snug text-[#1E1B18] sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug text-[#5C534A] sm:text-xs">
                          {blessingTag}
                        </p>
                        <span className="mt-2.5 inline-flex items-center rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-2 py-0.5 text-[9.5px] font-semibold text-[#9E3B24] sm:px-2.5 sm:text-[10px]">
                          Connect for Muhurat
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2 border-t border-[#E2D6C5] pt-3">
                        <Link
                          href={inquiryHref}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-full bg-[#9E3B24] px-3 py-1.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                        >
                          <span>Inquire</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </EditorialBackground>
        </section>
      ) : null}

      {/* Block B: 9 Sacred Pujas, Paths & Events */}
      {showPujas ? (
        <section
          id="pujas"
          aria-labelledby="pujas-catalog-heading"
          className="scroll-mt-32"
        >
          <span id="pooja-epooja" className="sr-only" />
          <EditorialBackground
            variant="editorial-ivory"
            showSwissGrid
            className="py-12 md:py-16"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {/* Warm Visual Header + Real Altar Photography */}
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
                    Block B • {livePujasPaths.length} Sacred Pujas, Paths &amp;
                    Events
                  </p>
                  <h2
                    id="pujas-catalog-heading"
                    className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
                  >
                    Home, Business, Path, E-Pooja &amp; Visa Vidhis
                  </h2>
                  <p className="mt-2 text-sm text-[#5C534A] sm:text-base">
                    On-site across India or Live Video Sankalp from our altar
                    worldwide — finalized via desk call.
                  </p>

                  {/* Compact Live NRI Video Sankalp Strip */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C59B27]/50 bg-[#1A120E] px-4 py-3 text-[#FAF6F0] shadow-[var(--shadow-subtle)]">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex h-2.5 w-2.5 rounded-full bg-[#F0D278]"
                      />
                      <span className="text-xs font-semibold sm:text-sm">
                        Live NRI Video Sankalp Available Worldwide
                      </span>
                    </div>
                    <Link
                      href="/contact?intent=e-pooja"
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-3.5 py-1 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
                    >
                      <span>Plan E-Pooja</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <EditorialPhotoFrame
                    src={MEDIA_ASSETS.galleryVedicPooja.src}
                    alt={MEDIA_ASSETS.galleryVedicPooja.alt}
                    aspect={MEDIA_ASSETS.galleryVedicPooja.aspect}
                    variant="framed"
                    eyebrow={MEDIA_ASSETS.galleryVedicPooja.eyebrow}
                    fallbackTitle={MEDIA_ASSETS.galleryVedicPooja.fallbackTitle}
                    fallbackSubtitle={
                      MEDIA_ASSETS.galleryVedicPooja.fallbackSubtitle
                    }
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              </div>

              {/* Live Pujas, Paths & Live NRI E-Pooja Gallery (grid-cols-2 md:grid-cols-3) */}
              <div className="mt-8 grid grid-cols-2 gap-3.5 md:grid-cols-3">
                {livePujasPaths.map((item) => {
                  const isVisaSpecial = item.slug === "videsh-visa-puja";
                  const blessingTag =
                    PUJA_BLESSING_TAGS[item.id] ?? item.subtitle;
                  const inquiryHref = `/contact?intent=pooja&ritual=${encodeURIComponent(
                    item.title
                  )}`;

                  return (
                    <article
                      key={item.id}
                      className={`group flex flex-col justify-between rounded-2xl p-3 transition-all hover:-translate-y-0.5 sm:p-5 ${
                        isVisaSpecial
                          ? "temple-card-dark gold-shimmer-border"
                          : "temple-card-ivory gold-shimmer-border hover:shadow-[var(--shadow-card)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border p-1 sm:h-12 sm:w-12 ${
                              isVisaSpecial
                                ? "border-[#F0D278]/55 bg-[#281712]"
                                : "border-[#C59B27]/50 bg-[#FAF6F0]"
                            }`}
                          >
                            <SacredRitualEmblem
                              iconKey={item.iconKey}
                              className="h-full w-full"
                            />
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[8.5px] font-semibold sm:text-[10px] ${
                              isVisaSpecial
                                ? "border border-[#F0D278]/65 bg-[#9E3B24] text-[#FAF6F0]"
                                : "border border-[#C59B27]/45 bg-[#FAF6F0] text-[#9E3B24]"
                            }`}
                          >
                            {isVisaSpecial ? "NRI Sankalp" : "On Call"}
                          </span>
                        </div>

                        <h3
                          className={`mt-3 font-display text-base font-semibold leading-snug sm:text-xl ${
                            isVisaSpecial ? "text-[#FAF6F0]" : "text-[#1E1B18]"
                          }`}
                        >
                          {item.title}
                        </h3>
                        <p
                          className={`mt-1 line-clamp-2 text-[11px] font-medium leading-snug sm:text-xs ${
                            isVisaSpecial ? "text-[#E8C973]" : "text-[#5C534A]"
                          }`}
                        >
                          {blessingTag}
                        </p>
                        <span
                          className={`mt-2.5 inline-flex items-center rounded-full px-2 py-0.5 text-[9.5px] font-semibold sm:px-2.5 sm:text-[10px] ${
                            isVisaSpecial
                              ? "border border-[#F0D278]/50 bg-[#120A07]/75 text-[#F0D278]"
                              : "border border-[#C59B27]/45 bg-[#FAF6F0] text-[#9E3B24]"
                          }`}
                        >
                          Connect for Muhurat
                        </span>
                      </div>

                      <div
                        className={`mt-3.5 flex items-center gap-2 border-t pt-3 ${
                          isVisaSpecial
                            ? "border-[#C59B27]/25"
                            : "border-[#E2D6C5]"
                        }`}
                      >
                        <Link
                          href={inquiryHref}
                          className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isVisaSpecial
                              ? "border border-[#F0D278]/75 bg-[#FAF6F0] text-[#1A120E] hover:bg-[#F0D278]"
                              : "bg-[#9E3B24] text-[#FAF6F0] hover:bg-[#822E1A]"
                          }`}
                        >
                          <span>Inquire</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </EditorialBackground>
        </section>
      ) : null}
    </div>
  );
}
