import {
  formatMoney,
  formatServicePriceLabel,
  getServicePrice,
  isFixedSlotService,
  isInquiryService,
} from "./currency";
import type {
  CurrencyCode,
  SacredRitualCatalogItem,
  Service,
} from "./types";

export const FLAGSHIP_KUNDLI_ID = "srv-kundli-life";
export const FLAGSHIP_KUNDLI_SLUG = "complete-janma-kundli-life-guidance";
export const FLAGSHIP_VASTU_ID = "srv-vastu-consultation";
export const FLAGSHIP_VASTU_SLUG = "home-commercial-vastu-shastra-consultation";

export interface FlagshipServicesPartition {
  flagshipKundli: Service | null;
  flagshipVastu: Service | null;
  flagshipList: Service[];
  secondaryList: Service[];
  allActive: Service[];
}

export interface LiveRitualEntry extends SacredRitualCatalogItem {
  serviceId?: string;
  serviceSlug?: string;
  pricingLabel?: string;
  isAdminManaged?: boolean;
}

export interface MergedInquiryCatalog {
  yagnas: LiveRitualEntry[];
  pujasPaths: LiveRitualEntry[];
  kathaServices: Service[];
  hasActiveKatha: boolean;
  allActiveInquiryServices: Service[];
}

function normalizeMatchKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function isFlagshipKundliService(service: Service): boolean {
  return (
    service.id === FLAGSHIP_KUNDLI_ID || service.slug === FLAGSHIP_KUNDLI_SLUG
  );
}

export function isFlagshipVastuService(service: Service): boolean {
  return (
    service.id === FLAGSHIP_VASTU_ID || service.slug === FLAGSHIP_VASTU_SLUG
  );
}

/**
 * Returns all active services sorted by ascending `sortOrder`.
 */
