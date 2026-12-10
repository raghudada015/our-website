/**
 * Pre-Session Preparation & Document Handoff Helper
 * Platform: Pujya Shree Raghu Dada
 *
 * Applies strictly to fixed-slot Astrology & Vastu consultations.
 */

import { siteConfig } from "./siteConfig";
import type { ServiceCategory } from "./types";

export interface PrepChecklistItem {
  id: string;
  label: string;
  detail: string;
}

export type PrepCategory = ServiceCategory | "vastu" | "astrology";

export function isVastuCategory(category: PrepCategory): boolean {
  return category === "vastu" || category === "muhurat_vastu";
}

export function getSessionPrepItems(
  category: PrepCategory
): PrepChecklistItem[] {
  if (isVastuCategory(category)) {
    return [
      {
        id: "mark-north",
        label: "Mark North Direction on Floor Plan",
        detail:
          "Sketch or label North clearly on your 2D home, apartment, or office layout.",
      },
      {
        id: "capture-zones",
        label: "Photograph Main Entrance, Kitchen & Rooms",
        detail:
          "Take 3–4 daylight photos of the main doorway, stove placement, and center (Brahmasthan).",
      },
      {
        id: "note-constraints",
        label: "Note Rented vs. Owned Property Details",
        detail:
          "Mention if structural changes are restricted so non-demolition remedies can be prioritized.",
      },
      {
        id: "join-early",
        label: "Join 5 Minutes Prior in a Quiet Space",
        detail:
          "Keep your floor plan open on screen or paper when Pujya Shree Raghu Dada connects.",
      },
    ];
  }

  return [
    {
      id: "verify-birth",
      label: "Confirm Exact Date, Time (AM/PM) & Birth City",
      detail:
        "Double-check hospital birth time and city/country so planetary degrees are accurate.",
    },
    {
      id: "attach-kundli",
      label: "Keep Existing Janma Kundli PDF Handy (Optional)",
      detail:
        "If you already have a birth chart PDF, forward it to the desk on WhatsApp with your reference ID.",
    },
    {
      id: "focus-questions",
      label: "Write Down 2–3 Primary Questions",
      detail:
        "Prioritize your key guidance topics (career, marriage, health, family, or Muhurat) for focused clarity.",
    },
    {
      id: "join-early",
      label: "Join 5 Minutes Prior in a Quiet Space",
      detail:
        "Ensure stable internet and keep a notebook ready for remedies and auspicious dates.",
    },
  ];
}

export function buildDocumentHandoffWhatsAppUrl(params: {
  bookingRef: string;
  devoteeName: string;
  serviceTitle: string;
  category: PrepCategory;
  dateISO: string;
  startTimeIST: string;
}): string {
  const {
    bookingRef,
    devoteeName,
    serviceTitle,
    category,
    dateISO,
    startTimeIST,
  } = params;

  const docTypeLabel = isVastuCategory(category)
    ? "Floor Plan & North Direction"
    : "Janma Kundli PDF";

  const text =
    `Radhe Radhe, I am ${devoteeName} (Booking Ref: ${bookingRef}) for ${serviceTitle} ` +
    `on ${dateISO} at ${startTimeIST} IST. Sharing my ${docTypeLabel} ahead of our consultation. Jay Dwarkadhish.`;

  const phoneDigits = siteConfig.deskPhoneE164.replace(/\D/g, "") || "916355580770";
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;
}
