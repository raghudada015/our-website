import { revalidatePath } from "next/cache";
import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapServiceRowToDomain,
  type DbServiceRow,
} from "@/lib/supabaseServer";
import type {
  DeliveryMode,
  ServiceBookingMode,
  ServiceCategory,
} from "@/lib/types";
import { sanitizeText } from "@/lib/validation";

const ALLOWED_CATEGORIES = new Set<ServiceCategory>([
  "vedic_astrology",
  "muhurat_vastu",
  "online_pooja",
  "in_person_vidhi",
  "bhagwat_katha",
]);

const ALLOWED_DELIVERY_MODES = new Set<DeliveryMode>([
  "online_video",
  "online_audio",
  "in_person_temple",
  "in_person_residence",
  "on_site_katha",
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

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return apiError("Invalid service payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;

  const title = sanitizeText(body.title, 180);
  const slugRaw = sanitizeText(body.slug, 160).toLowerCase();
  const slug = slugRaw
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const category = sanitizeText(body.category, 40) as ServiceCategory;
  const bookingMode = sanitizeText(body.bookingMode, 32) as ServiceBookingMode;
  const shortDescription = sanitizeText(body.shortDescription, 1000);
  const isActive =
    typeof body.isActive === "boolean" ? body.isActive : true;
  const sortOrder = Number.isFinite(Number(body.sortOrder))
    ? Math.max(0, Math.round(Number(body.sortOrder)))
    : 10;

  if (title.length < 2) {
    return apiError("Service title is required.", 400, "MISSING_TITLE");
  }
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return apiError(
      "A valid lowercase kebab-case slug is required.",
      400,
      "INVALID_SLUG"
    );
  }
  if (!ALLOWED_CATEGORIES.has(category)) {
    return apiError("Invalid service category.", 400, "INVALID_CATEGORY");
  }
  if (bookingMode !== "fixed-slot" && bookingMode !== "connect-inquiry") {
    return apiError(
      "bookingMode must be 'fixed-slot' or 'connect-inquiry'.",
      400,
      "INVALID_BOOKING_MODE"
    );
  }
  if (shortDescription.length < 5) {
    return apiError(
      "Short description is required.",
      400,
      "MISSING_DESCRIPTION"
    );
  }

  // Strict business rule: Astrology/Vastu are fixed-slot; Pooja/Katha are connect-inquiry
  const isAstroVastuCategory =
    category === "vedic_astrology" || category === "muhurat_vastu";
  if (isAstroVastuCategory && bookingMode !== "fixed-slot") {
    return apiError(
      "Astrology and Vastu offerings must use fixed-slot bookingMode.",
      400,
      "BOOKING_MODE_MISMATCH"
    );
  }
  if (!isAstroVastuCategory && bookingMode !== "connect-inquiry") {
    return apiError(
      "Pooja, Live NRI E-Pooja, and Shrimad Bhagwat Katha offerings must use connect-inquiry bookingMode.",
      400,
      "CONNECT_INQUIRY_REQUIRED"
    );
  }

  const highlights = Array.isArray(body.highlights)
    ? body.highlights
        .map((item) => sanitizeText(item, 240))
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const supportedModesRaw = Array.isArray(body.supportedModes)
    ? body.supportedModes
        .map((m) => sanitizeText(m, 40) as DeliveryMode)
        .filter((m) => ALLOWED_DELIVERY_MODES.has(m))
    : [];

  let priceInr: number | null = null;
  let priceUsd: number | null = null;
  let pricingLabel: string | null = null;
  let durationMinutes = 0;
  let supportedModes: DeliveryMode[] = supportedModesRaw;

  if (bookingMode === "fixed-slot") {
    const parsedInr = Number(body.priceINR);
    const parsedUsd = Number(body.priceUSD);
    const parsedDuration = Number(body.durationMinutes);

    if (!Number.isFinite(parsedInr) || parsedInr <= 0) {
      return apiError(
        "Fixed-slot services require priceINR > 0.",
        400,
        "INVALID_INR_FEE"
      );
    }
    if (!Number.isFinite(parsedUsd) || parsedUsd <= 0) {
      return apiError(
        "Fixed-slot services require priceUSD > 0.",
        400,
        "INVALID_USD_FEE"
      );
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      return apiError(
        "Fixed-slot services require durationMinutes > 0.",
        400,
        "INVALID_DURATION"
      );
    }
    if (supportedModes.length === 0) {
      return apiError(
        "Select at least one consultation mode for fixed-slot services.",
        400,
        "MISSING_MODES"
      );
    }

    priceInr = Math.round(parsedInr);
    priceUsd = Math.round(parsedUsd);
    durationMinutes = Math.round(parsedDuration);
    pricingLabel = null;
  } else {
    // Enforce zero numeric pricing for Pooja, Live E-Pooja, and Bhagwat Katha
    if (
      (body.priceINR !== undefined && body.priceINR !== null && body.priceINR !== "") ||
      (body.priceUSD !== undefined && body.priceUSD !== null && body.priceUSD !== "")
    ) {
      return apiError(
        "Pooja, Live NRI E-Pooja, and Shrimad Bhagwat Katha cannot store fixed numeric prices.",
        400,
        "CONNECT_INQUIRY_PRICING_FORBIDDEN"
      );
    }

    priceInr = null;
    priceUsd = null;
    pricingLabel =
      sanitizeText(body.pricingLabel, 120) ||
      (category === "bhagwat_katha"
        ? "Custom Event & Dates"
        : "Connect for Muhurat & Dakshina");
    durationMinutes = Number.isFinite(Number(body.durationMinutes))
      ? Math.max(0, Math.round(Number(body.durationMinutes)))
      : 0;
    if (supportedModes.length === 0) {
      supportedModes =
        category === "online_pooja"
          ? ["online_video"]
          : category === "bhagwat_katha"
            ? ["on_site_katha"]
            : ["in_person_residence", "online_video"];
    }
  }

  const providedId = sanitizeText(body.id, 120);
  const serviceId =
    providedId && /^[a-zA-Z0-9_-]+$/.test(providedId)
      ? providedId
      : `srv-${slug.slice(0, 24)}-${Date.now().toString(36)}`;
  const nowIso = new Date().toISOString();

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data, error } = await supabase
        .from("services")
        .upsert(
          {
            id: serviceId,
            slug,
            title,
            category,
            booking_mode: bookingMode,
            short_description: shortDescription,
            price_inr: priceInr,
            price_usd: priceUsd,
            pricing_label: pricingLabel,
            duration_minutes: durationMinutes,
            supported_modes: supportedModes,
            highlights,
            is_active: isActive,
            sort_order: sortOrder,
            updated_at: nowIso,
          },
          { onConflict: "id" }
        )
        .select("*")
        .single();

      if (error) {
        if (error.code === "23505") {
          return apiError(
            "Another service already uses this slug.",
            409,
            "DUPLICATE_SLUG"
          );
        }
        console.error("POST /api/admin/services upsert error:", error);
        return apiError(
          "Failed to save service configuration.",
          500,
          "DB_UPSERT_FAILED"
        );
      }

      revalidatePath("/services");
      revalidatePath("/services/[slug]", "page");
      return apiOk({
        source: "supabase" as const,
        service: mapServiceRowToDomain(data as DbServiceRow),
      });
    }

    const service = mapServiceRowToDomain({
      id: serviceId,
      slug,
      title,
      category,
      booking_mode: bookingMode,
      short_description: shortDescription,
      price_inr: priceInr,
      price_usd: priceUsd,
      pricing_label: pricingLabel,
      duration_minutes: durationMinutes,
      supported_modes: supportedModes,
      highlights,
      is_active: isActive,
      sort_order: sortOrder,
      created_at: nowIso,
      updated_at: nowIso,
    });

    return apiOk({
      source: "demo" as const,
      service,
    });
  } catch (err) {
    console.error("POST /api/admin/services unexpected error:", err);
    return apiError("Unable to save service.", 500, "INTERNAL_ERROR");
  }
}

