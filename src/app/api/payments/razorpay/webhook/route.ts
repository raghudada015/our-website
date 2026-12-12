import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  finalizeHeldBookingPayment,
  markHeldBookingPaymentFailed,
} from "@/lib/bookingServer";
import {
  isRazorpayWebhookConfigured,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpayServer";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabaseServer";
import { sanitizeText } from "@/lib/validation";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        method?: string;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        receipt?: string;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  await connection();

  if (!isRazorpayWebhookConfigured()) {
    return apiError(
      "Webhook secret is not configured.",
      503,
      "WEBHOOK_NOT_CONFIGURED"
    );
  }

  const signature = request.headers.get("x-razorpay-signature") ?? "";
  let rawBody = "";

  try {
    rawBody = await request.text();
  } catch {
    return apiError("Unable to read webhook payload.", 400, "INVALID_BODY");
  }

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return apiError(
      "Invalid Razorpay webhook signature.",
      401,
      "INVALID_WEBHOOK_SIGNATURE"
    );
  }

  let parsedEvent: RazorpayWebhookPayload;
  try {
    parsedEvent = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return apiError("Malformed webhook JSON.", 400, "INVALID_JSON");
  }

  const eventName = parsedEvent.event ?? "unknown";
  const paymentEntity = parsedEvent.payload?.payment?.entity;
  const orderEntity = parsedEvent.payload?.order?.entity;
  const refundEntity = parsedEvent.payload?.refund?.entity;

  try {
    if (eventName === "payment.captured" || eventName === "order.paid") {
      const orderId = sanitizeText(
        paymentEntity?.order_id ?? orderEntity?.id,
        120
      );
      const paymentId = sanitizeText(paymentEntity?.id, 120);
      const actualMethod = sanitizeText(paymentEntity?.method, 40) || undefined;

      if (orderId) {
        const finalized = await finalizeHeldBookingPayment({
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          actualMethod,
          gateway: "razorpay",
        });

        if (!finalized.ok) {
          if (
            finalized.code === "ORDER_NOT_FOUND" ||
            finalized.code === "DEMO_ORDER_NOT_FOUND" ||
            finalized.code === "SLOT_CONFLICT"
          ) {
            console.warn("Razorpay webhook confirmation skipped:", {
              event: eventName,
              orderId,
              code: finalized.code,
            });
            return apiOk({
              received: true,
              event: eventName,
              ignored: true,
              reason: finalized.code,
            });
          }

          return apiError(finalized.error, finalized.status, finalized.code);
        }

        return apiOk({
          received: true,
          event: eventName,
          bookingRef: finalized.booking.bookingReference,
          alreadyConfirmed: Boolean(finalized.alreadyConfirmed),
        });
      }
    } else if (eventName === "payment.failed" && paymentEntity) {
      const paymentId = sanitizeText(paymentEntity.id, 120);
      const orderId = sanitizeText(paymentEntity.order_id, 120);

      await markHeldBookingPaymentFailed({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
      });
    } else if (
      eventName === "refund.processed" ||
      eventName === "refund.created"
    ) {
      const targetPaymentId = sanitizeText(
        refundEntity?.payment_id ?? paymentEntity?.id,
        120
      );
      if (isSupabaseConfigured() && targetPaymentId) {
        const supabase = getSupabaseAdminClient();
        if (supabase) {
          await supabase
            .from("payments")
            .update({ status: "refunded" })
            .eq("provider_payment_id", targetPaymentId);
        }
      }
    }

    return apiOk({
      received: true,
      event: eventName,
    });
  } catch (err) {
    console.error("POST /api/payments/razorpay/webhook error:", err);
    return apiError(
      "Webhook processing error.",
      500,
      "WEBHOOK_PROCESSING_ERROR"
    );
  }
}
