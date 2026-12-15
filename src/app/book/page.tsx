import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlowClient } from "@/components/booking/BookingFlowClient";

export const metadata: Metadata = {
  title: {
    absolute:
      "Book Astrology & Vastu Consultation | Pujya Shree Raghu Dada",
  },
  description:
    "Book a fixed-slot Vedic astrology, Kundli Milan, Muhurat, or Vastu Shastra consultation online with Pujya Shree Raghu Dada in your local timezone.",
};

function BookingShellFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-8 text-center">
        <p className="font-serif text-lg font-semibold text-ink">
          Loading consultation schedule…
        </p>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip bg-ivory">
      <Suspense fallback={<BookingShellFallback />}>
        <BookingFlowClient />
      </Suspense>
    </main>
  );
}
