import type { Metadata } from "next";
import { BookingProcessSection } from "@/components/home/BookingProcessSection";
import { DevoteeBlessingsSection } from "@/components/home/DevoteeBlessingsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { FourPillarsSection } from "@/components/home/FourPillarsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { LineageSnapshotSection } from "@/components/home/LineageSnapshotSection";
import { SacredCeremoniesKathaSection } from "@/components/home/SacredCeremoniesKathaSection";
import { ViralMediaSection } from "@/components/home/ViralMediaSection";
import { StructuredData } from "@/components/seo/StructuredData";
import {
  EditorialPaperGrain,
  VedicLotusDivider,
} from "@/components/ui/EditorialBackground";
import {
  ScrollOpenStage,
  ScrollProgressAura,
} from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: {
    absolute:
      "Pujya Shree Raghu Dada | International Astrologer, Vastu & Bhagwatacharya",
  },
  description:
    "Official portal of Pujya Shree Raghu Dada (Surat, Gujarat) — International Astrologer & Vastu Consultant, Yuvakathakar for Shrimad Bhagwat Katha, Live NRI E-Pooja, and Vedic Guidance worldwide.",
};

export default function HomePage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-[#FAF6F0]">
      <EditorialPaperGrain />
      <ScrollProgressAura />
      <StructuredData />

      {/* Chapter 1: Editorial Hero + Instant Quick-Service Strip */}
      <HeroSection />

      {/* Chapter 2: Unified India / NRI Consultation Matrix */}
      <ScrollOpenStage>
        <FourPillarsSection />
      </ScrollOpenStage>

      {/* Chapter 3: Interactive Sacred Ministry & Katha Showcase */}
      <ScrollOpenStage>
        <SacredCeremoniesKathaSection />
      </ScrollOpenStage>

      {/* Chapter 4: Cinema-Grade Sacred Media Spotlight & Reels */}
      <ScrollOpenStage>
        <ViralMediaSection />
      </ScrollOpenStage>

      {/* Chapter 5: Acharya Bento Dossier & Interactive 4-Kendra Astrolabe */}
      <ScrollOpenStage>
        <LineageSnapshotSection />
      </ScrollOpenStage>

      {/* Chapter 6: Illustrated 3-Step Journey + Verified Devotee Blessings */}
      <ScrollOpenStage>
        <BookingProcessSection />
      </ScrollOpenStage>
      <ScrollOpenStage>
        <DevoteeBlessingsSection />
      </ScrollOpenStage>

      <VedicLotusDivider surfaceClassName="bg-[#FDFBF7]" />

      {/* Chapter 7: Concise FAQ & Temple-Border Closing Invitation */}
      <ScrollOpenStage>
        <FaqSection />
      </ScrollOpenStage>
      <VedicLotusDivider surfaceClassName="bg-[#EFE5D6]/55" />
      <ScrollOpenStage>
        <FinalCtaSection />
      </ScrollOpenStage>
    </main>
  );
}
