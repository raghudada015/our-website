/**
 * Multi-Currency Formatting & Regional Pricing Module
 *
 * Supports domestic INR pricing (en-IN grouping, ₹) and international USD/NRI
 * pricing (en-US formatting, $) for fixed-slot Astrology & Vastu consultations,
 * while ensuring inquiry-first Pooja, Live E-Pooja, and Bhagwat Katha offerings
 * never expose fixed numeric prices.
 */

import type {
  CurrencyCode,
  CurrencyConfig,
  MoneyAmount,
  Service,
  ServicePricing,
} from "./types";

export const DEFAULT_INDIA_CURRENCY: CurrencyCode = "INR";
export const DEFAULT_INTERNATIONAL_CURRENCY: CurrencyCode = "USD";

/**
 * Infers default display currency ('INR' | 'USD' | 'GBP') from the browser timezone
 * on client mount, falling back safely to 'INR' on SSR.
 */
export function detectDefaultCurrency(): "INR" | "USD" | "GBP" {
  if (typeof window === "undefined") {
    return "INR";
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    if (
      tz === "Asia/Kolkata" ||
      tz === "Asia/Calcutta" ||
      tz.startsWith("Asia/Calcutta")
    ) {
      return "INR";
    }
    if (tz === "Europe/London") {
      return "GBP";
    }
    return tz ? "USD" : "INR";
  } catch {
    return "INR";
  }
}

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: "INR",
    symbol: "₹",
    name: "Indian Rupee",
    locale: "en-IN",
    minorUnitDigits: 2,
    ratePerUsd: 84,
  },
  USD: {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    locale: "en-US",
    minorUnitDigits: 2,
    ratePerUsd: 1,
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    name: "British Pound",
    locale: "en-GB",
    minorUnitDigits: 2,
    ratePerUsd: 0.8,
  },
  CAD: {
    code: "CAD",
    symbol: "CA$",
    name: "Canadian Dollar",
    locale: "en-CA",
    minorUnitDigits: 2,
    ratePerUsd: 1.38,
  },
  AUD: {
    code: "AUD",
    symbol: "A$",
    name: "Australian Dollar",
    locale: "en-AU",
    minorUnitDigits: 2,
    ratePerUsd: 1.53,
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    name: "Euro",
    locale: "en-IE",
    minorUnitDigits: 2,
    ratePerUsd: 0.92,
  },
  AED: {
    code: "AED",
    symbol: "AED",
    name: "UAE Dirham",
    locale: "en-AE",
    minorUnitDigits: 2,
    ratePerUsd: 3.67,
  },
};

export type PaymentCollectionMode =
  | "full_payment"
  | "advance_token"
  | "inquiry_only";

export interface ServicePaymentBreakdown {
  mode: PaymentCollectionMode;
  totalEstimate: MoneyAmount | null;
  payableNow: MoneyAmount | null;
  balanceDueLater: MoneyAmount | null;
  label: string;
}

const DEFAULT_INQUIRY_LABEL = "Connect for Muhurat & Dakshina";

/**
 * Formats an integer minor-unit MoneyAmount using locale-appropriate currency grouping
 * (e.g., ₹501 in en-IN and $25 in en-US; decimals shown only when non-zero or forced).
 * Returns a clean inquiry label if money is null/undefined.
 */
export function formatMoney(
  money: MoneyAmount | null | undefined,
  options?: { showDecimals?: boolean; fallbackLabel?: string }
): string {
  if (!money) {
    return options?.fallbackLabel ?? DEFAULT_INQUIRY_LABEL;
  }

  const config = SUPPORTED_CURRENCIES[money.currency] ?? SUPPORTED_CURRENCIES.USD;
  const divisor = 10 ** config.minorUnitDigits;
  const majorValue = money.amountMinor / divisor;
  const hasFractionalUnits = Math.abs(money.amountMinor % divisor) > 0;
  const fractionDigits =
    options?.showDecimals || hasFractionalUnits ? config.minorUnitDigits : 0;

  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.code,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(majorValue);
}

/**
 * Resolves a MoneyAmount from a ServicePricing object in the requested currency,
 * or returns null when pricing is absent (e.g. connect-inquiry offerings).
 */
