/**
 * Desk WhatsApp Message Builder
 * Platform: Pujya Shree Raghu Dada
 *
 * Pure helpers producing pre-filled https://wa.me/<digits>?text=... links
 * for consultation reminders, reschedules, and Pooja/Katha inquiry follow-ups.
 */

import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "./timezone";
import type {
  Booking,
  Client,
  ConsultationBooking,
  Service,
  ServiceInquiry,
  ServiceInquiryIntent,
} from "./types";

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "Sacred Seva Inquiry",
};

function normalizeWhatsAppDigits(rawPhone: string | undefined): string | null {
  const digits = (rawPhone ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return digits;
}

function extractFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "Devotee";
  return trimmed.split(/\s+/)[0] || trimmed;
}

function formatTimeRange(
  startUtcIso: string,
  endUtcIso: string,
  timeZone: string
): string {
  const startDate = new Date(startUtcIso);
  const endDate = new Date(endUtcIso);

  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const startLabel = fmt.format(startDate).replace(/\s+/g, " ").trim();
  const endLabel = fmt.format(endDate).replace(/\s+/g, " ").trim();
  const shortCode = getTimezoneShortCode(timeZone, startDate);

  return `${startLabel} – ${endLabel} ${shortCode}`;
}

export function buildBookingReminderWhatsAppUrl(params: {
  booking: Booking;
  serviceTitle: string;
}): string | null {
  const { booking, serviceTitle } = params;
  const digits = normalizeWhatsAppDigits(booking.clientPhoneSnapshot);
  if (!digits) return null;

  const firstName = extractFirstName(booking.clientNameSnapshot);
  const istDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const istTime = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    ANCHOR_TIMEZONE
  );
  const isNriZone = !isIndiaTimezone(booking.slot.clientTimezone);
  const localTime = isNriZone
    ? formatTimeRange(
        booking.slot.startTimeUtc,
        booking.slot.endTimeUtc,
        booking.slot.clientTimezone
      )
    : null;

  const timeSegment = localTime ? `${istTime} (${localTime})` : istTime;
  const isOnlineConsultation =
    booking.serviceKind === "consultation" &&
    (booking.deliveryMode === "online_video" ||
      booking.deliveryMode === "online_audio");
  const meetingUrl = (booking.meetingUrl ?? booking.meetingLink ?? "").trim();
  const videoLinkSegment =
    isOnlineConsultation && meetingUrl.startsWith("https://")
      ? `\nVideo Room Link: ${meetingUrl}`
      : "";

  const message =
    `Radhe Radhe ${firstName} ji, gentle reminder from Pujya Shree Raghu Dada's desk for your ` +
    `${serviceTitle} (${booking.bookingReference}) scheduled on ${istDate} at ${timeSegment}.${videoLinkSegment}\n` +
    `Please keep your birth details / floor plan ready 5 minutes prior. Jay Dwarkadhish.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildBookingRescheduleWhatsAppUrl(params: {
  booking: Booking;
  serviceTitle: string;
}): string | null {
  const { booking, serviceTitle } = params;
  const digits = normalizeWhatsAppDigits(booking.clientPhoneSnapshot);
  if (!digits) return null;

  const firstName = extractFirstName(booking.clientNameSnapshot);
  const istDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const istTime = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    ANCHOR_TIMEZONE
  );
  const isNriZone = !isIndiaTimezone(booking.slot.clientTimezone);
  const localTime = isNriZone
    ? formatTimeRange(
        booking.slot.startTimeUtc,
        booking.slot.endTimeUtc,
        booking.slot.clientTimezone
      )
    : null;

  const timeSegment = localTime ? `${istTime} (${localTime})` : istTime;

  const message =
    `Radhe Radhe ${firstName} ji, sharing the updated consultation schedule from Pujya Shree Raghu Dada's desk ` +
    `for your ${serviceTitle} (${booking.bookingReference}): ${istDate} at ${timeSegment}. ` +
    `Please reply here if your family needs any assistance. Jay Dwarkadhish.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildBookingGuidanceWhatsAppUrl(params: {
  booking: Booking;
  serviceTitle: string;
}): string | null {
  const { booking, serviceTitle } = params;
  if (booking.serviceKind !== "consultation") return null;

  const summary = (booking.devoteeGuidanceSummary ?? "").trim();
  if (!summary) return null;

  const digits = normalizeWhatsAppDigits(booking.clientPhoneSnapshot);
  if (!digits) return null;

  const firstName = extractFirstName(booking.clientNameSnapshot);
  const message =
    `Radhe Radhe ${firstName} ji, following your ${serviceTitle} (${booking.bookingReference}) with Pujya Shree Raghu Dada, here is your Sacred Guidance & Remedy Summary:\n\n` +
    `${summary}\n\n` +
    `Jay Dwarkadhish.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildInquiryFollowUpWhatsAppUrl(params: {
  inquiry: ServiceInquiry;
}): string | null {
  const { inquiry } = params;
  const digits = normalizeWhatsAppDigits(inquiry.phoneWhatsApp);
  if (!digits) return null;

  const firstName = extractFirstName(inquiry.fullName);
  const offeringLabel = inquiry.serviceTitle || INTENT_LABELS[inquiry.intent];
  const dateNote = inquiry.preferredDateOrMonth
    ? ` (Preferred dates: ${inquiry.preferredDateOrMonth})`
    : "";

  const message =
    `Radhe Radhe ${firstName} ji, connecting from Pujya Shree Raghu Dada's Seva Desk regarding your ` +
    `${offeringLabel} inquiry (${inquiry.inquiryReference})${dateNote}. ` +
    `We would be glad to coordinate auspicious Muhurat, Vidhi Samagri, and arrangements personally with your family. Jay Dwarkadhish.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildInquiryMuhuratWhatsAppUrl(params: {
  inquiry: ServiceInquiry;
}): string | null {
  const { inquiry } = params;
  const digits = normalizeWhatsAppDigits(inquiry.phoneWhatsApp);
  if (!digits) return null;

  const muhurat = (inquiry.confirmedMuhuratLabel ?? "").trim();
  const guidance = (inquiry.devoteeGuidanceNote ?? "").trim();
  const streamUrl = (inquiry.ceremonyStreamUrl ?? "").trim();

  if (!muhurat && !guidance && !streamUrl) {
    return null;
  }

  const firstName = extractFirstName(inquiry.fullName);
  const offeringLabel = inquiry.serviceTitle || INTENT_LABELS[inquiry.intent];

  const lines = [
    `Radhe Radhe ${firstName} ji, sharing finalized sacred arrangements from Pujya Shree Raghu Dada's Seva Desk for ${offeringLabel} (${inquiry.inquiryReference}):`,
    muhurat ? `Shubh Muhurat & IST Timing: ${muhurat}` : "",
    guidance ? `Samagri & Preparation Guidance:\n${guidance}` : "",
    streamUrl.startsWith("https://")
      ? `Live E-Pooja / Satsang Room Link: ${streamUrl}`
      : "",
    `Jay Dwarkadhish.`,
  ].filter(Boolean);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n\n"))}`;
}

