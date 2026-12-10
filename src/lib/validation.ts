import { randomBytes, randomInt } from "node:crypto";
import { isValidIsoDate, sanitizeTimeZone } from "./apiResponse";
import type {
  DeliveryMode,
  DevoteeLanguage,
  PaymentMethod,
  ServiceInquiryIntent,
} from "./types";

const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function randomRefCode(length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += REF_ALPHABET[randomInt(0, REF_ALPHABET.length)];
  }
  return out;
}

/**
 * Strips unsafe control characters, trims whitespace, and caps maximum length.
 */
export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  if (!phone || !/^[+\d\s().-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 18;
}

export function isValidTimeHHMM(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim());
}

export function generateBookingRef(): string {
  const year = new Date().getUTCFullYear();
  return `RD-${year}-${randomRefCode(4)}`;
}

export function generatePaymentRef(): string {
  return `PAY-${randomRefCode(6)}`;
}

export function generateInquiryRef(): string {
  return `INQ-${randomRefCode(4)}`;
}

export function generateOpaqueId(prefix: string): string {
  return `${prefix}-${randomBytes(6).toString("hex")}`;
}

// ---------------------------------------------------------------------------
// Booking Payload Validation
// ---------------------------------------------------------------------------

export interface ValidatedBookingIntake {
  birthDate?: string;
  birthTime?: string;
  isBirthTimeExact: boolean;
  birthPlace?: string;
  partnerName?: string;
  partnerBirthDate?: string;
  partnerBirthTime?: string;
  partnerBirthPlace?: string;
  propertyType?: string;
  facingDirection?: string;
  questions: string;
}

export interface ValidatedBookingInput {
  serviceId: string;
  consultationMode: DeliveryMode;
  dateISO: string;
  startTimeIST: string;
  currency: "INR" | "USD";
  visitorTimeZone: string;
  fullName: string;
  email: string;
  phoneWhatsApp: string;
  city: string;
  country: string;
  preferredLanguage: DevoteeLanguage;
  paymentMethod: PaymentMethod;
  intakeData: ValidatedBookingIntake;
}

const ALLOWED_CONSULTATION_MODES = new Set<DeliveryMode>([
  "online_video",
  "online_audio",
  "in_person_temple",
  "in_person_residence",
]);

const ALLOWED_LANGUAGES = new Set<DevoteeLanguage>(["en", "gu", "hi"]);

const ALLOWED_PAYMENT_METHODS = new Set<PaymentMethod>([
  "upi",
  "card",
  "netbanking",
  "wallet",
  "apple_pay",
  "google_pay",
]);