export function resolvePricingAmount(
  pricing: ServicePricing | null | undefined,
  currency: CurrencyCode
): MoneyAmount | null {
  if (!pricing) {
    return null;
  }

  if (currency === "INR") {
    return {
      amountMinor: pricing.inrMinor,
      currency: "INR",
    };
  }

  if (currency === "USD" || !pricing.allowCurrencyConversion) {
    return {
      amountMinor: pricing.usdMinor,
      currency: "USD",
    };
  }

  const targetConfig = SUPPORTED_CURRENCIES[currency];
  if (!targetConfig) {
    return {
      amountMinor: pricing.usdMinor,
      currency: "USD",
    };
  }

  const convertedMajor = Math.round(
    (pricing.usdMinor / 100) * targetConfig.ratePerUsd
  );

  return {
    amountMinor: convertedMajor * 100,
    currency,
  };
}

/**
 * Returns true only for Astrology & Vastu services that support fixed-slot online payment.
 */
export function isFixedSlotService(service: Service): boolean {
  return service.bookingMode === "fixed-slot" && service.pricing !== null;
}

/**
 * Returns true for Pooja, Live E-Pooja, and Bhagwat Katha services handled via direct inquiry.
 */
export function isInquiryService(service: Service): boolean {
  return service.bookingMode === "connect-inquiry" || service.pricing === null;
}

/**
 * Returns the resolved fixed MoneyAmount for a fixed-slot service, or null for
 * inquiry-based offerings so no numeric fee is ever rendered for Poojas/Kathas.
 */
export function getServicePrice(
  service: Service,
  currency: CurrencyCode
): MoneyAmount | null {
  if (isInquiryService(service)) {
    return null;
  }

  return resolvePricingAmount(service.pricing, currency);
}

/**
 * Determines whether a service uses full online payment or inquiry-first coordination.
 */
export function getPaymentCollectionMode(
  service: Service
): PaymentCollectionMode {
  if (isInquiryService(service)) {
    return "inquiry_only";
  }

  return "full_payment";
}

/**
 * Computes the payment summary for a service in the active currency.
 * Inquiry-based services return null monetary amounts and their inquiry label.
 */
export function getServicePaymentBreakdown(
  service: Service,
  currency: CurrencyCode
): ServicePaymentBreakdown {
  if (isInquiryService(service)) {
    return {
      mode: "inquiry_only",
      totalEstimate: null,
      payableNow: null,
      balanceDueLater: null,
      label: service.pricingLabel ?? DEFAULT_INQUIRY_LABEL,
    };
  }

  const totalEstimate = getServicePrice(service, currency);

  return {
    mode: "full_payment",
    totalEstimate,
    payableNow: totalEstimate,
    balanceDueLater: null,
    label: "Fixed Consultation Fee",
  };
}

/**
 * Produces the display price or inquiry label for service cards and booking summaries.
 */
export function formatServicePriceLabel(
  service: Service,
  currency: CurrencyCode
): string {
  if (isInquiryService(service)) {
    return service.pricingLabel ?? DEFAULT_INQUIRY_LABEL;
  }

  const price = getServicePrice(service, currency);
  return formatMoney(price);
}

/**
 * Returns true for flagship fixed-slot consultations highlighted at the top hero tier
 * (Complete Janma Kundli / Horoscope and Vastu Shastra Consultation).
 */
export function isFlagshipConsultation(service: Service): boolean {
  return isFixedSlotService(service) && service.isFeatured;
}

/**
 * Returns the track-aware session label for fixed-slot consultations.
 * India (INR) cards never display a strict minute limit ("15 mins"),
 * while Overseas/NRI (USD/GBP) cards explicitly highlight the call duration & analysis.
 */
export function getConsultationSessionLabel(
  service: Service,
  currency: CurrencyCode
): string {
  if (currency === "INR") {
    return service.category === "muhurat_vastu"
      ? "India Vastu Consultation"
      : "India Kundli Consultation";
  }

  return service.category === "muhurat_vastu"
    ? `${service.durationMinutes}-Minute Call & Vastu Review`
    : "15-Minute Call & Kundli Analysis";
}