function formatIstStartTime(utcIso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(utcIso))
    .replace(/\s+/g, " ")
    .trim();
}

function isBriefingActiveBookingStatus(status: Booking["status"]): boolean {
  return (
    status === "confirmed" ||
    status === "rescheduled" ||
    status === "pending_confirmation" ||
    status === "pending_payment"
  );
}

export function buildDailyDeskBriefingText(params: {
  dateISO: string;
  bookings: ConsultationBooking[];
  services: Service[];
  newInquiriesCount: number;
  pendingReschedulesCount: number;
  pendingReflectionsCount: number;
  clients?: Client[];
  newInquiries?: ServiceInquiry[];
}): string {
  const {
    dateISO,
    bookings,
    services,
    newInquiriesCount,
    pendingReschedulesCount,
    pendingReflectionsCount,
    clients = [],
    newInquiries = [],
  } = params;

  const serviceById = new Map<string, Service>();
  for (const service of services) {
    serviceById.set(service.id, service);
  }

  const clientById = new Map<string, Client>();
  for (const client of clients) {
    clientById.set(client.id, client);
  }

  const dayConsultations = bookings
    .filter(
      (booking) =>
        booking.serviceKind === "consultation" &&
        booking.slot.dateAnchor === dateISO &&
        isBriefingActiveBookingStatus(booking.status)
    )
    .sort((a, b) => a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc));

  const lines: string[] = [
    "Radhe Radhe • Jay Dwarkadhish",
    `Pujya Shree Raghu Dada — Desk Schedule (${dateISO} IST)`,
    "",
  ];

  if (dayConsultations.length === 0) {
    lines.push("No fixed-slot consultations scheduled for today.");
  } else {
    lines.push("Today's Consultations:");
    for (const booking of dayConsultations) {
      const startTimeIST = formatIstStartTime(booking.slot.startTimeUtc);
      const client = clientById.get(booking.clientId);
      const locationParts = [client?.city, client?.country].filter(Boolean);
      const locationText =
        locationParts.length > 0
          ? locationParts.join(", ")
          : booking.slot.clientTimezone;
      const serviceTitle =
        serviceById.get(booking.serviceId)?.title ?? booking.serviceTitleSnapshot;
      const isOnline =
        booking.deliveryMode === "online_video" ||
        booking.deliveryMode === "online_audio";
      const modeLabel = isOnline ? "Online" : "In-Person";
      const hasLink =
        (booking.meetingUrl ?? booking.meetingLink ?? "").trim().length > 0;
      const linkBadge = isOnline
        ? hasLink
          ? " [Link Ready]"
          : " [Link Pending]"
        : "";
      const pendingTag =
        booking.status === "pending_confirmation" ||
        booking.status === "pending_payment"
          ? " (Pending)"
          : "";

      lines.push(
        `• ${startTimeIST} IST — ${booking.clientNameSnapshot} (${locationText}) — ${serviceTitle} [${modeLabel}]${linkBadge}${pendingTag}`
      );
    }
  }

  if (newInquiries.length > 0) {
    lines.push("");
    lines.push("New Sacred Inquiries (Uncontacted):");
    for (const inquiry of newInquiries.slice(0, 5)) {
      const offeringLabel =
        inquiry.serviceTitle || INTENT_LABELS[inquiry.intent];
      const preferredNote = inquiry.preferredDateOrMonth
        ? ` — Preferred: ${inquiry.preferredDateOrMonth}`
        : "";
      const locationNote = [inquiry.city, inquiry.country]
        .filter(Boolean)
        .join(", ");
      lines.push(
        `• ${inquiry.inquiryReference} — ${inquiry.fullName}${locationNote ? ` (${locationNote})` : ""} — ${offeringLabel}${preferredNote}`
      );
    }
  }

  lines.push("");
  lines.push("Desk Queue Summary:");
  lines.push(`• New Pooja / Katha Inquiries: ${newInquiriesCount}`);
  lines.push(`• Reschedule Requests: ${pendingReschedulesCount}`);
  lines.push(`• Pending Devotee Reflections: ${pendingReflectionsCount}`);

  return lines.join("\n");
}

export function buildSelfBriefingWhatsAppUrl(briefingText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(briefingText)}`;
}
