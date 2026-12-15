import type { Booking, Service, ServiceInquiry } from "./types";

export interface RecoveredBookingMatch {
  booking: Booking;
  service: Service | null;
}

/**
 * Escapes SQL LIKE wildcards (`\`, `%`, `_`) before passing an exact string
 * to case-insensitive PostgreSQL `.ilike()` filters.
 */
export function escapeSqlLikeLiteral(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export function doesEmailMatch(
  inputEmail: string,
  storedEmail: string
): boolean {
  const a = inputEmail.trim().toLowerCase();
  const b = storedEmail.trim().toLowerCase();
  return Boolean(a && b && a === b);
}

export function doesPhoneMatch(
  phoneInput: string,
  storedPhone: string,
  minDigits = 8
): boolean {
  const inputDigits = phoneInput.replace(/\D/g, "");
  const storedDigits = storedPhone.replace(/\D/g, "");

  if (inputDigits.length < minDigits || storedDigits.length < minDigits) {
    return false;
  }

  if (inputDigits === storedDigits) {
    return true;
  }

  if (inputDigits.length >= 8 && storedDigits.length >= 8) {
    return inputDigits.slice(-8) === storedDigits.slice(-8);
  }

  return false;
}

export function doesContactMatch(
  contactInput: string,
  storedEmail: string,
  storedPhone: string
): boolean {
  const trimmed = contactInput.trim();
  if (!trimmed) return false;

  if (trimmed.includes("@")) {
    return doesEmailMatch(trimmed, storedEmail);
  }

  const inputDigits = trimmed.replace(/\D/g, "");
  const storedDigits = storedPhone.replace(/\D/g, "");

  if (inputDigits.length < 7 || storedDigits.length < 7) {
    return doesEmailMatch(trimmed, storedEmail);
  }

  return doesPhoneMatch(trimmed, storedPhone, 7);
}

/**
 * Strips private desk notes, raw intake details, reschedule audit history,
 * and internal database/third-party IDs before returning a booking record to
 * public /track routes.
 */
export function sanitizePublicBooking(booking: Booking): Booking {
  const isOnlineConsultation =
    booking.serviceKind === "consultation" &&
    (booking.deliveryMode === "online_video" ||
      booking.deliveryMode === "online_audio");
  const resolvedMeetingUrl = isOnlineConsultation
    ? (booking.meetingUrl ?? booking.meetingLink)
    : undefined;

  const resolvedGuidanceSummary =
    booking.serviceKind === "consultation" &&
    typeof booking.devoteeGuidanceSummary === "string" &&
    booking.devoteeGuidanceSummary.trim()
      ? booking.devoteeGuidanceSummary.trim()
      : undefined;

  return {
    ...booking,
    id: booking.bookingReference,
    clientId: undefined as unknown as string,
    razorpayOrderId: undefined,
    googleEventId: undefined,
    holdExpiresAt: undefined,
    isSlotHold: undefined,
    meetingUrl: resolvedMeetingUrl,
    meetingLink: resolvedMeetingUrl,
    devoteeGuidanceSummary: resolvedGuidanceSummary,
    rescheduleRequest:
      booking.serviceKind === "consultation"
        ? booking.rescheduleRequest
        : undefined,
    adminNotes: undefined,
    consultationIntake: undefined,
    poojaIntake: undefined,
    rescheduleHistory: undefined,
  };
}

/**
 * Strips private desk notes and internal calendar block IDs before returning
 * an inquiry record to public /track routes.
 */
export function sanitizePublicInquiry(inquiry: ServiceInquiry): ServiceInquiry {
  return {
    ...inquiry,
    id: inquiry.inquiryReference,
    linkedBlockedRangeId: undefined,
    confirmedMuhuratLabel:
      typeof inquiry.confirmedMuhuratLabel === "string" &&
      inquiry.confirmedMuhuratLabel.trim()
        ? inquiry.confirmedMuhuratLabel.trim()
        : undefined,
    devoteeGuidanceNote:
      typeof inquiry.devoteeGuidanceNote === "string" &&
      inquiry.devoteeGuidanceNote.trim()
        ? inquiry.devoteeGuidanceNote.trim()
        : undefined,
    ceremonyStreamUrl:
      typeof inquiry.ceremonyStreamUrl === "string" &&
      inquiry.ceremonyStreamUrl.trim()
        ? inquiry.ceremonyStreamUrl.trim()
        : undefined,
    adminNotes: undefined,
  };
}
