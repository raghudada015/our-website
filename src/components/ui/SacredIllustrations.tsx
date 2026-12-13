import { useId } from "react";
import type { SacredRitualIconKey, Service } from "@/lib/types";

/**
 * Bespoke Multi-Layered Sacred SVG Artwork Library
 * Signature Palette:
 *   Sindoor Terracotta (#9E3B24)
 *   Brushed Antique Gold (#F0D278 -> #D9B343 -> #9E7416)
 *   Warm Parchment Ivory (#FAF6F0) & Sandstone (#F2E9DC)
 */

export function KundliChartArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `kundli-glow-${uid}`;
  const goldId = `kundli-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D9B343" stopOpacity="0.42" />
          <stop offset="62%" stopColor="#9E3B24" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8C966" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      {/* Celestial Orbital Aura */}
      <circle cx="60" cy="60" r="56" fill={`url(#${glowId})`} />
      <circle
        cx="60"
        cy="60"
        r="52"
        stroke={`url(#${goldId})`}
        strokeWidth="0.9"
        strokeDasharray="2 4"
        opacity="0.7"
      />
      <ellipse
        cx="60"
        cy="60"
        rx="54"
        ry="24"
        transform="rotate(-24 60 60)"
        stroke="#9E3B24"
        strokeWidth="0.85"
        strokeDasharray="3 3"
        opacity="0.38"
      />

      {/* Ornate Kundli Frame */}
      <rect
        x="15"
        y="15"
        width="90"
        height="90"
        rx="10"
        fill="#FAF6F0"
        stroke={`url(#${goldId})`}
        strokeWidth="2"
      />
      <rect
        x="20"
        y="20"
        width="80"
        height="80"
        rx="6"
        stroke="#9E3B24"
        strokeWidth="0.85"
        strokeDasharray="3 3"
        opacity="0.42"
      />

      {/* North Indian Diamond Bhava Grid */}
      <line x1="15" y1="15" x2="105" y2="105" stroke={`url(#${goldId})`} strokeWidth="1.2" opacity="0.8" />
      <line x1="105" y1="15" x2="15" y2="105" stroke={`url(#${goldId})`} strokeWidth="1.2" opacity="0.8" />
      <polygon
        points="60,15 105,60 60,105 15,60"
        stroke="#9E3B24"
        strokeWidth="1.75"
        fill="#9E3B24"
        fillOpacity="0.06"
      />
      <polygon
        points="60,37 83,60 60,83 37,60"
        stroke={`url(#${goldId})`}
        strokeWidth="1.15"
        fill="#D9B343"
        fillOpacity="0.14"
      />

      {/* Orbiting Graha Nodes */}
      <circle cx="60" cy="34" r="3.4" fill="#9E3B24" />
      <circle cx="86" cy="60" r="3" fill="#D9B343" stroke="#9E7416" strokeWidth="0.8" />
      <circle cx="60" cy="86" r="3" fill="#D9B343" stroke="#9E7416" strokeWidth="0.8" />
      <circle cx="34" cy="60" r="3.2" fill="#9E3B24" />
      <circle cx="104" cy="36" r="2.6" fill="#D9B343" />

      <g
        style={{ transformOrigin: "60px 60px" }}
        className="transition-transform duration-500 group-hover:rotate-45 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        <circle cx="60" cy="60" r="7" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.75" />
        <circle cx="60" cy="60" r="2.5" fill="#9E3B24" />
      </g>
    </svg>
  );
}

