import { connection } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { resolveLiveMediaItemsFromSupabase } from "@/lib/mediaServer";
import { INITIAL_SACRED_MEDIA } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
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
        .order("is_featured", { ascending: false })
        .order("updated_at", { ascending: false });

      if (error) {
        console.error("GET /api/media Supabase error:", error);
        return apiError(
          "Failed to load curated sacred media.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const resolvedItems = await resolveLiveMediaItemsFromSupabase(
        supabase,
        (data ?? []) as Array<Record<string, unknown>>
      );
      const mediaItems = resolvedItems.filter((item) => item.isPublished);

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
