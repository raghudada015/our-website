import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewPageClient } from "@/components/review/ReviewPageClient";
import { EditorialPaperGrain } from "@/components/ui/EditorialBackground";

export const metadata: Metadata = {
  title: "Share a Devotee Review | Pujya Shree Raghu Dada",
  description:
    "Share your consultation, Vastu, Live NRI E-Pooja, or Shrimad Bhagwat Katha reflection with Pujya Shree Raghu Dada's Seva Desk.",
  alternates: {
    canonical: "/review",
  },
};

export default function ReviewPage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-[#FAF6F0]">
      <EditorialPaperGrain />
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[#5C534A]">
            Loading devotee reflection form...
          </div>
        }
      >
        <ReviewPageClient />
      </Suspense>
    </main>
  );
}
