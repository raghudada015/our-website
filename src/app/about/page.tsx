import type { Metadata } from "next";
import { AboutCtaSection } from "@/components/about/AboutCtaSection";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { LineageStorySection } from "@/components/about/LineageStorySection";
import { PhilosophyEthicsSection } from "@/components/about/PhilosophyEthicsSection";
import { SacredGallerySection } from "@/components/about/SacredGallerySection";

export const metadata: Metadata = {
  title: {
    absolute:
      "About Pujya Shree Raghu Dada | Lineage & Bhagwatacharya Journey",
  },
  description:
    "Discover the spiritual lineage of Pujya Shree Raghu Dada, Youngster Bhagwatacharya and son of Pujya Shree Harshad Dada, serving families across India and worldwide.",
};

export default function AboutPage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip">
      <AboutHeroSection />
      <LineageStorySection />
      <PhilosophyEthicsSection />
      <SacredGallerySection />
      <AboutCtaSection />
    </main>
  );
}