export function validateBookingPayload(
  body: unknown
):
  | { ok: true; data: ValidatedBookingInput }
  | { ok: false; error: string; field?: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid request payload." };
  }

  const raw = body as Record<string, unknown>;

  const serviceId = sanitizeText(raw.serviceId, 120);
  if (!serviceId || !/^[a-zA-Z0-9_-]+$/.test(serviceId)) {
    return {
      ok: false,
      error: "A valid consultation serviceId is required.",
      field: "serviceId",
    };
  }

  const consultationModeRaw = sanitizeText(raw.consultationMode, 40) as DeliveryMode;
  if (!ALLOWED_CONSULTATION_MODES.has(consultationModeRaw)) {
    return {
      ok: false,
      error: "Invalid consultationMode.",
      field: "consultationMode",
    };
  }

  const dateISO = sanitizeText(raw.dateISO, 10);
  if (!isValidIsoDate(dateISO)) {
    return {
      ok: false,
      error: "Valid consultation date (YYYY-MM-DD) is required.",
      field: "dateISO",
    };
  }

  const startTimeIST = sanitizeText(raw.startTimeIST, 5);
  if (!isValidTimeHHMM(startTimeIST)) {
    return {
      ok: false,
      error: "Valid IST start time (HH:mm) is required.",
      field: "startTimeIST",
    };
  }

  const currencyRaw = sanitizeText(raw.currency, 8).toUpperCase();
  if (currencyRaw !== "INR" && currencyRaw !== "USD") {
    return {
      ok: false,
      error: "Currency must be INR or USD.",
      field: "currency",
    };
  }

  const visitorTimeZone = sanitizeTimeZone(
    typeof raw.visitorTimeZone === "string" ? raw.visitorTimeZone : null
  );

  const fullName = sanitizeText(raw.fullName, 120);
  if (fullName.length < 2) {
    return {
      ok: false,
      error: "Please provide your full name.",
      field: "fullName",
    };
  }

  const email = sanitizeText(raw.email, 254).toLowerCase();
  if (!isValidEmail(email)) {
    return {
      ok: false,
      error: "Please enter a valid email address.",
      field: "email",
    };
  }

  const phoneWhatsApp = sanitizeText(raw.phoneWhatsApp, 32);
  if (!isValidPhone(phoneWhatsApp)) {
    return {
      ok: false,
      error: "Please enter a valid WhatsApp or mobile number.",
      field: "phoneWhatsApp",
    };
  }

  const city = sanitizeText(raw.city, 100);
  if (city.length < 2) {
    return { ok: false, error: "Please enter your city.", field: "city" };
  }

  const country = sanitizeText(raw.country, 100);
  if (country.length < 2) {
    return {
      ok: false,
      error: "Please enter your country.",
      field: "country",
    };
  }

  const langRaw = sanitizeText(raw.preferredLanguage, 10).toLowerCase() as DevoteeLanguage;
  const preferredLanguage: DevoteeLanguage = ALLOWED_LANGUAGES.has(langRaw)
    ? langRaw
    : "en";

  const pmRaw = sanitizeText(raw.paymentMethod, 32).toLowerCase() as PaymentMethod;
  const paymentMethod: PaymentMethod = ALLOWED_PAYMENT_METHODS.has(pmRaw)
    ? pmRaw
    : currencyRaw === "INR"
      ? "upi"
      : "card";

  // Intake details
  const rawIntake =
    raw.intakeData && typeof raw.intakeData === "object" && !Array.isArray(raw.intakeData)
      ? (raw.intakeData as Record<string, unknown>)
      : {};

  const birthDate = sanitizeText(rawIntake.birthDate, 10);
  if (birthDate && !isValidIsoDate(birthDate)) {
    return {
      ok: false,
      error: "Birth date must be in YYYY-MM-DD format.",
      field: "intakeData.birthDate",
    };
  }

  const birthTime = sanitizeText(rawIntake.birthTime, 5);
  if (birthTime && !isValidTimeHHMM(birthTime)) {
    return {
      ok: false,
      error: "Birth time must be in HH:mm format.",
      field: "intakeData.birthTime",
    };
  }

  const partnerBirthDate = sanitizeText(rawIntake.partnerBirthDate, 10);
  if (partnerBirthDate && !isValidIsoDate(partnerBirthDate)) {
    return {
      ok: false,
      error: "Partner birth date must be in YYYY-MM-DD format.",
      field: "intakeData.partnerBirthDate",
    };
  }

  const intakeData: ValidatedBookingIntake = {
    birthDate: birthDate || undefined,
    birthTime: birthTime || undefined,
    isBirthTimeExact:
      typeof rawIntake.isBirthTimeExact === "boolean"
        ? rawIntake.isBirthTimeExact
        : Boolean(birthTime),
    birthPlace: sanitizeText(rawIntake.birthPlace, 160) || undefined,
    partnerName: sanitizeText(rawIntake.partnerName, 120) || undefined,
    partnerBirthDate: partnerBirthDate || undefined,
    partnerBirthTime: sanitizeText(rawIntake.partnerBirthTime, 5) || undefined,
    partnerBirthPlace:
      sanitizeText(rawIntake.partnerBirthPlace, 160) || undefined,
    propertyType: sanitizeText(rawIntake.propertyType, 100) || undefined,
    facingDirection: sanitizeText(rawIntake.facingDirection, 100) || undefined,
    questions: sanitizeText(rawIntake.questions, 1500),
  };

  return {
    ok: true,
    data: {
      serviceId,
      consultationMode: consultationModeRaw,
      dateISO,
      startTimeIST,
      currency: currencyRaw,
      visitorTimeZone,
      fullName,
      email,
      phoneWhatsApp,
      city,
      country,
      preferredLanguage,
      paymentMethod,
      intakeData,
    },
  };
}

// ---------------------------------------------------------------------------
// Inquiry Payload Validation (Pooja, Live E-Pooja, Bhagwat Katha & General)
// ---------------------------------------------------------------------------

export interface ValidatedInquiryInput {
  intent: ServiceInquiryIntent;
  serviceId?: string;
  serviceTitle?: string;
  fullName: string;
  email: string;
  phoneWhatsApp: string;
  country: string;
  city: string;
  preferredDateOrMonth?: string;
  familyGotraOrNotes: string;
}

