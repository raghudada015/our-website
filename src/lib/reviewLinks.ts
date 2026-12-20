import { siteConfig } from "./siteConfig";
import type { ReflectionOfferingCategory, Service } from "./types";

export function inferReflectionCategoryFromService(
  service: Service | null | undefined
): ReflectionOfferingCategory {
  if (!service) return "Astrology & Kundli";
  if (service.category === "bhagwat_katha" || service.slug.includes("katha")) {
    return "Shrimad Bhagwat Katha";
  }
  if (service.category === "online_pooja" || service.kind === "pooja_vidhi") {
    return "Live NRI E-Pooja";
  }
  if (service.category === "muhurat_vastu" || service.slug.includes("vastu")) {
    return "Vastu Shastra";
  }
  return "Astrology & Kundli";
}

export function buildReviewCollectUrl(params?: {
  name?: string;
  city?: string;
  country?: string;
  category?: ReflectionOfferingCategory;
  referenceId?: string;
}): string {
  const base = `${siteConfig.siteUrl}/review`;
  if (!params) return base;

  const qs = new URLSearchParams();
  if (params.name?.trim()) qs.set("name", params.name.trim());
  if (params.city?.trim()) qs.set("city", params.city.trim());
  if (params.country?.trim()) qs.set("country", params.country.trim());
  if (params.category) qs.set("category", params.category);
  if (params.referenceId?.trim()) qs.set("ref", params.referenceId.trim());

  const query = qs.toString();
  return query ? `${base}?${query}` : base;
}

export function buildReviewRequestWhatsAppUrl(params?: {
  phoneWhatsApp?: string;
  fullName?: string;
  city?: string;
  country?: string;
  category?: ReflectionOfferingCategory;
  referenceId?: string;
}): string {
  const firstName = params?.fullName?.trim()
    ? params.fullName.trim().split(/\s+/)[0]
    : "";
  const reviewUrl = buildReviewCollectUrl({
    name: params?.fullName,
    city: params?.city,
    country: params?.country,
    category: params?.category,
    referenceId: params?.referenceId,
  });

  const greeting = firstName ? `Radhe Radhe ${firstName} ji 🙏` : "Radhe Radhe 🙏";
  const message = [
    greeting,
    "",
    `Thank you for connecting with ${siteConfig.brandName}'s Seva Desk.`,
    "If you found calm clarity during your session, we would be grateful if you shared a brief 1-minute reflection for fellow devotees:",
    reviewUrl,
    "",
    "Warm regards,",
    `${siteConfig.brandName} • Seva Desk`,
  ].join("\n");

  const digits = (params?.phoneWhatsApp ?? "").replace(/\D/g, "");
  if (digits.length >= 8) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
