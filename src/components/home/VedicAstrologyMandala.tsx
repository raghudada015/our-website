"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, svg } from "animejs";
import { TempleCornerOrnaments } from "@/components/ui/EditorialBackground";
import { useSafeReducedMotion } from "@/components/ui/MotionPrimitives";

type KendraId = "lagna" | "sukha" | "vivah" | "karma";

interface KendraSpec {
  id: KendraId;
  roman: string;
  title: string;
  sanskrit: string;
  subtitle: string;
  insight: string;
  ctaHref: string;
  ctaLabel: string;
  polygonPoints: string;
  labelX: number;
  labelY: number;
}

const KENDRA_HOUSES: readonly KendraSpec[] = [
  {
    id: "lagna",
    roman: "I",
    title: "Lagna • Self & Purpose",
    sanskrit: "तनु भाव",
    subtitle: "Janma Kundli & Mahadasha",
    insight:
      "Illuminates your Lagna, Moon Nakshatra, and planetary Dasha cycles with calm Sattvik timing.",
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Book Kundli Reading",
    polygonPoints: "210,118 256,164 210,210 164,164",
    labelX: 210,
    labelY: 164,
  },
  {
    id: "sukha",
    roman: "IV",
    title: "Sukha • Home & Vastu",
    sanskrit: "सुख भाव",
    subtitle: "Peace & Spatial Harmony",
    insight:
      "Aligns directional elements of your residence or plot without structural demolition or fear.",
    ctaHref: "/book?service=home-commercial-vastu-shastra-consultation",
    ctaLabel: "Explore Vastu Consult",
    polygonPoints: "164,164 210,210 164,256 118,210",
    labelX: 164,
    labelY: 210,
  },
  {
    id: "vivah",
    roman: "VII",
    title: "Vivah • Partnership",
    sanskrit: "कलत्र भाव",
    subtitle: "Kundli Milan & Muhurat",
    insight:
      "Examines Ashtakoot Guna Milan, Navamsha strength, and harmonious Vivah Muhurat windows.",
    ctaHref: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
    ctaLabel: "Check Marriage Milan",
    polygonPoints: "210,210 256,256 210,302 164,256",
    labelX: 210,
    labelY: 256,
  },
  {
    id: "karma",
    roman: "X",
    title: "Karma • Dharma & Work",
    sanskrit: "कर्म भाव",
    subtitle: "Vocation, Hastrekha & Yagya",
    insight:
      "Supports career transitions, business ventures, and palm-mount alignment toward dharmic growth.",
    ctaHref: "/book?service=palmistry-hastrekha-consultation",
    ctaLabel: "Book Guidance Slot",
    polygonPoints: "256,164 302,210 256,256 210,210",
    labelX: 256,
    labelY: 210,
  },
];

const KENDRA_ANGLES: Record<KendraId, number> = {
  lagna: 0,
  karma: 90,
  vivah: 180,
  sukha: 270,
};

const RASHI_SPOKES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const NAKSHATRA_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

/**
 * Interactive Museum-Style Vedic Jyotish Astrolabe & North Indian Lagna Chart.
 * Built strictly with deterministic integer SVG geometry for hydration safety,
 * with Anime.js animations on the Rashi degree dial and active Kendra diamond.
 */