export function getActiveServices(services: readonly Service[]): Service[] {
  return services
    .filter((service) => service.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * Returns active fixed-slot consultation services (Astrology & Vastu) sorted by `sortOrder`.
 */
export function getActiveConsultations(services: readonly Service[]): Service[] {
  return getActiveServices(services).filter((service) =>
    isFixedSlotService(service)
  );
}

/**
 * Splits active fixed-slot consultations into flagship offerings (Janma Kundli, Vastu)
 * and remaining secondary consultations (Milan, Palmistry, Career, plus newly added ones).
 */
export function getFlagshipServices(
  services: readonly Service[]
): FlagshipServicesPartition {
  const allActive = getActiveConsultations(services);
  const flagshipKundli = allActive.find(isFlagshipKundliService) ?? null;
  const flagshipVastu = allActive.find(isFlagshipVastuService) ?? null;
  const flagshipList = [flagshipKundli, flagshipVastu].filter(
    (item): item is Service => item !== null
  );
  const flagshipIds = new Set(flagshipList.map((item) => item.id));
  const secondaryList = allActive.filter((item) => !flagshipIds.has(item.id));

  return {
    flagshipKundli,
    flagshipVastu,
    flagshipList,
    secondaryList,
    allActive,
  };
}

/**
 * Resolves the live formatted fee label for an active fixed-slot service by slug or id.
 * Returns `fallback` only if no matching active fixed-slot service exists.
 */
export function getFormattedFeeForSlug(
  services: readonly Service[],
  slugOrId: string,
  currency: CurrencyCode,
  fallback = ""
): string {
  const matched = getActiveConsultations(services).find(
    (service) => service.slug === slugOrId || service.id === slugOrId
  );
  if (!matched) {
    return fallback;
  }
  return formatServicePriceLabel(matched, currency);
}

/**
 * Formats a compact dual INR / secondary currency badge (e.g. "₹501 / $25") from a live Service.
 */
export function formatDualFeePair(
  service: Service | null | undefined,
  secondaryCurrency: CurrencyCode = "USD"
): string {
  if (!service || !isFixedSlotService(service)) {
    return "";
  }
  const inr = formatServicePriceLabel(service, "INR");
  const alt = formatServicePriceLabel(service, secondaryCurrency);
  return secondaryCurrency === "INR" ? inr : `${inr} / ${alt}`;
}

/**
 * Builds a concise unique fee summary across active fixed-slot consultations
 * in the requested currency (e.g. "₹501 / ₹2,100" or "$25 / $51" or "₹501").
 */
export function getConsultationFeeRangeLabel(
  services: readonly Service[],
  currency: CurrencyCode
): string {
  const consultations = getActiveConsultations(services);
  if (consultations.length === 0) {
    return "";
  }

  const distinct = new Map<number, string>();
  for (const service of consultations) {
    const money = getServicePrice(service, currency);
    if (!money) continue;
    if (!distinct.has(money.amountMinor)) {
      distinct.set(money.amountMinor, formatMoney(money));
    }
  }

  const sorted = Array.from(distinct.entries())
    .sort(([a], [b]) => a - b)
    .map(([, label]) => label);

  if (sorted.length === 0) return "";
  if (sorted.length === 1) return sorted[0];
  if (sorted.length === 2) return `${sorted[0]} / ${sorted[1]}`;
  return `${sorted[0]} – ${sorted[sorted.length - 1]}`;
}

/**
 * Returns the lowest formatted fee across active fixed-slot consultations.
 */
export function getStartingConsultationFee(
  services: readonly Service[],
  currency: CurrencyCode
): string {
  const consultations = getActiveConsultations(services);
  let lowestMinor = Number.POSITIVE_INFINITY;
  let lowestLabel = "";

  for (const service of consultations) {
    const money = getServicePrice(service, currency);
    if (money && money.amountMinor < lowestMinor) {
      lowestMinor = money.amountMinor;
      lowestLabel = formatMoney(money);
    }
  }

  return lowestLabel;
}

/**
 * Returns active inquiry-only services (Pooja, Live NRI E-Pooja, Bhagwat Katha) sorted by `sortOrder`.
 */
export function getActiveInquiryServices(
  services: readonly Service[]
): Service[] {
  return getActiveServices(services).filter((service) =>
    isInquiryService(service)
  );
}

function matchSeedRitualToDbService(
  seedItem: SacredRitualCatalogItem,
  dbServices: readonly Service[]
): Service | undefined {
  const seedKey = normalizeMatchKey(seedItem.title);
  return dbServices.find((service) => {
    if (service.slug === seedItem.slug || service.id === seedItem.id) {
      return true;
    }
    const dbKey = normalizeMatchKey(service.title);
    return dbKey === seedKey;
  });
}

/**
 * Merges `/admin`-managed `connect-inquiry` services (Live NRI E-Pooja, Yagnas, Pujas, Paths,
 * Shrimad Bhagwat Katha) with the curated ritual catalog so creating, editing, or pausing any
 * offering in `/admin → Services & Pricing` immediately updates, surfaces, or hides it publicly.
 */
export function mergeInquiryCatalogWithServices({
  services,
  yagnasSeed,
  pujasSeed,
}: {
  services: readonly Service[];
  yagnasSeed: readonly SacredRitualCatalogItem[];
  pujasSeed: readonly SacredRitualCatalogItem[];
}): MergedInquiryCatalog {
  const allDbInquiryServices = services
    .filter((service) => isInquiryService(service))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const poojaDbServices = allDbInquiryServices.filter(
    (service) =>
      service.category === "online_pooja" ||
      service.category === "in_person_vidhi"
  );

  const kathaDbServices = allDbInquiryServices.filter(
    (service) => service.category === "bhagwat_katha"
  );
  const kathaServices = kathaDbServices.filter((service) => service.isActive);
  const hasActiveKatha =
    kathaServices.length > 0 || kathaDbServices.length === 0;

  const yagnas: LiveRitualEntry[] = yagnasSeed.map((seedItem) => {
    const dbMatch = matchSeedRitualToDbService(seedItem, poojaDbServices);
    return dbMatch
      ? {
          ...seedItem,
          serviceId: dbMatch.id,
          serviceSlug: dbMatch.slug,
          pricingLabel: "Connect for Muhurat",
          isAdminManaged: true,
        }
      : { ...seedItem };
  });

  const pujasPaths: LiveRitualEntry[] = pujasSeed.map((seedItem) => {
    const dbMatch = matchSeedRitualToDbService(seedItem, poojaDbServices);
    return dbMatch
      ? {
          ...seedItem,
          serviceId: dbMatch.id,
          serviceSlug: dbMatch.slug,
          pricingLabel: "Connect for Muhurat",
          isAdminManaged: true,
        }
      : { ...seedItem };
  });

  return {
    yagnas,
    pujasPaths,
    kathaServices,
    hasActiveKatha,
    allActiveInquiryServices: allDbInquiryServices.filter((s) => s.isActive),
  };
}
