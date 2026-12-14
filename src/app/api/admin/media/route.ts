import { revalidatePath } from "next/cache";
import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
import { extractYouTubeVideoId } from "@/lib/mediaHelpers";
import { INITIAL_SACRED_MEDIA } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapSacredMediaRow,
} from "@/lib/supabaseServer";
import type {
  SacredMediaCategory,
  SacredMediaItem,
  SacredMediaPlatform,
} from "@/lib/types";
import { generateOpaqueId, sanitizeText } from "@/lib/validation";

const OBSOLETE_PLACEHOLDER_MEDIA_IDS = [
  "sm-bhagwat-govardhan",
  "sm-kundli-dasha-awareness",
  "sm-vastu-home-temple",
  "sm-bhajan-radhe-naam",
  "sm-bhagwat-youth-dharma",
  "sm-astrology-muhurat-clarity",
] as const;

type AdminSupabaseClient = NonNullable<ReturnType<typeof getSupabaseAdminClient>>;

async function upsertSacredMediaItemToSupabase(
  supabase: AdminSupabaseClient,
  item: SacredMediaItem
) {
  const baseRecord = {
    id: item.id,
    title: item.title,
    platform: item.platform,
    category: item.category,
    external_url: item.externalUrl,
    youtube_video_id: item.youtubeVideoId ?? null,
    duration_label: item.durationLabel,
    published_label: item.publishedLabel,
    summary: item.summary,
    is_featured: item.isFeatured,
    is_published: item.isPublished,
    updated_at: new Date().toISOString(),
  };

  let { data, error } = await supabase
    .from("media_items")
    .upsert(baseRecord, { onConflict: "id" })
    .select("*")
    .single();

  // Seamless fallback if an existing live DB still carries the older CHECK constraint
  if (error?.code === "23514") {
    const legacyPlatform =
      item.platform === "Facebook" ? "Instagram" : item.platform;
    const legacyCategory =
      item.category === "Pooja & Yagya" || item.category === "NRI Videos"
        ? "Shrimad Bhagwat Katha"
        : item.category === "Gau Seva"
          ? "Bhajan & Satsang"
          : item.category;
    const safeDuration =
      item.category === "NRI Videos" &&
      !/^NRI Videos\b/i.test(item.durationLabel.trim())
        ? `NRI Videos • ${item.durationLabel}`
        : item.category === "Pooja & Yagya" &&
            !/\b(pooja|yagya|yagna)\b/i.test(item.durationLabel)
          ? `Pooja • ${item.durationLabel}`
          : item.category === "Gau Seva" &&
              !/\bgau\s*seva\b/i.test(`${item.durationLabel} ${item.title}`)
            ? `Gau Seva • ${item.durationLabel}`
            : item.durationLabel;

    const retry = await supabase
      .from("media_items")
      .upsert(
        {
          ...baseRecord,
          platform: legacyPlatform,
          category: legacyCategory,
          duration_label: safeDuration,
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();

    data = retry.data;
    error = retry.error;
  }

  return { data, error };
}

const ALLOWED_PLATFORMS = new Set<SacredMediaPlatform>([
  "YouTube",
  "Instagram",
  "Facebook",
]);

const ALLOWED_CATEGORIES = new Set<SacredMediaCategory>([
  "Shrimad Bhagwat Katha",
  "Pooja & Yagya",
  "Astrology & Kundli",
  "Vastu Guidance",
  "Bhajan & Satsang",
  "Gau Seva",
  "NRI Videos",
]);

function normalizeSafeHttpsUrl(raw: string): string | null {
  if (!raw || !raw.startsWith("https://")) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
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
    return apiError("Request body must be a JSON object.", 400, "INVALID_BODY");
  }

  const body = rawBody as Record<string, unknown>;

  if (body.action === "sync-official") {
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

        const { error: deleteError } = await supabase
          .from("media_items")
          .delete()
          .in("id", [...OBSOLETE_PLACEHOLDER_MEDIA_IDS]);

        if (deleteError) {
          console.error(
            "POST /api/admin/media sync-official cleanup error:",
            deleteError
          );
        }

        for (const seedItem of INITIAL_SACRED_MEDIA) {
          const { error: upsertErr } = await upsertSacredMediaItemToSupabase(
            supabase,
            seedItem
          );
          if (upsertErr) {
            console.error(
              "POST /api/admin/media sync-official upsert error:",
              seedItem.id,
              upsertErr
            );
            return apiError(
              `Failed syncing official media item "${seedItem.title}".`,
              500,
              "DB_WRITE_FAILED"
            );
          }
        }

        const { data: syncedRows, error: fetchErr } = await supabase
          .from("media_items")
          .select("*")
          .order("is_featured", { ascending: false })
          .order("updated_at", { ascending: false });

        if (fetchErr) {
          console.error(
            "POST /api/admin/media sync-official read error:",
            fetchErr
          );
          return apiError(
            "Synced media but failed to reload media list.",
            500,
            "DB_QUERY_FAILED"
          );
        }

        revalidatePath("/");
        revalidatePath("/media");

        return apiOk({
          source: "supabase" as const,
          mediaItems: (syncedRows ?? []).map((row) =>
            mapSacredMediaRow(row as Record<string, unknown>)
          ),
        });
      }

      return apiOk({
        source: "demo" as const,
        mediaItems: INITIAL_SACRED_MEDIA,
      });
    } catch (err) {
      console.error("POST /api/admin/media sync-official error:", err);
      return apiError(
        "Unable to sync official media catalog.",
        500,
        "INTERNAL_ERROR"
      );
    }
  }

  const title = sanitizeText(body.title, 200);
  const platform = sanitizeText(body.platform, 24) as SacredMediaPlatform;
  const category = sanitizeText(body.category, 60) as SacredMediaCategory;
  const rawExternalUrl = sanitizeText(body.externalUrl, 400);
  const durationLabel = sanitizeText(body.durationLabel, 80);
  const publishedLabel = sanitizeText(body.publishedLabel, 80);
  const summary = sanitizeText(body.summary, 600);
  const rawVideoId = sanitizeText(body.youtubeVideoId, 24);

  if (
    !title ||
    !platform ||
    !category ||
    !rawExternalUrl ||
    !durationLabel ||
    !publishedLabel ||
    !summary
  ) {
    return apiError(
      "title, platform, category, externalUrl, durationLabel, publishedLabel, and summary are required.",
      400,
      "MISSING_REQUIRED_FIELDS"
    );
  }

  if (!ALLOWED_PLATFORMS.has(platform)) {
    return apiError(
      "platform must be 'YouTube', 'Instagram', or 'Facebook'.",
      400,
      "INVALID_PLATFORM"
    );
  }

  if (!ALLOWED_CATEGORIES.has(category)) {
    return apiError(
      "category must be Shrimad Bhagwat Katha, Pooja & Yagya, Astrology & Kundli, Vastu Guidance, Bhajan & Satsang, Gau Seva, or NRI Videos.",
      400,
      "INVALID_CATEGORY"
    );
  }

  const externalUrl = normalizeSafeHttpsUrl(rawExternalUrl);
  if (!externalUrl) {
    return apiError(
      "externalUrl must be a valid https:// URL.",
      400,
      "INVALID_EXTERNAL_URL"
    );
  }

  const resolvedRawId =
    rawVideoId || (platform === "YouTube" ? extractYouTubeVideoId(externalUrl) : "");

  let youtubeVideoId: string | undefined;
  if (resolvedRawId) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(resolvedRawId)) {
      return apiError(
        "youtubeVideoId must be a valid 11-character YouTube video ID.",
        400,
        "INVALID_YOUTUBE_ID"
      );
    }
    youtubeVideoId = resolvedRawId;
  }

  const rawId = sanitizeText(body.id, 80);
  const id = rawId || generateOpaqueId("sm");

  const item: SacredMediaItem = {
    id,
    title,
    platform,
    category,
    externalUrl,
    youtubeVideoId,
    durationLabel,
    publishedLabel,
    summary,
    isFeatured: body.isFeatured === true,
    isPublished: body.isPublished !== false,
  };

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

      const { data, error } = await upsertSacredMediaItemToSupabase(
        supabase,
        item
      );

      if (error || !data) {
        console.error("POST /api/admin/media Supabase error:", error);
        return apiError(
          "Failed to save sacred media item.",
          500,
          "DB_WRITE_FAILED"
        );
      }

      revalidatePath("/");
      revalidatePath("/media");

      return apiOk({
        source: "supabase" as const,
        item: mapSacredMediaRow(data as Record<string, unknown>),
      });
    }

    return apiOk({
      source: "demo" as const,
      item,
    });
  } catch (err) {
    console.error("POST /api/admin/media unexpected error:", err);
    return apiError(
      "Unable to save sacred media item.",
      500,
      "INTERNAL_ERROR"
    );
  }
}

export async function DELETE(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  const deletedId = sanitizeText(request.nextUrl.searchParams.get("id"), 80);
  if (!deletedId) {
    return apiError(
      "Query parameter 'id' is required to delete a media item.",
      400,
      "MISSING_MEDIA_ID"
    );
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

      const { error } = await supabase
        .from("media_items")
        .delete()
        .eq("id", deletedId);

      if (error) {
        console.error("DELETE /api/admin/media Supabase error:", error);
        return apiError(
          "Failed to delete sacred media item.",
          500,
          "DB_DELETE_FAILED"
        );
      }

      revalidatePath("/");
      revalidatePath("/media");

      return apiOk({
        source: "supabase" as const,
        deletedId,
      });
    }

    return apiOk({
      source: "demo" as const,
      deletedId,
    });
  } catch (err) {
    console.error("DELETE /api/admin/media unexpected error:", err);
    return apiError(
      "Unable to delete sacred media item.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
