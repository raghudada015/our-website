import {
  OBSOLETE_PLACEHOLDER_MEDIA_IDS,
  OBSOLETE_PLACEHOLDER_MEDIA_ID_SET,
} from "./mediaHelpers";
import { INITIAL_SACRED_MEDIA } from "./mockData";
import {
  getSupabaseAdminClient,
  mapSacredMediaRow,
} from "./supabaseServer";
import type { SacredMediaItem } from "./types";

type AdminSupabaseClient = NonNullable<ReturnType<typeof getSupabaseAdminClient>>;

function buildDbMediaRecord(item: SacredMediaItem, updatedAtISO: string) {
  return {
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
    updated_at: updatedAtISO,
  };
}

function buildLegacyCompatibleDbMediaRecord(
  item: SacredMediaItem,
  updatedAtISO: string
) {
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

  return {
    ...buildDbMediaRecord(item, updatedAtISO),
    platform: legacyPlatform,
    category: legacyCategory,
    duration_label: safeDuration,
  };
}

/**
 * Upserts a single SacredMediaItem row into Supabase, falling back cleanly if
 * a live database still carries an older platform/category CHECK constraint.
 */
export async function upsertSacredMediaItemToSupabase(
  supabase: AdminSupabaseClient,
  item: SacredMediaItem
) {
  const updatedAtISO = new Date().toISOString();
  const baseRecord = buildDbMediaRecord(item, updatedAtISO);

  let { data, error } = await supabase
    .from("media_items")
    .upsert(baseRecord, { onConflict: "id" })
    .select("*")
    .single();

  if (error?.code === "23514") {
    const retry = await supabase
      .from("media_items")
      .upsert(buildLegacyCompatibleDbMediaRecord(item, updatedAtISO), {
        onConflict: "id",
      })
      .select("*")
      .single();

    data = retry.data;
    error = retry.error;
  }

  return { data, error };
}

/**
 * Deletes legacy unplayable placeholder rows and upserts the curated official
 * YouTube video library so Supabase always matches INITIAL_SACRED_MEDIA.
 */
export async function syncOfficialSacredMediaToSupabase(
  supabase: AdminSupabaseClient
): Promise<
  | { ok: true; mediaItems: SacredMediaItem[] }
  | { ok: false; error: string }
> {
  const { error: deleteError } = await supabase
    .from("media_items")
    .delete()
    .in("id", [...OBSOLETE_PLACEHOLDER_MEDIA_IDS]);

  if (deleteError) {
    console.error("syncOfficialSacredMediaToSupabase delete error:", deleteError);
  }

  const baseMs = Date.now();
  const batchRecords = INITIAL_SACRED_MEDIA.map((seedItem, idx) =>
    buildDbMediaRecord(
      seedItem,
      new Date(baseMs - idx * 1000).toISOString()
    )
  );

  let { error: upsertErr } = await supabase
    .from("media_items")
    .upsert(batchRecords, { onConflict: "id" });

  if (upsertErr?.code === "23514") {
    const legacyRecords = INITIAL_SACRED_MEDIA.map((seedItem, idx) =>
      buildLegacyCompatibleDbMediaRecord(
        seedItem,
        new Date(baseMs - idx * 1000).toISOString()
      )
    );
    const retry = await supabase
      .from("media_items")
      .upsert(legacyRecords, { onConflict: "id" });
    upsertErr = retry.error;
  }

  if (upsertErr) {
    console.error("syncOfficialSacredMediaToSupabase upsert error:", upsertErr);
    return {
      ok: false,
      error: "Failed to sync official YouTube media catalog.",
    };
  }

  const { data: syncedRows, error: fetchErr } = await supabase
    .from("media_items")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("updated_at", { ascending: false });

  if (fetchErr) {
    console.error("syncOfficialSacredMediaToSupabase reload error:", fetchErr);
    return {
      ok: true,
      mediaItems: [...INITIAL_SACRED_MEDIA],
    };
  }

  const mapped = (syncedRows ?? [])
    .map((row) => mapSacredMediaRow(row as Record<string, unknown>))
    .filter((item) => !OBSOLETE_PLACEHOLDER_MEDIA_ID_SET.has(item.id));

  return {
    ok: true,
    mediaItems: mapped.length > 0 ? mapped : [...INITIAL_SACRED_MEDIA],
  };
}

/**
 * Resolves live media items from Supabase, automatically self-healing databases
 * that only contain untouched legacy placeholders (`OBSOLETE_PLACEHOLDER_MEDIA_IDS`)
 * or have no curated real videos yet.
 */
export async function resolveLiveMediaItemsFromSupabase(
  supabase: AdminSupabaseClient,
  rawRows: Array<Record<string, unknown>>
): Promise<SacredMediaItem[]> {
  const mapped = rawRows.map((row) => mapSacredMediaRow(row));
  const realItems = mapped.filter(
    (item) => !OBSOLETE_PLACEHOLDER_MEDIA_ID_SET.has(item.id)
  );
  const hasObsoleteRows = realItems.length !== mapped.length;

  if (realItems.length === 0) {
    const synced = await syncOfficialSacredMediaToSupabase(supabase);
    return synced.ok ? synced.mediaItems : [...INITIAL_SACRED_MEDIA];
  }

  if (hasObsoleteRows) {
    const { error } = await supabase
      .from("media_items")
      .delete()
      .in("id", [...OBSOLETE_PLACEHOLDER_MEDIA_IDS]);
    if (error) {
      console.error("Cleanup of leftover placeholder media failed:", error);
    }
  }

  return realItems;
}
