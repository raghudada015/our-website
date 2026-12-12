import type { Metadata } from "next";
import { DevoteeBlessingsSection } from "@/components/home/DevoteeBlessingsSection";
import { GlobalScheduleCurrencyBar } from "@/components/services/GlobalScheduleCurrencyBar";
import { ServicesCatalogExplorer } from "@/components/services/ServicesCatalogExplorer";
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
      <ServicesCatalogExplorer />
      <DevoteeBlessingsSection />
    </main>
  );
}
