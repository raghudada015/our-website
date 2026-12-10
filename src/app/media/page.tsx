import { redirect } from "next/navigation";

export default function MediaPage() {
  redirect("/");
}

/*
// Sacred Media (/media) archive temporarily commented out for later activation.
import type { Metadata } from "next";
import { CuratedMediaArchive } from "@/components/media/CuratedMediaArchive";
import { MediaArchiveClient } from "@/components/media/MediaArchiveClient";
import { MediaClosingCta } from "@/components/media/MediaClosingCta";
import { MediaHeroSection } from "@/components/media/MediaHeroSection";
import { UpcomingKathaSection } from "@/components/media/UpcomingKathaSection";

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
    <main className="flex flex-1 flex-col">
      <MediaHeroSection />
      <MediaArchiveClient />
      <CuratedMediaArchive />
      <UpcomingKathaSection />
      <MediaClosingCta />
    </main>
  );
}
*/
