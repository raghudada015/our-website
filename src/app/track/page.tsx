import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingLookupClient } from "@/components/track/BookingLookupClient";

export const metadata: Metadata = {
  title: "Check Booking & Inquiry Status",
  description:
    "Look up your confirmed Vedic Astrology or Vastu consultation time, download your calendar invite, or track your Pooja and Shrimad Bhagwat Katha inquiry.",
};

export default function TrackPage() {
  return (
    <main className="flex-1 overflow-x-clip bg-ivory py-12 pb-24 md:py-16 md:pb-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-border-subtle bg-parchment p-6 md:p-8">
              <p className="text-sm text-umber">Loading status lookup...</p>
            </div>
          }
        >
          <BookingLookupClient />
        </Suspense>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-border-subtle pt-6 text-sm text-umber">
          <Link
            href="/faq"
            className="inline-flex min-h-[44px] items-center font-medium text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
          >
            Read Preparation Guide &amp; FAQs
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-kumkum"
          >
            Submit a New Pooja or Katha Inquiry
          </Link>
        </div>
      </div>
    </main>
  );
}
