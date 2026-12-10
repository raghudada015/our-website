"use client";

import { useCallback, useRef, type MouseEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Top hairline sacred scroll-progress indicator driven by window scroll.
 */
export function ScrollProgressAura() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-[#7A1C1C] via-[#C88A2B] to-[#7A1C1C]"
    />
  );
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Viewport-triggered subtle fade & Z-rise entrance,
 * keeping identical DOM structure across SSR and client hydration.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 20,
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { duration: 0.6, delay, ease: EASE_OUT_EXPO }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked Z-Axis Stage: gently scales and pitches content forward along
 * the Z-axis as it scrolls toward the center of the viewport.
 */
export function ZAxisScrollStage({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "start 35%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.6,
  });

  const scale = useTransform(smooth, [0, 1], [0.95, 1]);
  const y = useTransform(smooth, [0, 1], [26, 0]);
  const rotateX = useTransform(smooth, [0, 1], [4, 0]);
  const opacity = useTransform(smooth, [0, 0.35, 1], [0.65, 0.92, 1]);

  return (
    <div ref={ref} className={`perspective-stage ${className}`}>
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                scale,
                y,
                rotateX,
                opacity,
                transformPerspective: 1200,
              }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked vertical parallax layer for Z-depth separation between
 * backdrop mandalas, floating badges, and foreground cards.
 */
export function ParallaxLayer({
  children,
  className = "",
  offset = 36,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={prefersReduced ? undefined : { y }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * React Bits inspired interactive SpotlightCard + subtle 3D Z-axis tilt.
 */
export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(200, 138, 43, 0.16)",
  enableTilt = true,
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  enableTilt?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24 });

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      el.style.setProperty("--spot-x", `${x}px`);
      el.style.setProperty("--spot-y", `${y}px`);

      if (enableTilt && !prefersReduced) {
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;
        rawRotateY.set(px * 5);
        rawRotateX.set(-py * 5);
      }
    },
    [enableTilt, prefersReduced, rawRotateX, rawRotateY]
  );

  const handleMouseLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }, [rawRotateX, rawRotateY]);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        enableTilt && !prefersReduced
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
            }
          : undefined
      }
      className={`group/spot relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(440px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Animated sacred Vedic geometry mandala backdrop (slow continuous rotation).
 * Uses exact integer SVG rotate transforms so SSR and client match byte-for-byte.
 */
export function SacredMandalaBackdrop({
  className = "",
}: {
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      animate={prefersReduced ? undefined : { rotate: 360 }}
      transition={
        prefersReduced
          ? undefined
          : { duration: 90, repeat: Infinity, ease: "linear" }
      }
      className={className}
    >
      <circle
        cx="200"
        cy="200"
        r="190"
        stroke="#C88A2B"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.48"
      />
      <circle
        cx="200"
        cy="200"
        r="168"
        stroke="#7A1C1C"
        strokeWidth="0.9"
        opacity="0.24"
      />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="200"
          y1="10"
          x2="200"
          y2="32"
          transform={`rotate(${i * 30} 200 200)`}
          stroke="#C88A2B"
          strokeWidth="1.2"
          opacity="0.55"
        />
      ))}
      <rect
        x="85"
        y="85"
        width="230"
        height="230"
        stroke="#C88A2B"
        strokeWidth="0.9"
        opacity="0.32"
      />
      <rect
        x="85"
        y="85"
        width="230"
        height="230"
        transform="rotate(45 200 200)"
        stroke="#7A1C1C"
        strokeWidth="0.9"
        opacity="0.26"
      />
      <circle
        cx="200"
        cy="200"
        r="112"
        stroke="#C88A2B"
        strokeWidth="1"
        opacity="0.38"
      />
      {Array.from({ length: 8 }).map((_, i) => (
        <path
          key={i}
          d="M200 92 C214 118 214 140 200 156 C186 140 186 118 200 92 Z"
          transform={`rotate(${i * 45} 200 200)`}
          stroke="#C88A2B"
          strokeWidth="0.9"
          fill="#C88A2B"
          fillOpacity="0.06"
        />
      ))}
    </motion.svg>
  );
}
