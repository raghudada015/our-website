"use client";

import { useState } from "react";

const STAR_VALUES = [1, 2, 3, 4, 5] as const;

const RATING_LABELS: Record<number, string> = {
  1: "Needs Attention",
  2: "Fair",
  3: "Helpful",
  4: "Serene & Insightful",
  5: "Deeply Grateful",
};

export function clampStarRating(rating?: number | null): number {
  if (typeof rating !== "number" || Number.isNaN(rating)) return 5;
  return Math.min(5, Math.max(1, Math.round(rating)));
}

function StarGlyph({
  filled,
  className = "h-4 w-4",
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? "0.6" : "1.25"}
      className={className}
      aria-hidden="true"
    >
      <path d="M8 1.5l1.95 4 4.4.65-3.18 3.1.75 4.38L8 11.56l-3.92 2.07.75-4.38-3.18-3.1 4.4-.65L8 1.5Z" />
    </svg>
  );
}

export function SacredStarRatingDisplay({
  rating,
  sizeClassName = "h-4 w-4",
}: {
  rating?: number | null;
  sizeClassName?: string;
}) {
  const activeStars = clampStarRating(rating);

  return (
    <div
      aria-label={`${activeStars} out of 5 stars`}
      className="inline-flex items-center gap-0.5"
    >
      {STAR_VALUES.map((star) => {
        const isFilled = star <= activeStars;
        return (
          <span
            key={star}
            className={isFilled ? "text-[#C59B27]" : "text-[#D4C5B2]"}
          >
            <StarGlyph filled={isFilled} className={sizeClassName} />
          </span>
        );
      })}
    </div>
  );
}

export function SacredStarRatingInput({
  idPrefix,
  value,
  onChange,
}: {
  idPrefix: string;
  value: number;
  onChange: (nextRating: number) => void;
}) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const activeValue = clampStarRating(value);
  const displayStars = hoveredStar ?? activeValue;
  const labelId = `${idPrefix}-rating-label`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          id={labelId}
          className="block text-sm font-semibold text-[#231B15]"
        >
          Your Star Rating <span className="text-[#7A1C1C]">*</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/45 bg-[#F3ECE1] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#7A1C1C]">
          <span>{displayStars} / 5</span>
          <span aria-hidden="true" className="text-[#C88A2B]">
            •
          </span>
          <span>{RATING_LABELS[displayStars] ?? "Deeply Grateful"}</span>
        </span>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onMouseLeave={() => setHoveredStar(null)}
        className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-border-subtle bg-[#F3ECE1]/65 p-1.5"
      >
        {STAR_VALUES.map((star) => {
          const isChecked = star === activeValue;
          const isLit = star <= displayStars;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-label={`${star} out of 5 stars (${RATING_LABELS[star]})`}
              onMouseEnter={() => setHoveredStar(star)}
              onFocus={() => setHoveredStar(star)}
              onBlur={() => setHoveredStar(null)}
              onClick={() => onChange(star)}
              className={`inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center rounded-lg border transition-all ${
                isChecked
                  ? "border-[#C59B27] bg-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                  : "border-transparent hover:border-[#C59B27]/40 hover:bg-[#FAF6F0]/70"
              } ${isLit ? "text-[#C59B27]" : "text-[#CBBBA6]"}`}
            >
              <StarGlyph filled={isLit} className="h-6 w-6" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
