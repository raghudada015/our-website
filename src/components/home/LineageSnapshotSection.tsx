"use client";

import Link from "next/link";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  GsapParallaxFrame,
  Reveal,
  SacredMandalaBackdrop,
} from "@/components/ui/MotionPrimitives";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { VedicAstrologyMandala } from "./VedicAstrologyMandala";

const JYOTISH_FOUNDATIONS: ReadonlyArray<{
  numeral: string;
  title: string;
  description: string;
}> = [
  {
    numeral: "01",
    title: "The 12 Houses (Square Kundli)",
    description:
      "Your birth square divides life into 12 sacred Bhavas — illuminating Self (I), Home & Vastu (IV), Marriage (VII), and Career (X).",
  },
  {
    numeral: "02",
    title: "The 9 Grahas (120-Year Circle)",
    description:
      "Through Vimshottari Mahadasha, Surya through Shukra take turns guiding each season so action aligns with cosmic timing.",
  },
  {
    numeral: "03",
    title: "Foresight Without Fear",
    description:
      "Planetary transits invite calm discipline, Sattvik worship, and Muhurat awareness — never anxiety or costly superstition.",
  },
];

export function LineageSnapshotSection() {
  return (
    <section aria-labelledby="lineage-snapshot-heading">
      <EditorialBackground
        variant="deep-legacy"
        showSwissGrid
        backdropSlot={
          <div className="absolute -right-24 top-1/2 h-[460px] w-[460px] -translate-y-1/2 opacity-[0.09] sm:h-[580px] sm:w-[580px]">
            <SacredMandalaBackdrop className="h-full w-full" />
          </div>
        }
        className="border-y border-[#C59B27]/35 py-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Column: Pull-Quote + Editorial Guide About Vedic Astrology */}
            <Reveal delay={0.06} className="lg:col-span-6">
              <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                Jyotish Shastra • The Science of Light
              </p>

              {/* Dramatic Pull-Quote */}
              <blockquote
                id="lineage-snapshot-heading"
                className="mt-3 font-display text-3xl font-semibold italic leading-[1.16] tracking-tight text-[#FAF6F0] sm:text-4xl lg:text-[2.5rem]"
              >
                &ldquo;Astrology is not fear &mdash; it is foresight, dharma,
                and timing.&rdquo;
              </blockquote>

              {/* Editorial Explanation About Jyotish */}
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#E7DDCF]/90 sm:text-base">
                <p>
                  In Vedic tradition,{" "}
                  <span className="font-semibold text-[#F0D278]">
                    Jyotish Shastra
                  </span>{" "}
                  means <em>&ldquo;The Science of Light.&rdquo;</em> Rather than
                  treating your future as rigid fatalism, a traditional{" "}
                  <span className="font-semibold text-[#FAF6F0]">
                    Janma Kundli
                  </span>{" "}
                  illuminates the interplay between the{" "}
                  <strong className="font-semibold text-[#FAF6F0]">
                    12 Houses in your birth square
                  </strong>{" "}
                  and the{" "}
                  <strong className="font-semibold text-[#FAF6F0]">
                    9 Navagrahas moving across your 120-year Dasha circle
                  </strong>
                  .
                </p>
                <p>
                  By understanding which house or planetary chapter is active,
                  families can choose wiser career Muhurats, build serene Vastu
                  spaces, nurture harmonious marriage bonds, and walk ahead with
                  humility and clarity.
                </p>
              </div>

              {/* 3 Concise Jyotish Principles (Desktop & Tablet Only) */}
              <div className="mt-6 hidden space-y-3 border-t border-[#C59B27]/25 pt-5 md:block">
                {JYOTISH_FOUNDATIONS.map((item) => (
                  <div
                    key={item.numeral}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#C59B27]/25 bg-[#1A120E]/65 px-4 py-3.5"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C59B27]/55 bg-[#281712] font-ceremonial-eyebrow text-[11px] font-bold text-[#F0D278]">
                      {item.numeral}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-[#FAF6F0] sm:text-lg">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#D8CBB8] sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Signature (Desktop/Tablet) & Action Row */}
              <div className="mt-5 flex flex-col gap-4 md:mt-6 md:flex-row md:items-center md:justify-between md:border-t md:border-[#C59B27]/30 md:pt-5">
                <div className="hidden items-center gap-3 md:flex">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 34"
                    fill="none"
                    className="h-7 w-24 text-[#F0D278]"
                  >
                    <path
                      d="M6 24C18 10 28 8 34 18C39 26 48 10 58 14C66 17 72 23 82 14C90 7 102 15 114 19"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M14 29H96"
                      stroke="#C59B27"
                      strokeWidth="1"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                  </svg>
                  <span className="font-serif text-sm font-semibold italic text-[#FAF6F0]">
                    {ACHARYA_PROFILE.name}
                  </span>
                </div>

                <Link
                  href="/book?service=complete-janma-kundli-life-guidance"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#C59B27]/75 bg-transparent px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-all hover:border-[#F0D278] hover:bg-[#C59B27]/15"
                >
                  <span>Book Personal Kundli</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>

            {/* Right Column: Interactive 4-Kendra Astrolabe */}
            <div className="lg:col-span-6">
              <GsapParallaxFrame yOffset={-12}>
                <VedicAstrologyMandala />
              </GsapParallaxFrame>
            </div>
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
