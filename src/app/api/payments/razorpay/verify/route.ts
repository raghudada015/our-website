import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { sendBookingConfirmationEmails } from "@/lib/notificationsServer";
import {
  persistConfirmedBookingAndPayment,
  verifyFixedSlotAvailability,
} from "@/lib/bookingServer";
import {
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpayServer";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabaseServer";
import { ANCHOR_TIMEZONE, formatSlotInTimezones } from "@/lib/timezone";
import type { Booking, DeliveryMode, Payment, PaymentMethod } from "@/lib/types";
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
    razorpayPaymentId || `pay_demo_${Date.now().toString(36)}`;
  const input = parsed.data;

  try {
    // Idempotency Check (Supabase): avoid duplicate bookings on retries
    if (isSupabaseConfigured() && resolvedPaymentId) {
      const supabase = getSupabaseAdminClient();
      if (supabase) {
        const existingPay = await supabase
          .from("payments")
          .select(
            "id, payment_ref, booking_id, provider, method, currency, amount, status, provider_order_id, provider_payment_id, created_at"
          )
          .eq("provider_payment_id", resolvedPaymentId)
          .limit(1)
          .maybeSingle();

        if (!existingPay.error && existingPay.data?.booking_id) {
          const payRow = existingPay.data as {
            id: string;
            payment_ref: string;
            booking_id: string;
            provider: string;
            method: string | null;
            currency: "INR" | "USD";
            amount: number;
            status: string;
            provider_order_id: string | null;
            provider_payment_id: string | null;
            created_at: string;
          };

          const existingBookingRes = await supabase
            .from("bookings")
            .select(
              "id, booking_ref, service_id, client_id, consultation_mode, date_iso, start_time_ist, end_time_ist, visitor_timezone, currency, amount, created_at, updated_at, services(title), clients(full_name, email, phone_whatsapp)"
            )
            .eq("id", payRow.booking_id)
            .limit(1)
            .maybeSingle();

          if (!existingBookingRes.error && existingBookingRes.data) {
            const b = existingBookingRes.data as unknown as {
              id: string;
              booking_ref: string;
              service_id: string;
              client_id: string;
              consultation_mode: string;
              date_iso: string;
              start_time_ist: string;
              end_time_ist: string;
              visitor_timezone: string;
              currency: "INR" | "USD";
              amount: number;
              created_at: string;
              updated_at: string;
              services?: { title?: string } | null;
              clients?: {
                full_name?: string;
                email?: string;
                phone_whatsapp?: string;
              } | null;
            };

            const slotFmt = formatSlotInTimezones(
              b.date_iso,
              b.start_time_ist,
              b.end_time_ist,
              b.visitor_timezone
            );
            const amountSubunit = Math.round(b.amount * 100);

            const booking: Booking = {
              id: b.id,
              bookingReference: b.booking_ref,
              serviceId: b.service_id,
              serviceTitleSnapshot: b.services?.title ?? "Vedic Consultation",
              serviceKind: "consultation",
              deliveryMode: b.consultation_mode as DeliveryMode,
              clientId: b.client_id,
              clientNameSnapshot: b.clients?.full_name ?? input.fullName,
              clientEmailSnapshot: b.clients?.email ?? input.email,
              clientPhoneSnapshot:
                b.clients?.phone_whatsapp ?? input.phoneWhatsApp,
              slot: {
                dateAnchor: b.date_iso,
                startTimeUtc: slotFmt.startTimeUtc,
                endTimeUtc: slotFmt.endTimeUtc,
                durationMinutes: 45,
                anchorTimezone: ANCHOR_TIMEZONE,
                clientTimezone: b.visitor_timezone,
              },
              status: "confirmed",
              paymentId: payRow.id,
              paymentStatus: "captured",
              quotedAmount: { amountMinor: amountSubunit, currency: b.currency },
              createdAt: b.created_at,
              updatedAt: b.updated_at,
            };

            const payment: Payment = {
              id: payRow.id,
              bookingId: b.id,
              bookingReference: b.booking_ref,
              clientId: b.client_id,
              gateway: "razorpay",
              method: (payRow.method ?? "upi") as PaymentMethod,
              status: "captured",
              amount: {
                amountMinor: Math.round(payRow.amount * 100),
                currency: payRow.currency,
              },
              gatewayOrderId: payRow.provider_order_id ?? undefined,
              gatewayPaymentId: payRow.provider_payment_id ?? undefined,
              receiptNumber: payRow.payment_ref,
              paidAt: payRow.created_at,
              createdAt: payRow.created_at,
              updatedAt: payRow.created_at,
            };

            return apiOk(
              {
                source: "supabase" as const,
                verified: true,
                booking,
                payment,
              },
              200
            );
          }
        }
      }
    }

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
      gateway: "razorpay",
      providerOrderId: razorpayOrderId,
      providerPaymentId: resolvedPaymentId,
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
      console.error("Non-blocking Razorpay verify email error:", emailErr);
    }

    return apiOk(
      {
        source: persisted.source,
        verified: true,
        booking: persisted.booking,
        payment: persisted.payment,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/payments/razorpay/verify error:", err);
    return apiError(
      "Unable to verify payment and confirm booking.",
      500,
      "PAYMENT_VERIFY_ERROR"
    );
  }
}
