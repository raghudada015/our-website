"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShareReflectionForm } from "@/components/home/ShareReflectionForm";
import type { ReflectionOfferingCategory } from "@/lib/types";

const ALLOWED_CATEGORIES = new Set<ReflectionOfferingCategory>([
  "Astrology & Kundli",
  "Vastu Shastra",
  "Live NRI E-Pooja",
  "Shrimad Bhagwat Katha",
]);

export function ReviewPageClient() {
  const searchParams = useSearchParams();

  const defaultName = searchParams.get("name")?.trim() ?? "";
  const defaultCity = searchParams.get("city")?.trim() ?? "";
  const defaultCountry = searchParams.get("country")?.trim() ?? "";
  const referenceId = searchParams.get("ref")?.trim() ?? "";
  const rawCat = searchParams.get("category")?.trim() ?? "";
  const defaultCategory: ReflectionOfferingCategory = ALLOWED_CATEGORIES.has(
    rawCat as ReflectionOfferingCategory
  )
    ? (rawCat as ReflectionOfferingCategory)
    : "Astrology & Kundli";

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-16">
      <div className="mb-8 space-y-2 text-center">
        <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
          Devotee Gratitude &amp; Blessings
        </p>
        <h1 className="text-sacred-gradient font-display text-3xl font-semibold leading-tight sm:text-4xl">
          Share Your Experience with Pujya Shree Raghu Dada
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#5C534A] sm:text-base">
          Your calm reflection helps fellow families in India and worldwide
          choose Vedic guidance with confidence.
        </p>
        {referenceId ? (
          <p className="inline-flex items-center rounded-full border border-[#C59B27]/50 bg-[#F2E9DC] px-3 py-1 font-mono text-xs font-semibold text-[#9E3B24]">
            Booking Ref: {referenceId}
          </p>
        ) : null}
      </div>

      <div className="temple-card-ivory gold-shimmer-border rounded-3xl p-2 shadow-[var(--shadow-card)] sm:p-4">
        <ShareReflectionForm
          key={`${defaultName}-${defaultCity}-${defaultCountry}-${defaultCategory}-${referenceId}`}
          defaultName={defaultName}
          defaultCity={defaultCity}
          defaultCountry={defaultCountry}
          defaultCategory={defaultCategory}
          referenceId={referenceId || undefined}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#FAF6F0] px-5 py-2 text-[#1E1B18] transition-colors hover:border-[#9E3B24] hover:text-[#9E3B24]"
        >
          ← Return to Home
        </Link>
        <Link
          href="/book"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#9E3B24] bg-[#9E3B24] px-5 py-2 text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
        >
          Book a Consultation →
        </Link>
      </div>
    </section>
  );
}
