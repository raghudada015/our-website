import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapPaymentRowToDomain,
  type DbPaymentRow,
} from "@/lib/supabaseServer";
import { sanitizeText } from "@/lib/validation";

type IncomingPaymentStatus = "paid" | "pending" | "refunded" | "failed";

function normalizeIncomingPaymentStatus(
  raw: string
): IncomingPaymentStatus | null {
  if (raw === "captured" || raw === "paid") return "paid";
  if (raw === "pending") return "pending";
  if (raw === "refunded") return "refunded";
  if (raw === "failed") return "failed";
  return null;
}

function mapDeskMethodLabelToDbMethod(label: string): string | undefined {
  const lower = label.toLowerCase();
  if (!lower) return undefined;
  if (lower.includes("upi")) return "upi";
  if (lower.includes("neft") || lower.includes("bank") || lower.includes("wire")) {
    return "wire_transfer";
  }
  if (lower.includes("cash")) return "cash";
  if (lower.includes("card")) return "card";
  return sanitizeText(label, 40) || undefined;
}

export async function PATCH(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid payment reconciliation payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const paymentId = sanitizeText(body.paymentId, 120);
  const rawStatus = sanitizeText(body.status, 24).toLowerCase();
  const normalizedStatus = normalizeIncomingPaymentStatus(rawStatus);
  const methodLabel = sanitizeText(body.method, 80) || undefined;
  const transactionNote = sanitizeText(body.transactionNote, 120) || undefined;

  if (!paymentId) {
    return apiError("paymentId is required.", 400, "MISSING_PAYMENT_ID");
  }

  if (!normalizedStatus) {
    return apiError(
      "status must be 'paid', 'pending', 'refunded', or 'failed'.",
      400,
      "INVALID_PAYMENT_STATUS"
    );
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data: existingRow, error: fetchError } = await supabase
        .from("payments")
        .select("*")
        .eq("id", paymentId)
        .maybeSingle();

      if (fetchError) {
        console.error("PATCH /api/admin/payments fetch error:", fetchError);
        return apiError("Failed to look up payment record.", 500, "DB_QUERY_FAILED");
      }

      if (!existingRow) {
        return apiError("Payment record not found.", 404, "PAYMENT_NOT_FOUND");
      }

      const currentPayment = existingRow as DbPaymentRow;
      const updatePayload: Record<string, unknown> = {
        status: normalizedStatus,
      };

      const dbMethod = methodLabel
        ? mapDeskMethodLabelToDbMethod(methodLabel)
        : undefined;
      if (dbMethod) {
        updatePayload.method = dbMethod;
      }
      if (transactionNote) {
        updatePayload.provider_payment_id = transactionNote;
      }

      const { data: updatedPaymentRow, error: updateError } = await supabase
        .from("payments")
        .update(updatePayload)
        .eq("id", paymentId)
        .select("*")
        .single();

      if (updateError || !updatedPaymentRow) {
        console.error("PATCH /api/admin/payments update error:", updateError);
        return apiError(
          "Failed to update payment status.",
          500,
          "DB_UPDATE_FAILED"
        );
      }

      // Business Rule: Promote linked pending booking to confirmed when marked paid;
      // never overwrite completed bookings when marking refunded.
      let promotedBookingId: string | null = null;
      let linkedBookingRef = "";
      let linkedClientId = "";

      const { data: linkedBooking } = await supabase
        .from("bookings")
        .select("id, booking_ref, client_id, status")
        .eq("id", currentPayment.booking_id)
        .maybeSingle();

      if (linkedBooking) {
        linkedBookingRef = (linkedBooking.booking_ref as string) ?? "";
        linkedClientId = (linkedBooking.client_id as string) ?? "";

        if (
          normalizedStatus === "paid" &&
          (linkedBooking.status === "pending" || linkedBooking.status === "held")
        ) {
          const { error: promoteErr } = await supabase
            .from("bookings")
            .update({
              status: "confirmed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", linkedBooking.id);

          if (!promoteErr) {
            promotedBookingId = linkedBooking.id as string;
          }
        }
      }

      const domainPayment = mapPaymentRowToDomain(
        updatedPaymentRow as DbPaymentRow,
        {
          bookingRef: linkedBookingRef,
          clientId: linkedClientId,
        }
      );

      if (methodLabel || transactionNote) {
        domainPayment.metadata = {
          ...(domainPayment.metadata ?? {}),
          ...(methodLabel ? { deskMethod: methodLabel } : {}),
          ...(transactionNote ? { transactionNote } : {}),
        };
      }

      return apiOk({
        source: "supabase" as const,
        payment: domainPayment,
        promotedBookingId,
      });
    }

    return apiOk({
      source: "demo" as const,
      paymentId,
      status: normalizedStatus,
      method: methodLabel,
      transactionNote,
    });
  } catch (err) {
    console.error("PATCH /api/admin/payments unexpected error:", err);
    return apiError(
      "Unable to reconcile payment right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
