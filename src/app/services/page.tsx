import type { Metadata } from "next";
import { ServicesCatalogExplorer } from "@/components/services/ServicesCatalogExplorer";
import { ServicesHeroSection } from "@/components/services/ServicesHeroSection";

export const metadata: Metadata = {
  title: {
    absolute:
      "Services | Astrology, Vastu, 8 Yagnas, 9 Pujas & Bhagwat Katha — Pujya Shree Raghu Dada",
  },
  description:
    "Explore fixed-slot Astrology & Vastu consultations (₹501 / ₹2,100 in India; $25 / $51 NRI), 8 Sacred Yagnas, 9 Pujas & Paths, and Shreemad Bhagwat Katha.",
};

export default function ServicesPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#FAF6F0]">
      <ServicesHeroSection />
      <ServicesCatalogExplorer />
    </main>
  );
}
