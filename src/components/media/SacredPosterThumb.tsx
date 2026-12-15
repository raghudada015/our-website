"use client";

import Image from "next/image";
import { useState } from "react";
import { buildYouTubeThumbnailCandidates } from "@/lib/mediaHelpers";

interface SacredPosterThumbProps {
  youtubeVideoId?: string;
  aspect: "vertical" | "landscape";
  alt: string;
  fallbackSrc: string;
  sizes: string;
  eager?: boolean;
  className?: string;
}

/**
 * Renders an authentic YouTube thumbnail aligned to the video aspect ratio with
 * automatic fallback progression across YouTube CDN sizes and onto a sacred
 * fallback photograph so cards never render broken images or black bars.
 */
export function SacredPosterThumb({
  youtubeVideoId,
  aspect,
  alt,
  fallbackSrc,
  sizes,
  eager = false,
  className = "object-cover object-center transition-transform duration-700 ease-out group-hover/poster:scale-105",
}: SacredPosterThumbProps) {
  const candidates = youtubeVideoId
    ? buildYouTubeThumbnailCandidates(youtubeVideoId, aspect)
    : [];
  const [candidateIndex, setCandidateIndex] = useState(0);

  const activeYouTubeSrc = candidates[candidateIndex] ?? null;

  if (activeYouTubeSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={activeYouTubeSrc}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        onError={() => {
          setCandidateIndex((prev) => prev + 1);
        }}
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    );
  }

  return (
    <Image
      src={fallbackSrc}
      alt={alt}
      fill
      priority={eager}
      loading={eager ? "eager" : "lazy"}
      sizes={sizes}
      className={className}
    />
  );
}
