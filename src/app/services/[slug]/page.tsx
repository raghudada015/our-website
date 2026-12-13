import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";
import { SERVICES_SEED } from "@/lib/mockData";
import { siteConfig } from "@/lib/siteConfig";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapServiceRowToDomain,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import type { Service } from "@/lib/types";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Fetches an active offering from Supabase when configured (so price edits,
 * pauses, and newly created services apply immediately), falling back to
 * SERVICES_SEED only when running offline/without Supabase credentials.
 */
async function findActiveService(
  slugOrId: string
): Promise<Service | undefined> {
  const normalized = slugOrId.trim();
  if (!normalized) return undefined;

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data: bySlug, error: slugError } = await supabase
        .from("services")
        .select("*")
        .eq("slug", normalized)
        .eq("is_active", true)
        .maybeSingle();

      if (slugError) {
        console.error("findActiveService by slug failed:", slugError);
      } else if (bySlug) {
        return mapServiceRowToDomain(bySlug as DbServiceRow);
      }

      const { data: byId, error: idError } = await supabase
        .from("services")
        .select("*")
        .eq("id", normalized)
        .eq("is_active", true)
        .maybeSingle();

      if (idError) {
        console.error("findActiveService by id failed:", idError);
      } else if (byId) {
        return mapServiceRowToDomain(byId as DbServiceRow);
      }

      return undefined;
    }
  }

  return SERVICES_SEED.find(
    (service) =>
      service.isActive &&
      (service.slug === normalized || service.id === normalized)
  );
}

export async function generateStaticParams() {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data } = await supabase
        .from("services")
        .select("slug")
        .eq("is_active", true);
      if (Array.isArray(data) && data.length > 0) {
        return data
          .map((row) => (row as { slug?: unknown }).slug)
          .filter(
            (slug): slug is string => typeof slug === "string" && slug.length > 0
          )
          .map((slug) => ({ slug }));
      }
    }
  }

  return SERVICES_SEED.filter((service) => service.isActive).map(
    (service) => ({
      slug: service.slug,
    })
  );
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const service = await findActiveService(slug);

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

function ServiceDetailLoadingShell() {
  return (
    <main className="flex-1 bg-[#FAF6F0] pt-5 pb-24 md:py-10">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="h-5 w-48 animate-pulse rounded-full bg-[#E8DCCB]" />
        <div className="h-72 animate-pulse rounded-3xl border border-[#C59B27]/35 bg-[#1A120E]/90" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-60 animate-pulse rounded-2xl bg-[#F2E9DC]" />
          <div className="h-60 animate-pulse rounded-2xl bg-[#F2E9DC]" />
          <div className="h-60 animate-pulse rounded-2xl bg-[#F2E9DC]" />
        </div>
      </div>
    </main>
  );
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const service = await findActiveService(slug);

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

export default function ServiceDetailPage({ params }: ServicePageProps) {
  return (
    <Suspense fallback={<ServiceDetailLoadingShell />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
