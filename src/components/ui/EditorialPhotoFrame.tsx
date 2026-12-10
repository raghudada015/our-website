"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { MediaAssetAspect } from "@/lib/mediaAssets";

export interface EditorialPhotoFrameProps {
  src: string;
  alt: string;
  aspect?: MediaAssetAspect;
  variant?: "arch" | "framed";
  eyebrow?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
  overlaySlot?: ReactNode;
}

const ASPECT_CLASS_MAP: Record<MediaAssetAspect, string> = {
  "4/5": "aspect-[4/5]",
  "4/3": "aspect-[4/3]",
  "16/9": "aspect-video",
  "9/16": "aspect-[9/16]",
};

export function EditorialPhotoFrame({
  src,
  alt,
  aspect = "4/5",
  variant = "framed",
  eyebrow,
  fallbackTitle,
  fallbackSubtitle,
  priority = false,
  className = "",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 480px",
  overlaySlot,
}: EditorialPhotoFrameProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const aspectClass = ASPECT_CLASS_MAP[aspect];
  const isArch = variant === "arch";

  return (
    <div
      className={`${
        isArch
          ? "rounded-t-[12.5rem] rounded-b-3xl border border-marigold/60 bg-parchment p-3"
          : "rounded-2xl border border-border-subtle bg-parchment p-2.5 sm:p-3"
      } ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden ${aspectClass} ${
          isArch
            ? "rounded-t-[11.75rem] rounded-b-2xl border border-border-subtle bg-ivory"
            : "rounded-xl border border-marigold/35 bg-ivory"
        }`}
      >
        {/* Warm Traditional Sacred Fallback (visible immediately & if asset is absent) */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center px-6 py-8 text-center ${
            isArch
              ? "bg-gradient-to-b from-[#FFFDF9] via-parchment to-[#E9DBC5] pb-12"
              : "bg-parchment/70"
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-3 border ${
              isArch
                ? "rounded-t-[11rem] rounded-b-xl border-marigold/30"
                : "rounded-lg border-marigold/25"
            }`}
          />

          {!overlaySlot ? (
            <div className="relative z-10 flex flex-col items-center">
              <div
                aria-hidden="true"
                className={`mb-4 flex items-center justify-center rounded-full border border-marigold/50 bg-ivory text-kumkum ${
                  aspect === "4/5" ? "h-28 w-28 sm:h-32 sm:w-32" : "h-20 w-20"
                }`}
              >
                <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12">
                  <path
                    d="M32 10C28.5 17 27 23.5 27 29.5C27 35 29.3 39.2 32 41.5C34.7 39.2 37 35 37 29.5C37 23.5 35.5 17 32 10Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M17.5 36.5C20.5 31 24.5 29 28.5 30.2M46.5 36.5C43.5 31 39.5 29 35.5 30.2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M20 45.5C24 43.2 28 42.2 32 42.2C36 42.2 40 43.2 44 45.5"
                    stroke="#C88A2B"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle cx="32" cy="49.5" r="2.2" fill="#C88A2B" />
                </svg>
              </div>

              {eyebrow ? (
                <p className="font-serif text-[11px] font-semibold uppercase tracking-[0.2em] text-kumkum sm:text-xs">
                  {eyebrow}
                </p>
              ) : null}

              <p className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                {fallbackTitle}
              </p>

              {fallbackSubtitle ? (
                <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-umber">
                  {fallbackSubtitle}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Real Photograph Layer (swaps in cleanly once placed in public/images/) */}
        {!hasError ? (
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              setHasError(true);
              setIsLoaded(false);
            }}
            className={`object-cover object-center transition-opacity duration-300 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : null}

        {/* Optional Editorial Overlay Slot */}
        {overlaySlot ? (
          <div className="relative z-20 h-full w-full">{overlaySlot}</div>
        ) : null}
      </div>
    </div>
  );
}
