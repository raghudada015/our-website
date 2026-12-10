import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  createGoogleEventForBooking,
  fetchGoogleCalendarBusyRanges,
} from "@/lib/googleCalendarServer";
import { sendBookingConfirmationEmails } from "@/lib/notificationsServer";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  DATE_OVERRIDES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import { generateSlotsForDate, hasSlotConflict } from "@/lib/slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapBusyBookingRowToSlotBlock,
  mapDateOverrideRowToDomain,
  mapServiceRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbBusyBookingRow,
  type DbDateOverrideRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import { ANCHOR_TIMEZONE, formatSlotInTimezones } from "@/lib/timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  DateAvailabilityOverride,
  Payment,
  Service,
} from "@/lib/types";
import {
  generateBookingRef,
  generateOpaqueId,
  generatePaymentRef,
  validateBookingPayload,
} from "@/lib/validation";

const ACTIVE_DB_BOOKING_STATUSES = ["confirmed", "pending", "held", "rescheduled"];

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

  const data = parsed.data;
  const now = new Date();
  const nowIso = now.toISOString();

  try {
    let source: "supabase" | "demo" = "demo";
    let service: Service | null = null;
    let availabilityRules: AvailabilityRule[] = [];
    let overrides: DateAvailabilityOverride[] = [];
    let blockedRanges: BlockedDateRange[] = [];
    let activeBookings: Booking[] = [];

    if (isSupabaseConfigured()) {
      source = "supabase";
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError(
          "Database client could not be initialized.",
          500,
          "DB_UNAVAILABLE"
        );
      }

      const [serviceRes, rulesRes, overridesRes, blockedRes, busyBookingsRes] =
        await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("is_active", true)
            .or(`id.eq.${data.serviceId},slug.eq.${data.serviceId}`)
            .limit(1)
            .maybeSingle(),
          supabase
            .from("availability_rules")
            .select("*")
            .order("day_of_week", { ascending: true }),
          supabase
            .from("date_overrides")
            .select("*")
            .order("date_iso", { ascending: true }),
          supabase
            .from("blocked_ranges")
            .select("*")
            .order("start_date_iso", { ascending: true }),
          supabase
            .from("bookings")
            .select(
              "id, service_id, consultation_mode, date_iso, start_time_ist, end_time_ist, status"
            )
            .in("status", ACTIVE_DB_BOOKING_STATUSES)
            .eq("date_iso", data.dateISO),
        ]);

      if (
        serviceRes.error ||
        rulesRes.error ||
        overridesRes.error ||
        blockedRes.error ||
        busyBookingsRes.error
      ) {
        console.error("POST /api/bookings load error:", {
          serviceError: serviceRes.error,
          rulesError: rulesRes.error,
          overridesError: overridesRes.error,
          blockedError: blockedRes.error,
          busyError: busyBookingsRes.error,
        });
        return apiError(
          "Unable to verify consultation availability.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      if (!serviceRes.data) {
        return apiError(
          "Requested consultation service was not found or is currently paused.",
          404,
          "SERVICE_NOT_FOUND"
        );
      }

      service = mapServiceRowToDomain(serviceRes.data as DbServiceRow);
      availabilityRules = (
        (rulesRes.data ?? []) as DbAvailabilityRuleRow[]
      ).map(mapAvailabilityRuleRowToDomain);
      overrides = ((overridesRes.data ?? []) as DbDateOverrideRow[]).map(
        mapDateOverrideRowToDomain
      );
      blockedRanges = ((blockedRes.data ?? []) as DbBlockedRangeRow[]).map(
        mapBlockedRangeRowToDomain
      );
      activeBookings = ((busyBookingsRes.data ?? []) as DbBusyBookingRow[]).map(
        mapBusyBookingRowToSlotBlock
      );
    } else {
      service =
        SERVICES_SEED.find(
          (item) =>
            item.isActive &&
            (item.id === data.serviceId || item.slug === data.serviceId)
        ) ?? null;

      if (!service) {
        return apiError(
          "Requested consultation service was not found or is currently paused.",
          404,
          "SERVICE_NOT_FOUND"
        );
      }

      availabilityRules = AVAILABILITY_RULES_SEED;
      overrides = DATE_OVERRIDES_SEED;
      blockedRanges = BLOCKED_RANGES_SEED;
      activeBookings = BOOKINGS_SEED.filter(
        (b) => b.serviceKind === "consultation"
      );
    }

    // Strict business rule: fixed-slot booking applies exclusively to Astrology & Vastu
    if (service.bookingMode !== "fixed-slot" || !service.pricing) {
      return apiError(
        `"${service.title}" is coordinated directly via /contact?intent=pooja rather than fixed-slot paid booking.`,
        400,
        "INQUIRY_ONLY_SERVICE"
      );
    }

    if (!service.deliveryModes.includes(data.consultationMode)) {
      return apiError(
        `Consultation mode "${data.consultationMode}" is not enabled for "${service.title}".`,
        400,
        "UNSUPPORTED_MODE"
      );
    }

    // Authoritative server-side fee computation (never trust client-supplied amounts)
    const amountMinor =
      data.currency === "INR"
        ? service.pricing.inrMinor
        : service.pricing.usdMinor;
    const amountMajor = Math.round(amountMinor / 100);

    // Authoritative slot & buffer verification
    const googleBusyBlocks = await fetchGoogleCalendarBusyRanges(
      data.dateISO,
      data.dateISO
    );
    const combinedBlockedRanges =
      googleBusyBlocks.length > 0
        ? [...blockedRanges, ...googleBusyBlocks]
        : blockedRanges;

    const dateSlots = generateSlotsForDate({
      dateISO: data.dateISO,
      service,
      visitorTimeZone: data.visitorTimeZone,
      availabilityRules,
      overrides,
      blockedRanges: combinedBlockedRanges,
      existingBookings: activeBookings,
      bufferMinutes: service.bufferAfterMinutes ?? 15,
      now,
    });

    const matchedSlot = dateSlots.slots.find(
      (slot) => slot.startTimeIST === data.startTimeIST && slot.isAvailable
    );

    if (!matchedSlot || !matchedSlot.endTimeIST) {
      return apiError(
        "This sacred slot is no longer available. Please select another time.",
        409,
        "SLOT_CONFLICT"
      );
    }

    const endTimeIST = matchedSlot.endTimeIST;
    const conflict = hasSlotConflict(
      data.dateISO,
      data.startTimeIST,
      endTimeIST,
      activeBookings,
      service.bufferAfterMinutes ?? 15
    );

    if (conflict) {
      return apiError(
        "This sacred slot is no longer available. Please select another time.",
        409,
        "SLOT_CONFLICT"
      );
    }

    const formattedSlot = formatSlotInTimezones(
      data.dateISO,
      data.startTimeIST,
      endTimeIST,
      data.visitorTimeZone
    );

    const bookingRef = generateBookingRef();
    const paymentRef = generatePaymentRef();
    const gateway = data.currency === "INR" ? "razorpay" : "stripe";

    if (source === "supabase") {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      // 1. Find or create client by lowercase email or phone_whatsapp
      let clientId: string | null = null;
      const existingByEmail = await supabase
        .from("clients")
        .select("id")
        .ilike("email", data.email)
        .limit(1)
        .maybeSingle();

      if (existingByEmail.error) {
        console.error("Client lookup by email error:", existingByEmail.error);
        return apiError(
          "Failed to prepare devotee record.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      if (existingByEmail.data?.id) {
        clientId = existingByEmail.data.id as string;
      } else {
        const existingByPhone = await supabase
          .from("clients")
          .select("id")
          .eq("phone_whatsapp", data.phoneWhatsApp)
          .limit(1)
          .maybeSingle();

        if (existingByPhone.error) {
          console.error(
            "Client lookup by phone error:",
            existingByPhone.error
          );
          return apiError(
            "Failed to prepare devotee record.",
            500,
            "DB_QUERY_FAILED"
          );
        }

        if (existingByPhone.data?.id) {
          clientId = existingByPhone.data.id as string;
        }
      }

      if (!clientId) {
        const clientInsert = await supabase
          .from("clients")
          .insert({
            full_name: data.fullName,
            email: data.email,
            phone_whatsapp: data.phoneWhatsApp,
            city: data.city,
            country: data.country,
            preferred_language: data.preferredLanguage,
          })
          .select("id")
          .single();

        if (clientInsert.error || !clientInsert.data?.id) {
          console.error("Client insert error:", clientInsert.error);
          return apiError(
            "Unable to save devotee contact details.",
            500,
            "DB_INSERT_FAILED"
          );
        }

        clientId = clientInsert.data.id as string;
      }

      // 2. Insert booking (partial unique index bookings_active_slot_unique prevents race conditions)
      const bookingInsert = await supabase
        .from("bookings")
        .insert({
          booking_ref: bookingRef,
          service_id: service.id,
          client_id: clientId,
          consultation_mode: data.consultationMode,
          date_iso: data.dateISO,
          start_time_ist: data.startTimeIST,
          end_time_ist: endTimeIST,
          visitor_timezone: data.visitorTimeZone,
          status: "confirmed",
          currency: data.currency,
          amount: amountMajor,
          intake_data: data.intakeData,
          pandit_notes: null,
        })
        .select("id, created_at, updated_at")
        .single();

      if (bookingInsert.error) {
        if (bookingInsert.error.code === "23505") {
          return apiError(
            "This sacred slot is no longer available. Please select another time.",
            409,
            "SLOT_CONFLICT"
          );
        }

        console.error("Booking insert error:", bookingInsert.error);
        return apiError(
          "Unable to confirm booking at this time.",
          500,
          "DB_INSERT_FAILED"
        );
      }

      const bookingId = bookingInsert.data.id as string;

      // 3. Insert linked payment record
      // Prompt 39 (Razorpay integration) will attach verified provider_order_id & provider_payment_id here.
      const paymentInsert = await supabase
        .from("payments")
        .insert({
          payment_ref: paymentRef,
          booking_id: bookingId,
          provider: gateway,
          method: data.paymentMethod,
          currency: data.currency,
          amount: amountMajor,
          status: "paid",
          provider_order_id: null,
          provider_payment_id: null,
        })
        .select("id, created_at")
        .single();

      if (paymentInsert.error || !paymentInsert.data?.id) {
        console.error("Payment insert error:", paymentInsert.error);
        return apiError(
          "Booking recorded, but payment receipt creation failed.",
          500,
          "DB_INSERT_FAILED"
        );
      }

      const paymentId = paymentInsert.data.id as string;

      const booking: Booking = {
        id: bookingId,
        bookingReference: bookingRef,
        serviceId: service.id,
        serviceTitleSnapshot: service.title,
        serviceKind: "consultation",
        deliveryMode: data.consultationMode,
        clientId,
        clientNameSnapshot: data.fullName,
        clientEmailSnapshot: data.email,
        clientPhoneSnapshot: data.phoneWhatsApp,
        slot: {
          dateAnchor: data.dateISO,
          startTimeUtc: formattedSlot.startTimeUtc,
          endTimeUtc: formattedSlot.endTimeUtc,
          durationMinutes: service.durationMinutes,
          anchorTimezone: ANCHOR_TIMEZONE,
          clientTimezone: data.visitorTimeZone,
        },
        status: "confirmed",
        paymentId,
        paymentStatus: "captured",
        quotedAmount: {
          amountMinor,
          currency: data.currency,
        },
        consultationIntake: {
          primaryQuestions: data.intakeData.questions,
          topics: [
            service.category === "muhurat_vastu"
              ? "Vastu Shastra"
              : "Vedic Astrology",
          ],
          birthDetails: {
            dateOfBirth: data.intakeData.birthDate ?? "1990-01-01",
            timeOfBirth: data.intakeData.birthTime,
            isBirthTimeExact: data.intakeData.isBirthTimeExact,
            placeOfBirth: data.intakeData.birthPlace ?? data.city,
          },
        },
        createdAt: bookingInsert.data.created_at as string,
        updatedAt: bookingInsert.data.updated_at as string,
      };

      try {
        const gcalSync = await createGoogleEventForBooking({
          booking,
          serviceTitle: service.title,
        });
        if (gcalSync.googleEventId || gcalSync.meetingUrl) {
          booking.googleEventId = gcalSync.googleEventId;
          if (gcalSync.meetingUrl) {
            booking.meetingUrl = gcalSync.meetingUrl;
            booking.meetingLink = gcalSync.meetingUrl;
          }
          await supabase
            .from("bookings")
            .update({
              ...(gcalSync.googleEventId
                ? { google_event_id: gcalSync.googleEventId }
                : {}),
              ...(gcalSync.meetingUrl
                ? { meeting_url: gcalSync.meetingUrl }
                : {}),
            })
            .eq("id", bookingId);
        }
      } catch {
        // Non-blocking Google Calendar sync
      }

      const payment: Payment = {
        id: paymentId,
        bookingId,
        bookingReference: bookingRef,
        clientId,
        gateway,
        method: data.paymentMethod,
        status: "captured",
        amount: {
          amountMinor,
          currency: data.currency,
        },
        receiptNumber: paymentRef,
        paidAt: paymentInsert.data.created_at as string,
        createdAt: paymentInsert.data.created_at as string,
        updatedAt: paymentInsert.data.created_at as string,
      };

      try {
        await sendBookingConfirmationEmails({ booking, service, payment });
      } catch (emailErr) {
        console.error("Non-blocking booking confirmation email error:", emailErr);
      }

      return apiOk(
        {
          source: "supabase" as const,
          booking,
          payment,
        },
        201
      );
    }

    // Demo Mode Response
    const demoClientId = generateOpaqueId("cli");
    const demoBookingId = generateOpaqueId("bkg");
    const demoPaymentId = generateOpaqueId("pay");

    const booking: Booking = {
      id: demoBookingId,
      bookingReference: bookingRef,
      serviceId: service.id,
      serviceTitleSnapshot: service.title,
      serviceKind: "consultation",
      deliveryMode: data.consultationMode,
      clientId: demoClientId,
      clientNameSnapshot: data.fullName,
      clientEmailSnapshot: data.email,
      clientPhoneSnapshot: data.phoneWhatsApp,
      slot: {
        dateAnchor: data.dateISO,
        startTimeUtc: formattedSlot.startTimeUtc,
        endTimeUtc: formattedSlot.endTimeUtc,
        durationMinutes: service.durationMinutes,
        anchorTimezone: ANCHOR_TIMEZONE,
        clientTimezone: data.visitorTimeZone,
      },
      status: "confirmed",
      paymentId: demoPaymentId,
      paymentStatus: "captured",
      quotedAmount: {
        amountMinor,
        currency: data.currency,
      },
      consultationIntake: {
        primaryQuestions: data.intakeData.questions,
        topics: [
          service.category === "muhurat_vastu"
            ? "Vastu Shastra"
            : "Vedic Astrology",
        ],
        birthDetails: {
          dateOfBirth: data.intakeData.birthDate ?? "1990-01-01",
          timeOfBirth: data.intakeData.birthTime,
          isBirthTimeExact: data.intakeData.isBirthTimeExact,
          placeOfBirth: data.intakeData.birthPlace ?? data.city,
        },
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const payment: Payment = {
      id: demoPaymentId,
      bookingId: demoBookingId,
      bookingReference: bookingRef,
      clientId: demoClientId,
      gateway,
      method: data.paymentMethod,
      status: "captured",
      amount: {
        amountMinor,
        currency: data.currency,
      },
      receiptNumber: paymentRef,
      paidAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      await sendBookingConfirmationEmails({ booking, service, payment });
    } catch (emailErr) {
      console.error("Non-blocking booking confirmation email error:", emailErr);
    }

    return apiOk(
      {
        source: "demo" as const,
        booking,
        payment,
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
