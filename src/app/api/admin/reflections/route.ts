import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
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
import { generateOpaqueId, sanitizeText } from "@/lib/validation";

const ALLOWED_REGIONS = new Set<ReflectionRegion>(["India", "Global / NRI"]);

const ALLOWED_OFFERINGS = new Set<ReflectionOfferingCategory>([
  "Astrology & Kundli",
  "Vastu Shastra",
  "Live NRI E-Pooja",
  "Shrimad Bhagwat Katha",
]);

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
  const devoteeName = sanitizeText(body.devoteeName, 140);
  const city = sanitizeText(body.city, 100);
  const country = sanitizeText(body.country, 100);
  const quote = sanitizeText(body.quote, 800);
  const rawRegion = sanitizeText(body.region, 40) as ReflectionRegion;
  const rawOffering = sanitizeText(
    body.offeringCategory,
    60
  ) as ReflectionOfferingCategory;

  if (!devoteeName || !city || !country || !quote || !rawRegion || !rawOffering) {
    return apiError(
      "devoteeName, city, country, region, offeringCategory, and quote are required.",
      400,
      "MISSING_REQUIRED_FIELDS"
    );
  }

  if (!ALLOWED_REGIONS.has(rawRegion)) {
    return apiError(
      "region must be 'India' or 'Global / NRI'.",
      400,
      "INVALID_REGION"
    );
  }

  if (!ALLOWED_OFFERINGS.has(rawOffering)) {
    return apiError(
      "offeringCategory must be one of Astrology & Kundli, Vastu Shastra, Live NRI E-Pooja, or Shrimad Bhagwat Katha.",
      400,
      "INVALID_OFFERING_CATEGORY"
    );
  }

  const rating = parseReflectionRating(body.rating);
  if (rating === null) {
    return apiError(
      "rating must be an integer between 1 and 5.",
      400,
      "INVALID_RATING"
    );
  }

  const rawId = sanitizeText(body.id, 80);
  const id = rawId || generateOpaqueId("ref");

  const reflection: DevoteeReflection = {
    id,
    devoteeName,
    city,
    country,
    region: rawRegion,
    offeringCategory: rawOffering,
    rating,
    quote,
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

      const basePayload = {
        id: reflection.id,
        devotee_name: reflection.devoteeName,
        city: reflection.city,
        country: reflection.country,
        region: reflection.region,
        offering_category: reflection.offeringCategory,
        quote: reflection.quote,
        is_featured: reflection.isFeatured,
        is_published: reflection.isPublished,
        updated_at: new Date().toISOString(),
      };

      let { data, error } = await supabase
        .from("devotee_reflections")
        .upsert({ ...basePayload, rating }, { onConflict: "id" })
        .select("*")
        .single();

      if (isMissingRatingColumnError(error)) {
        const retry = await supabase
          .from("devotee_reflections")
          .upsert(basePayload, { onConflict: "id" })
          .select("*")
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error || !data) {
        console.error("POST /api/admin/reflections Supabase error:", error);
        return apiError(
          "Failed to save devotee reflection.",
          500,
          "DB_WRITE_FAILED"
        );
      }

      const mapped = mapDevoteeReflectionRow(data as Record<string, unknown>);
      return apiOk({
        source: "supabase" as const,
        reflection: {
          ...mapped,
          rating,
        },
      });
    }

    return apiOk({
      source: "demo" as const,
      reflection,
    });
  } catch (err) {
    console.error("POST /api/admin/reflections unexpected error:", err);
    return apiError(
      "Unable to save devotee reflection.",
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
      "Query parameter 'id' is required to delete a reflection.",
      400,
      "MISSING_REFLECTION_ID"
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
        .from("devotee_reflections")
        .delete()
        .eq("id", deletedId);

      if (error) {
        console.error("DELETE /api/admin/reflections Supabase error:", error);
        return apiError(
          "Failed to delete devotee reflection.",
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
    console.error("DELETE /api/admin/reflections unexpected error:", err);
    return apiError(
      "Unable to delete devotee reflection.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
