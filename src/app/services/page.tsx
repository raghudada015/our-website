import type { Metadata } from "next";
import { DevoteeBlessingsSection } from "@/components/home/DevoteeBlessingsSection";
import { AstrologyVastuCatalog } from "@/components/services/AstrologyVastuCatalog";
import { BhagwatKathaSection } from "@/components/services/BhagwatKathaSection";
import { GlobalScheduleCurrencyBar } from "@/components/services/GlobalScheduleCurrencyBar";
import { PoojaCatalogSection } from "@/components/services/PoojaCatalogSection";
import { SacredGuidanceFinder } from "@/components/services/SacredGuidanceFinder";
import { ServicesHeroSection } from "@/components/services/ServicesHeroSection";

export const metadata: Metadata = {
  title: {
    absolute:
      "Services | Astrology, Vastu, Pooja & Bhagwat Katha — Pujya Shree Raghu Dada",
  },
  description:
    "Book fixed-slot Vedic astrology and Vastu Shastra consultations online in INR or USD, or connect directly with Pujya Shree Raghu Dada's desk for Pooja, Live E-Pooja, and Shrimad Bhagwat Katha.",
};

export default function ServicesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <ServicesHeroSection />
      <GlobalScheduleCurrencyBar />
      <div className="bg-ivory py-8 md:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SacredGuidanceFinder />
        </div>
      </div>
      <AstrologyVastuCatalog />
      <PoojaCatalogSection />
      <BhagwatKathaSection />
      <DevoteeBlessingsSection />
    </main>
  );
}
