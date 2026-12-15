import type { Metadata } from "next";
import { ServicesCatalogExplorer } from "@/components/services/ServicesCatalogExplorer";
import { ServicesHeroSection } from "@/components/services/ServicesHeroSection";

export const metadata: Metadata = {
  title: {
    absolute:
      "Services | Astrology, Vastu, 8 Yagnas, 9 Pujas & Bhagwat Katha — Pujya Shree Raghu Dada",
  },
  description:
    "Explore fixed-slot Astrology & Vastu consultations with live INR & NRI timezone pricing, Sacred Yagnas, Pujas & Paths, and Shreemad Bhagwat Katha.",
};

export default function ServicesPage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip bg-[#FAF6F0]">
      <ServicesHeroSection />
      <ServicesCatalogExplorer />
    </main>
  );
}