export function MarriageMilanArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `milan-glow-${uid}`;
  const goldId = `milan-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#D9B343" stopOpacity="0.38" />
          <stop offset="68%" stopColor="#9E3B24" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeOpacity="0.75" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.85" strokeDasharray="3 4" strokeOpacity="0.38" />

      {/* Interlocking Sacred Rings */}
      <circle
        cx="46"
        cy="66"
        r="21"
        stroke="#9E3B24"
        strokeWidth="2.3"
        fill="#9E3B24"
        fillOpacity="0.06"
      />
      <circle
        cx="74"
        cy="66"
        r="21"
        stroke={`url(#${goldId})`}
        strokeWidth="2.3"
        fill="#D9B343"
        fillOpacity="0.1"
      />
      <circle cx="46" cy="66" r="15.5" stroke="#D9B343" strokeWidth="0.9" strokeOpacity="0.7" />
      <circle cx="74" cy="66" r="15.5" stroke="#9E3B24" strokeWidth="0.9" strokeOpacity="0.45" />

      {/* Ceremonial Agni Flame & Garland Petals */}
      <g className="transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:transform-none">
        <path
          d="M60 17C54.5 24.5 53 31 60 36.5C67 31 65.5 24.5 60 17Z"
          fill={`url(#${goldId})`}
          stroke="#9E3B24"
          strokeWidth="1.25"
        />
        <path d="M60 22.5C58 26 57.8 29.8 60 32.5C62.2 29.8 62 26 60 22.5Z" fill="#FAF6F0" />
        <path d="M46 34C51 31.5 55.5 33 58 36.5M74 34C69 31.5 64.5 33 62 36.5" stroke={`url(#${goldId})`} strokeWidth="1.25" strokeLinecap="round" />
      </g>
      <circle cx="60" cy="66" r="4.2" fill="#FAF6F0" stroke="#9E3B24" strokeWidth="1.6" />
      <circle cx="60" cy="66" r="1.7" fill="#D9B343" />
    </svg>
  );
}

export function VastuMandalaArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `vastu-glow-${uid}`;
  const goldId = `vastu-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D9B343" stopOpacity="0.38" />
          <stop offset="72%" stopColor="#9E3B24" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="54" fill={`url(#${glowId})`} />
      <rect x="13" y="13" width="94" height="94" rx="10" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="2" />

      {/* 3x3 Vastu Purusha Mandala */}
      <line x1="44.3" y1="13" x2="44.3" y2="107" stroke="#C59B27" strokeWidth="1.05" opacity="0.65" />
      <line x1="75.7" y1="13" x2="75.7" y2="107" stroke="#C59B27" strokeWidth="1.05" opacity="0.65" />
      <line x1="13" y1="44.3" x2="107" y2="44.3" stroke="#C59B27" strokeWidth="1.05" opacity="0.65" />
      <line x1="13" y1="75.7" x2="107" y2="75.7" stroke="#C59B27" strokeWidth="1.05" opacity="0.65" />

      {/* Subtle Compass Rose Hairline Ring */}
      <circle cx="60" cy="60" r="41" stroke="#9E3B24" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.4" />
      <path d="M60 8V13M60 107V112M8 60H13M107 60H112" stroke="#9E3B24" strokeWidth="1.3" strokeLinecap="round" />

      {/* Brahmasthan Sacred Square + Bidirectional Compass Needle */}
      <rect
        x="44.3"
        y="44.3"
        width="31.4"
        height="31.4"
        fill="#D9B343"
        fillOpacity="0.18"
        stroke="#9E3B24"
        strokeWidth="1.5"
      />
      <g
        style={{ transformOrigin: "60px 60px" }}
        className="transition-transform duration-500 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        <polygon points="60,21 66,60 60,54 54,60" fill="#9E3B24" />
        <polygon points="60,99 66,60 60,66 54,60" fill={`url(#${goldId})`} />
        <polygon points="99,60 60,54 66,60 60,66" fill="#D9B343" opacity="0.65" />
        <polygon points="21,60 60,54 54,60 60,66" fill="#9E3B24" opacity="0.55" />
      </g>
      <circle cx="60" cy="60" r="3.6" fill="#FAF6F0" stroke="#9E3B24" strokeWidth="1.6" />
    </svg>
  );
}

