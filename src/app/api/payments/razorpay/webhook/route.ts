import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  isRazorpayWebhookConfigured,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpayServer";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabaseServer";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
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
  const refundEntity = parsedEvent.payload?.refund?.entity;

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (supabase) {
        if (eventName === "payment.captured" && paymentEntity) {
          const paymentId = paymentEntity.id;
          const orderId = paymentEntity.order_id;

          if (paymentId || orderId) {
            let filterQuery = supabase
              .from("payments")
              .update({
                status: "paid",
                ...(paymentId ? { provider_payment_id: paymentId } : {}),
              });

            if (paymentId && orderId) {
              filterQuery = filterQuery.or(
                `provider_payment_id.eq.${paymentId},provider_order_id.eq.${orderId}`
              );
            } else if (paymentId) {
              filterQuery = filterQuery.eq("provider_payment_id", paymentId);
            } else if (orderId) {
              filterQuery = filterQuery.eq("provider_order_id", orderId);
            }

            const { data: updatedRows } = await filterQuery.select("booking_id");
            const bookingIds = (updatedRows ?? [])
              .map((row) => (row as { booking_id?: string }).booking_id)
              .filter((id): id is string => Boolean(id));

            if (bookingIds.length > 0) {
              await supabase
                .from("bookings")
                .update({ status: "confirmed", updated_at: new Date().toISOString() })
                .in("id", bookingIds);
            }
          }
        } else if (eventName === "payment.failed" && paymentEntity) {
          const paymentId = paymentEntity.id;
          const orderId = paymentEntity.order_id;

          if (paymentId) {
            await supabase
              .from("payments")
              .update({ status: "failed" })
              .eq("provider_payment_id", paymentId);
          } else if (orderId) {
            await supabase
              .from("payments")
              .update({ status: "failed" })
              .eq("provider_order_id", orderId);
          }
        } else if (eventName === "refund.processed") {
          const targetPaymentId =
            refundEntity?.payment_id ?? paymentEntity?.id;
          if (targetPaymentId) {
            await supabase
              .from("payments")
              .update({ status: "refunded" })
              .eq("provider_payment_id", targetPaymentId);
          }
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
