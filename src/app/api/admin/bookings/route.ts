import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk, isValidIsoDate } from "@/lib/apiResponse";
import {
  createGoogleEventForBooking,
  deleteGoogleCalendarEvent,
} from "@/lib/googleCalendarServer";
import { sendBookingRescheduledEmail } from "@/lib/notificationsServer";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  DATE_OVERRIDES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import {
  generateSlotsForDate,
  getDateStatus,
  hasSlotConflict,
  minutesToTime,
  parseTimeToMinutes,
} from "@/lib/slotEngine";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapBusyBookingRowToSlotBlock,
  mapClientRowToDomain,
  mapDateOverrideRowToDomain,
  mapFullBookingRowToDomain,
  mapServiceRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbBusyBookingRow,
  type DbClientRow,
  type DbDateOverrideRow,
  type DbFullBookingRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import { ANCHOR_TIMEZONE, formatSlotInTimezones } from "@/lib/timezone";
import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  BookingStatus,
  CurrencyCode,
  DateAvailabilityOverride,
  DeliveryMode,
  DevoteeLanguage,
  Payment,
  PaymentGateway,
  PaymentMethod,
  Service,
  ServiceInquiryStatus,
} from "@/lib/types";
import {
  generateBookingRef,
  generateOpaqueId,
  generatePaymentRef,
  isValidEmail,
  isValidPhone,
  isValidTimeHHMM,
  sanitizeText,
} from "@/lib/validation";

const ACTIVE_DB_BOOKING_STATUSES = ["confirmed", "pending", "held", "rescheduled"];

function mapIncomingStatusToDbStatus(raw: string): string | null {
  switch (raw) {
    case "confirmed":
    case "completed":
    case "rescheduled":
      return raw;
    case "pending":
    case "pending_confirmation":
    case "pending_payment":
      return "pending";
    case "cancelled":
    case "cancelled_by_admin":
    case "cancelled_by_client":
    case "no_show":
      return "cancelled";
    default:
      return null;
  }
}

function mapIncomingStatusToDomain(raw: string): BookingStatus | null {
  switch (raw) {
    case "confirmed":
    case "completed":
    case "rescheduled":
    case "pending_confirmation":
    case "pending_payment":
    case "cancelled_by_admin":
    case "cancelled_by_client":
    case "no_show":
      return raw;
    case "pending":
      return "pending_confirmation";
    case "cancelled":
      return "cancelled_by_admin";
    default:
      return null;
  }
}

// Re-export check helper keeps lint clean if unused types weren't referenced
export type _UnusedStatusGuard = ServiceInquiryStatus;

function resolveDeskPaymentMetadata(
  rawMethod: string,
  currency: CurrencyCode
): {
  gateway: PaymentGateway;
  method?: PaymentMethod;
  label: string;
} {
  const lower = rawMethod.toLowerCase();
  if (lower.includes("upi")) {
    return { gateway: "upi_manual", method: "upi", label: "Desk / UPI Transfer" };
  }
  if (lower.includes("bank") || lower.includes("wire") || lower.includes("neft")) {
    return {
      gateway: "bank_transfer",
      method: "wire_transfer",
      label: "Desk / Bank Transfer",
    };
  }
  if (lower.includes("cash")) {
    return { gateway: "cash_dakshina", method: "cash", label: "Desk / Cash" };
  }
  return {
    gateway: currency === "USD" ? "stripe" : "razorpay",
    method: undefined,
    label: "Pending Link",
  };
}

