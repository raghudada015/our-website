import { randomBytes } from "node:crypto";
import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  finalizeHeldBookingPayment,
  findBookingRowByOrderId,
  verifyFixedServicePricing,
  verifyFixedSlotAvailability,
  type ValidatedSlotCheckResult,
} from "@/lib/bookingServer";
import {
  fetchRazorpayPayment,
  getRazorpayKeyMode,
  isRazorpayConfigured,
  normalizeRazorpayMethod,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpayServer";
import { sanitizeText, validateBookingPayload } from "@/lib/validation";

export async function POST(request: NextRequest) {
  await connection();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = validateBookingPayload(rawBody);
  if (!parsed.ok) {
    return apiError(parsed.error, 400, "VALIDATION_ERROR");
  }

  const bodyRecord = rawBody as Record<string, unknown>;
  const razorpayOrderId = sanitizeText(bodyRecord.razorpayOrderId, 120);
  const razorpayPaymentId = sanitizeText(bodyRecord.razorpayPaymentId, 120);
  const razorpaySignature = sanitizeText(bodyRecord.razorpaySignature, 256);

  const liveRazorpay = isRazorpayConfigured();

  if (liveRazorpay) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return apiError(
        "Missing Razorpay payment verification credentials.",
        400,
        "INVALID_SIGNATURE"
      );
    }

    const validSignature = verifyRazorpayPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );
    if (!validSignature) {
      return apiError(
        "Payment signature verification failed.",
        400,
        "INVALID_SIGNATURE"
      );
    }
  } else {
    if (!razorpayOrderId.startsWith("order_demo_")) {
      return apiError(
        "Invalid demo payment order reference.",
        400,
        "INVALID_SIGNATURE"
      );
    }
  }

  const resolvedPaymentId =
    razorpayPaymentId ||
    `pay_demo_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;
  const input = parsed.data;

  try {
    const pricingCheck = await verifyFixedServicePricing(
      input.serviceId,
      input.currency
    );
    if (!pricingCheck.ok) {
      return apiError(
        pricingCheck.error,
        pricingCheck.status,
        pricingCheck.code
      );
    }

    const existingOrderBooking = await findBookingRowByOrderId(razorpayOrderId);

    if (
      existingOrderBooking &&
      (existingOrderBooking.service_id !== pricingCheck.service.id ||
        existingOrderBooking.date_iso !== input.dateISO ||
        existingOrderBooking.start_time_ist !== input.startTimeIST ||
        existingOrderBooking.currency !== input.currency)
    ) {
      return apiError(
        "Payment order does not match the selected consultation slot or currency.",
        400,
        "ORDER_MISMATCH"
      );
    }

    let actualMethod = input.paymentMethod;
    if (liveRazorpay && getRazorpayKeyMode() !== "demo") {
      const fetchedPayment = await fetchRazorpayPayment(resolvedPaymentId);
      if (fetchedPayment) {
        if (
          fetchedPayment.order_id &&
          fetchedPayment.order_id !== razorpayOrderId
        ) {
          return apiError(
            "Payment order mismatch detected.",
            400,
            "ORDER_MISMATCH"
          );
        }

        if (
          fetchedPayment.status === "failed" ||
          fetchedPayment.status === "refunded"
        ) {
          return apiError(
            "Payment was not completed successfully on gateway.",
            400,
            "PAYMENT_NOT_CAPTURED"
          );
        }

        if (
          fetchedPayment.currency.toUpperCase() !== input.currency ||
          fetchedPayment.amount !== pricingCheck.amountSubunit
        ) {
          return apiError(
            "Captured payment amount does not match the consultation fee.",
            400,
            "AMOUNT_MISMATCH"
          );
        }

        actualMethod = normalizeRazorpayMethod(
          fetchedPayment.method,
          input.paymentMethod
        );
      }
    }

    let slotCheck: ValidatedSlotCheckResult | undefined;
    if (!existingOrderBooking) {
      const availabilityCheck = await verifyFixedSlotAvailability({
        serviceId: input.serviceId,
        consultationMode: input.consultationMode,
        dateISO: input.dateISO,
        startTimeIST: input.startTimeIST,
        currency: input.currency,
        visitorTimeZone: input.visitorTimeZone,
      });

      if (!availabilityCheck.ok) {
        return apiError(
          availabilityCheck.error,
          availabilityCheck.status,
          availabilityCheck.code
        );
      }

      slotCheck = availabilityCheck;
    }

    const finalized = await finalizeHeldBookingPayment({
      razorpayOrderId,
      razorpayPaymentId: resolvedPaymentId,
      actualMethod,
      input,
      slotCheck,
      gateway: "razorpay",
    });

    if (!finalized.ok) {
      return apiError(finalized.error, finalized.status, finalized.code);
    }

    return apiOk(
      {
        source: finalized.source,
        verified: true,
        booking: finalized.booking,
        payment: finalized.payment,
      },
      finalized.alreadyConfirmed ? 200 : 201
    );
  } catch (err) {
    console.error("POST /api/payments/razorpay/verify error:", err);
    return apiError(
      "Unable to verify payment and confirm slot right now.",
      500,
      "PAYMENT_VERIFY_ERROR"
    );
  }
}
