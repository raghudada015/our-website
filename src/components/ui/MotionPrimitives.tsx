
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";
import { animate, svg } from "animejs";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useScroll,
  useSpring,
} from "motion/react";

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => { };
  }
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Hydration-safe reduced-motion hook: guarantees SSR & client hydration match
 * (both receive false from getServerSnapshot) before syncing OS preference.
 */
export function useSafeReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
}

/**
 * Top hairline Sindoor-to-Gold scroll indicator driven by Motion.
 */
export function ScrollProgressAura() {
  const prefersReduced = useSafeReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className={`no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#9E3B24] via-[#C59B27] to-[#9E3B24] transition-opacity duration-200 ${prefersReduced ? "opacity-0" : "opacity-100"
        }`}
    />
  );
}

/**
 * Dignified Motion viewport fade-up (once: true), keeping identical SSR/client DOM.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 16,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const prefersReduced = useSafeReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { duration: 0.65, delay, ease: EASE_EDITORIAL }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * React Bits style masked line-by-line editorial reveal for headings.
 */
export function MaskedLineReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useSafeReducedMotion();

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={prefersReduced ? false : { y: "105%", opacity: 0.2 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.72, delay, ease: EASE_EDITORIAL }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Editorial Bento / Card container with subtle Motion spring elevation
 * and delicate warm-gold cursor sheen (zero gimmicky 3D tilt).
 */
export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(197, 155, 39, 0.12)",
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useSafeReducedMotion();

  const handleMouseMove = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }, []);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={`group/spot relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Anime.js slow-rotating fine-line SVG Vedic geometric mandala watermark.
 * Uses integer SVG rotate transforms so SSR and client match byte-for-byte.
 */
export function SacredMandalaBackdrop({
  className = "",
}: {
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const prefersReduced = useSafeReducedMotion();

  useEffect(() => {
    const node = svgRef.current;
    if (!node || prefersReduced) return;

    const anim = animate(node, {
      rotate: 360,
      duration: 110000,
      ease: "linear",
      loop: true,
    });

    return () => {
      anim.pause();
    };
  }, [prefersReduced]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      className={className}
    >
      <circle
        cx="200"
        cy="200"
        r="190"
        stroke="#C59B27"
        strokeWidth="0.9"
        strokeDasharray="4 6"
        opacity="0.5"
      />
      <circle
        cx="200"
        cy="200"
        r="168"
        stroke="#9E3B24"
        strokeWidth="0.8"
        opacity="0.22"
      />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="200"
          y1="10"
          x2="200"
          y2="32"
          transform={`rotate(${i * 30} 200 200)`}
          stroke="#C59B27"
          strokeWidth="1"
          opacity="0.55"
        />
      ))}
      <rect
        x="85"
        y="85"
        width="230"
        height="230"
        stroke="#C59B27"
        strokeWidth="0.8"
        opacity="0.32"
      />
      <rect
        x="85"
        y="85"
        width="230"
        height="230"
        transform="rotate(45 200 200)"
        stroke="#9E3B24"
        strokeWidth="0.8"
        opacity="0.24"
      />
      <circle
        cx="200"
        cy="200"
        r="112"
        stroke="#C59B27"
        strokeWidth="0.9"
        opacity="0.38"
      />
      {Array.from({ length: 8 }).map((_, i) => (
        <path
          key={i}
          d="M200 92 C214 118 214 140 200 156 C186 140 186 118 200 92 Z"
          transform={`rotate(${i * 45} 200 200)`}
          stroke="#C59B27"
          strokeWidth="0.8"
          fill="#C59B27"
          fillOpacity="0.04"
        />
      ))}
    </svg>
  );
}

/**
 * Anime.js createDrawable SVG connector line that draws itself smoothly on scroll.
 */
export function DrawableConnectorSvg({
  className = "",
}: {
  className?: string;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const containerRef = useRef<SVGSVGElement>(null);
  const prefersReduced = useSafeReducedMotion();

  useEffect(() => {
    const pathEl = pathRef.current;
    const containerEl = containerRef.current;
    if (!pathEl || !containerEl || prefersReduced) return;

    let hasPlayed = false;
    const drawables = svg.createDrawable(pathEl);
    drawables.forEach((d) => {
      d.setAttribute("stroke-dashoffset", "100%");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        if (hasPlayed) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          hasPlayed = true;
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

    observer.observe(containerEl);
    return () => observer.disconnect();
  }, [prefersReduced]);

  return (
    <svg
      ref={containerRef}
      aria-hidden="true"
      viewBox="0 0 900 32"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        ref={pathRef}
        d="M 40 16 C 180 4, 290 28, 450 16 C 610 4, 720 28, 860 16"
        stroke="#C59B27"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/**
 * GSAP ScrollTrigger gentle vertical parallax wrapper for staggered editorial photography.
 */
export function GsapParallaxFrame({
  children,
  className = "",
  yOffset = 28,
}: {
  children: ReactNode;
  className?: string;
  yOffset?: number;
}) {
  const targetRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useSafeReducedMotion();

  useEffect(() => {
    const el = targetRef.current;
    if (!el || prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -yOffset },
        {
          y: yOffset,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, targetRef);

    return () => ctx.revert();
  }, [prefersReduced, yOffset]);

  return (
    <div ref={targetRef} className={className}>
      {children}
    </div>
  );
}

/**
 * Z-Axis Scroll-Open Stage powered by GSAP ScrollTrigger.
 * Gently opens each section forward along the Z-axis (scale + perspective tilt + rise)
 * as the visitor scrolls down, locking crisp at 1.0 before center reading view.
 * Renders plain semantic HTML on SSR so hydration never diverges.
 */
export function ScrollOpenStage({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useSafeReducedMotion();

  useEffect(() => {
    const trigger = triggerRef.current;
    const stage = stageRef.current;
    if (!trigger || !stage || prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        {
          scale: 0.94,
          y: 36,
          rotateX: 4,
          opacity: 0.72,
          transformPerspective: 1200,
          transformOrigin: "center top",
        },
        {
          scale: 1,
          y: 0,
          rotateX: 0,
          opacity: 1,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger,
            start: "top 95%",
            end: "top 58%",
            scrub: 0.65,
          },
        }
      );
    }, triggerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div ref={triggerRef} className={`overflow-x-clip ${className}`}>
      <div ref={stageRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