export async function PATCH(request: NextRequest) {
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
    return apiError("Invalid toggle payload.", 400, "VALIDATION_ERROR");
  }

  const body = rawBody as Record<string, unknown>;
  const serviceId = sanitizeText(body.serviceId, 120);
  if (!serviceId) {
    return apiError("serviceId is required.", 400, "MISSING_SERVICE_ID");
  }
  if (typeof body.isActive !== "boolean") {
    return apiError("isActive boolean is required.", 400, "INVALID_IS_ACTIVE");
  }

  const isActive = body.isActive;

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { data, error } = await supabase
        .from("services")
        .update({
          is_active: isActive,
          updated_at: new Date().toISOString(),
        })
        .eq("id", serviceId)
        .select("*")
        .maybeSingle();

      if (error) {
        console.error("PATCH /api/admin/services error:", error);
        return apiError(
          "Failed to update service visibility.",
          500,
          "DB_UPDATE_FAILED"
        );
      }

      if (!data) {
        return apiError("Service not found.", 404, "SERVICE_NOT_FOUND");
      }

      revalidatePath("/services");
      revalidatePath("/services/[slug]", "page");
      return apiOk({
        source: "supabase" as const,
        service: mapServiceRowToDomain(data as DbServiceRow),
      });
    }

    return apiOk({
      source: "demo" as const,
      serviceId,
      isActive,
    });
  } catch (err) {
    console.error("PATCH /api/admin/services unexpected error:", err);
    return apiError(
      "Unable to toggle service visibility.",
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

  const serviceId = sanitizeText(request.nextUrl.searchParams.get("id"), 120);
  if (!serviceId || !/^[a-zA-Z0-9_-]+$/.test(serviceId)) {
    return apiError(
      "Valid 'id' query parameter is required to delete a service.",
      400,
      "MISSING_SERVICE_ID"
    );
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        return apiError("Database client unavailable.", 500, "DB_UNAVAILABLE");
      }

      const { count: bookingCount, error: refCheckError } = await supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("service_id", serviceId);

      if (refCheckError) {
        console.error("DELETE /api/admin/services booking ref check error:", refCheckError);
        return apiError(
          "Unable to verify existing bookings for this service.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      if (typeof bookingCount === "number" && bookingCount > 0) {
        return apiError(
          "This offering is linked to existing consultation bookings and cannot be deleted permanently. Use 'Pause' instead to hide it from devotees.",
          409,
          "SERVICE_IN_USE"
        );
      }

      const { data: deletedRow, error: deleteError } = await supabase
        .from("services")
        .delete()
        .eq("id", serviceId)
        .select("id")
        .maybeSingle();

      if (deleteError) {
        console.error("DELETE /api/admin/services delete error:", deleteError);
        return apiError(
          "Failed to delete service offering.",
          500,
          "DB_DELETE_FAILED"
        );
      }

      if (!deletedRow) {
        return apiError("Service not found.", 404, "SERVICE_NOT_FOUND");
      }

      revalidatePath("/services");
      revalidatePath("/services/[slug]", "page");
      return apiOk({
        source: "supabase" as const,
        deletedId: serviceId,
      });
    }

    return apiOk({
      source: "demo" as const,
      deletedId: serviceId,
    });
  } catch (err) {
    console.error("DELETE /api/admin/services unexpected error:", err);
    return apiError(
      "Unable to delete service offering.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
