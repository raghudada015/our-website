import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { SERVICES_SEED } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapServiceRowToDomain,
  type DbServiceRow,
} from "@/lib/supabaseServer";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const searchParams = request.nextUrl.searchParams;
    const bookingModeParam = searchParams.get("bookingMode")?.trim() || null;
    const categoryParam = searchParams.get("category")?.trim() || null;

    if (
      bookingModeParam &&
      bookingModeParam !== "fixed-slot" &&
      bookingModeParam !== "connect-inquiry"
    ) {
      return apiError(
        "Invalid bookingMode parameter. Expected 'fixed-slot' or 'connect-inquiry'.",
        400,
        "INVALID_BOOKING_MODE"
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError(
          "Database client could not be initialized.",
          500,
          "DB_UNAVAILABLE"
        );
      }

      let query = supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (bookingModeParam) {
        query = query.eq("booking_mode", bookingModeParam);
      }
      if (categoryParam) {
        query = query.eq("category", categoryParam);
      }

      const { data, error } = await query;

      if (error) {
        console.error("GET /api/services Supabase error:", error);
        return apiError(
          "Failed to load services catalog.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const services = ((data ?? []) as DbServiceRow[]).map(
        mapServiceRowToDomain
      );

      return apiOk({
        source: "supabase" as const,
        services,
      });
    }

    // Demo fallback mode when Supabase env vars are absent
    const services = SERVICES_SEED.filter((service) => {
      if (!service.isActive) return false;
      if (bookingModeParam && service.bookingMode !== bookingModeParam) {
        return false;
      }
      if (categoryParam && service.category !== categoryParam) {
        return false;
      }
      return true;
    }).sort((a, b) => a.sortOrder - b.sortOrder);

    return apiOk({
      source: "demo" as const,
      services,
    });
  } catch (err) {
    console.error("GET /api/services unexpected error:", err);
    return apiError("Unable to process services request.", 500, "INTERNAL_ERROR");
  }
}
