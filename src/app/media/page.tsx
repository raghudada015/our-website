import type { Metadata } from "next";
import { MediaArchiveClient } from "@/components/media/MediaArchiveClient";
import { MediaClosingCta } from "@/components/media/MediaClosingCta";
import { MediaHeroSection } from "@/components/media/MediaHeroSection";

export const metadata: Metadata = {
  title: {
    absolute:
      "Media & Shrimad Bhagwat Katha Archive | Pujya Shree Raghu Dada",
  },
  description:
    "Watch Pujya Shree Raghu Dada's official YouTube Shrimad Bhagwat Katha discourses, viral Instagram reels, and Vedic astrology insights across India and worldwide.",
};

export default function MediaPage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip">
      <MediaHeroSection />
      <MediaArchiveClient />
      <MediaClosingCta />
    </main>
  );
}