export async function POST(request: NextRequest) {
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
    return apiError("Invalid booking payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const serviceId = sanitizeText(body.serviceId, 80);
  const consultationMode = sanitizeText(body.consultationMode, 40) as DeliveryMode;
  const dateISO = sanitizeText(body.dateISO, 10);
  const startTimeIST = sanitizeText(body.startTimeIST, 5);
  const currencyRaw = sanitizeText(body.currency, 8).toUpperCase();
  const paymentStatusRaw = sanitizeText(body.paymentStatus, 16).toLowerCase();
  const paymentMethodRaw = sanitizeText(body.paymentMethod, 60) || "Desk / UPI Transfer";
  const fullName = sanitizeText(body.fullName, 140);
  const phoneWhatsApp = sanitizeText(body.phoneWhatsApp, 32);
  const email = sanitizeText(body.email, 254);
  const city = sanitizeText(body.city, 100);
  const country = sanitizeText(body.country, 100) || "India";
  const langRaw = sanitizeText(body.preferredLanguage, 8).toLowerCase();
  const preferredLanguage: DevoteeLanguage =
    langRaw === "gu" || langRaw === "hi" ? langRaw : "en";
  const intakeNotes = sanitizeText(body.intakeNotes, 2000);
  const panditNotes = sanitizeText(body.panditNotes, 1000) || undefined;

  if (!serviceId || !dateISO || !startTimeIST || !fullName || !phoneWhatsApp) {
    return apiError(
      "serviceId, dateISO, startTimeIST, fullName, and phoneWhatsApp are required.",
      400,
      "MISSING_REQUIRED_FIELDS"
    );
  }

  if (!isValidIsoDate(dateISO)) {
    return apiError("dateISO must be a valid YYYY-MM-DD date.", 400, "INVALID_DATE");
  }

  if (!isValidTimeHHMM(startTimeIST)) {
    return apiError("startTimeIST must be a valid HH:mm time.", 400, "INVALID_TIME");
  }

  if (!isValidPhone(phoneWhatsApp)) {
    return apiError(
      "Please enter a valid WhatsApp / mobile number with country code.",
      400,
      "INVALID_PHONE"
    );
  }

  if (email && !isValidEmail(email)) {
    return apiError("Please enter a valid email address.", 400, "INVALID_EMAIL");
  }

  const currency: CurrencyCode = currencyRaw === "USD" ? "USD" : "INR";
  const isPaid = paymentStatusRaw !== "pending";
  const resolvedPaymentMeta = resolveDeskPaymentMetadata(paymentMethodRaw, currency);

  try {
    let service: Service | null = null;
    let availabilityRules: AvailabilityRule[] = [];
    let overrides: DateAvailabilityOverride[] = [];
    let blockedRanges: BlockedDateRange[] = [];
    let activeBookings: Booking[] = [];

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const [serviceRes, rulesRes, overridesRes, blockedRes, busyBookingsRes] =
        await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("id", serviceId)
            .eq("is_active", true)
            .maybeSingle(),
          supabase
            .from("availability_rules")
            .select("*")
            .order("day_of_week", { ascending: true }),
          supabase.from("date_overrides").select("*").eq("date_iso", dateISO),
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
            .eq("date_iso", dateISO),
        ]);

      if (
        serviceRes.error ||
        rulesRes.error ||
        overridesRes.error ||
        blockedRes.error ||
        busyBookingsRes.error
      ) {
        console.error("POST /api/admin/bookings load error:", {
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
          "Selected service was not found or is currently paused.",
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
            (item.id === serviceId || item.slug === serviceId)
        ) ?? null;

      if (!service) {
        return apiError(
          "Selected service was not found or is currently paused.",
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

    if (service.bookingMode !== "fixed-slot" || !service.pricing) {
      return apiError(
        `"${service.title}" is an inquiry-based offering. Use the Inquiries Desk instead of fixed-slot booking.`,
        400,
        "INQUIRY_ONLY_SERVICE"
      );
    }

    const effectiveMode = service.deliveryModes.includes(consultationMode)
      ? consultationMode
      : service.deliveryModes[0] ?? "online_video";

    const dateSlots = generateSlotsForDate({
      dateISO,
      service,
      visitorTimeZone: ANCHOR_TIMEZONE,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: activeBookings,
      bufferMinutes: service.bufferAfterMinutes ?? 15,
      now: new Date(),
    });

    const matchedSlot = dateSlots.slots.find(
      (slot) => slot.startTimeIST === startTimeIST && slot.isAvailable
    );

    if (!matchedSlot || !matchedSlot.endTimeIST) {
      return apiError(
        dateSlots.unavailableReason ??
          "This IST slot is blocked, closed, or already booked. Please select an open slot.",
        409,
        "SLOT_CONFLICT"
      );
    }

    const endTimeIST = matchedSlot.endTimeIST;
    const conflict = hasSlotConflict(
      dateISO,
      startTimeIST,
      endTimeIST,
      activeBookings,
      service.bufferAfterMinutes ?? 15
    );

    if (conflict) {
      return apiError(
        "This IST slot overlaps an existing active consultation.",
        409,
        "SLOT_CONFLICT"
      );
    }

    const amountMinor =
      currency === "USD" ? service.pricing.usdMinor : service.pricing.inrMinor;
    const amountMajor = Math.max(1, Math.round(amountMinor / 100));
    const bookingRef = generateBookingRef();
    const paymentRef = generatePaymentRef();
    const formattedSlot = formatSlotInTimezones(
      dateISO,
      startTimeIST,
      endTimeIST,
      ANCHOR_TIMEZONE
    );
    const domainStatus: BookingStatus = isPaid ? "confirmed" : "pending_payment";
    const dbBookingStatus = isPaid ? "confirmed" : "pending";
    const dbPaymentStatus = isPaid ? "paid" : "pending";
    const domainPaymentStatus = isPaid ? ("captured" as const) : ("pending" as const);
    const nowIso = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      let clientId: string | null = null;
      if (email) {
        const existingByEmail = await supabase
          .from("clients")
          .select("id")
          .ilike("email", email)
          .limit(1)
          .maybeSingle();

        if (!existingByEmail.error && existingByEmail.data?.id) {
          clientId = existingByEmail.data.id as string;
        }
      }

      if (!clientId) {
        const existingByPhone = await supabase
          .from("clients")
          .select("id")
          .eq("phone_whatsapp", phoneWhatsApp)
          .limit(1)
          .maybeSingle();

        if (!existingByPhone.error && existingByPhone.data?.id) {
          clientId = existingByPhone.data.id as string;
        }
      }

      if (!clientId) {
        const clientInsert = await supabase
          .from("clients")
          .insert({
            full_name: fullName,
            email,
            phone_whatsapp: phoneWhatsApp,
            city: city || null,
            country,
            preferred_language: preferredLanguage,
          })
          .select("id")
          .single();

        if (clientInsert.error || !clientInsert.data?.id) {
          console.error("POST /api/admin/bookings client insert error:", clientInsert.error);
          return apiError("Unable to save devotee contact record.", 500, "DB_INSERT_FAILED");
        }
        clientId = clientInsert.data.id as string;
      }

      const bookingInsert = await supabase
        .from("bookings")
        .insert({
          booking_ref: bookingRef,
          service_id: service.id,
          client_id: clientId,
          consultation_mode: effectiveMode,
          date_iso: dateISO,
          start_time_ist: startTimeIST,
          end_time_ist: endTimeIST,
          visitor_timezone: ANCHOR_TIMEZONE,
          status: dbBookingStatus,
          currency,
          amount: amountMajor,
          intake_data: {
            questions: intakeNotes || "Logged via Seva Desk",
            loggedByDesk: true,
          },
          pandit_notes: panditNotes ?? null,
        })
        .select("id, created_at, updated_at")
        .single();

      if (bookingInsert.error) {
        if (bookingInsert.error.code === "23505") {
          return apiError(
            "Another devotee just confirmed this exact IST slot.",
            409,
            "SLOT_CONFLICT"
          );
        }
        console.error("POST /api/admin/bookings insert error:", bookingInsert.error);
        return apiError("Unable to log consultation booking.", 500, "DB_INSERT_FAILED");
      }

      const bookingId = bookingInsert.data.id as string;
      const paymentInsert = await supabase
        .from("payments")
        .insert({
          payment_ref: paymentRef,
          booking_id: bookingId,
          provider: resolvedPaymentMeta.gateway,
          method: resolvedPaymentMeta.method ?? null,
          currency,
          amount: amountMajor,
          status: dbPaymentStatus,
        })
        .select("id, created_at")
        .single();

      if (paymentInsert.error || !paymentInsert.data?.id) {
        console.error("POST /api/admin/bookings payment insert error:", paymentInsert.error);
        return apiError("Booking logged, but payment entry failed.", 500, "DB_INSERT_FAILED");
      }

      const paymentId = paymentInsert.data.id as string;
      const booking: Booking = {
        id: bookingId,
        bookingReference: bookingRef,
        serviceId: service.id,
        serviceTitleSnapshot: service.title,
        serviceKind: "consultation",
        deliveryMode: effectiveMode,
        clientId,
        clientNameSnapshot: fullName,
        clientEmailSnapshot: email,
        clientPhoneSnapshot: phoneWhatsApp,
        slot: {
          dateAnchor: dateISO,
          startTimeUtc: formattedSlot.startTimeUtc,
          endTimeUtc: formattedSlot.endTimeUtc,
          durationMinutes: service.durationMinutes,
          anchorTimezone: ANCHOR_TIMEZONE,
          clientTimezone: ANCHOR_TIMEZONE,
        },
        status: domainStatus,
        paymentId,
        paymentStatus: domainPaymentStatus,
        quotedAmount: { amountMinor, currency },
        consultationIntake: intakeNotes
          ? {
              primaryQuestions: intakeNotes,
              topics: [
                service.category === "muhurat_vastu"
                  ? "Vastu Shastra"
                  : "Vedic Astrology",
              ],
              birthDetails: {
                dateOfBirth: "1990-01-01",
                isBirthTimeExact: false,
                placeOfBirth: city || country,
              },
            }
          : undefined,
        adminNotes: panditNotes,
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
        gateway: resolvedPaymentMeta.gateway,
        method: resolvedPaymentMeta.method,
        status: domainPaymentStatus,
        amount: { amountMinor, currency },
        receiptNumber: paymentRef,
        paidAt: isPaid ? (paymentInsert.data.created_at as string) : undefined,
        metadata: { deskMethod: resolvedPaymentMeta.label },
        createdAt: paymentInsert.data.created_at as string,
        updatedAt: paymentInsert.data.created_at as string,
      };

      return apiOk(
        {
          source: "supabase" as const,
          booking,
          payment,
        },
        201
      );
    }

    const demoBookingId = generateOpaqueId("bkg");
    const demoClientId = generateOpaqueId("cli");
    const demoPaymentId = generateOpaqueId("pay");

    const demoBooking: Booking = {
      id: demoBookingId,
      bookingReference: bookingRef,
      serviceId: service.id,
      serviceTitleSnapshot: service.title,
      serviceKind: "consultation",
      deliveryMode: effectiveMode,
      clientId: demoClientId,
      clientNameSnapshot: fullName,
      clientEmailSnapshot: email,
      clientPhoneSnapshot: phoneWhatsApp,
      slot: {
        dateAnchor: dateISO,
        startTimeUtc: formattedSlot.startTimeUtc,
        endTimeUtc: formattedSlot.endTimeUtc,
        durationMinutes: service.durationMinutes,
        anchorTimezone: ANCHOR_TIMEZONE,
        clientTimezone: ANCHOR_TIMEZONE,
      },
      status: domainStatus,
      paymentId: demoPaymentId,
      paymentStatus: domainPaymentStatus,
      quotedAmount: { amountMinor, currency },
      consultationIntake: intakeNotes
        ? {
            primaryQuestions: intakeNotes,
            topics: [
              service.category === "muhurat_vastu"
                ? "Vastu Shastra"
                : "Vedic Astrology",
            ],
            birthDetails: {
              dateOfBirth: "1990-01-01",
              isBirthTimeExact: false,
              placeOfBirth: city || country,
            },
          }
        : undefined,
      adminNotes: panditNotes,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const demoPayment: Payment = {
      id: demoPaymentId,
      bookingId: demoBookingId,
      bookingReference: bookingRef,
      clientId: demoClientId,
      gateway: resolvedPaymentMeta.gateway,
      method: resolvedPaymentMeta.method,
      status: domainPaymentStatus,
      amount: { amountMinor, currency },
      receiptNumber: paymentRef,
      paidAt: isPaid ? nowIso : undefined,
      metadata: { deskMethod: resolvedPaymentMeta.label },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    return apiOk(
      {
        source: "demo" as const,
        booking: demoBooking,
        payment: demoPayment,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/admin/bookings unexpected error:", err);
    return apiError(
      "Unable to log consultation booking.",
      500,
      "INTERNAL_ERROR"
    );
  }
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
    return apiError("Invalid booking update payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const bookingId = sanitizeText(body.bookingId, 120);
  const action = sanitizeText(body.action, 32);

  if (!bookingId) {
    return apiError("bookingId is required.", 400, "MISSING_BOOKING_ID");
  }

  if (
    action !== "update" &&
    action !== "reschedule" &&
    action !== "approve-reschedule" &&
    action !== "dismiss-reschedule"
  ) {
    return apiError(
      "action must be 'update', 'reschedule', 'approve-reschedule', or 'dismiss-reschedule'.",
      400,
      "INVALID_ACTION"
    );
  }

  try {
    if (action === "update") {
      const hasStatus = typeof body.status === "string" && body.status.trim() !== "";
      const hasNotes = typeof body.panditNotes === "string";
      const hasMeetingUrl =
        "meetingUrl" in body && body.meetingUrl !== undefined;
      const hasGuidanceSummary =
        "devoteeGuidanceSummary" in body &&
        body.devoteeGuidanceSummary !== undefined;

      if (
        !hasStatus &&
        !hasNotes &&
        !hasMeetingUrl &&
        !hasGuidanceSummary
      ) {
        return apiError(
          "Provide status, panditNotes, meetingUrl, and/or devoteeGuidanceSummary to update.",
          400,
          "NOTHING_TO_UPDATE"
        );
      }

      const rawStatus = hasStatus ? sanitizeText(body.status, 32).toLowerCase() : "";
      const dbStatus = hasStatus ? mapIncomingStatusToDbStatus(rawStatus) : null;
      const domainStatus = hasStatus
        ? mapIncomingStatusToDomain(rawStatus)
        : null;

      if (hasStatus && (!dbStatus || !domainStatus)) {
        return apiError(
          "Invalid booking status value.",
          400,
          "INVALID_STATUS"
        );
      }

      const panditNotes = hasNotes
        ? sanitizeText(body.panditNotes, 2000)
        : undefined;

      let normalizedMeetingUrl: string | null | undefined = undefined;
      if (hasMeetingUrl) {
        if (body.meetingUrl === null) {
          normalizedMeetingUrl = null;
        } else if (typeof body.meetingUrl !== "string") {
          return apiError(
            "meetingUrl must be a string or null.",
            400,
            "INVALID_MEETING_URL"
          );
        } else {
          const trimmedUrl = body.meetingUrl
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
            .trim();
          if (trimmedUrl === "") {
            normalizedMeetingUrl = null;
          } else {
            if (trimmedUrl.length > 300 || !trimmedUrl.startsWith("https://")) {
              return apiError(
                "Video consultation link must start with https:// and be 300 characters or fewer.",
                400,
                "INVALID_MEETING_URL"
              );
            }
            try {
              const parsed = new URL(trimmedUrl);
              if (parsed.protocol !== "https:") {
                return apiError(
                  "Video consultation link must use https://.",
                  400,
                  "INVALID_MEETING_URL"
                );
              }
            } catch {
              return apiError(
                "Please enter a valid https:// video consultation link.",
                400,
                "INVALID_MEETING_URL"
              );
            }
            normalizedMeetingUrl = trimmedUrl;
          }
        }
      }

      let normalizedGuidanceSummary: string | null | undefined = undefined;
      if (hasGuidanceSummary) {
        if (body.devoteeGuidanceSummary === null) {
          normalizedGuidanceSummary = null;
        } else if (typeof body.devoteeGuidanceSummary !== "string") {
          return apiError(
            "devoteeGuidanceSummary must be a string or null.",
            400,
            "INVALID_GUIDANCE_SUMMARY"
          );
        } else {
          const cleaned = body.devoteeGuidanceSummary
            .replace(/[<>]/g, "")
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
            .replace(/\r\n?/g, "\n")
            .trim()
            .slice(0, 1500)
            .trim();
          normalizedGuidanceSummary = cleaned === "" ? null : cleaned;
        }
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const updatePayload: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (dbStatus) updatePayload.status = dbStatus;
        if (panditNotes !== undefined) updatePayload.pandit_notes = panditNotes;
        if (hasMeetingUrl) {
          updatePayload.meeting_url = normalizedMeetingUrl ?? null;
        }
        if (hasGuidanceSummary) {
          updatePayload.devotee_guidance_summary =
            normalizedGuidanceSummary ?? null;
        }

        const { data: updatedRow, error: updateErr } = await supabase
          .from("bookings")
          .update(updatePayload)
          .eq("id", bookingId)
          .select("*")
          .maybeSingle();

        if (updateErr) {
          console.error("PATCH /api/admin/bookings update error:", updateErr);
          return apiError(
            "Failed to update booking.",
            500,
            "DB_UPDATE_FAILED"
          );
        }

        if (!updatedRow) {
          return apiError("Booking not found.", 404, "BOOKING_NOT_FOUND");
        }

        const row = updatedRow as DbFullBookingRow;
        const [srvRes, cliRes] = await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("id", row.service_id)
            .maybeSingle(),
          supabase
            .from("clients")
            .select("*")
            .eq("id", row.client_id)
            .maybeSingle(),
        ]);

        const srv = srvRes.data
          ? mapServiceRowToDomain(srvRes.data as DbServiceRow)
          : null;
        const cli = cliRes.data
          ? mapClientRowToDomain(cliRes.data as DbClientRow)
          : null;

        const booking = mapFullBookingRowToDomain(row, {
          serviceTitle: srv?.title,
          serviceCategory: srv?.category,
          clientName: cli?.fullName,
          clientEmail: cli?.email,
          clientPhone: cli?.phoneE164,
        });

        if (dbStatus === "cancelled" && booking.googleEventId) {
          await deleteGoogleCalendarEvent(booking.googleEventId);
        }

        return apiOk({
          source: "supabase" as const,
          booking,
        });
      }

      const seedMatch = BOOKINGS_SEED.find((b) => b.id === bookingId);
      if (
        hasGuidanceSummary &&
        normalizedGuidanceSummary !== null &&
        seedMatch &&
        seedMatch.serviceKind !== "consultation"
      ) {
        return apiError(
          "Guidance summaries apply exclusively to fixed-slot Astrology & Vastu consultations.",
          400,
          "INVALID_SERVICE_KIND"
        );
      }

      const nowIso = new Date().toISOString();
      const updatedDemo: Partial<Booking> = seedMatch
        ? {
            ...seedMatch,
            ...(domainStatus ? { status: domainStatus } : {}),
            ...(panditNotes !== undefined ? { adminNotes: panditNotes } : {}),
            ...(hasMeetingUrl
              ? {
                  meetingUrl: normalizedMeetingUrl ?? undefined,
                  meetingLink: normalizedMeetingUrl ?? undefined,
                }
              : {}),
            ...(hasGuidanceSummary
              ? {
                  devoteeGuidanceSummary:
                    normalizedGuidanceSummary ?? undefined,
                }
              : {}),
            updatedAt: nowIso,
          }
        : {
            id: bookingId,
            ...(domainStatus ? { status: domainStatus } : {}),
            ...(panditNotes !== undefined ? { adminNotes: panditNotes } : {}),
            ...(hasMeetingUrl
              ? {
                  meetingUrl: normalizedMeetingUrl ?? undefined,
                  meetingLink: normalizedMeetingUrl ?? undefined,
                }
              : {}),
            ...(hasGuidanceSummary
              ? {
                  devoteeGuidanceSummary:
                    normalizedGuidanceSummary ?? undefined,
                }
              : {}),
            updatedAt: nowIso,
          };

      return apiOk({
        source: "demo" as const,
        booking: updatedDemo,
      });
    }

    if (action === "dismiss-reschedule") {
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { data: updatedData, error: updateErr } = await supabase
          .from("bookings")
          .update({
            reschedule_request: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", bookingId)
          .select("*")
          .maybeSingle();

        if (updateErr) {
          console.error("PATCH dismiss-reschedule error:", updateErr);
          return apiError(
            "Unable to dismiss reschedule request.",
            500,
            "DB_UPDATE_FAILED"
          );
        }

        if (!updatedData) {
          return apiError("Booking not found.", 404, "BOOKING_NOT_FOUND");
        }

        const row = updatedData as DbFullBookingRow;
        const [srvRes, cliRes] = await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("id", row.service_id)
            .maybeSingle(),
          supabase
            .from("clients")
            .select("*")
            .eq("id", row.client_id)
            .maybeSingle(),
        ]);

        const srv = srvRes.data
          ? mapServiceRowToDomain(srvRes.data as DbServiceRow)
          : null;
        const cli = cliRes.data
          ? mapClientRowToDomain(cliRes.data as DbClientRow)
          : null;

        return apiOk({
          source: "supabase" as const,
          booking: mapFullBookingRowToDomain(row, {
            serviceTitle: srv?.title,
            serviceCategory: srv?.category,
            clientName: cli?.fullName,
            clientEmail: cli?.email,
            clientPhone: cli?.phoneE164,
          }),
        });
      }

      const seedTarget = BOOKINGS_SEED.find((b) => b.id === bookingId);
      return apiOk({
        source: "demo" as const,
        booking: seedTarget
          ? {
              ...seedTarget,
              rescheduleRequest: undefined,
              updatedAt: new Date().toISOString(),
            }
          : {
              id: bookingId,
              rescheduleRequest: undefined,
              updatedAt: new Date().toISOString(),
            },
      });
    }

    if (action === "approve-reschedule") {
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
          return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
        }

        const { data: targetData, error: targetErr } = await supabase
          .from("bookings")
          .select("*")
          .eq("id", bookingId)
          .maybeSingle();

        if (targetErr) {
          return apiError("Failed to look up booking.", 500, "DB_QUERY_FAILED");
        }
        if (!targetData) {
          return apiError("Booking not found.", 404, "BOOKING_NOT_FOUND");
        }

        const targetRow = targetData as DbFullBookingRow;
        const mappedExisting = mapFullBookingRowToDomain(targetRow);
        const pendingReq = mappedExisting.rescheduleRequest;

        if (!pendingReq) {
          return apiError(
            "This booking does not have a pending reschedule request.",
            400,
            "NO_RESCHEDULE_REQUEST"
          );
        }

        const reqDateISO = pendingReq.requestedDateISO;
        const reqStartIST = pendingReq.requestedStartTimeIST;

        if (!isValidIsoDate(reqDateISO) || !isValidTimeHHMM(reqStartIST)) {
          return apiError(
            "Stored reschedule request has an invalid date or IST time.",
            400,
            "INVALID_RESCHEDULE_REQUEST"
          );
        }

        const [srvRes, cliRes, rulesRes, overridesRes, blockedRes, busyRes] =
          await Promise.all([
            supabase
              .from("services")
              .select("*")
              .eq("id", targetRow.service_id)
              .maybeSingle(),
            supabase
              .from("clients")
              .select("*")
              .eq("id", targetRow.client_id)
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
              .eq("date_iso", reqDateISO),
          ]);

        const service = srvRes.data
          ? mapServiceRowToDomain(srvRes.data as DbServiceRow)
          : null;
        const client = cliRes.data
          ? mapClientRowToDomain(cliRes.data as DbClientRow)
          : null;
        const rules = ((rulesRes.data ?? []) as DbAvailabilityRuleRow[]).map(
          mapAvailabilityRuleRowToDomain
        );
        const overrides = ((overridesRes.data ?? []) as DbDateOverrideRow[]).map(
          mapDateOverrideRowToDomain
        );
        const blockedRanges = ((blockedRes.data ?? []) as DbBlockedRangeRow[]).map(
          mapBlockedRangeRowToDomain
        );
        const busyBookings = ((busyRes.data ?? []) as DbBusyBookingRow[]).map(
          mapBusyBookingRowToSlotBlock
        );

        const durationMinutes = service?.durationMinutes || 45;
        const reqEndIST = minutesToTime(
          parseTimeToMinutes(reqStartIST) + durationMinutes
        );

        const dateStatus = getDateStatus(
          reqDateISO,
          rules,
          overrides,
          blockedRanges
        );
        if (dateStatus.isBlocked) {
          return apiError(
            dateStatus.reason ?? "Requested date is blocked on the calendar.",
            409,
            "SLOT_CONFLICT"
          );
        }

        const conflict = hasSlotConflict(
          reqDateISO,
          reqStartIST,
          reqEndIST,
          busyBookings,
          service?.bufferAfterMinutes ?? 15,
          bookingId
        );

        if (conflict) {
          return apiError(
            "The requested slot now overlaps another active consultation.",
            409,
            "SLOT_CONFLICT"
          );
        }

        const { data: updatedData, error: updateErr } = await supabase
          .from("bookings")
          .update({
            date_iso: reqDateISO,
            start_time_ist: reqStartIST,
            end_time_ist: reqEndIST,
            status: "rescheduled",
            reschedule_request: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", bookingId)
          .select("*")
          .single();

        if (updateErr) {
          if (updateErr.code === "23505") {
            return apiError(
              "Another consultation already occupies this IST slot.",
              409,
              "SLOT_CONFLICT"
            );
          }
          console.error("PATCH approve-reschedule error:", updateErr);
          return apiError(
            "Unable to approve reschedule request.",
            500,
            "DB_UPDATE_FAILED"
          );
        }

        const booking = mapFullBookingRowToDomain(
          updatedData as DbFullBookingRow,
          {
            serviceTitle: service?.title,
            serviceCategory: service?.category,
            clientName: client?.fullName,
            clientEmail: client?.email,
            clientPhone: client?.phoneE164,
          }
        );

        try {
          await sendBookingRescheduledEmail({ booking, service });
        } catch (emailErr) {
          console.error("Non-blocking reschedule email error:", emailErr);
        }

        return apiOk({
          source: "supabase" as const,
          booking,
        });
      }

      const seedTarget = BOOKINGS_SEED.find((b) => b.id === bookingId);
      const reqDateISO = sanitizeText(
        body.requestedDateISO ?? seedTarget?.rescheduleRequest?.requestedDateISO,
        10
      );
      const reqStartIST = sanitizeText(
        body.requestedStartTimeIST ??
          seedTarget?.rescheduleRequest?.requestedStartTimeIST,
        5
      );

      if (!isValidIsoDate(reqDateISO) || !isValidTimeHHMM(reqStartIST)) {
        return apiError(
          "Requested reschedule date and IST time are required.",
          400,
          "NO_RESCHEDULE_REQUEST"
        );
      }

      const seedService = seedTarget
        ? SERVICES_SEED.find((s) => s.id === seedTarget.serviceId)
        : null;
      const durationMinutes =
        seedService?.durationMinutes ||
        seedTarget?.slot.durationMinutes ||
        45;
      const reqEndIST = minutesToTime(
        parseTimeToMinutes(reqStartIST) + durationMinutes
      );

      const dateStatus = getDateStatus(
        reqDateISO,
        AVAILABILITY_RULES_SEED,
        DATE_OVERRIDES_SEED,
        BLOCKED_RANGES_SEED
      );
      if (dateStatus.isBlocked) {
        return apiError(
          dateStatus.reason ?? "Requested date is blocked on the calendar.",
          409,
          "SLOT_CONFLICT"
        );
      }

      const conflict = hasSlotConflict(
        reqDateISO,
        reqStartIST,
        reqEndIST,
        BOOKINGS_SEED.filter((b) => b.serviceKind === "consultation"),
        seedService?.bufferAfterMinutes ?? 15,
        bookingId
      );
      if (conflict) {
        return apiError(
          "The requested slot overlaps an existing consultation.",
          409,
          "SLOT_CONFLICT"
        );
      }

      const formatted = formatSlotInTimezones(
        reqDateISO,
        reqStartIST,
        reqEndIST,
        seedTarget?.slot.clientTimezone ?? "Asia/Kolkata"
      );

      return apiOk({
        source: "demo" as const,
        booking: seedTarget
          ? {
              ...seedTarget,
              slot: {
                ...seedTarget.slot,
                dateAnchor: formatted.istDateISO,
                startTimeUtc: formatted.startTimeUtc,
                endTimeUtc: formatted.endTimeUtc,
              },
              status: "rescheduled" as const,
              rescheduleRequest: undefined,
              updatedAt: new Date().toISOString(),
            }
          : {
              id: bookingId,
              slot: {
                dateAnchor: formatted.istDateISO,
                startTimeUtc: formatted.startTimeUtc,
                endTimeUtc: formatted.endTimeUtc,
              },
              status: "rescheduled" as const,
              rescheduleRequest: undefined,
              updatedAt: new Date().toISOString(),
            },
      });
    }

    // action === "reschedule"
    const newDateISO = sanitizeText(body.newDateISO, 10);
    const newStartTimeIST = sanitizeText(body.newStartTimeIST, 5);
    const newEndTimeIST = sanitizeText(body.newEndTimeIST, 5);

    if (!isValidIsoDate(newDateISO)) {
      return apiError(
        "newDateISO must be a valid YYYY-MM-DD date.",
        400,
        "INVALID_DATE"
      );
    }

    if (!isValidTimeHHMM(newStartTimeIST) || !isValidTimeHHMM(newEndTimeIST)) {
      return apiError(
        "newStartTimeIST and newEndTimeIST must be valid HH:mm strings.",
        400,
        "INVALID_TIME"
      );
    }

    if (parseTimeToMinutes(newEndTimeIST) <= parseTimeToMinutes(newStartTimeIST)) {
      return apiError(
        "End time must be after start time.",
        400,
        "INVALID_TIME_RANGE"
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data: targetData, error: targetErr } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", bookingId)
        .maybeSingle();

      if (targetErr) {
        return apiError("Failed to look up booking.", 500, "DB_QUERY_FAILED");
      }
      if (!targetData) {
        return apiError("Booking not found.", 404, "BOOKING_NOT_FOUND");
      }

      const targetRow = targetData as DbFullBookingRow;

      const [srvRes, cliRes, rulesRes, overridesRes, blockedRes, busyRes] =
        await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("id", targetRow.service_id)
            .maybeSingle(),
          supabase
            .from("clients")
            .select("*")
            .eq("id", targetRow.client_id)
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
            .eq("date_iso", newDateISO),
        ]);

      const service = srvRes.data
        ? mapServiceRowToDomain(srvRes.data as DbServiceRow)
        : null;
      const client = cliRes.data
        ? mapClientRowToDomain(cliRes.data as DbClientRow)
        : null;
      const rules = ((rulesRes.data ?? []) as DbAvailabilityRuleRow[]).map(
        mapAvailabilityRuleRowToDomain
      );
      const overrides = ((overridesRes.data ?? []) as DbDateOverrideRow[]).map(
        mapDateOverrideRowToDomain
      );
      const blockedRanges = ((blockedRes.data ?? []) as DbBlockedRangeRow[]).map(
        mapBlockedRangeRowToDomain
      );
      const busyBookings = ((busyRes.data ?? []) as DbBusyBookingRow[]).map(
        mapBusyBookingRowToSlotBlock
      );

      const dateStatus = getDateStatus(newDateISO, rules, overrides, blockedRanges);
      if (dateStatus.isBlocked) {
        return apiError(
          dateStatus.reason ?? "Target date is blocked on the calendar.",
          409,
          "SLOT_CONFLICT"
        );
      }

      const conflict = hasSlotConflict(
        newDateISO,
        newStartTimeIST,
        newEndTimeIST,
        busyBookings,
        service?.bufferAfterMinutes ?? 15,
        bookingId
      );

      if (conflict) {
        return apiError(
          "The requested reschedule slot overlaps an existing consultation.",
          409,
          "SLOT_CONFLICT"
        );
      }

      const { data: updatedData, error: updateErr } = await supabase
        .from("bookings")
        .update({
          date_iso: newDateISO,
          start_time_ist: newStartTimeIST,
          end_time_ist: newEndTimeIST,
          status: "rescheduled",
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId)
        .select("*")
        .single();

      if (updateErr) {
        if (updateErr.code === "23505") {
          return apiError(
            "Another consultation already occupies this IST slot.",
            409,
            "SLOT_CONFLICT"
          );
        }
        console.error("PATCH /api/admin/bookings reschedule error:", updateErr);
        return apiError(
          "Unable to reschedule consultation.",
          500,
          "DB_UPDATE_FAILED"
        );
      }

      const booking = mapFullBookingRowToDomain(
        updatedData as DbFullBookingRow,
        {
          serviceTitle: service?.title,
          serviceCategory: service?.category,
          clientName: client?.fullName,
          clientEmail: client?.email,
          clientPhone: client?.phoneE164,
        }
      );

      try {
        await sendBookingRescheduledEmail({ booking, service });
      } catch (emailErr) {
        console.error("Non-blocking reschedule email error:", emailErr);
      }

      return apiOk({
        source: "supabase" as const,
        booking,
      });
    }

    // Demo mode reschedule verification
    const seedTarget = BOOKINGS_SEED.find((b) => b.id === bookingId);
    const seedService = seedTarget
      ? SERVICES_SEED.find((s) => s.id === seedTarget.serviceId)
      : null;

    const dateStatus = getDateStatus(
      newDateISO,
      AVAILABILITY_RULES_SEED,
      DATE_OVERRIDES_SEED,
      BLOCKED_RANGES_SEED
    );
    if (dateStatus.isBlocked) {
      return apiError(
        dateStatus.reason ?? "Target date is blocked on the calendar.",
        409,
        "SLOT_CONFLICT"
      );
    }

    const conflict = hasSlotConflict(
      newDateISO,
      newStartTimeIST,
      newEndTimeIST,
      BOOKINGS_SEED.filter((b) => b.serviceKind === "consultation"),
      seedService?.bufferAfterMinutes ?? 15,
      bookingId
    );
    if (conflict) {
      return apiError(
        "The requested reschedule slot overlaps an existing consultation.",
        409,
        "SLOT_CONFLICT"
      );
    }

    const formatted = formatSlotInTimezones(
      newDateISO,
      newStartTimeIST,
      newEndTimeIST,
      seedTarget?.slot.clientTimezone ?? "Asia/Kolkata"
    );

    const updatedDemoBooking = seedTarget
      ? {
          ...seedTarget,
          slot: {
            ...seedTarget.slot,
            dateAnchor: formatted.istDateISO,
            startTimeUtc: formatted.startTimeUtc,
            endTimeUtc: formatted.endTimeUtc,
          },
          status: "rescheduled" as const,
          updatedAt: new Date().toISOString(),
        }
      : {
          id: bookingId,
          slot: {
            dateAnchor: formatted.istDateISO,
            startTimeUtc: formatted.startTimeUtc,
            endTimeUtc: formatted.endTimeUtc,
          },
          status: "rescheduled" as const,
          updatedAt: new Date().toISOString(),
        };

    if (seedTarget) {
      try {
        await sendBookingRescheduledEmail({
          booking: updatedDemoBooking as Booking,
          service: seedService ?? null,
        });
      } catch (emailErr) {
        console.error("Non-blocking demo reschedule email error:", emailErr);
      }
    }

    return apiOk({
      source: "demo" as const,
      booking: updatedDemoBooking,
    });
  } catch (err) {
    console.error("PATCH /api/admin/bookings unexpected error:", err);
    return apiError(
      "Unable to update consultation.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