export function HastrekhaPalmArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `palm-glow-${uid}`;
  const goldId = `palm-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#D9B343" stopOpacity="0.36" />
          <stop offset="70%" stopColor="#9E3B24" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" strokeOpacity="0.7" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.8" strokeDasharray="3 4" strokeOpacity="0.35" />

      <path
        d="M42 62V35a3.5 3.5 0 0 1 7 0v20m0-25a3.5 3.5 0 0 1 7 0v25m0-22a3.5 3.5 0 0 1 7 0v22m0-15a3.5 3.5 0 0 1 7 0v26c0 13-8 23-20 23h-2c-10 0-17-7-18-17l-3-16a3.5 3.5 0 0 1 6.8-1.4L42 62Z"
        stroke="#9E3B24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#F2E9DC"
      />
      <path d="M44 65C51 64 58 67 64 73" stroke={`url(#${goldId})`} strokeWidth="2" strokeLinecap="round" />
      <path d="M43 72C52 72 60 76 66 83" stroke="#9E3B24" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M54 62C54 73 53 84 51 92" stroke={`url(#${goldId})`} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="48" cy="59" r="1.6" fill="#9E3B24" opacity="0.8" />
      <circle
        cx="59"
        cy="60"
        r="2.4"
        fill="#D9B343"
        className="transition-transform duration-300 group-hover:scale-125 motion-reduce:transition-none"
      />
    </svg>
  );
}

