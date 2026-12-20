"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, svg } from "animejs";
import { TempleCornerOrnaments } from "@/components/ui/EditorialBackground";
import { useSafeReducedMotion } from "@/components/ui/MotionPrimitives";

type SelectionMode = "graha" | "bhava";

type GrahaId =
  | "surya"
  | "chandra"
  | "mangal"
  | "rahu"
  | "guru"
  | "shani"
  | "budh"
  | "ketu"
  | "shukra";

type BhavaNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

interface GrahaCircleNode {
  id: GrahaId;
  name: string;
  englishName: string;
  sanskrit: string;
  years: number;
  x: number;
  y: number;
  pointerAngle: number;
  theme: string;
  meaning: string;
  alignment: string;
  ctaHref: string;
  ctaLabel: string;
}

interface BhavaSquareNode {
  num: BhavaNumber;
  roman: string;
  name: string;
  sanskrit: string;
  focus: string;
  insight: string;
  polygonPoints: string;
  labelX: number;
  labelY: number;
  pointerAngle: number;
  isKendra: boolean;
  ctaHref: string;
  ctaLabel: string;
}

const GRAHA_NODES: readonly GrahaCircleNode[] = [
  {
    id: "surya",
    name: "Surya",
    englishName: "Sun",
    sanskrit: "सूर्य",
    years: 6,
    x: 210,
    y: 46,
    pointerAngle: 0,
    theme: "Soul, Authority & Vitality",
    meaning:
      "Illuminates self-respect, purposeful leadership, fatherly grace, and steady inner radiance.",
    alignment: "Morning Surya Arghya & truthful action",
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Check Dasha in Kundli",
  },
  {
    id: "chandra",
    name: "Chandra",
    englishName: "Moon",
    sanskrit: "चन्द्र",
    years: 10,
    x: 315.4,
    y: 84.4,
    pointerAngle: 40,
    theme: "Mind, Peace & Home",
    meaning:
      "Shapes emotional calm, nurturing family bonds, intuitive clarity, and restful sleep.",
    alignment: "Somvar prayer & gentle emotional steadiness",
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Check Dasha in Kundli",
  },
  {
    id: "mangal",
    name: "Mangal",
    englishName: "Mars",
    sanskrit: "मंगल",
    years: 7,
    x: 371.5,
    y: 181.5,
    pointerAngle: 80,
    theme: "Courage, Action & Property",
    meaning:
      "Awakens disciplined willpower, land and home foundations, physical stamina, and fearless resolve.",
    alignment: "Hanuman Vandana & channelled effort",
    ctaHref: "/book?service=home-commercial-vastu-shastra-consultation",
    ctaLabel: "Explore Vastu & Land",
  },
  {
    id: "rahu",
    name: "Rahu",
    englishName: "North Node",
    sanskrit: "राहु",
    years: 18,
    x: 352,
    y: 292,
    pointerAngle: 120,
    theme: "Ambition & Global Horizon",
    meaning:
      "Brings rapid shifts, overseas paths, innovation, and discernment between illusion and reality.",
    alignment: "Mindful breath, Durga Smaran & clarity",
    ctaHref: "/contact?intent=pooja&ritual=Videsh+Visa+Puja",
    ctaLabel: "Visa & Transit Guidance",
  },
  {
    id: "guru",
    name: "Guru",
    englishName: "Jupiter",
    sanskrit: "गुरु",
    years: 16,
    x: 266.1,
    y: 364.1,
    pointerAngle: 160,
    theme: "Wisdom, Dharma & Grace",
    meaning:
      "Expands higher knowledge, auspicious mentorship, children, and dharmic abundance without pride.",
    alignment: "Guruvar Satsang, charity & sacred study",
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Check Guru Dasha",
  },
  {
    id: "shani",
    name: "Shani",
    englishName: "Saturn",
    sanskrit: "शनि",
    years: 19,
    x: 153.9,
    y: 364.1,
    pointerAngle: 200,
    theme: "Karma, Patience & Mastery",
    meaning:
      "Refines character through steady responsibility so hard-earned progress stands unshaken over time.",
    alignment: "Gau Seva, humility & consistent duty",
    ctaHref: "/book?service=career-business-financial-muhurat",
    ctaLabel: "Career & Muhurat Reading",
  },
  {
    id: "budh",
    name: "Budh",
    englishName: "Mercury",
    sanskrit: "बुध",
    years: 17,
    x: 68,
    y: 292,
    pointerAngle: 240,
    theme: "Intellect, Speech & Trade",
    meaning:
      "Sharpens memory, articulated thought, fair commerce, and agile decision-making in work.",
    alignment: "Vishnu Sahasranama & mindful speech",
    ctaHref: "/book?service=career-business-financial-muhurat",
    ctaLabel: "Business Muhurat Slot",
  },
  {
    id: "ketu",
    name: "Ketu",
    englishName: "South Node",
    sanskrit: "केतु",
    years: 7,
    x: 48.5,
    y: 181.5,
    pointerAngle: 280,
    theme: "Intuition & Inner Stillness",
    meaning:
      "Deepens research, quiet detachment, meditation, and insight beyond surface noise.",
    alignment: "Ganesh Vandana & silent contemplation",
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Book Kundli Slot",
  },
  {
    id: "shukra",
    name: "Shukra",
    englishName: "Venus",
    sanskrit: "शुक्र",
    years: 20,
    x: 104.6,
    y: 84.4,
    pointerAngle: 320,
    theme: "Harmony, Marriage & Grace",
    meaning:
      "Cultivates marital warmth, creative refinement, heartfelt hospitality, and grateful prosperity.",
    alignment: "Shri Suktam & family harmony",
    ctaHref: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
    ctaLabel: "Marriage & Milan Slot",
  },
];

