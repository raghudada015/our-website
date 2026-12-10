import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk, isValidIsoDate } from "@/lib/apiResponse";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapKathaEventRow,
} from "@/lib/supabaseServer";
import type {
  KathaEvent,
  KathaEventStatus,
  KathaLanguage,
  KathaOccasionType,
} from "@/lib/types";
import { generateOpaqueId, sanitizeText } from "@/lib/validation";

const ALLOWED_OCCASIONS = new Set<KathaOccasionType>([
  "Shrimad Bhagwat Katha",
  "Shri Ram Katha",
  "Sacred Mahotsav",
  "Global NRI Satsang",
]);

const ALLOWED_LANGUAGES = new Set<KathaLanguage>([
  "Gujarati",
  "Hindi",
  "Gujarati & Hindi",
]);

const ALLOWED_STATUSES = new Set<KathaEventStatus>([
  "upcoming",
  "live-now",
  "completed",
]);

function normalizeYoutubeUrl(raw: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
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

  if (!rawBody || typeof rawBody !== "object") {
    return apiError("Request body must be a JSON object.", 400, "INVALID_BODY");
  }

  const body = rawBody as Record<string, unknown>;
  const title = sanitizeText(body.title, 180);
  const city = sanitizeText(body.city, 100);
  const stateOrCountry = sanitizeText(body.stateOrCountry, 120);
  const venueName = sanitizeText(body.venueName, 220);
  const startDateISO = sanitizeText(body.startDateISO, 10);
  const endDateISO = sanitizeText(body.endDateISO, 10);
  const dailyTimingIST = sanitizeText(body.dailyTimingIST, 80);

  if (
    !title ||
    !city ||
    !stateOrCountry ||
    !venueName ||
    !startDateISO ||
    !endDateISO ||
    !dailyTimingIST
  ) {
    return apiError(
      "title, city, stateOrCountry, venueName, startDateISO, endDateISO, and dailyTimingIST are required.",
      400,
      "MISSING_REQUIRED_FIELDS"
    );
  }

  if (!isValidIsoDate(startDateISO) || !isValidIsoDate(endDateISO)) {
    return apiError(
      "startDateISO and endDateISO must be valid YYYY-MM-DD dates.",
      400,
      "INVALID_DATES"
    );
  }

  if (endDateISO < startDateISO) {
    return apiError(
      "endDateISO cannot be earlier than startDateISO.",
      400,
      "INVALID_DATE_RANGE"
    );
  }

  const rawOccasion = sanitizeText(body.occasionType, 60) as KathaOccasionType;
  const occasionType: KathaOccasionType = ALLOWED_OCCASIONS.has(rawOccasion)
    ? rawOccasion
    : "Shrimad Bhagwat Katha";

  const rawLanguage = sanitizeText(body.language, 40) as KathaLanguage;
  const language: KathaLanguage = ALLOWED_LANGUAGES.has(rawLanguage)
    ? rawLanguage
    : "Gujarati & Hindi";

  const rawStatus = sanitizeText(body.status, 20) as KathaEventStatus;
  const status: KathaEventStatus = ALLOWED_STATUSES.has(rawStatus)
    ? rawStatus
    : "upcoming";

  const hostCommittee = sanitizeText(body.hostCommittee, 180) || undefined;
  const rawYoutube = sanitizeText(body.youtubeLiveUrl, 400);
  const youtubeLiveUrl = rawYoutube
    ? normalizeYoutubeUrl(rawYoutube) ?? undefined
    : undefined;

  if (rawYoutube && !youtubeLiveUrl) {
    return apiError(
      "youtubeLiveUrl must be a valid http(s) URL.",
      400,
      "INVALID_YOUTUBE_URL"
    );
  }

  const isPublished = body.isPublished !== false;
  const rawId = sanitizeText(body.id, 80);
  const id = rawId || generateOpaqueId("katha");

  const event: KathaEvent = {
    id,
    title,
    occasionType,
    city,
    stateOrCountry,
    venueName,
    startDateISO,
    endDateISO,
    dailyTimingIST,
    language,
    hostCommittee,
    youtubeLiveUrl,
    status,
    isPublished,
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

      const { data, error } = await supabase
        .from("katha_events")
        .upsert(
          {
            id: event.id,
            title: event.title,
            occasion_type: event.occasionType,
            city: event.city,
            state_or_country: event.stateOrCountry,
            venue_name: event.venueName,
            start_date_iso: event.startDateISO,
            end_date_iso: event.endDateISO,
            daily_timing_ist: event.dailyTimingIST,
            language: event.language,
            host_committee: event.hostCommittee ?? null,
            youtube_live_url: event.youtubeLiveUrl ?? null,
            status: event.status,
            is_published: event.isPublished,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select("*")
        .single();

      if (error || !data) {
        console.error("POST /api/admin/katha-events Supabase error:", error);
        return apiError(
          "Failed to save Katha announcement.",
          500,
          "DB_WRITE_FAILED"
        );
      }

      return apiOk({
        source: "supabase" as const,
        event: mapKathaEventRow(data as Record<string, unknown>),
      });
    }

    return apiOk({
      source: "demo" as const,
      event,
    });
  } catch (err) {
    console.error("POST /api/admin/katha-events unexpected error:", err);
    return apiError(
      "Unable to save Katha announcement.",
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

  const deletedId = sanitizeText(
    request.nextUrl.searchParams.get("id"),
    80
  );

  if (!deletedId) {
    return apiError(
      "Query parameter 'id' is required to delete a Katha announcement.",
      400,
      "MISSING_EVENT_ID"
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
        .from("katha_events")
        .delete()
        .eq("id", deletedId);

      if (error) {
        console.error("DELETE /api/admin/katha-events Supabase error:", error);
        return apiError(
          "Failed to delete Katha announcement.",
          500,
          "DB_DELETE_FAILED"
        );
      }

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
    console.error("DELETE /api/admin/katha-events unexpected error:", err);
    return apiError(
      "Unable to delete Katha announcement.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
