
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";
import { animate, svg } from "animejs";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
} from "motion/react";

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeMediaQuery(query: string, callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => { };
  }
  const mql = window.matchMedia(query);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getMediaQuerySnapshot(query: string, fallback = false): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return fallback;
  }
  return window.matchMedia(query).matches;
}

/**
 * Hydration-safe reduced-motion hook: guarantees SSR & client hydration match
 * (both receive false from getServerSnapshot) before syncing OS preference.
 */
export function useSafeReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery(REDUCED_MOTION_QUERY, cb),
    () => getMediaQuerySnapshot(REDUCED_MOTION_QUERY, false),
    () => false
  );
}

/**
 * Hydration-safe pointer capability hook: returns true strictly on desktop/trackpad
 * devices supporting true hover + fine pointers (`(hover: hover) and (pointer: fine)`).
 * Returns false on SSR and on touch screens (`(hover: none)`).
 */
export function useCanHoverFine(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery(FINE_HOVER_QUERY, cb),
    () => getMediaQuerySnapshot(FINE_HOVER_QUERY, false),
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
 * Dignified Motion viewport fade-up (once: true), animating strictly transform
 * (translateY) and opacity while keeping identical SSR/client DOM.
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
      viewport={{ once: true, amount: "some" }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { duration: 0.6, delay, ease: EASE_EDITORIAL }
      }
      className={`transform-gpu ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Spring-animated shared-layout tab pill powered by Motion layoutId.
 * Provides silky app-like tab transitions while respecting prefers-reduced-motion.
 */
export function SacredTabPill({
  layoutId,
  isActive,
  onClick,
  children,
  role = "tab",
  className = "",
  activeBgClassName = "border border-[#C59B27]/50 bg-[#9E3B24] shadow-[var(--shadow-subtle)]",
  inactiveClassName = "border border-[#C59B27]/35 bg-[#FAF6F0]/85 text-[#1E1B18] hover:border-[#C59B27] hover:bg-[#FDFBF7]",
  activeTextClassName = "text-[#FAF6F0]",
  radiusClassName = "rounded-full",
}: {
  layoutId: string;
  isActive: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: "tab" | "button";
  className?: string;
  activeBgClassName?: string;
  inactiveClassName?: string;
  activeTextClassName?: string;
  radiusClassName?: string;
}) {
  const prefersReduced = useSafeReducedMotion();

  return (
    <button
      type="button"
      role={role}
      aria-selected={role === "tab" ? isActive : undefined}
      aria-pressed={role === "button" ? isActive : undefined}
      onClick={onClick}
      className={`relative inline-flex cursor-pointer items-center justify-center whitespace-nowrap transition-colors ${radiusClassName} ${isActive ? activeTextClassName : inactiveClassName
        } ${className}`}
    >
      {isActive ? (
        <motion.span
          layoutId={prefersReduced ? undefined : layoutId}
          aria-hidden="true"
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 380, damping: 32 }
          }
          className={`pointer-events-none absolute inset-0 transform-gpu ${radiusClassName} ${activeBgClassName}`}
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {children}
      </span>
    </button>
  );
}

/**
 * Lightweight rAF-throttled scroll tracker for mobile horizontal snap carousels.
 */
export function useSnapCarousel(itemCount: number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const rafRef = useRef<number | null>(null);

  const onScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || itemCount <= 1) return;
      const firstChild = track.firstElementChild as HTMLElement | null;
      if (!firstChild) return;
      const gap = parseFloat(window.getComputedStyle(track).columnGap || "16") || 16;
      const stepWidth = firstChild.offsetWidth + gap;
      if (stepWidth <= 0) return;
      const next = Math.max(
        0,
        Math.min(itemCount - 1, Math.round(track.scrollLeft / stepWidth))
      );
      setActiveIndex((prev) => (prev === next ? prev : next));
    });
  }, [itemCount]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (trackRef.current) {
        trackRef.current.scrollLeft = 0;
      }
      setActiveIndex(0);
    });
    return () => window.cancelAnimationFrame(id);
  }, [itemCount]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[index] as HTMLElement | undefined;
    if (!child) return;
    track.scrollTo({ left: child.offsetLeft - 16, behavior: "smooth" });
    setActiveIndex(index);
  }, []);

  const safeActiveIndex =
    itemCount > 0 ? Math.min(activeIndex, itemCount - 1) : 0;

  return { trackRef, activeIndex: safeActiveIndex, onScroll, scrollToIndex };
}

/**
 * Subtle Antique Gold dot progress bar shown on mobile carousels (< md).
 */
export function MobileCarouselDots({
  count,
  activeIndex,
  onSelectIndex,
  label = "Carousel slide indicator",
}: {
  count: number;
  activeIndex: number;
  onSelectIndex?: (index: number) => void;
  label?: string;
}) {
  if (count <= 1) return null;

  return (
    <div
      role="group"
      aria-label={label}
      className="mt-3 flex items-center justify-center gap-1 md:hidden"
    >
      {Array.from({ length: count }).map((_, index) => {
        const isCurrent = index === activeIndex;
        return (
          <button
            key={index}
            type="button"
            onClick={() => onSelectIndex?.(index)}
            aria-label={`View card ${index + 1} of ${count}`}
            aria-current={isCurrent ? "true" : undefined}
            className="inline-flex h-7 min-w-[20px] cursor-pointer items-center justify-center px-1"
          >
            <span
              className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${isCurrent
                ? "w-5 bg-[#C59B27]"
                : "w-1.5 bg-[#C59B27]/35 hover:bg-[#C59B27]/60"
                }`}
            />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Tactile Magnetic Gold wrapper for primary booking/scheduling CTAs.
 * Applies a restrained 3–5px cursor pull on desktop fine-pointer devices only,
 * animated strictly on GPU transform with zero effect on touch/reduced-motion.
 */
export function MagneticGoldButton({
  children,
  className = "",
  strength = 4,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useSafeReducedMotion();
  const canHoverFine = useCanHoverFine();
  const enableMagnetic = canHoverFine && !prefersReduced;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 320, damping: 24, mass: 0.45 });

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!enableMagnetic) return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const clampedPull = Math.min(Math.max(strength, 3), 5);
      x.set(relX * clampedPull);
      y.set(relY * clampedPull);
    },
    [enableMagnetic, strength, x, y]
  );

  const handleMouseLeave = useCallback(() => {
    if (!enableMagnetic) return;
    x.set(0);
    y.set(0);
  }, [enableMagnetic, x, y]);

  const hasExplicitDisplay = /\b(hidden|block|inline-block|flex|inline-flex|grid)\b/.test(
    className
  );

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={enableMagnetic ? handleMouseMove : undefined}
      onMouseLeave={enableMagnetic ? handleMouseLeave : undefined}
      style={enableMagnetic ? { x: springX, y: springY } : undefined}
      className={`group/mag relative ${enableMagnetic ? "will-change-transform " : ""}${
        hasExplicitDisplay ? "" : "inline-block "
      }${className}`}
    >
      {enableMagnetic ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 -z-10 rounded-full opacity-0 blur-md transition-opacity duration-300 group-hover/mag:opacity-100"
          style={{
            background:
              "radial-gradient(circle, rgba(197, 155, 39, 0.34) 0%, rgba(197, 155, 39, 0) 72%)",
          }}
        />
      ) : null}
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
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(wrapperRef, { once: true, amount: "some" });

  return (
    <span ref={wrapperRef} className={`block ${className}`}>
      <motion.span
        className="block transform-gpu"
        initial={prefersReduced ? false : { y: 12, opacity: 0 }}
        animate={isInView || prefersReduced ? { y: 0, opacity: 1 } : undefined}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.65, delay, ease: EASE_EDITORIAL }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Editorial Bento / Card container with subtle Motion spring elevation
 * and delicate warm-gold cursor sheen on fine-hover desktop pointers only.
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
  const canHoverFine = useCanHoverFine();
  const enableDesktopHover = canHoverFine && !prefersReduced;

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!enableDesktopHover) return;
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    },
    [enableDesktopHover]
  );

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={enableDesktopHover ? handleMouseMove : undefined}
      whileHover={enableDesktopHover ? { y: -3 } : undefined}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={`group/spot relative overflow-hidden transform-gpu ${className}`}
    >
      {enableDesktopHover ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
          style={{
            background: `radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 65%)`,
          }}
        />
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Anime.js slow-rotating fine-line SVG Vedic geometric mandala watermark.
 * Pauses off-screen via IntersectionObserver and uses GPU-only SVG rotation.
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

    if (typeof IntersectionObserver !== "function") {
      return () => {
        anim.pause();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          anim.play();
        } else {
          anim.pause();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      anim.pause();
    };
  }, [prefersReduced]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      style={{
        transformOrigin: "50% 50%",
        willChange: prefersReduced ? undefined : "transform",
      }}
      className={`transform-gpu ${className}`}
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
        { y: -yOffset, force3D: true },
        {
          y: yOffset,
          force3D: true,
          ease: "none",
          clearProps: "transform",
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
    <div ref={targetRef} className={`transform-gpu ${className}`}>
      {children}
    </div>
  );
}

/**
 * Z-Axis Scroll-Open Stage powered by GSAP ScrollTrigger.
 * Animates strictly GPU-composited transform (scale + translateY) and opacity
 * with zero layout thrash, locking crisp at 1.0 before center reading view.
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
          scale: 0.96,
          y: 28,
          opacity: 0.78,
          force3D: true,
          transformOrigin: "center top",
        },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          force3D: true,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger,
            start: "top 94%",
            end: "top 60%",
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        }
      );
    }, triggerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div ref={triggerRef} className={`overflow-x-clip ${className}`}>
      <div ref={stageRef} className="transform-gpu">
        {children}
      </div>
    </div>
  );
}
