import { connection } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { INITIAL_SACRED_MEDIA } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapSacredMediaRow,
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
        .from("media_items")
        .select("*")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        console.error("GET /api/media Supabase error:", error);
        return apiError(
          "Failed to load curated sacred media.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const mediaItems = (data ?? []).map((row) =>
        mapSacredMediaRow(row as Record<string, unknown>)
      );

      return apiOk({
        source: "supabase" as const,
        mediaItems,
      });
    }

    const mediaItems = INITIAL_SACRED_MEDIA.filter(
      (item) => item.isPublished
    ).sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    return apiOk({
      source: "demo" as const,
      mediaItems,
    });
  } catch (err) {
    console.error("GET /api/media unexpected error:", err);
    return apiError("Unable to load sacred media.", 500, "INTERNAL_ERROR");
  }
}
