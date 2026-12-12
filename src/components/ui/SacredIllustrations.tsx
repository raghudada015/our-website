import { useId } from "react";

/**
 * Bespoke Warm Traditional SVG Artwork & Discipline Visuals
 * Two-tone Sacred Heritage palette: Sindoor (#9E3B24), Antique Gold (#C59B27),
 * Ivory (#FAF6F0), and Sandstone (#F1E8DC).
 */

export function KundliChartArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `kundli-glow-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C59B27" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#9E3B24" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="54" fill={`url(#${glowId})`} />
      <rect
        x="11"
        y="11"
        width="98"
        height="98"
        rx="10"
        fill="#FAF6F0"
        stroke="#C59B27"
        strokeWidth="1.9"
      />
      <rect
        x="16"
        y="16"
        width="88"
        height="88"
        rx="6"
        stroke="#9E3B24"
        strokeWidth="0.9"
        strokeDasharray="3 3"
        opacity="0.45"
      />
      {/* North Indian Diamond Kundli Grid */}
      <line x1="11" y1="11" x2="109" y2="109" stroke="#C59B27" strokeWidth="1.2" opacity="0.7" />
      <line x1="109" y1="11" x2="11" y2="109" stroke="#C59B27" strokeWidth="1.2" opacity="0.7" />
      <polygon
        points="60,11 109,60 60,109 11,60"
        stroke="#9E3B24"
        strokeWidth="1.75"
        fill="#9E3B24"
        fillOpacity="0.05"
      />
      {/* Subtle Inner Kendra Highlight */}
      <polygon
        points="60,36 84,60 60,84 36,60"
        stroke="#C59B27"
        strokeWidth="1"
        fill="#C59B27"
        fillOpacity="0.09"
      />
      {/* Planetary / Nakshatra nodes */}
      <circle cx="60" cy="34" r="3.4" fill="#9E3B24" />
      <circle cx="86" cy="60" r="3" fill="#C59B27" />
      <circle cx="60" cy="86" r="3" fill="#C59B27" />
      <circle cx="34" cy="60" r="3" fill="#9E3B24" />
      {/* Cardinal calibration ticks */}
      <path d="M60 6V11M60 109V114M6 60H11M109 60H114" stroke="#C59B27" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <g
        style={{ transformOrigin: "60px 60px" }}
        className="transition-transform duration-500 group-hover:rotate-45 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        <circle cx="60" cy="60" r="7" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.6" />
        <circle cx="60" cy="60" r="2.4" fill="#9E3B24" />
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

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#C59B27" stopOpacity="0.34" />
          <stop offset="70%" stopColor="#9E3B24" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.4" strokeOpacity="0.65" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.8" strokeDasharray="3 4" strokeOpacity="0.35" />

      {/* Interlocking Sacred Rings */}
      <circle
        cx="46"
        cy="65"
        r="21"
        stroke="#9E3B24"
        strokeWidth="2.2"
        fill="#9E3B24"
        fillOpacity="0.05"
      />
      <circle
        cx="74"
        cy="65"
        r="21"
        stroke="#C59B27"
        strokeWidth="2.2"
        fill="#C59B27"
        fillOpacity="0.08"
      />
      <circle cx="46" cy="65" r="16" stroke="#C59B27" strokeWidth="0.9" strokeOpacity="0.65" />
      <circle cx="74" cy="65" r="16" stroke="#9E3B24" strokeWidth="0.9" strokeOpacity="0.45" />

      {/* Sacred Diya / Lotus Crown Flame */}
      <g className="transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:transform-none">
        <path
          d="M60 19C55.5 25.5 54 31 60 36C66 31 64.5 25.5 60 19Z"
          fill="#C59B27"
          stroke="#9E3B24"
          strokeWidth="1.2"
        />
        <path d="M60 24C58.2 27.2 58 30.2 60 32.5C62 30.2 61.8 27.2 60 24Z" fill="#FAF6F0" />
        <path d="M49 33C53 31 56 32.5 58 35.5M71 33C67 31 64 32.5 62 35.5" stroke="#C59B27" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
      </g>
      <circle cx="60" cy="65" r="4" fill="#FAF6F0" stroke="#9E3B24" strokeWidth="1.6" />
      <circle cx="60" cy="65" r="1.6" fill="#C59B27" />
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

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C59B27" stopOpacity="0.34" />
          <stop offset="75%" stopColor="#9E3B24" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="13" y="13" width="94" height="94" rx="10" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.9" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} />

      {/* 3x3 Vastu Purusha Grid */}
      <line x1="44.3" y1="13" x2="44.3" y2="107" stroke="#C59B27" strokeWidth="1" opacity="0.6" />
      <line x1="75.7" y1="13" x2="75.7" y2="107" stroke="#C59B27" strokeWidth="1" opacity="0.6" />
      <line x1="13" y1="44.3" x2="107" y2="44.3" stroke="#C59B27" strokeWidth="1" opacity="0.6" />
      <line x1="13" y1="75.7" x2="107" y2="75.7" stroke="#C59B27" strokeWidth="1" opacity="0.6" />

      {/* Cardinal Direction Corner Dots */}
      <circle cx="28" cy="28" r="2" fill="#9E3B24" opacity="0.65" />
      <circle cx="92" cy="28" r="2" fill="#C59B27" opacity="0.85" />
      <circle cx="28" cy="92" r="2" fill="#C59B27" opacity="0.85" />
      <circle cx="92" cy="92" r="2" fill="#9E3B24" opacity="0.65" />

      {/* Brahmasthan center + Compass Needle */}
      <rect
        x="44.3"
        y="44.3"
        width="31.4"
        height="31.4"
        fill="#C59B27"
        fillOpacity="0.16"
        stroke="#9E3B24"
        strokeWidth="1.5"
      />
      <g
        style={{ transformOrigin: "60px 60px" }}
        className="transition-transform duration-500 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        <polygon points="60,23 65.5,60 60,54 54.5,60" fill="#9E3B24" />
        <polygon points="60,97 65.5,60 60,66 54.5,60" fill="#C59B27" />
      </g>
      <circle cx="60" cy="60" r="3.4" fill="#FAF6F0" stroke="#9E3B24" strokeWidth="1.5" />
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

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#C59B27" stopOpacity="0.32" />
          <stop offset="70%" stopColor="#9E3B24" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.4" strokeOpacity="0.65" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.8" strokeDasharray="3 4" strokeOpacity="0.35" />

      {/* Stylized Sacred Palm Silhouette */}
      <path
        d="M42 62V35a3.5 3.5 0 0 1 7 0v20m0-25a3.5 3.5 0 0 1 7 0v25m0-22a3.5 3.5 0 0 1 7 0v22m0-15a3.5 3.5 0 0 1 7 0v26c0 13-8 23-20 23h-2c-10 0-17-7-18-17l-3-16a3.5 3.5 0 0 1 6.8-1.4L42 62Z"
        stroke="#9E3B24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#F1E8DC"
      />
      {/* Heart, Head, Life & Fate Lines */}
      <path d="M44 65C51 64 58 67 64 73" stroke="#C59B27" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M43 72C52 72 60 76 66 83" stroke="#9E3B27" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M54 62C54 73 53 84 51 92" stroke="#C59B27" strokeWidth="1.65" strokeLinecap="round" />
      {/* Sacred Solar & Jupiter Mount Bindus */}
      <circle cx="48" cy="59" r="1.6" fill="#9E3B24" opacity="0.75" />
      <circle
        cx="59"
        cy="60"
        r="2.2"
        fill="#C59B27"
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

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${className}`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#C59B27" stopOpacity="0.4" />
          <stop offset="65%" stopColor="#9E3B24" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="52" fill="#FAF6F0" stroke="#C59B27" strokeWidth="1.4" strokeOpacity="0.65" />
      <circle cx="60" cy="60" r="46" fill={`url(#${glowId})`} stroke="#9E3B24" strokeWidth="0.8" strokeDasharray="3 4" strokeOpacity="0.35" />

      {/* Sacred Two-Tone Havan Flame */}
      <g
        style={{ transformOrigin: "60px 66px" }}
        className="transition-transform duration-300 group-hover:scale-y-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        <path
          d="M60 21C51.5 33.5 45.5 44 45.5 53C45.5 61.5 51.8 67 60 67C68.2 67 74.5 61.5 74.5 53C74.5 44 68.5 33.5 60 21Z"
          stroke="#9E3B24"
          strokeWidth="2"
          fill="#C59B27"
          fillOpacity="0.22"
        />
        <path
          d="M60 37C56.2 44.2 54 49.2 54 53.5C54 57.5 56.6 60.5 60 60.5C63.4 60.5 66 57.5 66 53.5C66 49.2 63.8 44.2 60 37Z"
          fill="#C59B27"
        />
      </g>

      {/* Stepped Vedic Havan Kund */}
      <polygon points="28,70 92,70 84,82 36,82" stroke="#9E3B24" strokeWidth="1.8" fill="#F1E8DC" />
      <polygon points="38,82 82,82 76,92 44,92" stroke="#C59B27" strokeWidth="1.6" fill="#FAF6F0" />
      <line x1="24" y1="96" x2="96" y2="96" stroke="#C59B27" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function BhagwatVyaspeethArtwork({
  className = "w-full h-full",
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 360"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id="vyasGlow" cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#C88A2B" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#7A1C1C" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="archFrame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3ECE1" />
          <stop offset="100%" stopColor="#FAF6F0" />
        </linearGradient>
      </defs>

      <rect width="480" height="360" fill="url(#archFrame)" />
      <circle cx="240" cy="155" r="155" fill="url(#vyasGlow)" />

      {/* Temple Arch Backdrop */}
      <path
        d="M80 330V165C80 78 152 24 240 24C328 24 400 78 400 165V330"
        stroke="#C88A2B"
        strokeWidth="1.8"
        opacity="0.65"
      />
      <path
        d="M96 330V168C96 90 160 40 240 40C320 40 384 90 384 168V330"
        stroke="#7A1C1C"
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.35"
      />

      {/* Sacred Mandala Halo */}
      <circle
        cx="240"
        cy="132"
        r="64"
        stroke="#C88A2B"
        strokeWidth="1.2"
        opacity="0.55"
      />
      <circle
        cx="240"
        cy="132"
        r="50"
        stroke="#7A1C1C"
        strokeWidth="1"
        opacity="0.3"
      />

      {/* Bhagwat Pothi Stand (Rehal) & Scripture */}
      <path
        d="M150 250L240 212L330 250L318 265L240 232L162 265Z"
        fill="#7A1C1C"
        stroke="#C88A2B"
        strokeWidth="1.8"
      />
      <path
        d="M162 222L240 202L318 222L305 244L240 226L175 244Z"
        fill="#FAF6F0"
        stroke="#C88A2B"
        strokeWidth="1.6"
      />
      <line x1="240" y1="202" x2="240" y2="230" stroke="#7A1C1C" strokeWidth="1.5" />

      {/* Center Brass Diya */}
      <path
        d="M240 122C232 135 230 144 240 152C250 144 248 135 240 122Z"
        fill="#C88A2B"
      />
      <path
        d="M240 130C236 138 235 144 240 149C245 144 244 138 240 130Z"
        fill="#FAF6F0"
      />
      <path
        d="M208 160H272C268 176 256 184 240 184C224 184 212 176 208 160Z"
        fill="#C88A2B"
        stroke="#7A1C1C"
        strokeWidth="1.4"
      />
      <rect x="226" y="184" width="28" height="6" rx="3" fill="#7A1C1C" />

      {/* Left & Right Brass Kalash */}
      <circle cx="122" cy="278" r="18" fill="#C88A2B" fillOpacity="0.22" stroke="#C88A2B" strokeWidth="1.5" />
      <path d="M114 260C114 252 130 252 130 260" stroke="#7A1C1C" strokeWidth="1.6" />
      <circle cx="358" cy="278" r="18" fill="#C88A2B" fillOpacity="0.22" stroke="#C88A2B" strokeWidth="1.5" />
      <path d="M350 260C350 252 366 252 366 260" stroke="#7A1C1C" strokeWidth="1.6" />

      {/* Marigold Garland Loops along Arch */}
      <circle cx="145" cy="96" r="5" fill="#C88A2B" opacity="0.7" />
      <circle cx="185" cy="64" r="5" fill="#7A1C1C" opacity="0.6" />
      <circle cx="240" cy="48" r="6" fill="#C88A2B" opacity="0.85" />
      <circle cx="295" cy="64" r="5" fill="#7A1C1C" opacity="0.6" />
      <circle cx="335" cy="96" r="5" fill="#C88A2B" opacity="0.7" />

      {/* Base Altar Line */}
      <line x1="56" y1="302" x2="424" y2="302" stroke="#C88A2B" strokeWidth="1.8" />
    </svg>
  );
}