export function VedicHavanArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `havan-glow-${uid}`;
  const goldId = `havan-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#F0D278" stopOpacity="0.48" />
          <stop offset="62%" stopColor="#9E3B24" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="30" y1="18" x2="90" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" strokeOpacity="0.75" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.85" strokeDasharray="3 4" strokeOpacity="0.35" />

      {/* Flanking Sacred Lotus Petals */}
      <path d="M29 70C31 61 36 56 41 55C39 62 36 67 32 70Z" fill="#D9B343" fillOpacity="0.28" stroke="#9E3B24" strokeWidth="1" />
      <path d="M91 70C89 61 84 56 79 55C81 62 84 67 88 70Z" fill="#D9B343" fillOpacity="0.28" stroke="#9E3B24" strokeWidth="1" />

      {/* Sculptural Rising Golden Yagna Flame */}
      <g
        style={{ transformOrigin: "60px 66px" }}
        className="transition-transform duration-300 group-hover:scale-y-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        <path
          d="M60 19C50.5 32.5 44.5 44 44.5 53C44.5 62 51.5 67.5 60 67.5C68.5 67.5 75.5 62 75.5 53C75.5 44 69.5 32.5 60 19Z"
          stroke="#9E3B24"
          strokeWidth="2"
          fill={`url(#${goldId})`}
          fillOpacity="0.28"
        />
        <path
          d="M60 35C55.8 43 53.5 48.8 53.5 53.5C53.5 57.8 56.5 61 60 61C63.5 61 66.5 57.8 66.5 53.5C66.5 48.8 64.2 43 60 35Z"
          fill={`url(#${goldId})`}
        />
        <circle cx="60" cy="51.5" r="2.2" fill="#FAF6F0" />
      </g>

      {/* Stepped Terracotta & Gold Havan Kund */}
      <polygon points="27,70 93,70 85,82 35,82" stroke="#9E3B24" strokeWidth="1.8" fill="#F2E9DC" />
      <polygon points="37,82 83,82 77,92 43,92" stroke={`url(#${goldId})`} strokeWidth="1.7" fill="#FAF6F0" />
      <line x1="23" y1="96" x2="97" y2="96" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PurnaKalashArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `kalash-glow-${uid}`;
  const goldId = `kalash-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F0D278" stopOpacity="0.4" />
          <stop offset="68%" stopColor="#9E3B24" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="25" y1="20" x2="95" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.4" />

      {/* Mango Leaves Crown */}
      <path d="M60 44C49 34 40 32 34 35C38 41 47 45 55 46" stroke="#9E3B24" strokeWidth="1.4" fill="#D9B343" fillOpacity="0.22" />
      <path d="M60 44C71 34 80 32 86 35C82 41 73 45 65 46" stroke="#9E3B24" strokeWidth="1.4" fill="#D9B343" fillOpacity="0.22" />
      <path d="M48 45C46 33 50 24 55 20C57 28 57 38 56 46" stroke="#9E3B24" strokeWidth="1.35" fill="#D9B343" fillOpacity="0.2" />
      <path d="M72 45C74 33 70 24 65 20C63 28 63 38 64 46" stroke="#9E3B24" strokeWidth="1.35" fill="#D9B343" fillOpacity="0.2" />

      {/* Sacred Shrifal (Coconut) */}
      <ellipse cx="60" cy="36" rx="10" ry="12" fill="#9E3B24" fillOpacity="0.16" stroke="#9E3B24" strokeWidth="1.75" />
      <circle cx="60" cy="34" r="2.2" fill={`url(#${goldId})`} />

      {/* Brass Purna Kalash Body & Neck */}
      <path
        d="M44 47H76L72 54C82 59 86 70 81 82C77 90 69 94 60 94C51 94 43 90 39 82C34 70 38 59 48 54L44 47Z"
        fill="#F2E9DC"
        stroke="#9E3B24"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect x="42" y="45" width="36" height="5" rx="2.5" fill={`url(#${goldId})`} stroke="#9E3B24" strokeWidth="1.2" />

      {/* Auspicious Swastik Emblem */}
      <path d="M60 63V79M52 71H68M60 63H66M60 79H54M52 71V66M68 71V76" stroke="#9E3B24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="36" y1="97" x2="84" y2="97" stroke={`url(#${goldId})`} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function MorpankhPothiArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `morpankh-glow-${uid}`;
  const goldId = `morpankh-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#F0D278" stopOpacity="0.42" />
          <stop offset="70%" stopColor="#9E3B24" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} />

      {/* Sacred Morpankh (Peacock Feather) Crown */}
      <g transform="rotate(14 60 40)">
        <ellipse cx="60" cy="31" rx="13" ry="16" fill="#D9B343" fillOpacity="0.22" stroke={`url(#${goldId})`} strokeWidth="1.4" />
        <ellipse cx="60" cy="32" rx="8" ry="10.5" fill="#9E3B24" fillOpacity="0.24" stroke="#9E3B24" strokeWidth="1.2" />
        <ellipse cx="60" cy="33" rx="3.8" ry="5" fill="#9E3B24" />
        <path d="M60 46V60" stroke="#9E7416" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Vyaspeeth Rehal & Bhagwat Pothi */}
      <path
        d="M27 65L60 55L93 65L87 77L60 69L33 77Z"
        fill="#FAF6F0"
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line x1="60" y1="55" x2="60" y2="70" stroke="#9E3B24" strokeWidth="1.5" />
      <path
        d="M32 82L60 72L88 82L82 91L60 83L38 91Z"
        fill="#9E3B24"
        stroke={`url(#${goldId})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VideshVisaArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `visa-glow-${uid}`;
  const goldId = `visa-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D9B343" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} />

      {/* Sacred Global Globe & Meridian Arcs */}
      <circle cx="60" cy="60" r="33" fill="#F2E9DC" fillOpacity="0.6" stroke={`url(#${goldId})`} strokeWidth="1.7" />
      <ellipse cx="60" cy="60" rx="16" ry="33" stroke="#9E3B24" strokeWidth="1.15" strokeOpacity="0.55" />
      <line x1="27" y1="60" x2="93" y2="60" stroke="#9E7416" strokeWidth="1.1" strokeOpacity="0.6" />
      <path d="M32 45C42 48 78 48 88 45M32 75C42 72 78 72 88 75" stroke="#9E7416" strokeWidth="0.9" strokeOpacity="0.55" />

      {/* Auspicious Swastik Sanctuary Core */}
      <circle cx="60" cy="60" r="14" fill="#FAF6F0" stroke="#9E3B24" strokeWidth="1.6" />
      <path d="M60 53V67M53 60H67M60 53H65M60 67H55M53 60V56M67 60V64" stroke="#9E3B24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />

      {/* Global Journey Arc Arrow */}
      <path d="M22 36C46 18 76 18 98 34" stroke="#9E3B24" strokeWidth="1.4" strokeDasharray="3 3" />
      <circle cx="98" cy="34" r="3.2" fill={`url(#${goldId})`} />
    </svg>
  );
}

export function BusinessShubhLabhArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `biz-glow-${uid}`;
  const goldId = `biz-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#F0D278" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} />

      {/* Ornate Temple Toran Entrance Pillars */}
      <path d="M26 92V44C26 30 42 22 60 22C78 22 94 30 94 44V92" stroke="#9E3B24" strokeWidth="2" />
      <path d="M32 38C42 45 50 45 60 39C70 45 78 45 88 38" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="46" cy="44" r="2.2" fill="#9E3B24" />
      <circle cx="60" cy="40" r="2.6" fill={`url(#${goldId})`} />
      <circle cx="74" cy="44" r="2.2" fill="#9E3B24" />

      {/* Center Brass Diya */}
      <path d="M60 52C56.5 58 55.5 62.5 60 66.5C64.5 62.5 63.5 58 60 52Z" fill={`url(#${goldId})`} stroke="#9E3B24" strokeWidth="1.1" />
      <path d="M40 72H80C77 81 70 86 60 86C50 86 43 81 40 72Z" fill={`url(#${goldId})`} stroke="#9E3B24" strokeWidth="1.4" />
      <line x1="22" y1="92" x2="98" y2="92" stroke={`url(#${goldId})`} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function DeviShaktiArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const goldId = `devi-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <polygon points="60,18 96,82 24,82" stroke="#9E3B24" strokeWidth="1.75" fill="#9E3B24" fillOpacity="0.06" />
      <polygon points="60,102 96,38 24,38" stroke={`url(#${goldId})`} strokeWidth="1.65" fill="#D9B343" fillOpacity="0.1" />
      <circle cx="60" cy="60" r="10" fill="#FAF6F0" stroke="#9E3B24" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="4" fill="#9E3B24" />
    </svg>
  );
}

export function GaneshaBlessingArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const goldId = `ganesh-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="42" fill="#F2E9DC" fillOpacity="0.65" stroke="#9E3B24" strokeWidth="0.9" strokeDasharray="3 3" />
      {/* Sacred Tilak Crown & Abstract Ganesha Trunk Line */}
      <path d="M46 28H74L60 20Z" fill={`url(#${goldId})`} stroke="#9E3B24" strokeWidth="1.2" />
      <path
        d="M44 44C40 36 28 38 28 50C28 60 36 65 44 64M76 44C80 36 92 38 92 50C92 60 84 65 76 64"
        stroke="#9E3B24"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M52 40C52 34 68 34 68 40C68 48 64 56 64 66C64 76 72 82 78 78"
        stroke="#9E3B24"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="60" cy="46" r="2.2" fill={`url(#${goldId})`} />
    </svg>
  );
}

