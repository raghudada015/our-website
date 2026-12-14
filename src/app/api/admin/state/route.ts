import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
import { releaseExpiredSlotHolds } from "@/lib/bookingServer";
import { resolveLiveMediaItemsFromSupabase } from "@/lib/mediaServer";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  BOOKINGS_SEED,
  CLIENTS_SEED,
  DATE_OVERRIDES_SEED,
  INITIAL_DEVOTEE_REFLECTIONS,
  INITIAL_KATHA_EVENTS,
  INITIAL_SACRED_MEDIA,
  PAYMENTS_SEED,
  SERVICE_INQUIRIES_SEED,
  SERVICES_SEED,
} from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapClientRowToDomain,
  mapDateOverrideRowToDomain,
  mapDevoteeReflectionRow,
  mapFullBookingRowToDomain,
  mapInquiryRowToDomain,
  mapKathaEventRow,
  mapPaymentRowToDomain,
  mapServiceRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbClientRow,
  type DbDateOverrideRow,
  type DbFullBookingRow,
  type DbPaymentRow,
  type DbServiceInquiryRow,
  type DbServiceRow,
} from "@/lib/supabaseServer";

export async function GET() {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError(
          "Database client could not be initialized.",
          500,
          "DB_UNAVAILABLE"
        );
      }

      await releaseExpiredSlotHolds(supabase);

      const [
        servicesRes,
        rulesRes,
        overridesRes,
        blockedRes,
        bookingsRes,
        inquiriesRes,
        clientsRes,
        paymentsRes,
        kathaEventsRes,
        reflectionsRes,
        mediaItemsRes,
      ] = await Promise.all([
        supabase
          .from("services")
          .select("*")
          .order("sort_order", { ascending: true }),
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
          .select("*")
          .order("date_iso", { ascending: false }),
        supabase
          .from("service_inquiries")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("clients")
          .select("*")
          .order("updated_at", { ascending: false }),
        supabase
          .from("payments")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("katha_events")
          .select("*")
          .order("start_date_iso", { ascending: true }),
        supabase
          .from("devotee_reflections")
          .select("*")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("media_items")
          .select("*")
          .order("is_featured", { ascending: false })
          .order("updated_at", { ascending: false }),
      ]);

      const firstError =
        servicesRes.error ||
        rulesRes.error ||
        overridesRes.error ||
        blockedRes.error ||
        bookingsRes.error ||
        inquiriesRes.error ||
        clientsRes.error ||
        paymentsRes.error ||
        kathaEventsRes.error ||
        reflectionsRes.error ||
        mediaItemsRes.error;

      if (firstError) {
        console.error("GET /api/admin/state Supabase error:", firstError);
        return apiError(
          "Failed to load admin operations state.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const services = ((servicesRes.data ?? []) as DbServiceRow[]).map(
        mapServiceRowToDomain
      );
      const serviceById = new Map(services.map((s) => [s.id, s]));

      const rawClients = (clientsRes.data ?? []) as DbClientRow[];
      const rawBookings = (bookingsRes.data ?? []) as DbFullBookingRow[];
      const rawPayments = (paymentsRes.data ?? []) as DbPaymentRow[];

      const bookingCountByClient = new Map<string, number>();
      for (const b of rawBookings) {
        bookingCountByClient.set(
          b.client_id,
          (bookingCountByClient.get(b.client_id) ?? 0) + 1
        );
      }

      const clients = rawClients.map((row) =>
        mapClientRowToDomain(row, bookingCountByClient.get(row.id) ?? 0)
      );
      const clientById = new Map(clients.map((c) => [c.id, c]));

      const paymentsByBooking = new Map(
        rawPayments.map((p) => [
          p.booking_id,
          mapPaymentRowToDomain(p),
        ])
      );

      const bookings = rawBookings.map((row) => {
        const srv = serviceById.get(row.service_id);
        const cli = clientById.get(row.client_id);
        const linkedPayment = paymentsByBooking.get(row.id);
        return mapFullBookingRowToDomain(row, {
          serviceTitle: srv?.title,
          serviceCategory: srv?.category,
          clientName: cli?.fullName,
          clientEmail: cli?.email,
          clientPhone: cli?.phoneE164,
          paymentId: linkedPayment?.id,
          paymentStatus: linkedPayment?.status,
        });
      });
      const bookingById = new Map(bookings.map((b) => [b.id, b]));

      const payments = rawPayments.map((row) => {
        const b = bookingById.get(row.booking_id);
        return mapPaymentRowToDomain(row, {
          bookingRef: b?.bookingReference,
          clientId: b?.clientId,
        });
      });

      const availabilityRules = (
        (rulesRes.data ?? []) as DbAvailabilityRuleRow[]
      ).map(mapAvailabilityRuleRowToDomain);
      const overrides = (
        (overridesRes.data ?? []) as DbDateOverrideRow[]
      ).map(mapDateOverrideRowToDomain);
      const blockedRanges = (
        (blockedRes.data ?? []) as DbBlockedRangeRow[]
      ).map(mapBlockedRangeRowToDomain);
      const inquiries = (
        (inquiriesRes.data ?? []) as DbServiceInquiryRow[]
      ).map(mapInquiryRowToDomain);
      const kathaEvents = (kathaEventsRes.data ?? []).map((row) =>
        mapKathaEventRow(row as Record<string, unknown>)
      );
      const devoteeReflections = (reflectionsRes.data ?? []).map((row) =>
        mapDevoteeReflectionRow(row as Record<string, unknown>)
      );
      const mediaItems = await resolveLiveMediaItemsFromSupabase(
        supabase,
        (mediaItemsRes.data ?? []) as Array<Record<string, unknown>>
      );

      return apiOk({
        source: "supabase" as const,
        services,
        availabilityRules,
        overrides,
        blockedRanges,
        bookings,
        inquiries,
        clients,
        payments,
        kathaEvents,
        devoteeReflections,
        mediaItems,
      });
    }

    return apiOk({
      source: "demo" as const,
      services: SERVICES_SEED,
      availabilityRules: AVAILABILITY_RULES_SEED,
      overrides: DATE_OVERRIDES_SEED,
      blockedRanges: BLOCKED_RANGES_SEED,
      bookings: BOOKINGS_SEED,
      inquiries: SERVICE_INQUIRIES_SEED,
      clients: CLIENTS_SEED,
      payments: PAYMENTS_SEED,
      kathaEvents: INITIAL_KATHA_EVENTS,
      devoteeReflections: INITIAL_DEVOTEE_REFLECTIONS,
      mediaItems: INITIAL_SACRED_MEDIA,
    });
  } catch (err) {
    console.error("GET /api/admin/state unexpected error:", err);
    return apiError("Unable to load desk state.", 500, "INTERNAL_ERROR");
  }
}
