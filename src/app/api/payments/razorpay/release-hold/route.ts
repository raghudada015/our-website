import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { releaseHeldBookingByOrderId } from "@/lib/bookingServer";
import { sanitizeText } from "@/lib/validation";

export async function POST(request: NextRequest) {
  await connection();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid request payload.", 400, "VALIDATION_ERROR");
  }

  const razorpayOrderId = sanitizeText(
    (rawBody as Record<string, unknown>).razorpayOrderId,
    120
  );

  if (!razorpayOrderId) {
    return apiError(
      "razorpayOrderId is required.",
      400,
      "MISSING_ORDER_ID"
    );
  }

  try {
    const result = await releaseHeldBookingByOrderId(razorpayOrderId);
    return apiOk(result);
  } catch (err) {
    console.error("POST /api/payments/razorpay/release-hold error:", err);
    return apiError(
      "Unable to release slot hold right now.",
      500,
      "HOLD_RELEASE_ERROR"
    );
  }
}
