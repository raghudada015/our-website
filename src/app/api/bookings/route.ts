import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  persistConfirmedBookingAndPayment,
  verifyFixedSlotAvailability,
} from "@/lib/bookingServer";
import { sendBookingConfirmationEmails } from "@/lib/notificationsServer";
import { isRazorpayConfigured } from "@/lib/razorpayServer";
import { validateBookingPayload } from "@/lib/validation";

export async function POST(request: NextRequest) {
  await connection();

  if (isRazorpayConfigured()) {
    return apiError(
      "Confirmed consultations require verified Razorpay checkout via /api/payments/razorpay/order and /verify.",
      403,
      "PAYMENT_REQUIRED"
    );
  }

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

  const input = parsed.data;

  try {
    const slotCheck = await verifyFixedSlotAvailability({
      serviceId: input.serviceId,
      consultationMode: input.consultationMode,
      dateISO: input.dateISO,
      startTimeIST: input.startTimeIST,
      currency: input.currency,
      visitorTimeZone: input.visitorTimeZone,
    });

    if (!slotCheck.ok) {
      return apiError(slotCheck.error, slotCheck.status, slotCheck.code);
    }

    const persisted = await persistConfirmedBookingAndPayment({
      input,
      slotCheck,
      gateway: input.currency === "INR" ? "razorpay" : "stripe",
      providerOrderId: `order_demo_${Date.now().toString(36)}`,
      providerPaymentId: `pay_demo_${Date.now().toString(36)}`,
    });

    if (!persisted.ok) {
      return apiError(persisted.error, persisted.status, persisted.code);
    }

    try {
      await sendBookingConfirmationEmails({
        booking: persisted.booking,
        service: slotCheck.service,
        payment: persisted.payment,
      });
    } catch (emailErr) {
      console.error("Non-blocking booking confirmation email error:", emailErr);
    }

    return apiOk(
      {
        source: persisted.source,
        booking: persisted.booking,
        payment: persisted.payment,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/bookings unexpected error:", err);
    return apiError(
      "Unable to confirm booking right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
