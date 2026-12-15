import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactDeskInfo } from "@/components/contact/ContactDeskInfo";
import { ContactHeaderSection } from "@/components/contact/ContactHeaderSection";
import { InquiryFormClient } from "@/components/contact/InquiryFormClient";

export const metadata: Metadata = {
  title: {
    absolute: "Contact & Katha Desk | Pujya Shree Raghu Dada",
  },
  description:
    "Connect with Pujya Shree Raghu Dada's Seva Desk to plan a personalized Vedic Pooja, Live NRI E-Pooja, or Shrimad Bhagwat Katha across India and worldwide.",
};

function InquiryFormFallback() {
  return (
    <div className="rounded-2xl border border-border-subtle bg-parchment/60 p-8 text-center">
      <p className="font-serif text-lg font-semibold text-ink">
        Loading inquiry form…
      </p>
    </div>
  );
}

export default function ContactPage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip bg-ivory">
      {/* Editorial Header Banner */}
      <ContactHeaderSection />

      {/* Main 12-Column Layout */}
      <section className="bg-ivory py-10 md:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-7">
            <Suspense fallback={<InquiryFormFallback />}>
              <InquiryFormClient />
            </Suspense>
          </div>

          <div className="lg:col-span-5">
            <ContactDeskInfo />
          </div>
        </div>
      </section>
    </main>
  );
}
