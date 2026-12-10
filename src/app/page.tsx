import type { Metadata } from "next";
import { BookingProcessSection } from "@/components/home/BookingProcessSection";
import { DevoteeBlessingsSection } from "@/components/home/DevoteeBlessingsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FeaturedServicesSection } from "@/components/home/FeaturedServicesSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { HeroSection } from "@/components/home/HeroSection";
import { LineageSnapshotSection } from "@/components/home/LineageSnapshotSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { TrustBar } from "@/components/home/TrustBar";
// import { ViralMediaSection } from "@/components/home/ViralMediaSection";
// import { UpcomingKathaSection } from "@/components/media/UpcomingKathaSection";
import { StructuredData } from "@/components/seo/StructuredData";
import { SacredGuidanceFinder } from "@/components/services/SacredGuidanceFinder";

export const metadata: Metadata = {
  title: {
    absolute:
      "Pujya Shree Raghu Dada | Bhagwatacharya, Vedic Astrologer & Ritual Guide",
  },
  description:
    "Book fixed-slot Vedic astrology consultations, live NRI E-Pooja & Sankalp Vidhi, in-person Poojas, and Shrimad Bhagwat Katha invitations with Pujya Shree Raghu Dada.",
};

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <StructuredData />
      <HeroSection />
      <TrustBar />
      <FeaturedServicesSection />
      <BookingProcessSection />
      <section className="bg-ivory py-10 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SacredGuidanceFinder />
        </div>
      </section>
      <LineageSnapshotSection />
      <DevoteeBlessingsSection />
      {/* <ViralMediaSection /> */}
      <TestimonialsSection />
      <FaqSection />
      {/* <UpcomingKathaSection /> */}
      <FinalCtaSection />
    </main>
  );
}
