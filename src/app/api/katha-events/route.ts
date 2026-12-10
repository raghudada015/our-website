import { connection } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { INITIAL_KATHA_EVENTS } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapKathaEventRow,
} from "@/lib/supabaseServer";

export async function GET() {
  await connection();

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

      const { data, error } = await supabase
        .from("katha_events")
        .select("*")
        .eq("is_published", true)
        .order("start_date_iso", { ascending: true });

      if (error) {
        console.error("GET /api/katha-events Supabase error:", error);
        return apiError(
          "Failed to load public Katha announcements.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const kathaEvents = (data ?? []).map((row) =>
        mapKathaEventRow(row as Record<string, unknown>)
      );

      return apiOk({
        source: "supabase" as const,
        kathaEvents,
      });
    }

    const kathaEvents = INITIAL_KATHA_EVENTS.filter((e) => e.isPublished).sort(
      (a, b) => a.startDateISO.localeCompare(b.startDateISO)
    );

    return apiOk({
      source: "demo" as const,
      kathaEvents,
    });
  } catch (err) {
    console.error("GET /api/katha-events unexpected error:", err);
    return apiError(
      "Unable to load Katha announcements.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
