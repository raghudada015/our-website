/**
 * Bespoke Warm Traditional SVG Artwork & Discipline Visuals
 * Matches palette: Ivory (#FAF6F0), Parchment (#F3ECE1), Kumkum (#7A1C1C), Marigold (#C88A2B).
 */

export function KundliChartArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" className={className}>
      <rect
        x="10"
        y="10"
        width="100"
        height="100"
        rx="8"
        fill="#FAF6F0"
        stroke="#C88A2B"
        strokeWidth="2"
      />
      {/* North Indian Diamond Kundli Grid */}
      <line x1="10" y1="10" x2="110" y2="110" stroke="#C88A2B" strokeWidth="1.2" opacity="0.7" />
      <line x1="110" y1="10" x2="10" y2="110" stroke="#C88A2B" strokeWidth="1.2" opacity="0.7" />
      <polygon
        points="60,10 110,60 60,110 10,60"
        stroke="#7A1C1C"
        strokeWidth="1.6"
        fill="#7A1C1C"
        fillOpacity="0.04"
      />
      {/* Planetary / Nakshatra nodes */}
      <circle cx="60" cy="34" r="3.5" fill="#7A1C1C" />
      <circle cx="86" cy="60" r="3" fill="#C88A2B" />
      <circle cx="60" cy="86" r="3" fill="#C88A2B" />
      <circle cx="34" cy="60" r="3" fill="#7A1C1C" />
      <circle cx="60" cy="60" r="6" fill="#FAF6F0" stroke="#C88A2B" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="2.2" fill="#7A1C1C" />
    </svg>
  );
}

export function MarriageMilanArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" className={className}>
      <circle
        cx="60"
        cy="60"
        r="50"
        fill="#FAF6F0"
        stroke="#E2D5C1"
        strokeWidth="1.5"
      />
      {/* Interlocking Sacred Rings + Lotus Crown */}
      <circle
        cx="46"
        cy="64"
        r="22"
        stroke="#7A1C1C"
        strokeWidth="2.4"
        fill="#7A1C1C"
        fillOpacity="0.04"
      />
      <circle
        cx="74"
        cy="64"
        r="22"
        stroke="#C88A2B"
        strokeWidth="2.4"
        fill="#C88A2B"
        fillOpacity="0.06"
      />
      {/* Sacred Diya / Lotus Sparkle above */}
      <path
        d="M60 20C56 26 54 31 60 36C66 31 64 26 60 20Z"
        fill="#C88A2B"
      />
      <circle cx="60" cy="64" r="3.5" fill="#7A1C1C" />
    </svg>
  );
}

export function VastuMandalaArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" className={className}>
      <rect
        x="14"
        y="14"
        width="92"
        height="92"
        rx="10"
        fill="#FAF6F0"
        stroke="#C88A2B"
        strokeWidth="2"
      />
      {/* 3x3 Vastu Purusha Grid */}
      <line x1="44.6" y1="14" x2="44.6" y2="106" stroke="#C88A2B" strokeWidth="1" opacity="0.55" />
      <line x1="75.3" y1="14" x2="75.3" y2="106" stroke="#C88A2B" strokeWidth="1" opacity="0.55" />
      <line x1="14" y1="44.6" x2="106" y2="44.6" stroke="#C88A2B" strokeWidth="1" opacity="0.55" />
      <line x1="14" y1="75.3" x2="106" y2="75.3" stroke="#C88A2B" strokeWidth="1" opacity="0.55" />
      {/* Brahmasthan center + Compass needle */}
      <rect
        x="44.6"
        y="44.6"
        width="30.7"
        height="30.7"
        fill="#C88A2B"
        fillOpacity="0.14"
        stroke="#7A1C1C"
        strokeWidth="1.4"
      />
      <polygon points="60,24 65,60 60,54 55,60" fill="#7A1C1C" />
      <polygon points="60,96 65,60 60,66 55,60" fill="#C88A2B" />
      <circle cx="60" cy="60" r="3" fill="#FAF6F0" stroke="#7A1C1C" strokeWidth="1.5" />
    </svg>
  );
}

export function HastrekhaPalmArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" className={className}>
      <circle
        cx="60"
        cy="60"
        r="50"
        fill="#FAF6F0"
        stroke="#E2D5C1"
        strokeWidth="1.5"
      />
      {/* Stylized Sacred Palm Silhouette */}
      <path
        d="M42 62V35a3.5 3.5 0 0 1 7 0v20m0-25a3.5 3.5 0 0 1 7 0v25m0-22a3.5 3.5 0 0 1 7 0v22m0-15a3.5 3.5 0 0 1 7 0v26c0 13-8 23-20 23h-2c-10 0-17-7-18-17l-3-16a3.5 3.5 0 0 1 6.8-1.4L42 62Z"
        stroke="#7A1C1C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#F3ECE1"
      />
      {/* Life, Head, Heart & Fate Lines */}
      <path
        d="M44 65C51 64 58 67 64 73"
        stroke="#C88A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M43 72C52 72 60 76 66 83"
        stroke="#7A1C1C"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M54 62C54 73 53 84 51 92"
        stroke="#C88A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VedicHavanArtwork({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" className={className}>
      <circle
        cx="60"
        cy="60"
        r="50"
        fill="#FAF6F0"
        stroke="#E2D5C1"
        strokeWidth="1.5"
      />
      {/* Sacred Havan Flame */}
      <path
        d="M60 22C52 34 46 44 46 53C46 61.5 52 67 60 67C68 67 74 61.5 74 53C74 44 68 34 60 22Z"
        stroke="#9E3B24"
        strokeWidth="2"
        fill="#C59B27"
        fillOpacity="0.18"
      />
      <path
        d="M60 39C56.5 45.5 54.5 50 54.5 54C54.5 57.8 57 60.5 60 60.5C63 60.5 65.5 57.8 65.5 54C65.5 50 63.5 45.5 60 39Z"
        fill="#C59B27"
      />
      {/* Stepped Vedic Havan Kund */}
      <polygon
        points="28,70 92,70 84,82 36,82"
        stroke="#7A1C1C"
        strokeWidth="1.8"
        fill="#F3ECE1"
      />
      <polygon
        points="38,82 82,82 76,92 44,92"
        stroke="#C59B27"
        strokeWidth="1.6"
        fill="#FAF6F0"
      />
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
