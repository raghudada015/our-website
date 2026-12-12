import type { Booking, Payment } from "./types";

export type CheckoutHoldClassification =
  | "active_hold"
  | "expired_hold"
  | "cancelled_hold"
  | null;

const TERMINAL_CONFIRMED_BOOKING_STATUSES = new Set([
  "confirmed",
  "rescheduled",
  "completed",
]);

/**
 * Classifies whether a booking row represents an active 10-minute checkout hold
 * or an expired / dismissed unpaid checkout attempt so admin lists stay clean.
 */
export function classifyBookingHoldStatus(
  booking: Booking | undefined | null,
  payment: Payment | undefined | null,
  nowMs: number | null
): CheckoutHoldClassification {
  if (!booking) {
    return payment?.status === "failed" ? "cancelled_hold" : null;
  }

  if (TERMINAL_CONFIRMED_BOOKING_STATUSES.has(booking.status)) {
    return null;
  }

  const effectivePaymentStatus = payment?.status ?? booking.paymentStatus;

  if (booking.isSlotHold && effectivePaymentStatus !== "captured") {
    const expiresMs = booking.holdExpiresAt
      ? Date.parse(booking.holdExpiresAt)
      : NaN;
    if (nowMs !== null && Number.isFinite(expiresMs) && expiresMs <= nowMs) {
      return "expired_hold";
    }
    return "active_hold";
  }

  const isUnpaidCancelledCheckout =
    (booking.status === "cancelled_by_admin" ||
      booking.status === "cancelled_by_client") &&
    !booking.googleEventId &&
    (effectivePaymentStatus === "failed" ||
      effectivePaymentStatus === "pending" ||
      effectivePaymentStatus === "unpaid");

  if (isUnpaidCancelledCheckout) {
    return "cancelled_hold";
  }

  if (
    booking.status === "pending_confirmation" &&
    effectivePaymentStatus === "failed"
  ) {
    return "expired_hold";
  }

  return null;
}

export function isAbandonedCheckoutHold(
  classification: CheckoutHoldClassification
): boolean {
  return (
    classification === "expired_hold" || classification === "cancelled_hold"
  );
}