export function VishnuLotusArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const goldId = `vishnu-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="34" stroke={`url(#${goldId})`} strokeWidth="1.8" strokeDasharray="4 3" />
      <circle cx="60" cy="60" r="24" stroke="#9E3B24" strokeWidth="1.5" />
      {Array.from({ length: 8 }).map((_, i) => (
        <path
          key={i}
          d="M60 22L63.5 34H56.5L60 22Z"
          transform={`rotate(${i * 45} 60 60)`}
          fill={`url(#${goldId})`}
        />
      ))}
      <circle cx="60" cy="60" r="9" fill="#9E3B24" />
      <circle cx="60" cy="60" r="3.5" fill="#FAF6F0" />
    </svg>
  );
}

export function RudraShivaArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const goldId = `rudra-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      {/* Trishul & Tripundra Emblem */}
      <path d="M60 20V96" stroke="#9E3B24" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M40 32V48C40 58 49 62 60 62C71 62 80 58 80 48V32" stroke={`url(#${goldId})`} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="48" y1="74" x2="72" y2="74" stroke="#9E3B24" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="50" y1="80" x2="70" y2="80" stroke="#9E3B24" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="68" r="2.2" fill={`url(#${goldId})`} />
    </svg>
  );
}

export function SacredScriptureArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const goldId = `path-gold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <linearGradient id={goldId} x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke={`url(#${goldId})`} strokeWidth="1.5" />
      <path
        d="M24 44C36 40 50 42 60 50C70 42 84 40 96 44V84C84 80 70 82 60 88C50 82 36 80 24 84V44Z"
        fill="#F2E9DC"
        stroke="#9E3B24"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <line x1="60" y1="50" x2="60" y2="88" stroke={`url(#${goldId})`} strokeWidth="1.6" />
      <line x1="33" y1="54" x2="52" y2="56" stroke="#9E3B24" strokeWidth="1.2" opacity="0.6" />
      <line x1="33" y1="64" x2="52" y2="66" stroke="#9E3B24" strokeWidth="1.2" opacity="0.6" />
      <line x1="68" y1="56" x2="87" y2="54" stroke="#9E3B24" strokeWidth="1.2" opacity="0.6" />
      <line x1="68" y1="66" x2="87" y2="64" stroke="#9E3B24" strokeWidth="1.2" opacity="0.6" />
      <circle cx="60" cy="30" r="4" fill={`url(#${goldId})`} />
    </svg>
  );
}

