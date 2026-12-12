import { connection, type NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import { INITIAL_DEVOTEE_REFLECTIONS } from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isMissingRatingColumnError,
  isSupabaseConfigured,
  mapDevoteeReflectionRow,
  parseReflectionRating,
} from "@/lib/supabaseServer";
import type {
  DevoteeReflection,
  ReflectionOfferingCategory,
  ReflectionRegion,
} from "@/lib/types";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_SUBMISSIONS = 5;
const reflectionRateLimitStore = new Map<string, number[]>();

const ALLOWED_OFFERING_CATEGORIES = new Set<ReflectionOfferingCategory>([
  "Astrology & Kundli",
  "Vastu Shastra",
  "Live NRI E-Pooja",
  "Shrimad Bhagwat Katha",
]);

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (reflectionRateLimitStore.size > 2000) {
    for (const [key, timestamps] of reflectionRateLimitStore.entries()) {
      const recent = timestamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) {
        reflectionRateLimitStore.delete(key);
      } else {
        reflectionRateLimitStore.set(key, recent);
      }
    }
  }

  const recentTimestamps = (reflectionRateLimitStore.get(ip) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (recentTimestamps.length >= RATE_LIMIT_MAX_SUBMISSIONS) {
    reflectionRateLimitStore.set(ip, recentTimestamps);
    return true;
  }

  recentTimestamps.push(now);
  reflectionRateLimitStore.set(ip, recentTimestamps);
  return false;
}

function cleanInputText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim();
}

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
        .from("devotee_reflections")
        .select("*")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        console.error("GET /api/reflections Supabase error:", error);
        return apiError(
          "Failed to load devotee reflections.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const reflections = (data ?? []).map((row) =>
        mapDevoteeReflectionRow(row as Record<string, unknown>)
      );

      return apiOk({
        source: "supabase" as const,
        reflections,
      });
    }

    const reflections = INITIAL_DEVOTEE_REFLECTIONS.filter(
      (item) => item.isPublished
    ).sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    return apiOk({
      source: "demo" as const,
      reflections,
    });
  } catch (err) {
    console.error("GET /api/reflections unexpected error:", err);
    return apiError(
      "Unable to load devotee reflections.",
      500,
      "INTERNAL_ERROR"
    );
  }
}

export async function POST(request: NextRequest) {
  await connection();

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return apiError(
      "Too many reflection submissions from this address. Please try again after 15 minutes.",
      429,
      "RATE_LIMIT_EXCEEDED"
    );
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
  const devoteeName = cleanInputText(body.devoteeName);
  const city = cleanInputText(body.city);
  const country = cleanInputText(body.country);
  const offeringCategory = cleanInputText(
    body.offeringCategory
  ) as ReflectionOfferingCategory;
  const quote = cleanInputText(body.quote);
  const referenceIdRaw = cleanInputText(body.referenceId);
  const rating = parseReflectionRating(body.rating);

  if (devoteeName.length < 2 || devoteeName.length > 80) {
    return apiError(
      "Devotee / Family Name must be between 2 and 80 characters.",
      400,
      "INVALID_DEVOTEE_NAME"
    );
  }

  if (city.length < 2 || city.length > 60) {
    return apiError(
      "City must be between 2 and 60 characters.",
      400,
      "INVALID_CITY"
    );
  }

  if (country.length < 2 || country.length > 60) {
    return apiError(
      "Country must be between 2 and 60 characters.",
      400,
      "INVALID_COUNTRY"
    );
  }

  if (!ALLOWED_OFFERING_CATEGORIES.has(offeringCategory)) {
    return apiError(
      "Please select a valid Sacred Offering Category.",
      400,
      "INVALID_OFFERING_CATEGORY"
    );
  }

  if (rating === null) {
    return apiError(
      "Star rating must be a whole number between 1 and 5.",
      400,
      "INVALID_RATING"
    );
  }

  if (quote.length < 20 || quote.length > 500) {
    return apiError(
      "Reflection message must be between 20 and 500 characters.",
      400,
      "INVALID_QUOTE"
    );
  }

  if (referenceIdRaw) {
    if (
      referenceIdRaw.length > 32 ||
      !/^(RD|INQ)-[A-Z0-9-]+$/i.test(referenceIdRaw)
    ) {
      return apiError(
        "Reference ID must be a valid RD-... or INQ-... code (max 32 characters).",
        400,
        "INVALID_REFERENCE_ID"
      );
    }
  }

  const region: ReflectionRegion =
    country.toLowerCase() === "india" ? "India" : "Global / NRI";

  const reflection: DevoteeReflection = {
    id: `refl_${Date.now()}`,
    devoteeName,
    city,
    country,
    region,
    offeringCategory,
    rating,
    quote,
    isFeatured: false,
    isPublished: false,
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

      const basePayload = {
        id: reflection.id,
        devotee_name: reflection.devoteeName,
        city: reflection.city,
        country: reflection.country,
        region: reflection.region,
        offering_category: reflection.offeringCategory,
        quote: reflection.quote,
        is_featured: false,
        is_published: false,
        updated_at: new Date().toISOString(),
      };

      let { data, error } = await supabase
        .from("devotee_reflections")
        .insert({ ...basePayload, rating })
        .select("*")
        .single();

      if (isMissingRatingColumnError(error)) {
        const retry = await supabase
          .from("devotee_reflections")
          .insert(basePayload)
          .select("*")
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error || !data) {
        console.error("POST /api/reflections Supabase insert error:", error);
        return apiError(
          "Unable to save your reflection right now.",
          500,
          "DB_INSERT_FAILED"
        );
      }

      const mapped = mapDevoteeReflectionRow(data as Record<string, unknown>);
      return apiOk(
        {
          source: "supabase" as const,
          reflection: {
            ...mapped,
            rating,
          },
        },
        201
      );
    }

    return apiOk(
      {
        source: "demo" as const,
        reflection,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/reflections unexpected error:", err);
    return apiError(
      "Unable to submit reflection right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
