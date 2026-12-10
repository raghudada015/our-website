import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";
import { SERVICES_SEED } from "@/lib/mockData";
import { siteConfig } from "@/lib/siteConfig";
import type { Service } from "@/lib/types";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

function findActiveService(slugOrId: string): Service | undefined {
  return SERVICES_SEED.find(
    (service) =>
      service.isActive &&
      (service.slug === slugOrId || service.id === slugOrId)
  );
}

export async function generateStaticParams() {
  return SERVICES_SEED.filter((service) => service.isActive).map(
    (service) => ({
      slug: service.slug,
    })
  );
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = findActiveService(slug);

  if (!service) {
    return {
      title: "Offering Not Found — Pujya Shree Raghu Dada",
    };
  }

  const canonicalUrl = `${siteConfig.siteUrl}/services/${service.slug}`;
  const title = `${service.title} — ${siteConfig.brandName}`;
  const description = service.shortDescription;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      siteName: siteConfig.brandName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = findActiveService(slug);

  if (!service) {
    notFound();
  }

  const canonicalUrl = `${siteConfig.siteUrl}/services/${service.slug}`;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDescription,
    url: canonicalUrl,
    provider: {
      "@type": "Person",
      name: siteConfig.brandName,
      url: siteConfig.siteUrl,
      telephone: siteConfig.deskPhoneE164,
    },
    areaServed: [
      "India",
      "United States",
      "United Kingdom",
      "Canada",
      "United Arab Emirates",
      "Australia",
    ],
  };

  // Strict business rule: only fixed-slot Astrology & Vastu consultations publish fixed prices in JSON-LD
  if (service.bookingMode === "fixed-slot" && service.pricing) {
    jsonLd.offers = [
      {
        "@type": "Offer",
        priceCurrency: "INR",
        price: String(Math.round(service.pricing.inrMinor / 100)),
        availability: "https://schema.org/InStock",
        url: `${siteConfig.siteUrl}/book?service=${service.id}`,
      },
      {
        "@type": "Offer",
        priceCurrency: "USD",
        price: String(Math.round(service.pricing.usdMinor / 100)),
        availability: "https://schema.org/InStock",
        url: `${siteConfig.siteUrl}/book?service=${service.id}`,
      },
    ];
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ServiceDetailClient initialService={service} />
    </>
  );
}
