import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  checkSlidingWindowRateLimit,
  getRequestClientIp,
} from "@/lib/rateLimit";
import {
  classifyBookingHoldStatus,
  isAbandonedCheckoutHold,
} from "@/lib/bookingHoldStatus";
import { releaseExpiredSlotHolds } from "@/lib/bookingServer";
import {
  doesEmailMatch,
  doesPhoneMatch,
  escapeSqlLikeLiteral,
  sanitizePublicBooking,
  sanitizePublicInquiry,
  type RecoveredBookingMatch,
} from "@/lib/lookupHelpers";
import {
  BOOKINGS_SEED,
  SERVICE_INQUIRIES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapClientRowToDomain,
  mapFullBookingRowToDomain,
  mapInquiryRowToDomain,
  mapPaymentRowToDomain,
  mapServiceRowToDomain,
  type DbClientRow,
  type DbFullBookingRow,
  type DbPaymentRow,
  type DbServiceInquiryRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import type { Payment, Service, ServiceInquiry } from "@/lib/types";
import { isValidEmail, isValidPhone, sanitizeText } from "@/lib/validation";

const GENERIC_RECOVERY_NOT_FOUND_MESSAGE =
  "No verified consultation or inquiry matched that Registered Email and WhatsApp/Phone combination. Please double-check both details or message our WhatsApp Seva Desk (+91 63555 80770).";

export async function POST(request: NextRequest) {
  await connection();

  const rateLimit = checkSlidingWindowRateLimit({
    bucket: "public_lookup_recover",
    identifier: getRequestClientIp(request),
    maxRequests: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return apiError(
      `Too many Reference ID recovery attempts. Please wait ${rateLimit.retryAfterSeconds} seconds or message our WhatsApp Seva Desk (+91 63555 80770).`,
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
    return apiError("Invalid recovery payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const email = sanitizeText(body.email, 254).toLowerCase();
  const phoneWhatsApp = sanitizeText(body.phoneWhatsApp, 32);

  if (!isValidEmail(email) || /[%*]/.test(email)) {
    return apiError(
      "Please enter the valid Email address you used when booking.",
      400,
      "INVALID_EMAIL"
    );
  }

  const phoneDigits = phoneWhatsApp.replace(/\D/g, "");
  if (!isValidPhone(phoneWhatsApp) || phoneDigits.length < 8) {
    return apiError(
      "Please enter your registered WhatsApp / Phone number (at least 8 digits) to verify ownership.",
      400,
      "INVALID_PHONE"
    );
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      await releaseExpiredSlotHolds(supabase);

      const escapedEmail = escapeSqlLikeLiteral(email);
      const [clientsRes, inquiriesRes] = await Promise.all([
        supabase.from("clients").select("*").ilike("email", escapedEmail),
        supabase
          .from("service_inquiries")
          .select("*")
          .ilike("email", escapedEmail)
          .order("created_at", { ascending: false })
          .limit(25),
      ]);

      if (clientsRes.error || inquiriesRes.error) {
        console.error(
          "POST /api/lookup/recover query error:",
          clientsRes.error || inquiriesRes.error
        );
        return apiError(
          "Unable to search records right now.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const matchedClients = ((clientsRes.data ?? []) as DbClientRow[])
        .map((row) => mapClientRowToDomain(row))
        .filter(
          (client) =>
            doesEmailMatch(email, client.email) &&
            doesPhoneMatch(
              phoneWhatsApp,
              client.whatsappE164 || client.phoneE164,
              8
            )
        );

      const matchedClientMap = new Map(
        matchedClients.map((client) => [client.id, client])
      );
      const matchedClientIds = matchedClients.map((client) => client.id);

      const recoveredBookings: RecoveredBookingMatch[] = [];
      const nowMs = Date.now();

      if (matchedClientIds.length > 0) {
        const { data: bookingRows, error: bookingsErr } = await supabase
          .from("bookings")
          .select("*")
          .in("client_id", matchedClientIds)
          .order("created_at", { ascending: false })
          .limit(25);

        if (bookingsErr) {
          console.error(
            "POST /api/lookup/recover bookings error:",
            bookingsErr
          );
          return apiError(
            "Unable to load consultation records right now.",
            500,
            "DB_QUERY_FAILED"
          );
        }

        const typedBookings = (bookingRows ?? []) as DbFullBookingRow[];
        const bookingIds = typedBookings.map((row) => row.id);
        const serviceIds = Array.from(
          new Set(typedBookings.map((row) => row.service_id))
        );

        const [paymentsRes, servicesRes] = await Promise.all([
          bookingIds.length > 0
            ? supabase
                .from("payments")
                .select("*")
                .in("booking_id", bookingIds)
            : Promise.resolve({ data: [], error: null }),
          serviceIds.length > 0
            ? supabase.from("services").select("*").in("id", serviceIds)
            : Promise.resolve({ data: [], error: null }),
        ]);

        const paymentByBookingId = new Map<string, Payment>();
        for (const payRow of (paymentsRes.data ?? []) as DbPaymentRow[]) {
          const mappedPay = mapPaymentRowToDomain(payRow);
          const existing = paymentByBookingId.get(payRow.booking_id);
          if (!existing || mappedPay.status === "captured") {
            paymentByBookingId.set(payRow.booking_id, mappedPay);
          }
        }

        const serviceById = new Map<string, Service>();
        for (const srvRow of (servicesRes.data ?? []) as DbServiceRow[]) {
          const mappedSrv = mapServiceRowToDomain(srvRow);
          serviceById.set(mappedSrv.id, mappedSrv);
        }

        for (const row of typedBookings) {
          if (row.status === "held") {
            continue;
          }

          const client = matchedClientMap.get(row.client_id);
          const service = serviceById.get(row.service_id) ?? null;
          const payment = paymentByBookingId.get(row.id) ?? null;

          const mappedBooking = mapFullBookingRowToDomain(row, {
            serviceTitle: service?.title,
            serviceCategory: service?.category,
            clientName: client?.fullName,
            clientEmail: client?.email,
            clientPhone: client?.phoneE164,
            paymentId: payment?.receiptNumber ?? undefined,
            paymentStatus: payment?.status,
          });

          if (
            isAbandonedCheckoutHold(
              classifyBookingHoldStatus(mappedBooking, payment, nowMs)
            )
          ) {
            continue;
          }

          recoveredBookings.push({
            booking: sanitizePublicBooking(mappedBooking),
            service,
          });
        }
      }

      const recoveredInquiries: ServiceInquiry[] = (
        (inquiriesRes.data ?? []) as DbServiceInquiryRow[]
      )
        .map((row) => mapInquiryRowToDomain(row))
        .filter(
          (inq) =>
            doesEmailMatch(email, inq.email) &&
            doesPhoneMatch(phoneWhatsApp, inq.phoneWhatsApp, 8)
        )
        .map((inq) => sanitizePublicInquiry(inq));

      if (recoveredBookings.length === 0 && recoveredInquiries.length === 0) {
        return apiError(GENERIC_RECOVERY_NOT_FOUND_MESSAGE, 404, "NOT_FOUND");
      }

      return apiOk({
        source: "supabase" as const,
        recoveredBookings,
        recoveredInquiries,
      });
    }

    // Demo Mode Lookup against mockData.ts (client merges local AppStoreProvider entries)
    const nowMs = Date.now();
    const recoveredBookings: RecoveredBookingMatch[] = BOOKINGS_SEED.filter(
      (b) =>
        b.serviceKind === "consultation" &&
        !b.isSlotHold &&
        !isAbandonedCheckoutHold(classifyBookingHoldStatus(b, null, nowMs)) &&
        doesEmailMatch(email, b.clientEmailSnapshot) &&
        doesPhoneMatch(phoneWhatsApp, b.clientPhoneSnapshot, 8)
    ).map((b) => ({
      booking: sanitizePublicBooking(b),
      service: SERVICES_SEED.find((s) => s.id === b.serviceId) ?? null,
    }));

    const recoveredInquiries: ServiceInquiry[] = SERVICE_INQUIRIES_SEED.filter(
      (inq) =>
        doesEmailMatch(email, inq.email) &&
        doesPhoneMatch(phoneWhatsApp, inq.phoneWhatsApp, 8)
    ).map((inq) => sanitizePublicInquiry(inq));

    return apiOk({
      source: "demo" as const,
      recoveredBookings,
      recoveredInquiries,
    });
  } catch (err) {
    console.error("POST /api/lookup/recover unexpected error:", err);
    return apiError(
      "Unable to recover Reference ID right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