const ALLOWED_INQUIRY_INTENTS = new Set<ServiceInquiryIntent>([
  "pooja",
  "e-pooja",
  "katha",
  "general",
]);

export function validateInquiryPayload(
  body: unknown
):
  | { ok: true; data: ValidatedInquiryInput }
  | { ok: false; error: string; field?: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid inquiry payload." };
  }

  const raw = body as Record<string, unknown>;

  const intentRaw = sanitizeText(raw.intent, 24).toLowerCase() as ServiceInquiryIntent;
  if (!ALLOWED_INQUIRY_INTENTS.has(intentRaw)) {
    return {
      ok: false,
      error: "Intent must be pooja, e-pooja, katha, or general.",
      field: "intent",
    };
  }

  const fullName = sanitizeText(raw.fullName, 120);
  if (fullName.length < 2) {
    return {
      ok: false,
      error: "Please enter your name or host committee name.",
      field: "fullName",
    };
  }

  const email = sanitizeText(raw.email, 254).toLowerCase();
  if (!isValidEmail(email)) {
    return {
      ok: false,
      error: "Please enter a valid email address.",
      field: "email",
    };
  }

  const phoneWhatsApp = sanitizeText(raw.phoneWhatsApp, 32);
  if (!isValidPhone(phoneWhatsApp)) {
    return {
      ok: false,
      error: "Please enter a valid WhatsApp or mobile number.",
      field: "phoneWhatsApp",
    };
  }

  const city = sanitizeText(raw.city, 100);
  if (city.length < 2) {
    return { ok: false, error: "Please enter your city.", field: "city" };
  }

  const country = sanitizeText(raw.country, 100);
  if (country.length < 2) {
    return {
      ok: false,
      error: "Please enter your country.",
      field: "country",
    };
  }

  const serviceIdRaw = sanitizeText(raw.serviceId, 120);
  const serviceId =
    serviceIdRaw && /^[a-zA-Z0-9_-]+$/.test(serviceIdRaw)
      ? serviceIdRaw
      : undefined;

  const serviceTitle = sanitizeText(raw.serviceTitle, 180) || undefined;
  const preferredDateOrMonth =
    sanitizeText(raw.preferredDateOrMonth, 160) || undefined;

  // Support both flat `familyGotraOrNotes` and structured `details` object
  let familyGotraOrNotes = sanitizeText(raw.familyGotraOrNotes, 2000);

  if (raw.details && typeof raw.details === "object" && !Array.isArray(raw.details)) {
    const d = raw.details as Record<string, unknown>;
    const segments = [
      sanitizeText(d.gotra, 120) ? `Gotra: ${sanitizeText(d.gotra, 120)}` : "",
      sanitizeText(d.sankalpNames, 300)
        ? `Sankalp Family: ${sanitizeText(d.sankalpNames, 300)}`
        : "",
      sanitizeText(d.samagriPreference, 120)
        ? `Samagri: ${sanitizeText(d.samagriPreference, 120)}`
        : "",
      sanitizeText(d.kathaFormat, 120)
        ? `Katha Format: ${sanitizeText(d.kathaFormat, 120)}`
        : "",
      sanitizeText(d.hostOrganization, 160)
        ? `Host / Samaj: ${sanitizeText(d.hostOrganization, 160)}`
        : "",
      sanitizeText(d.attendeeCount, 40)
        ? `Expected Attendees: ${sanitizeText(d.attendeeCount, 40)}`
        : "",
      sanitizeText(d.message, 1500),
    ].filter(Boolean);

    if (segments.length > 0) {
      familyGotraOrNotes = segments.join(" | ").slice(0, 2000);
    }
  } else if (typeof raw.details === "string" && !familyGotraOrNotes) {
    familyGotraOrNotes = sanitizeText(raw.details, 2000);
  }

  if (familyGotraOrNotes.length < 3) {
    return {
      ok: false,
      error: "Please share your Pooja/Katha details, Gotra, or inquiry message.",
      field: "familyGotraOrNotes",
    };
  }

  return {
    ok: true,
    data: {
      intent: intentRaw,
      serviceId,
      serviceTitle,
      fullName,
      email,
      phoneWhatsApp,
      country,
      city,
      preferredDateOrMonth,
      familyGotraOrNotes,
    },
  };
}