// Exact integer North Indian square geometry (square bounds: 126..294, center: 210,210)
const BHAVA_NODES: readonly BhavaSquareNode[] = [
  {
    num: 1,
    roman: "I",
    name: "Lagna",
    sanskrit: "तनु भाव",
    focus: "Self & Life Path",
    insight:
      "The Ascendant anchors personality, health, and overall Kundli strength across all Mahadashas.",
    polygonPoints: "210,126 252,168 210,210 168,168",
    labelX: 210,
    labelY: 168,
    pointerAngle: 0,
    isKendra: true,
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Book Kundli Slot",
  },
  {
    num: 2,
    roman: "II",
    name: "Dhana",
    sanskrit: "धन भाव",
    focus: "Family & Wealth",
    insight:
      "Governs accumulated savings, ancestral values, truthfulness in speech, and household nourishment.",
    polygonPoints: "126,126 210,126 168,168",
    labelX: 168,
    labelY: 144,
    pointerAngle: 330,
    isKendra: false,
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Book Kundli Slot",
  },
  {
    num: 3,
    roman: "III",
    name: "Sahaja",
    sanskrit: "सहज भाव",
    focus: "Courage & Effort",
    insight:
      "Reflects initiative, communication skills, siblings, and self-made courage in new beginnings.",
    polygonPoints: "126,126 168,168 126,210",
    labelX: 144,
    labelY: 168,
    pointerAngle: 300,
    isKendra: false,
    ctaHref: "/book?service=career-business-financial-muhurat",
    ctaLabel: "Career & Muhurat",
  },
  {
    num: 4,
    roman: "IV",
    name: "Sukha",
    sanskrit: "सुख भाव",
    focus: "Home & Vastu",
    insight:
      "Center of domestic peace, mother's blessings, property foundations, and zero-demolition Vastu balance.",
    polygonPoints: "168,168 210,210 168,252 126,210",
    labelX: 168,
    labelY: 210,
    pointerAngle: 270,
    isKendra: true,
    ctaHref: "/book?service=home-commercial-vastu-shastra-consultation",
    ctaLabel: "Book Vastu Slot",
  },
  {
    num: 5,
    roman: "V",
    name: "Putra",
    sanskrit: "पुत्र भाव",
    focus: "Intellect & Children",
    insight:
      "Illuminates higher learning, creative wisdom, mantra sadhana, and children's well-being.",
    polygonPoints: "126,210 168,252 126,294",
    labelX: 144,
    labelY: 252,
    pointerAngle: 240,
    isKendra: false,
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Education & Chart",
  },
  {
    num: 6,
    roman: "VI",
    name: "Ari",
    sanskrit: "रिपु भाव",
    focus: "Health & Service",
    insight:
      "Addresses daily discipline, overcoming obstacles calmly, debt resolution, and Sattvik balance.",
    polygonPoints: "168,252 210,294 126,294",
    labelX: 168,
    labelY: 276,
    pointerAngle: 210,
    isKendra: false,
    ctaHref: "/contact?intent=pooja&ritual=Grah+Shanti+Yagna",
    ctaLabel: "Shanti Yagna Inquiry",
  },
  {
    num: 7,
    roman: "VII",
    name: "Vivah",
    sanskrit: "कलत्र भाव",
    focus: "Marriage & Partner",
    insight:
      "Guides Kundli Milan compatibility, Navamsha harmony, long-term trust, and auspicious Vivah Muhurat.",
    polygonPoints: "210,210 252,252 210,294 168,252",
    labelX: 210,
    labelY: 252,
    pointerAngle: 180,
    isKendra: true,
    ctaHref: "/book?service=marriage-compatibility-kundli-milan-vivah-muhurat",
    ctaLabel: "Book Milan Slot",
  },
  {
    num: 8,
    roman: "VIII",
    name: "Ayur",
    sanskrit: "आयु भाव",
    focus: "Depth & Resilience",
    insight:
      "Reveals hidden turning points, longevity research, inner transformation, and protective grace.",
    polygonPoints: "252,252 294,294 210,294",
    labelX: 252,
    labelY: 276,
    pointerAngle: 150,
    isKendra: false,
    ctaHref: "/contact?intent=pooja&ritual=Rudra+Yagna",
    ctaLabel: "Rudra Puja Inquiry",
  },
  {
    num: 9,
    roman: "IX",
    name: "Bhagya",
    sanskrit: "भाग्य भाव",
    focus: "Dharma & Fortune",
    insight:
      "Seat of righteous luck, spiritual lineage, pilgrimages, blessings of elders, and long journeys.",
    polygonPoints: "294,210 294,294 252,252",
    labelX: 276,
    labelY: 252,
    pointerAngle: 120,
    isKendra: false,
    ctaHref: "/book?service=complete-janma-kundli-life-guidance",
    ctaLabel: "Bhagya & Chart",
  },
  {
    num: 10,
    roman: "X",
    name: "Karma",
    sanskrit: "कर्म भाव",
    focus: "Career & Business",
    insight:
      "Steers profession, public reputation, showroom/factory prosperity, and Shubh Muhurat timing.",
    polygonPoints: "252,168 294,210 252,252 210,210",
    labelX: 252,
    labelY: 210,
    pointerAngle: 90,
    isKendra: true,
    ctaHref: "/book?service=career-business-financial-muhurat",
    ctaLabel: "Book Business Slot",
  },
  {
    num: 11,
    roman: "XI",
    name: "Labha",
    sanskrit: "लाभ भाव",
    focus: "Gains & Network",
    insight:
      "Marks fruits of honest labor, supportive community circles, and fulfillment of heartfelt sankalps.",
    polygonPoints: "294,126 294,210 252,168",
    labelX: 276,
    labelY: 168,
    pointerAngle: 60,
    isKendra: false,
    ctaHref: "/book?service=career-business-financial-muhurat",
    ctaLabel: "Business Muhurat",
  },
  {
    num: 12,
    roman: "XII",
    name: "Vyaya",
    sanskrit: "व्यय भाव",
    focus: "Abroad & Moksha",
    insight:
      "Connects foreign residence, Videsh Visa blessings, charitable giving, and peaceful spiritual rest.",
    polygonPoints: "210,126 294,126 252,168",
    labelX: 252,
    labelY: 144,
    pointerAngle: 30,
    isKendra: false,
    ctaHref: "/contact?intent=pooja&ritual=Videsh+Visa+Puja",
    ctaLabel: "Videsh Visa Puja",
  },
];

