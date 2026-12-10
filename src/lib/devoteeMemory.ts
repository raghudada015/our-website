import type { DevoteeLanguage } from "./types";

export const DEVOTEE_PROFILE_STORAGE_KEY = "raghudada_devotee_profile";

export type SavedPreferredLanguage = "English" | "Gujarati" | "Hindi";

export interface SavedDevoteeProfile {
  fullName: string;
  phoneWhatsApp: string;
  email: string;
  city: string;
  country: string;
  preferredLanguage: SavedPreferredLanguage;
  updatedAtISO: string;
}

export function toDevoteeLanguageCode(
  language?: SavedPreferredLanguage | null
): DevoteeLanguage {
  if (language === "Gujarati") return "gu";
  if (language === "Hindi") return "hi";
  return "en";
}

export function fromDevoteeLanguageCode(
  code?: DevoteeLanguage | null
): SavedPreferredLanguage {
  if (code === "gu") return "Gujarati";
  if (code === "hi") return "Hindi";
  return "English";
}

function isValidPreferredLanguage(
  value: unknown
): value is SavedPreferredLanguage {
  return value === "English" || value === "Gujarati" || value === "Hindi";
}

export function loadSavedDevoteeProfile(): SavedDevoteeProfile | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(DEVOTEE_PROFILE_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<SavedDevoteeProfile> | null;
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    const fullName =
      typeof parsed.fullName === "string" ? parsed.fullName.trim() : "";
    const phoneWhatsApp =
      typeof parsed.phoneWhatsApp === "string"
        ? parsed.phoneWhatsApp.trim()
        : "";
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    const city = typeof parsed.city === "string" ? parsed.city.trim() : "";
    const country =
      typeof parsed.country === "string" ? parsed.country.trim() : "";

    if (!fullName && !phoneWhatsApp && !email) {
      return null;
    }

    return {
      fullName,
      phoneWhatsApp,
      email,
      city,
      country,
      preferredLanguage: isValidPreferredLanguage(parsed.preferredLanguage)
        ? parsed.preferredLanguage
        : "English",
      updatedAtISO:
        typeof parsed.updatedAtISO === "string" && parsed.updatedAtISO
          ? parsed.updatedAtISO
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDevoteeProfile(
  profile: Omit<SavedDevoteeProfile, "updatedAtISO">
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const payload: SavedDevoteeProfile = {
      fullName: profile.fullName.trim(),
      phoneWhatsApp: profile.phoneWhatsApp.trim(),
      email: profile.email.trim(),
      city: profile.city.trim(),
      country: profile.country.trim(),
      preferredLanguage: isValidPreferredLanguage(profile.preferredLanguage)
        ? profile.preferredLanguage
        : "English",
      updatedAtISO: new Date().toISOString(),
    };

    window.localStorage.setItem(
      DEVOTEE_PROFILE_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota or private-mode access restrictions cleanly.
  }
}

export function clearSavedDevoteeProfile(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(DEVOTEE_PROFILE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors cleanly.
  }
}

export const RECENT_SACRED_REFS_STORAGE_KEY = "raghudada_recent_refs";
const MAX_SAVED_SACRED_REFS = 5;

export interface SavedSacredReference {
  referenceId: string;
  kind: "booking" | "inquiry";
  title: string;
  contactIdentifier: string;
  dateLabel: string;
  savedAtISO: string;
}

export function loadSavedSacredReferences(): SavedSacredReference[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(RECENT_SACRED_REFS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    const cleaned: SavedSacredReference[] = [];
    const seen = new Set<string>();

    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const candidate = item as Partial<SavedSacredReference>;
      const referenceId =
        typeof candidate.referenceId === "string"
          ? candidate.referenceId.trim().toUpperCase()
          : "";
      const kind =
        candidate.kind === "booking" || candidate.kind === "inquiry"
          ? candidate.kind
          : null;
      const title =
        typeof candidate.title === "string" ? candidate.title.trim() : "";
      const contactIdentifier =
        typeof candidate.contactIdentifier === "string"
          ? candidate.contactIdentifier.trim()
          : "";
      const dateLabel =
        typeof candidate.dateLabel === "string"
          ? candidate.dateLabel.trim()
          : "";
      const savedAtISO =
        typeof candidate.savedAtISO === "string" && candidate.savedAtISO
          ? candidate.savedAtISO
          : new Date().toISOString();

      if (!referenceId || !kind || !contactIdentifier || seen.has(referenceId)) {
        continue;
      }

      seen.add(referenceId);
      cleaned.push({
        referenceId,
        kind,
        title: title || referenceId,
        contactIdentifier,
        dateLabel,
        savedAtISO,
      });

      if (cleaned.length >= MAX_SAVED_SACRED_REFS) {
        break;
      }
    }

    return cleaned;
  } catch {
    return [];
  }
}

export function recordSavedSacredReference(
  entry: Omit<SavedSacredReference, "savedAtISO">
): void {
  if (typeof window === "undefined") {
    return;
  }

  const normalizedRef = entry.referenceId.trim().toUpperCase();
  const normalizedContact = entry.contactIdentifier.trim();
  if (!normalizedRef || !normalizedContact) {
    return;
  }

  try {
    const existing = loadSavedSacredReferences().filter(
      (item) => item.referenceId.toUpperCase() !== normalizedRef
    );

    const nextEntry: SavedSacredReference = {
      referenceId: normalizedRef,
      kind: entry.kind,
      title: entry.title.trim() || normalizedRef,
      contactIdentifier: normalizedContact,
      dateLabel: entry.dateLabel.trim(),
      savedAtISO: new Date().toISOString(),
    };

    const nextList = [nextEntry, ...existing].slice(0, MAX_SAVED_SACRED_REFS);
    window.localStorage.setItem(
      RECENT_SACRED_REFS_STORAGE_KEY,
      JSON.stringify(nextList)
    );
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly.
  }
}

export function clearSavedSacredReferences(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(RECENT_SACRED_REFS_STORAGE_KEY);
  } catch {
    // Ignore storage access errors cleanly.
  }
}
