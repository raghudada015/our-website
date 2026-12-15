import { randomBytes } from "node:crypto";
import { connection, type NextRequest } from "next/server";
import { apiError, apiOk, isValidIsoDate, sanitizeTimeZone } from "@/lib/apiResponse";
import {
  checkSlidingWindowRateLimit,
  getRequestClientIp,
} from "@/lib/rateLimit";
import {
  createHeldBookingAndPendingPayment,
  verifyFixedSlotAvailability,
} from "@/lib/bookingServer";
import {
  RazorpayGatewayError,
  createRazorpayOrder,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpayServer";
import type { DeliveryMode } from "@/lib/types";
import {
  generateBookingRef,
  isValidTimeHHMM,
  sanitizeText,
  validateBookingPayload,
  type ValidatedBookingInput,
} from "@/lib/validation";

const ALLOWED_MODES = new Set<DeliveryMode>([
  "online_video",
  "online_audio",
  "in_person_temple",
  "in_person_residence",
]);

const INTAKE_BODY_KEYS = [
  "fullName",
  "email",
  "phoneWhatsApp",
  "city",
  "country",
  "preferredLanguage",
  "paymentMethod",
  "intakeData",
] as const;

export async function POST(request: NextRequest) {
  await connection();

  const rateLimit = checkSlidingWindowRateLimit({
    bucket: "razorpay_order_init",
    identifier: getRequestClientIp(request),
    maxRequests: 12,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return apiError(
      `Too many checkout initialization attempts from this connection. Please wait ${rateLimit.retryAfterSeconds} seconds before reserving a consultation slot again.`,
      429,
      "RATE_LIMITED",
      { "Retry-After": String(rateLimit.retryAfterSeconds) }
    );
  }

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
  const hasIntakeFields = INTAKE_BODY_KEYS.some((key) => key in body);

  let validatedInput: ValidatedBookingInput | null = null;
  let serviceId = "";
  let currencyRaw = "";
  let dateISO = "";
  let startTimeIST = "";
  let consultationMode = "" as DeliveryMode;
  let visitorTimeZone = "Asia/Kolkata";

  if (hasIntakeFields) {
    const parsed = validateBookingPayload(rawBody);
    if (!parsed.ok) {
      return apiError(parsed.error, 400, "VALIDATION_ERROR");
    }
    validatedInput = parsed.data;
    serviceId = validatedInput.serviceId;
    currencyRaw = validatedInput.currency;
    dateISO = validatedInput.dateISO;
    startTimeIST = validatedInput.startTimeIST;
    consultationMode = validatedInput.consultationMode;
    visitorTimeZone = validatedInput.visitorTimeZone;
  } else {
    serviceId = sanitizeText(body.serviceId, 120);
    currencyRaw = sanitizeText(body.currency, 8).toUpperCase();
    dateISO = sanitizeText(body.dateISO, 10);
    startTimeIST = sanitizeText(body.startTimeIST, 5);
    consultationMode = sanitizeText(body.consultationMode, 40) as DeliveryMode;
    visitorTimeZone = sanitizeTimeZone(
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
      return apiError("Invalid consultationMode.", 400, "INVALID_MODE");
    }
  }

  try {
    const slotCheck = await verifyFixedSlotAvailability({
      serviceId,
      consultationMode,
      dateISO,
      startTimeIST,
      currency: currencyRaw as "INR" | "USD",
      visitorTimeZone,
    });

    if (!slotCheck.ok) {
      return apiError(slotCheck.error, slotCheck.status, slotCheck.code);
    }

    const { service, amountMajor, amountSubunit } = slotCheck;
    const bookingRef = generateBookingRef();
    const isLive = isRazorpayConfigured();

    let orderId = `order_demo_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;
    let keyId: string | null = null;

    if (isLive) {
      const order = await createRazorpayOrder({
        amountSubunit,
        currency: currencyRaw as "INR" | "USD",
        receipt: bookingRef,
        notes: {
          bookingRef,
          serviceId: service.id,
          serviceTitle: service.title.slice(0, 120),
          devoteeName: validatedInput
            ? validatedInput.fullName.slice(0, 120)
            : "Devotee",
          dateISO,
          startTimeIST,
          consultationMode,
        },
      });
      orderId = order.id;
      keyId = getRazorpayPublicKeyId();
    }

    let holdExpiresAt: string | null = null;
    if (validatedInput) {
      const heldResult = await createHeldBookingAndPendingPayment({
        input: validatedInput,
        slotCheck,
        gateway: "razorpay",
        providerOrderId: orderId,
        bookingRef,
      });

      if (!heldResult.ok) {
        return apiError(heldResult.error, heldResult.status, heldResult.code);
      }

      holdExpiresAt = heldResult.holdExpiresAt;
    }

    return apiOk({
      mode: isLive ? ("live" as const) : ("demo" as const),
      keyId,
      orderId,
      bookingRef,
      holdExpiresAt,
      amount: amountMajor,
      amountSubunit,
      currency: currencyRaw as "INR" | "USD",
      serviceTitle: service.title,
    });
  } catch (err) {
    if (err instanceof RazorpayGatewayError) {
      return apiError(err.message, err.status, err.code);
    }
    console.error("POST /api/payments/razorpay/order error:", err);
    return apiError(
      "Unable to initialize payment order.",
      500,
      "PAYMENT_ORDER_ERROR"
    );
  }
}