const NAKSHATRA_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

/**
 * Interactive Vedic Jyotish Astrolabe combining:
 * - Outer Circle: All 9 Navagrahas in the 120-Year Vimshottari Mahadasha cycle
 * - Inner Square: All 12 Houses (Bhavas I–XII) in traditional North Indian Kundli geometry
 */
export function VedicAstrologyMandala() {
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("graha");
  const [selectedGrahaId, setSelectedGrahaId] = useState<GrahaId>("surya");
  const [selectedBhavaNum, setSelectedBhavaNum] = useState<BhavaNumber>(1);

  const outerWheelRef = useRef<SVGGElement>(null);
  const pointerRingRef = useRef<SVGGElement>(null);
  const activeHouseRef = useRef<SVGPolygonElement>(null);
  const insightCardRef = useRef<HTMLDivElement>(null);
  const currentDialAngleRef = useRef<number>(0);
  const hasInteractedRef = useRef<boolean>(false);
  const kundliContainerRef = useRef<SVGSVGElement>(null);
  const kundliRectRef = useRef<SVGRectElement>(null);
  const kundliDiamondRef = useRef<SVGPolygonElement>(null);
  const prefersReduced = useSafeReducedMotion();

  const activeGraha =
    GRAHA_NODES.find((g) => g.id === selectedGrahaId) ?? GRAHA_NODES[0];
  const activeBhava =
    BHAVA_NODES.find((b) => b.num === selectedBhavaNum) ?? BHAVA_NODES[0];

  const targetPointerAngle =
    selectionMode === "graha"
      ? activeGraha.pointerAngle
      : activeBhava.pointerAngle;

  const selectGraha = (id: GrahaId) => {
    hasInteractedRef.current = true;
    setSelectionMode("graha");
    setSelectedGrahaId(id);
  };

  const selectBhava = (num: BhavaNumber) => {
    hasInteractedRef.current = true;
    setSelectionMode("bhava");
    setSelectedBhavaNum(num);
  };

  useEffect(() => {
    const wheel = outerWheelRef.current;
    if (!wheel || prefersReduced) return;

    const anim = animate(wheel, {
      rotate: 360,
      duration: 96000,
      ease: "linear",
      loop: true,
    });

    return () => {
      anim.pause();
    };
  }, [prefersReduced]);

  useEffect(() => {
    const ring = pointerRingRef.current;
    const houseHighlight = activeHouseRef.current;
    const insight = insightCardRef.current;

    const current = currentDialAngleRef.current;
    const shortestDelta =
      ((targetPointerAngle - (current % 360) + 540) % 360) - 180;
    const nextAngle = current + shortestDelta;
    currentDialAngleRef.current = nextAngle;

    if (!hasInteractedRef.current) return;

    if (prefersReduced) {
      if (ring) ring.style.transform = `rotate(${nextAngle}deg)`;
      return;
    }

    if (ring) {
      animate(ring, {
        rotate: nextAngle,
        duration: 580,
        ease: "outCubic",
      });
    }

    if (houseHighlight && selectionMode === "bhava") {
      animate(houseHighlight, {
        opacity: [0.3, 1],
        duration: 420,
        ease: "outQuad",
      });
    }

    if (insight) {
      animate(insight, {
        y: [6, 0],
        opacity: [0.45, 1],
        duration: 280,
        ease: "outQuad",
      });
    }
  }, [prefersReduced, selectionMode, selectedGrahaId, selectedBhavaNum, targetPointerAngle]);

  useEffect(() => {
    const container = kundliContainerRef.current;
    const rectEl = kundliRectRef.current;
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
            duration: 1400,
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
      {/* Subtle Golden Halo Behind Astrolabe Plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, rgba(229, 193, 88, 0.22) 0%, rgba(158, 59, 36, 0.12) 52%, transparent 75%)",
        }}
      />

      <div className="gold-shimmer-border relative rounded-3xl border border-[#C59B27]/55 bg-[#281712]/95 p-3 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.72)] sm:p-4">
        <div className="relative rounded-2xl border border-[#C59B27]/40 bg-[#1A120E]/95 p-4 sm:p-5">
          <TempleCornerOrnaments />

          {/* Header Micro-Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C59B27]/25 pb-3">
            <div>
              <span className="font-ceremonial-eyebrow block text-[10px] font-bold text-[#F0D278] sm:text-[11px]">
                Interactive Jyotish Astrolabe
              </span>
              <span className="text-[11px] text-[#D8CBB8]">
                Circle: 9 Grahas (120-Yr Dasha) • Square: 12 Houses
              </span>
            </div>
            <span className="rounded-full border border-[#C59B27]/45 bg-[#281712] px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF6F0]/90">
              {selectionMode === "graha"
                ? `${activeGraha.name} • ${activeGraha.years}y Dasha`
                : `House ${activeBhava.roman} • ${activeBhava.name}`}
            </span>
          </div>

          {/* Interactive Dual SVG: 9 Planets on Outer Circle + 12 Houses in Inner Square */}
          <div className="mx-auto my-3 max-w-[385px]">
            <svg
              ref={kundliContainerRef}
              viewBox="0 0 420 420"
              fill="none"
              role="img"
              aria-label="Interactive Astrolabe showing all 9 Navagraha planets arranged in a circle around all 12 North Indian Kundli houses in a square"
              className="h-auto w-full select-none"
            >
              <defs>
                <radialGradient id="jyotishPlateGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#C59B27" stopOpacity="0.42" />
                  <stop offset="65%" stopColor="#9E3B24" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#1A120E" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle
                cx="210"
                cy="210"
                r="175"
                fill="url(#jyotishPlateGlow)"
                opacity="0.35"
              />

              {/* Slow-Rotating Degree Ticks Outer Backdrop */}
              <g
                ref={outerWheelRef}
                style={{ transformOrigin: "210px 210px" }}
              >
                <circle
                  cx="210"
                  cy="210"
                  r="198"
                  stroke="#C59B27"
                  strokeWidth="0.9"
                  strokeDasharray="3 6"
                  opacity="0.52"
                />
                {NAKSHATRA_TICKS.map((deg) => (
                  <line
                    key={`nak-${deg}`}
                    x1="210"
                    y1="12"
                    x2="210"
                    y2={deg % 30 === 0 ? "22" : "18"}
                    transform={`rotate(${deg} 210 210)`}
                    stroke="#F0D278"
                    strokeWidth={deg % 30 === 0 ? "1.1" : "0.7"}
                    opacity={deg % 30 === 0 ? "0.65" : "0.35"}
                  />
                ))}
              </g>

              {/* Orbit Circle Connecting All 9 Planets */}
              <circle
                cx="210"
                cy="210"
                r="164"
                stroke="#C59B27"
                strokeWidth="1.2"
                strokeDasharray="6 6"
                opacity="0.65"
              />

              {/* Rotating Selector Pointer Arc (Tracks Selected Planet or House) */}
              <g
                ref={pointerRingRef}
                style={{ transformOrigin: "210px 210px" }}
              >
                <line
                  x1="210"
                  y1="126"
                  x2="210"
                  y2="72"
                  stroke="#F0D278"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  opacity="0.7"
                />
                <polygon
                  points="210,16 216,28 204,28"
                  fill="#F0D278"
                  stroke="#9E3B24"
                  strokeWidth="0.9"
                />
              </g>

              {/* Inner Square Housing All 12 North Indian Kundli Houses */}
              <rect
                ref={kundliRectRef}
                x="126"
                y="126"
                width="168"
                height="168"
                stroke="#F0D278"
                strokeWidth="1.5"
                fill="#160E0A"
                fillOpacity="0.94"
              />

              {/* All 12 Interactive Houses Inside the Square */}
              {BHAVA_NODES.map((house) => {
                const isSelected =
                  selectionMode === "bhava" && selectedBhavaNum === house.num;
                return (
                  <g
                    key={`bhava-${house.num}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`House ${house.roman}: ${house.name} (${house.focus})`}
                    aria-pressed={isSelected}
                    onClick={() => selectBhava(house.num)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectBhava(house.num);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <polygon
                      points={house.polygonPoints}
                      fill={
                        isSelected
                          ? "#D9B343"
                          : house.isKendra
                            ? "#9E3B24"
                            : "#C59B27"
                      }
                      fillOpacity={
                        isSelected ? "0.34" : house.isKendra ? "0.1" : "0.03"
                      }
                      stroke="#C59B27"
                      strokeWidth="0.85"
                      strokeOpacity={isSelected ? "1" : "0.45"}
                      className="transition-all duration-150 hover:fill-opacity-25"
                    />
                    <text
                      x={house.labelX}
                      y={house.labelY + 3.5}
                      textAnchor="middle"
                      fill={
                        isSelected
                          ? "#FAF6F0"
                          : house.isKendra
                            ? "#F0D278"
                            : "#D2C1A8"
                      }
                      fontSize={house.isKendra ? "11.5" : "9.5"}
                      fontWeight={isSelected || house.isKendra ? "700" : "600"}
                      style={{ fontFamily: "var(--font-ceremonial)" }}
                    >
                      {house.roman}
                    </text>
                  </g>
                );
              })}

              {/* Inscribed Kendra Diamond Lines */}
              <polygon
                ref={kundliDiamondRef}
                points="210,126 294,210 210,294 126,210"
                stroke="#9E3B24"
                strokeWidth="1.25"
                pointerEvents="none"
              />

              {/* Highlight Border on Active House in Square */}
              {selectionMode === "bhava" ? (
                <polygon
                  ref={activeHouseRef}
                  points={activeBhava.polygonPoints}
                  fill="none"
                  stroke="#F0D278"
                  strokeWidth="2.2"
                  pointerEvents="none"
                />
              ) : null}

              {/* Center Brahma Bindu */}
              <circle
                cx="210"
                cy="210"
                r="5.5"
                fill="#1A120E"
                stroke="#F0D278"
                strokeWidth="1.4"
                pointerEvents="none"
              />
              <circle
                cx="210"
                cy="210"
                r="2"
                fill="#F0D278"
                pointerEvents="none"
              />

              {/* All 9 Navagraha Planets Arranged Around the Outer Circle */}
              {GRAHA_NODES.map((graha) => {
                const isSelected =
                  selectionMode === "graha" && selectedGrahaId === graha.id;
                return (
                  <g
                    key={graha.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${graha.name} (${graha.englishName}) • ${graha.years}-Year Mahadasha`}
                    aria-pressed={isSelected}
                    onClick={() => selectGraha(graha.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectGraha(graha.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    {isSelected ? (
                      <circle
                        cx={graha.x}
                        cy={graha.y}
                        r="24.5"
                        fill="#F0D278"
                        fillOpacity="0.16"
                        stroke="#F0D278"
                        strokeWidth="1"
                        strokeOpacity="0.7"
                      />
                    ) : null}
                    <circle
                      cx={graha.x}
                      cy={graha.y}
                      r="20.5"
                      fill={isSelected ? "#9E3B24" : "#241510"}
                      stroke={isSelected ? "#F0D278" : "#C59B27"}
                      strokeWidth={isSelected ? "2" : "1.1"}
                      strokeOpacity={isSelected ? "1" : "0.65"}
                    />
                    <text
                      x={graha.x}
                      y={graha.y - 1.5}
                      textAnchor="middle"
                      fill={isSelected ? "#FAF6F0" : "#F0D278"}
                      fontSize="8.3"
                      fontWeight="700"
                    >
                      {graha.name}
                    </text>
                    <text
                      x={graha.x}
                      y={graha.y + 8.5}
                      textAnchor="middle"
                      fill={isSelected ? "#F0D278" : "#D2C1A8"}
                      fontSize="7.4"
                      fontWeight="600"
                    >
                      {graha.years}y
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* 120-Year Vimshottari Mahadasha Proportional Timing Bar */}
          <div className="mb-3">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] text-[#D8CBB8]">
              <span className="font-semibold text-[#F0D278]">
                120-Year Vimshottari Cycle
              </span>
              <span>Select Circle (Planets) or Square (Houses)</span>
            </div>
            <div
              aria-label="Proportional 120-year planetary Mahadasha ribbon"
              className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-[#120A07] p-0.5 ring-1 ring-[#C59B27]/30"
            >
              {GRAHA_NODES.map((graha) => {
                const active =
                  selectionMode === "graha" && selectedGrahaId === graha.id;
                return (
                  <button
                    key={graha.id}
                    type="button"
                    onClick={() => selectGraha(graha.id)}
                    title={`${graha.name} (${graha.years} Years)`}
                    aria-label={`${graha.name} (${graha.years} Years)`}
                    style={{ flexGrow: graha.years }}
                    className={`h-full cursor-pointer rounded-full transition-colors ${
                      active
                        ? "bg-gradient-to-r from-[#F0D278] to-[#C59B27]"
                        : "bg-[#3A231B] hover:bg-[#9E3B24]/70"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Mode Toggle + Quick Accessible Selector Strip */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectionMode("graha")}
              aria-pressed={selectionMode === "graha"}
              className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectionMode === "graha"
                  ? "border-[#F0D278] bg-[#9E3B24]/70 text-[#FAF6F0]"
                  : "border-[#C59B27]/25 bg-[#120A07]/60 text-[#D8CBB8] hover:border-[#C59B27]/55"
              }`}
            >
              9 Planets (Circle)
            </button>
            <button
              type="button"
              onClick={() => setSelectionMode("bhava")}
              aria-pressed={selectionMode === "bhava"}
              className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectionMode === "bhava"
                  ? "border-[#F0D278] bg-[#9E3B24]/70 text-[#FAF6F0]"
                  : "border-[#C59B27]/25 bg-[#120A07]/60 text-[#D8CBB8] hover:border-[#C59B27]/55"
              }`}
            >
              12 Houses (Square)
            </button>
          </div>

          {selectionMode === "graha" ? (
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {GRAHA_NODES.map((graha) => {
                const isSelected = selectedGrahaId === graha.id;
                return (
                  <button
                    key={graha.id}
                    type="button"
                    onClick={() => selectGraha(graha.id)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] cursor-pointer rounded-lg border px-2 py-1 text-center text-[11px] font-semibold transition-all ${
                      isSelected
                        ? "border-[#F0D278] bg-[#C59B27]/25 text-[#FAF6F0]"
                        : "border-[#C59B27]/20 bg-[#281712]/70 text-[#D8CBB8] hover:border-[#C59B27]/55"
                    }`}
                  >
                    {graha.name}{" "}
                    <span className="tabular-nums text-[#F0D278]">
                      {graha.years}y
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-4 md:grid-cols-6">
              {BHAVA_NODES.map((house) => {
                const isSelected = selectedBhavaNum === house.num;
                return (
                  <button
                    key={house.num}
                    type="button"
                    onClick={() => selectBhava(house.num)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] cursor-pointer rounded-lg border px-2 py-1 text-center text-[11px] font-semibold transition-all ${
                      isSelected
                        ? "border-[#F0D278] bg-[#C59B27]/25 text-[#FAF6F0]"
                        : "border-[#C59B27]/20 bg-[#281712]/70 text-[#D8CBB8] hover:border-[#C59B27]/55"
                    }`}
                  >
                    <span className="font-ceremonial-eyebrow text-[#F0D278]">
                      {house.roman}
                    </span>{" "}
                    <span className="truncate text-[10px]">{house.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Synchronized Detail Card (Updates Automatically From Circle or Square Selection) */}
          <div
            ref={insightCardRef}
            className="mt-3.5 rounded-xl border border-[#C59B27]/40 bg-[#281712]/90 p-3.5 sm:p-4"
          >
            {selectionMode === "graha" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <p className="font-display text-lg font-semibold text-[#FAF6F0]">
                      {activeGraha.name} ({activeGraha.englishName}) Mahadasha
                    </p>
                    <p className="text-[11px] font-medium text-[#F0D278]">
                      <span lang="sa">{activeGraha.sanskrit}</span> •{" "}
                      {activeGraha.years}-Year Cycle • {activeGraha.theme}
                    </p>
                  </div>
                  <Link
                    href={activeGraha.ctaHref}
                    className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-4 py-1.5 text-xs font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#F0D278] hover:bg-[#822E1A] sm:w-auto"
                  >
                    <span>{activeGraha.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E8DCCB]/95 sm:text-[13px]">
                  {activeGraha.meaning}
                </p>
                <p className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-[#C59B27]/25 bg-[#1A120E] px-2.5 py-1 text-[11px] text-[#D8CBB8]">
                  <span className="font-semibold text-[#F0D278]">
                    Sattvik Alignment:
                  </span>
                  <span>{activeGraha.alignment}</span>
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <p className="font-display text-lg font-semibold text-[#FAF6F0]">
                      House {activeBhava.roman}. {activeBhava.name} Bhava
                    </p>
                    <p className="text-[11px] font-medium text-[#F0D278]">
                      <span lang="sa">{activeBhava.sanskrit}</span> •{" "}
                      {activeBhava.focus}
                    </p>
                  </div>
                  <Link
                    href={activeBhava.ctaHref}
                    className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#F0D278]/75 bg-[#9E3B24] px-4 py-1.5 text-xs font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#F0D278] hover:bg-[#822E1A] sm:w-auto"
                  >
                    <span>{activeBhava.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E8DCCB]/95 sm:text-[13px]">
                  {activeBhava.insight}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
