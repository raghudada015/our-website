"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { animate } from "animejs";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSafeReducedMotion } from "@/components/ui/MotionPrimitives";

export type EditorialBackgroundVariant =
  | "hero"
  | "kundli-services"
  | "sandstone-process"
  | "deep-legacy"
  | "temple-obsidian"
  | "temple-maroon"
  | "testimonials-quote"
  | "sandalwood-cta"
  | "editorial-ivory";

/**
 * Layer 1: Tactile handmade cotton-paper grain overlay across the viewport.
 * Tiled SVG <feTurbulence> pattern with deterministic useId() keeps SSR/client identical
 * while maintaining smooth scrolling performance.
 */
export function EditorialPaperGrain() {
  const uid = useId().replace(/:/g, "");
  const filterId = `paper-grain-filter-${uid}`;
  const patternId = `paper-grain-pattern-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-30 opacity-[0.035] mix-blend-multiply"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              seed="7"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <pattern
            id={patternId}
            width="180"
            height="180"
            patternUnits="userSpaceOnUse"
          >
            <rect width="180" height="180" filter={`url(#${filterId})`} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

/**
 * Gentle GSAP ScrollTrigger depth parallax container (~0.85x feel relative to scroll).
 * Respects OS prefers-reduced-motion cleanly.
 */
export function GsapDepthWatermark({
  children,
  className = "",
  travel = 36,
}: {
  children: ReactNode;
  className?: string;
  travel?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useSafeReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -travel },
        {
          y: travel,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [prefersReduced, travel]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Layer 2 + Layer 3 Swiss-Vedic Editorial Backdrop Wrapper.
 * Combines sunlit tonal vignettes with optional degree-tick editorial framing lines.
 */
export function EditorialBackground({
  variant = "editorial-ivory",
  showSwissGrid = false,
  ticks = ["0°", "30°", "60°", "90°"],
  backdropSlot,
  children,
  className = "",
}: {
  variant?: EditorialBackgroundVariant;
  showSwissGrid?: boolean;
  ticks?: readonly string[];
  backdropSlot?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const isDark =
    variant === "deep-legacy" ||
    variant === "temple-obsidian" ||
    variant === "temple-maroon";

  const surfaceStyles: Record<EditorialBackgroundVariant, string> = {
    hero: "bg-[#FAF6F0]",
    "kundli-services": "bg-[#FDFBF7]",
    "sandstone-process": "bg-[#F2E9DC]",
    "deep-legacy": "bg-[#281712] text-[#FAF6F0]",
    "temple-obsidian": "bg-[#1A120E] text-[#FAF6F0]",
    "temple-maroon": "bg-[#281712] text-[#FAF6F0]",
    "testimonials-quote": "bg-[#FAF6F0]",
    "sandalwood-cta": "bg-[#F2E9DC]/75",
    "editorial-ivory": "bg-[#FDFBF7]",
  };

  const vignetteStyle: Record<EditorialBackgroundVariant, string> = {
    hero: "radial-gradient(circle at 75% 32%, rgba(217, 179, 67, 0.18), rgba(250, 246, 240, 0) 60%), radial-gradient(ellipse 52% 46% at 10% 82%, var(--sindoor-glow, rgba(158, 59, 36, 0.1)), transparent 65%)",
    "kundli-services":
      "radial-gradient(ellipse 75% 50% at 50% 10%, rgba(217, 179, 67, 0.12), transparent 68%), linear-gradient(180deg, rgba(242, 233, 220, 0.34) 0%, rgba(253, 251, 247, 0) 32%)",
    "sandstone-process":
      "radial-gradient(ellipse 80% 60% at 50% 48%, rgba(250, 246, 240, 0.6), rgba(242, 233, 220, 0) 74%)",
    "deep-legacy":
      "radial-gradient(ellipse 62% 62% at 24% 44%, rgba(217, 179, 67, 0.18), rgba(40, 23, 18, 0) 68%), radial-gradient(circle at 82% 74%, rgba(158, 59, 36, 0.28), rgba(40, 23, 18, 0) 58%)",
    "temple-obsidian":
      "radial-gradient(ellipse 58% 54% at 78% 24%, rgba(217, 179, 67, 0.16), rgba(26, 18, 14, 0) 65%), radial-gradient(circle at 18% 76%, rgba(158, 59, 36, 0.24), rgba(26, 18, 14, 0) 62%)",
    "temple-maroon":
      "radial-gradient(ellipse 64% 58% at 50% 18%, rgba(217, 179, 67, 0.18), rgba(40, 23, 18, 0) 64%), radial-gradient(ellipse 55% 48% at 88% 82%, rgba(158, 116, 22, 0.16), transparent 65%)",
    "testimonials-quote":
      "radial-gradient(ellipse 70% 55% at 18% 20%, rgba(217, 179, 67, 0.13), transparent 65%), radial-gradient(ellipse 60% 50% at 85% 85%, var(--sindoor-glow, rgba(158, 59, 36, 0.08)), transparent 65%)",
    "sandalwood-cta":
      "radial-gradient(ellipse 72% 62% at 50% 40%, rgba(250, 246, 240, 0.72), rgba(242, 233, 220, 0) 72%)",
    "editorial-ivory":
      "radial-gradient(ellipse 68% 48% at 50% 0%, rgba(217, 179, 67, 0.12), transparent 65%)",
  };

  return (
    <div
      className={`relative overflow-hidden overflow-x-clip border-[var(--gold-hairline)] ${surfaceStyles[variant]} ${className}`}
      style={{
        boxShadow: isDark
          ? "inset 0 1px 0 rgba(197, 155, 39, 0.26), inset 0 -1px 0 rgba(197, 155, 39, 0.18)"
          : "inset 0 1px 0 rgba(197, 155, 39, 0.22), inset 0 -1px 0 rgba(197, 155, 39, 0.14)",
      }}
    >
      {/* Layer 2: Sunlit / Candlelight Radial Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: vignetteStyle[variant] }}
      />

      {/* Layer 3a: Architectural Framing Rails & Low-Opacity Panchang Degree Ticks */}
      {showSwissGrid ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div
            className="hidden h-full w-full border-x sm:block"
            style={{
              borderColor: isDark
                ? "rgba(197, 155, 39, 0.22)"
                : "rgba(197, 155, 39, 0.2)",
            }}
          />
          <div className="absolute inset-y-12 left-1 hidden flex-col justify-between xl:flex">
            {ticks.map((tick, dot) => (
              <div key={`l-tick-${tick}-${dot}`} className="flex items-center gap-1.5">
                <span
                  className="h-px w-3"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(229, 193, 88, 0.35)"
                      : "rgba(197, 155, 39, 0.38)",
                  }}
                />
                <span
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className={`text-[9px] font-semibold tracking-[0.14em] tabular-nums ${
                    isDark ? "text-[#E5C158]/40" : "text-[#9E3B24]/35"
                  }`}
                >
                  {tick}
                </span>
              </div>
            ))}
          </div>
          <div className="absolute inset-y-12 right-1 hidden flex-col justify-between xl:flex">
            {ticks.map((tick, dot) => (
              <div key={`r-tick-${tick}-${dot}`} className="flex items-center gap-1.5">
                <span
                  style={{ fontFamily: "var(--font-ceremonial)" }}
                  className={`text-[9px] font-semibold tracking-[0.14em] tabular-nums ${
                    isDark ? "text-[#E5C158]/40" : "text-[#9E3B24]/35"
                  }`}
                >
                  {tick}
                </span>
                <span
                  className="h-px w-3"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(229, 193, 88, 0.35)"
                      : "rgba(197, 155, 39, 0.38)",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Layer 3b: Section-Specific Architectural Vedic Geometry Watermark */}
      {backdropSlot ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {backdropSlot}
        </div>
      ) : null}

      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Hero Background Watermark: Large asymmetrical Surya Mandala / Nakshatra Wheel
 * rotating imperceptibly slowly (60s linear loop via Anime.js) with GSAP depth parallax.
 */
export function HeroSuryaMandalaLayer() {
  const wheelRef = useRef<SVGSVGElement>(null);
  const prefersReduced = useSafeReducedMotion();

  useEffect(() => {
    const node = wheelRef.current;
    if (!node || prefersReduced) return;

    const anim = animate(node, {
      rotate: 360,
      duration: 60000,
      ease: "linear",
      loop: true,
    });

    return () => {
      anim.pause();
    };
  }, [prefersReduced]);

  return (
    <GsapDepthWatermark
      travel={42}
      className="absolute -right-[22%] -top-[8%] h-[360px] w-[360px] opacity-[0.06] sm:-right-[12%] sm:-top-[6%] sm:h-[620px] sm:w-[620px] sm:opacity-[0.11] lg:-right-[10%] lg:-top-[5%] lg:h-[760px] lg:w-[760px]"
    >
      <svg
        ref={wheelRef}
        viewBox="0 0 600 600"
        fill="none"
        className="h-full w-full"
      >
        {/* Outer Nakshatra Ecliptic Ring */}
        <circle
          cx="300"
          cy="300"
          r="286"
          stroke="#C59B27"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
        <circle cx="300" cy="300" r="270" stroke="#C59B27" strokeWidth="1" />
        <circle cx="300" cy="300" r="232" stroke="#9E3B24" strokeWidth="0.9" />

        {/* 27 Nakshatra Sector Rays (~13.33deg rendered via integer multiples) */}
        {Array.from({ length: 24 }).map((_, i) => (
          <line
            key={`tick-${i}`}
            x1="300"
            y1="30"
            x2="300"
            y2={i % 2 === 0 ? "68" : "48"}
            transform={`rotate(${i * 15} 300 300)`}
            stroke={i % 2 === 0 ? "#C59B27" : "#9E3B24"}
            strokeWidth="1"
          />
        ))}

        {/* 12 Rashi Solar Spokes */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={`sp-${i}`}
            x1="300"
            y1="68"
            x2="300"
            y2="148"
            transform={`rotate(${i * 30} 300 300)`}
            stroke="#C59B27"
            strokeWidth="0.9"
          />
        ))}

        {/* Sacred Octagram (Ashtalakshmi Star of Harmony) */}
        <rect
          x="160"
          y="160"
          width="280"
          height="280"
          stroke="#C59B27"
          strokeWidth="0.9"
        />
        <rect
          x="160"
          y="160"
          width="280"
          height="280"
          transform="rotate(45 300 300)"
          stroke="#9E3B24"
          strokeWidth="0.9"
        />

        {/* Inner Lotus Petals around Solar Core */}
        <circle cx="300" cy="300" r="148" stroke="#C59B27" strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => (
          <path
            key={`p-${i}`}
            d="M300 152 C314 184 314 216 300 236 C286 216 286 184 300 152 Z"
            transform={`rotate(${i * 30} 300 300)`}
            stroke="#C59B27"
            strokeWidth="0.9"
          />
        ))}
        <circle cx="300" cy="300" r="54" stroke="#9E3B24" strokeWidth="1" />
        <circle cx="300" cy="300" r="12" stroke="#C59B27" strokeWidth="1" />
      </svg>
    </GsapDepthWatermark>
  );
}

/**
 * Services Section Backdrop: Oversized North Indian Diamond Janam Kundli Chart
 * gently moving on scroll behind the Bento Grid cards.
 */
export function NorthIndianKundliWatermark() {
  return (
    <GsapDepthWatermark
      travel={32}
      className="flex h-full w-full items-center justify-center opacity-[0.045] sm:opacity-[0.08]"
    >
      <svg
        viewBox="0 0 640 640"
        fill="none"
        className="h-[460px] w-[460px] sm:h-[620px] sm:w-[620px] lg:h-[760px] lg:w-[760px]"
      >
        {/* Outer Kundli Bhava Square */}
        <rect
          x="40"
          y="40"
          width="560"
          height="560"
          stroke="#C59B27"
          strokeWidth="1.2"
        />
        <rect
          x="52"
          y="52"
          width="536"
          height="536"
          stroke="#9E3B24"
          strokeWidth="0.8"
          strokeDasharray="6 6"
        />

        {/* Diagonal Ascendant Diagonals */}
        <line
          x1="40"
          y1="40"
          x2="600"
          y2="600"
          stroke="#C59B27"
          strokeWidth="1.1"
        />
        <line
          x1="600"
          y1="40"
          x2="40"
          y2="600"
          stroke="#C59B27"
          strokeWidth="1.1"
        />

        {/* Inner Inscribed Bhava Diamond */}
        <polygon
          points="320,40 600,320 320,600 40,320"
          stroke="#9E3B24"
          strokeWidth="1.2"
        />

        {/* Subtle Kendra Dots */}
        <circle cx="320" cy="180" r="3" fill="#C59B27" />
        <circle cx="460" cy="320" r="3" fill="#C59B27" />
        <circle cx="320" cy="460" r="3" fill="#C59B27" />
        <circle cx="180" cy="320" r="3" fill="#C59B27" />
        <circle cx="320" cy="320" r="24" stroke="#C59B27" strokeWidth="0.9" />
      </svg>
    </GsapDepthWatermark>
  );
}

/**
 * Oversized faint serif quotation marks watermark for Devotee Reflections section.
 */
export function EditorialQuotationWatermark() {
  return (
    <GsapDepthWatermark
      travel={26}
      className="mx-auto flex h-full max-w-7xl items-start justify-between px-4 pt-6 opacity-[0.045] sm:px-10 sm:opacity-[0.075]"
    >
      <svg viewBox="0 0 180 140" fill="none" className="h-28 w-36 sm:h-40 sm:w-52">
        <path
          d="M66 26C38 40 24 64 24 94C24 112 36 124 52 124C67 124 78 113 78 98C78 84 68 74 54 74C49 74 45 75 42 77C45 58 56 44 74 34L66 26ZM146 26C118 40 104 64 104 94C104 112 116 124 132 124C147 124 158 113 158 98C158 84 148 74 134 74C129 74 125 75 122 77C125 58 136 44 154 34L146 26Z"
          stroke="#9E3B24"
          strokeWidth="1.5"
        />
      </svg>
      <svg
        viewBox="0 0 180 140"
        fill="none"
        className="hidden h-36 w-44 rotate-180 self-end pb-4 sm:block"
      >
        <path
          d="M66 26C38 40 24 64 24 94C24 112 36 124 52 124C67 124 78 113 78 98C78 84 68 74 54 74C49 74 45 75 42 77C45 58 56 44 74 34L66 26ZM146 26C118 40 104 64 104 94C104 112 116 124 132 124C147 124 158 113 158 98C158 84 148 74 134 74C129 74 125 75 122 77C125 58 136 44 154 34L146 26Z"
          stroke="#C59B27"
          strokeWidth="1.5"
        />
      </svg>
    </GsapDepthWatermark>
  );
}

/**
 * Custom minimalist Temple Lotus / Celestial Horizon Divider flanked by fine gold hairlines.
 */
export function VedicLotusDivider({
  surfaceClassName = "bg-[#FAF6F0]",
  tone = "light",
}: {
  surfaceClassName?: string;
  tone?: "light" | "dark";
}) {
  const lineColor =
    tone === "dark" ? "rgba(197, 155, 39, 0.35)" : "rgba(197, 155, 39, 0.38)";
  const accentColor = tone === "dark" ? "#E5C158" : "#9E3B24";

  return (
    <div
      aria-hidden="true"
      className={`relative w-full py-1 ${surfaceClassName}`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <span className="h-px flex-1" style={{ backgroundColor: lineColor }} />
        <svg viewBox="0 0 88 26" fill="none" className="h-6 w-20 shrink-0">
          {/* Horizon Arc & Minimalist Temple Lotus */}
          <path
            d="M4 13H28M60 13H84"
            stroke="#C59B27"
            strokeWidth="1"
            opacity="0.7"
          />
          <path
            d="M44 3.5C47 8.5 47 13 44 16.5C41 13 41 8.5 44 3.5Z"
            stroke={accentColor}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M44 16.5C48.5 14 52 10.5 53.5 7.5C52 13 48.5 16.5 44 17.5C39.5 16.5 36 13 34.5 7.5C36 10.5 39.5 14 44 16.5Z"
            stroke="#C59B27"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="21" r="1.4" fill="#C59B27" />
        </svg>
        <span className="h-px flex-1" style={{ backgroundColor: lineColor }} />
      </div>
    </div>
  );
}

/**
 * Fine-line Antique Gold Temple Corner Ornaments for bordered invitation frames.
 */
export function TempleCornerOrnaments() {
  const cornerPaths = (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className="h-6 w-6 text-[#C59B27] sm:h-8 sm:w-8"
    >
      <path
        d="M2 24V6C2 3.8 3.8 2 6 2H24"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M7 20V8.5C7 7.7 7.7 7 8.5 7H20" stroke="#9E3B24" strokeWidth="1" opacity="0.65" />
      <circle cx="7" cy="7" r="1.8" fill="currentColor" />
    </svg>
  );

  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div className="absolute left-3 top-3">{cornerPaths}</div>
      <div className="absolute right-3 top-3 rotate-90">{cornerPaths}</div>
      <div className="absolute bottom-3 left-3 -rotate-90">{cornerPaths}</div>
      <div className="absolute bottom-3 right-3 rotate-180">{cornerPaths}</div>
    </div>
  );
}