export function VedicAstrologyMandala() {
  const [selectedId, setSelectedId] = useState<KendraId>("lagna");
  const outerWheelRef = useRef<SVGGElement>(null);
  const rashiRingRef = useRef<SVGGElement>(null);
  const activeDiamondRef = useRef<SVGPolygonElement>(null);
  const insightCardRef = useRef<HTMLDivElement>(null);
  const currentDialAngleRef = useRef<number>(0);
  const hasInteractedRef = useRef<boolean>(false);
  const kundliContainerRef = useRef<SVGSVGElement>(null);
  const kundliLineRef = useRef<SVGRectElement>(null);
  const kundliDiamondRef = useRef<SVGPolygonElement>(null);
  const prefersReduced = useSafeReducedMotion();

  const activeKendra =
    KENDRA_HOUSES.find((k) => k.id === selectedId) ?? KENDRA_HOUSES[0];

  const handleSelectKendra = (nextId: KendraId) => {
    hasInteractedRef.current = true;
    setSelectedId(nextId);
  };

  useEffect(() => {
    const wheel = outerWheelRef.current;
    if (!wheel || prefersReduced) return;

    const anim = animate(wheel, {
      rotate: 360,
      duration: 90000,
      ease: "linear",
      loop: true,
    });

    return () => {
      anim.pause();
    };
  }, [prefersReduced]);

  useEffect(() => {
    const ring = rashiRingRef.current;
    const diamond = activeDiamondRef.current;
    const insight = insightCardRef.current;

    const targetMod = KENDRA_ANGLES[selectedId];
    const current = currentDialAngleRef.current;
    const shortestDelta = ((targetMod - (current % 360) + 540) % 360) - 180;
    const nextAngle = current + shortestDelta;
    currentDialAngleRef.current = nextAngle;

    if (!hasInteractedRef.current) {
      return;
    }

    if (prefersReduced) {
      if (ring) {
        ring.style.transform = `rotate(${nextAngle}deg)`;
      }
      return;
    }

    if (ring) {
      animate(ring, {
        rotate: nextAngle,
        duration: 640,
        ease: "outCubic",
      });
    }

    if (diamond) {
      animate(diamond, {
        scale: [0.9, 1],
        opacity: [0.3, 1],
        duration: 420,
        ease: "outBack(1.35)",
      });
    }

    if (insight && hasInteractedRef.current) {
      animate(insight, {
        y: [6, 0],
        opacity: [0.45, 1],
        duration: 300,
        ease: "outQuad",
      });
    }
  }, [prefersReduced, selectedId]);

  useEffect(() => {
    const container = kundliContainerRef.current;
    const rectEl = kundliLineRef.current;
    const diamondEl = kundliDiamondRef.current;
    if (!container || !rectEl || !diamondEl || prefersReduced) return;

    let played = false;
    const drawables = svg.createDrawable([rectEl, diamondEl]);
    drawables.forEach((d) => {
      d.setAttribute("stroke-dashoffset", "100%");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        if (played) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          played = true;
          animate(drawables, {
            draw: "0 1",
            duration: 1500,
            ease: "inOutQuad",
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [prefersReduced]);

  return (
    <div className="relative mx-auto max-w-xl">
      {/* Subtle Golden Candlelight Radial Halo behind Plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, rgba(229, 193, 88, 0.22) 0%, rgba(158, 59, 36, 0.1) 50%, transparent 75%)",
        }}
      />

      {/* Double-Bordered Museum Plate */}
      <div className="relative rounded-3xl border border-[#C59B27]/55 bg-[#2B1913]/95 p-3 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.68)] sm:p-4">
        <div className="relative rounded-2xl border border-[#C59B27]/40 bg-[#1B100C]/95 p-4 sm:p-6">
          <TempleCornerOrnaments />

          {/* Header Micro-Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C59B27]/25 pb-3">
            <span
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5C158] sm:text-[11px]"
            >
              Jyotish Kendra Instrument
            </span>
            <span className="rounded-full border border-[#C59B27]/40 bg-[#2E1C16] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#FAF6F0]/90">
              Click Any Kendra
            </span>
          </div>

          {/* Interactive SVG Astrolabe + North Indian Kundli Chart */}
          <div className="mx-auto my-3 max-w-[340px]">
            <svg
              ref={kundliContainerRef}
              viewBox="0 0 420 420"
              fill="none"
              role="img"
              aria-label="Interactive Vedic Astrology Rashi Wheel and North Indian Janam Kundli Kendra chart"
              className="h-auto w-full select-none"
            >
              {/* Subtle Ambient Center Glow */}
              <circle
                cx="210"
                cy="210"
                r="175"
                fill="url(#jyotishPlateGlow)"
                opacity="0.35"
              />
              <defs>
                <radialGradient id="jyotishPlateGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#C59B27" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="#9E3B24" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#1B100C" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Rotating Outer Nakshatra & 12 Rashi Wheel */}
              <g
                ref={outerWheelRef}
                style={{ transformOrigin: "210px 210px" }}
              >
                <circle
                  cx="210"
                  cy="210"
                  r="194"
                  stroke="#C59B27"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                  opacity="0.6"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="180"
                  stroke="#C59B27"
                  strokeWidth="0.9"
                  opacity="0.45"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="146"
                  stroke="#9E3B24"
                  strokeWidth="1"
                  opacity="0.55"
                />

                {NAKSHATRA_TICKS.map((deg) => (
                  <line
                    key={`nak-${deg}`}
                    x1="210"
                    y1="16"
                    x2="210"
                    y2={deg % 30 === 0 ? "30" : "24"}
                    transform={`rotate(${deg} 210 210)`}
                    stroke="#E5C158"
                    strokeWidth={deg % 30 === 0 ? "1.2" : "0.8"}
                    opacity={deg % 30 === 0 ? "0.75" : "0.45"}
                  />
                ))}

                {RASHI_SPOKES.map((deg) => (
                  <line
                    key={`spoke-${deg}`}
                    x1="210"
                    y1="30"
                    x2="210"
                    y2="64"
                    transform={`rotate(${deg} 210 210)`}
                    stroke="#C59B27"
                    strokeWidth="0.9"
                    opacity="0.55"
                  />
                ))}
              </g>

              {/* Interactive Rotating Rashi Degree Selector Ring (snaps to active Kendra) */}
              <g
                ref={rashiRingRef}
                style={{ transformOrigin: "210px 210px" }}
              >
                <circle
                  cx="210"
                  cy="210"
                  r="163"
                  stroke="#E5C158"
                  strokeWidth="1.25"
                  strokeDasharray="10 12"
                  opacity="0.72"
                />
                {/* Cardinal Quadrant Pointer Arc facing active Kendra */}
                <path
                  d="M 166 53 A 163 163 0 0 1 254 53"
                  stroke="#9E3B24"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 182 49 A 163 163 0 0 1 238 49"
                  stroke="#E5C158"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <polygon
                  points="210,36 216,49 204,49"
                  fill="#E5C158"
                  stroke="#9E3B24"
                  strokeWidth="1"
                />
                <circle cx="210" cy="64" r="3" fill="#E5C158" />
              </g>

              {/* Outer Kundli Frame (Anchored Stationary) */}
              <rect
                ref={kundliLineRef}
                x="118"
                y="118"
                width="184"
                height="184"
                stroke="#E5C158"
                strokeWidth="1.5"
                fill="#1E120D"
                fillOpacity="0.88"
              />

              {/* Diagonal Bhava Lines */}
              <line
                x1="118"
                y1="118"
                x2="302"
                y2="302"
                stroke="#C59B27"
                strokeWidth="1.1"
                opacity="0.65"
              />
              <line
                x1="302"
                y1="118"
                x2="118"
                y2="302"
                stroke="#C59B27"
                strokeWidth="1.1"
                opacity="0.65"
              />

              {/* Inscribed North Indian Kendra Diamond */}
              <polygon
                ref={kundliDiamondRef}
                points="210,118 302,210 210,302 118,210"
                stroke="#9E3B24"
                strokeWidth="1.4"
              />

              {/* Interactive 4 Kendra House Polygons (I, IV, VII, X) */}
              {KENDRA_HOUSES.map((kendra) => {
                const isSelected = kendra.id === selectedId;
                return (
                  <g
                    key={kendra.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${kendra.roman} ${kendra.title}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectKendra(kendra.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectKendra(kendra.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <polygon
                      points={kendra.polygonPoints}
                      fill={isSelected ? "#C59B27" : "#9E3B24"}
                      fillOpacity={isSelected ? "0.24" : "0.06"}
                      stroke={isSelected ? "#E5C158" : "#C59B27"}
                      strokeWidth={isSelected ? "1.6" : "0.9"}
                      strokeOpacity={isSelected ? "0.95" : "0.45"}
                      className="transition-colors duration-200 hover:fill-opacity-20"
                    />
                    <text
                      x={kendra.labelX}
                      y={kendra.labelY + 5}
                      textAnchor="middle"
                      fill={isSelected ? "#FAF6F0" : "#E5C158"}
                      fontSize="13"
                      fontWeight="700"
                      style={{ fontFamily: "var(--font-ceremonial)" }}
                    >
                      {kendra.roman}
                    </text>
                  </g>
                );
              })}

              {/* Anime.js Highlighted Active Kendra Diamond Pulse */}
              <polygon
                ref={activeDiamondRef}
                points={activeKendra.polygonPoints}
                fill="none"
                stroke="#E5C158"
                strokeWidth="2.4"
                style={{
                  transformOrigin: `${activeKendra.labelX}px ${activeKendra.labelY}px`,
                }}
                pointerEvents="none"
              />

              {/* Center Brahma / Surya Bindu */}
              <circle
                cx="210"
                cy="210"
                r="6"
                fill="#1B100C"
                stroke="#E5C158"
                strokeWidth="1.4"
              />
              <circle cx="210" cy="210" r="2.2" fill="#E5C158" />
            </svg>
          </div>

          {/* Interactive Kendra Selector Pills */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {KENDRA_HOUSES.map((kendra) => {
              const isSelected = kendra.id === selectedId;
              return (
                <button
                  key={kendra.id}
                  type="button"
                  onClick={() => handleSelectKendra(kendra.id)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-xl border px-2 py-2 text-center transition-all ${
                    isSelected
                      ? "border-[#E5C158] bg-[#C59B27]/20 text-[#FAF6F0]"
                      : "border-[#C59B27]/25 bg-[#2A1912]/80 text-[#D8CBB8] hover:border-[#C59B27]/60 hover:text-[#FAF6F0]"
                  }`}
                >
                  <span
                    style={{ fontFamily: "var(--font-ceremonial)" }}
                    className="block text-xs font-bold text-[#E5C158]"
                  >
                    {kendra.roman}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] font-medium sm:text-[11px]">
                    {kendra.title.split("•")[0].trim()}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active House Jyotish Insight Readout */}
          <div
            ref={insightCardRef}
            className="mt-4 rounded-xl border border-[#C59B27]/35 bg-[#2A1912]/90 p-3.5 sm:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-lg font-semibold text-[#FAF6F0]">
                  {activeKendra.title}
                </p>
                <p className="text-[11px] font-medium text-[#E5C158]">
                  {activeKendra.subtitle} •{" "}
                  <span lang="sa">{activeKendra.sanskrit}</span>
                </p>
              </div>
              <Link
                href={activeKendra.ctaHref}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full border border-[#C59B27]/60 bg-[#FAF6F0] px-3.5 py-1 text-xs font-semibold text-[#261712] transition-colors hover:border-[#E5C158] hover:bg-[#EFE5D6]"
              >
                <span>{activeKendra.ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#E8DCCB]/90">
              {activeKendra.insight}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
