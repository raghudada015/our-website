import type { Metadata } from "next";
import { DevoteeFaqClient } from "@/components/faq/DevoteeFaqClient";
import { FAQ_ITEMS } from "@/lib/faqData";

export const metadata: Metadata = {
  title: "Devotee Preparation Guide & FAQs",
  description:
    "Practical preparation tips and answers for Janma Kundli, Vastu Shastra, Live NRI E-Pooja, Griha Pravesh, and Shrimad Bhagwat Katha requests with Pujya Shree Raghu Dada.",
};

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.prepTip
          ? `${item.answer} Preparation Tip: ${item.prepTip}`
          : item.answer,
      },
    })),
  };

  return (
    <main className="flex-1 overflow-x-clip bg-ivory py-12 pb-24 md:py-20 md:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header Band */}
        <header className="max-w-3xl border-b border-border-subtle pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Radhe Radhe • Devotee Guide
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
            Preparation Guide &amp; Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
            Everything families across India and worldwide need to prepare for
            fixed-slot Vedic Astrology &amp; Vastu consultations or personalized
            Pooja, Live NRI E-Pooja, and Shrimad Bhagwat Katha inquiries.
          </p>
        </header>

        <div className="mt-8">
          <DevoteeFaqClient />
        </div>
      </div>
    </main>
  );
}
