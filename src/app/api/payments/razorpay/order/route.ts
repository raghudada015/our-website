import { connection, type NextRequest } from "next/server";
import { apiError, apiOk, isValidIsoDate, sanitizeTimeZone } from "@/lib/apiResponse";
import { verifyFixedSlotAvailability } from "@/lib/bookingServer";
import {
  createRazorpayOrder,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpayServer";
import type { DeliveryMode } from "@/lib/types";
import { isValidTimeHHMM, sanitizeText } from "@/lib/validation";

const ALLOWED_MODES = new Set<DeliveryMode>([
  "online_video",
  "online_audio",
  "in_person_temple",
  "in_person_residence",
]);

export async function POST(request: NextRequest) {
  await connection();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid order payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const serviceId = sanitizeText(body.serviceId, 120);
  const currencyRaw = sanitizeText(body.currency, 8).toUpperCase();
  const dateISO = sanitizeText(body.dateISO, 10);
  const startTimeIST = sanitizeText(body.startTimeIST, 5);
  const consultationMode = sanitizeText(body.consultationMode, 40) as DeliveryMode;
  const visitorTimeZone = sanitizeTimeZone(
    typeof body.visitorTimeZone === "string" ? body.visitorTimeZone : null
  );

  if (!serviceId || !/^[a-zA-Z0-9_-]+$/.test(serviceId)) {
    return apiError(
      "A valid fixed-slot serviceId is required.",
      400,
      "MISSING_SERVICE_ID"
    );
  }

  if (currencyRaw !== "INR" && currencyRaw !== "USD") {
    return apiError("Currency must be INR or USD.", 400, "INVALID_CURRENCY");
  }

  if (!isValidIsoDate(dateISO)) {
    return apiError(
      "Valid consultation date (YYYY-MM-DD) is required.",
      400,
      "INVALID_DATE"
    );
  }

  if (!isValidTimeHHMM(startTimeIST)) {
    return apiError(
      "Valid IST start time (HH:mm) is required.",
      400,
      "INVALID_TIME"
    );
  }

  if (!ALLOWED_MODES.has(consultationMode)) {
    return apiError(
      "Invalid consultationMode.",
      400,
      "INVALID_MODE"
    );
  }

  try {
    const slotCheck = await verifyFixedSlotAvailability({
      serviceId,
      consultationMode,
      dateISO,
      startTimeIST,
      currency: currencyRaw,
      visitorTimeZone,
    });

    if (!slotCheck.ok) {
      return apiError(slotCheck.error, slotCheck.status, slotCheck.code);
    }

    const { service, amountMajor, amountSubunit } = slotCheck;

    if (isRazorpayConfigured()) {
      const order = await createRazorpayOrder({
        amountSubunit,
        currency: currencyRaw,
        receipt: `rcpt_${Date.now()}`,
        notes: {
          serviceId: service.id,
          dateISO,
          startTimeIST,
          consultationMode,
        },
      });

      return apiOk({
        mode: "live" as const,
        keyId: getRazorpayPublicKeyId(),
        orderId: order.id,
        amount: amountMajor,
        amountSubunit,
        currency: currencyRaw,
        serviceTitle: service.title,
      });
    }

    return apiOk({
      mode: "demo" as const,
      keyId: null,
      orderId: `order_demo_${Date.now()}`,
      amount: amountMajor,
      amountSubunit,
      currency: currencyRaw,
      serviceTitle: service.title,
    });
  } catch (err) {
    console.error("POST /api/payments/razorpay/order error:", err);
    return apiError(
      "Unable to initialize payment order.",
      500,
      "PAYMENT_ORDER_ERROR"
    );
  }
}
