import type { Metadata } from "next";
import { BookingProcessSection } from "@/components/home/BookingProcessSection";
import { ConsultationTracksSection } from "@/components/home/ConsultationTracksSection";
import { DevoteeBlessingsSection } from "@/components/home/DevoteeBlessingsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FeaturedServicesSection } from "@/components/home/FeaturedServicesSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { FourPillarsSection } from "@/components/home/FourPillarsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { LineageSnapshotSection } from "@/components/home/LineageSnapshotSection";
import { TrustBar } from "@/components/home/TrustBar";
import { ViralMediaSection } from "@/components/home/ViralMediaSection";
// import { UpcomingKathaSection } from "@/components/media/UpcomingKathaSection";
import { StructuredData } from "@/components/seo/StructuredData";
import { SacredGuidanceFinder } from "@/components/services/SacredGuidanceFinder";
import { ScrollProgressAura } from "@/components/ui/MotionPrimitives";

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
    <main className="flex flex-1 flex-col overflow-x-clip">
      <ScrollProgressAura />
      <StructuredData />
      <HeroSection />
      <TrustBar />
      <ConsultationTracksSection />
      <FourPillarsSection />
      <FeaturedServicesSection />
      <BookingProcessSection />
      <section className="bg-ivory py-10 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SacredGuidanceFinder />
        </div>
      </section>
      <LineageSnapshotSection />
      <DevoteeBlessingsSection />
      <ViralMediaSection />
      <FaqSection />
      {/* <UpcomingKathaSection /> */}
      <FinalCtaSection />
    </main>
  );
}