/**
 * Full-Frame Wide Temple Vyaspeeth Artwork (480x360) with Pothi, Diya, Kalashes & Morpankh Crown
 */
export function BhagwatVyaspeethArtwork({
  className = "w-full h-full",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const vyasGlowId = `vyasGlow-${uid}`;
  const archFrameId = `archFrame-${uid}`;
  const goldStopId = `vyasGold-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 360"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id={vyasGlowId} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#D9B343" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#9E3B24" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={archFrameId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2E9DC" />
          <stop offset="100%" stopColor="#FAF6F0" />
        </linearGradient>
        <linearGradient id={goldStopId} x1="80" y1="24" x2="400" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D278" />
          <stop offset="50%" stopColor="#D9B343" />
          <stop offset="100%" stopColor="#9E7416" />
        </linearGradient>
      </defs>

      <rect width="480" height="360" fill={`url(#${archFrameId})`} />
      <circle cx="240" cy="155" r="155" fill={`url(#${vyasGlowId})`} />

      {/* Temple Arch Backdrop */}
      <path
        d="M80 330V165C80 78 152 24 240 24C328 24 400 78 400 165V330"
        stroke={`url(#${goldStopId})`}
        strokeWidth="2"
        opacity="0.78"
      />
      <path
        d="M96 330V168C96 90 160 40 240 40C320 40 384 90 384 168V330"
        stroke="#9E3B24"
        strokeWidth="1.1"
        strokeDasharray="4 4"
        opacity="0.38"
      />

      {/* Sacred Mandala Halo */}
      <circle cx="240" cy="132" r="64" stroke={`url(#${goldStopId})`} strokeWidth="1.3" opacity="0.65" />
      <circle cx="240" cy="132" r="50" stroke="#9E3B24" strokeWidth="1" opacity="0.32" />

      {/* Morpankh (Peacock Feather) Crown */}
      <g transform="translate(240 62) rotate(12)">
        <ellipse cx="0" cy="0" rx="18" ry="24" fill="#D9B343" fillOpacity="0.22" stroke={`url(#${goldStopId})`} strokeWidth="1.4" />
        <ellipse cx="0" cy="2" rx="10" ry="14" fill="#9E3B24" fillOpacity="0.25" stroke="#9E3B24" strokeWidth="1.1" />
        <ellipse cx="0" cy="3" rx="4.5" ry="6.5" fill="#9E3B24" />
      </g>

      {/* Bhagwat Pothi Stand (Rehal) & Scripture */}
      <path
        d="M150 250L240 212L330 250L318 265L240 232L162 265Z"
        fill="#9E3B24"
        stroke={`url(#${goldStopId})`}
        strokeWidth="1.9"
      />
      <path
        d="M162 222L240 202L318 222L305 244L240 226L175 244Z"
        fill="#FAF6F0"
        stroke={`url(#${goldStopId})`}
        strokeWidth="1.7"
      />
      <line x1="240" y1="202" x2="240" y2="230" stroke="#9E3B24" strokeWidth="1.6" />

      {/* Center Brass Diya */}
      <path d="M240 122C232 135 230 144 240 152C250 144 248 135 240 122Z" fill={`url(#${goldStopId})`} />
      <path d="M240 130C236 138 235 144 240 149C245 144 244 138 240 130Z" fill="#FAF6F0" />
      <path
        d="M208 160H272C268 176 256 184 240 184C224 184 212 176 208 160Z"
        fill={`url(#${goldStopId})`}
        stroke="#9E3B24"
        strokeWidth="1.5"
      />
      <rect x="226" y="184" width="28" height="6" rx="3" fill="#9E3B24" />

      {/* Left & Right Brass Kalash */}
      <circle cx="122" cy="278" r="18" fill="#D9B343" fillOpacity="0.24" stroke={`url(#${goldStopId})`} strokeWidth="1.6" />
      <path d="M114 260C114 252 130 252 130 260" stroke="#9E3B24" strokeWidth="1.7" />
      <circle cx="358" cy="278" r="18" fill="#D9B343" fillOpacity="0.24" stroke={`url(#${goldStopId})`} strokeWidth="1.6" />
      <path d="M350 260C350 252 366 252 366 260" stroke="#9E3B24" strokeWidth="1.7" />

      {/* Marigold Garland Loops along Arch */}
      <circle cx="145" cy="96" r="5" fill="#D9B343" opacity="0.78" />
      <circle cx="185" cy="64" r="5" fill="#9E3B24" opacity="0.68" />
      <circle cx="295" cy="64" r="5" fill="#9E3B24" opacity="0.68" />
      <circle cx="335" cy="96" r="5" fill="#D9B343" opacity="0.78" />

      {/* Base Altar Line */}
      <line x1="56" y1="302" x2="424" y2="302" stroke={`url(#${goldStopId})`} strokeWidth="2" />
    </svg>
  );
}

/**
 * Unified Mapper Rendering the Matching Sacred Artwork for Any Inquiry-Only Ritual Key
 */
export function SacredRitualEmblem({
  iconKey,
  className = "h-12 w-12",
}: {
  iconKey: SacredRitualIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case "flame":
      return <VedicHavanArtwork className={className} />;
    case "vastu":
      return <VastuMandalaArtwork className={className} />;
    case "devi":
      return <DeviShaktiArtwork className={className} />;
    case "ganesha":
      return <GaneshaBlessingArtwork className={className} />;
    case "vishnu":
      return <VishnuLotusArtwork className={className} />;
    case "rudra":
      return <RudraShivaArtwork className={className} />;
    case "home":
    case "festival":
      return <PurnaKalashArtwork className={className} />;
    case "office":
    case "showroom":
    case "factory":
      return <BusinessShubhLabhArtwork className={className} />;
    case "scripture":
      return <SacredScriptureArtwork className={className} />;
    case "marriage":
      return <MarriageMilanArtwork className={className} />;
    case "global":
      return <VideshVisaArtwork className={className} />;
    case "vyaspeeth":
      return <MorpankhPothiArtwork className={className} />;
  }
}

/**
 * Shared artwork mapper for any live Service record across Navbar, Home, Services, and Booking.
 */
export function ConsultationServiceArtwork({
  service,
  className = "h-11 w-11",
}: {
  service: Pick<Service, "id" | "slug" | "category" | "kind">;
  className?: string;
}) {
  const keyText = `${service.id} ${service.slug}`.toLowerCase();
  if (service.category === "bhagwat_katha" || keyText.includes("katha")) {
    return <MorpankhPothiArtwork className={className} />;
  }
  if (service.kind === "pooja_vidhi" || keyText.includes("pooja") || keyText.includes("puja") || keyText.includes("yagna")) {
    return <VedicHavanArtwork className={className} />;
  }
  if (service.category === "muhurat_vastu" || keyText.includes("vastu")) {
    return <VastuMandalaArtwork className={className} />;
  }
  if (keyText.includes("marriage") || keyText.includes("milan") || keyText.includes("vivah")) {
    return <MarriageMilanArtwork className={className} />;
  }
  if (keyText.includes("palm") || keyText.includes("hastrekha")) {
    return <HastrekhaPalmArtwork className={className} />;
  }
  if (keyText.includes("career") || keyText.includes("business")) {
    return <BusinessShubhLabhArtwork className={className} />;
  }
  return <KundliChartArtwork className={className} />;
}
