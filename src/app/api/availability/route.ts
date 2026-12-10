import { connection } from "next/server";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  AVAILABILITY_RULES_SEED,
  BLOCKED_RANGES_SEED,
  DATE_OVERRIDES_SEED,
} from "@/lib/mockData";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  mapAvailabilityRuleRowToDomain,
  mapBlockedRangeRowToDomain,
  mapDateOverrideRowToDomain,
  type DbAvailabilityRuleRow,
  type DbBlockedRangeRow,
  type DbDateOverrideRow,
} from "@/lib/supabaseServer";
import { ANCHOR_TIMEZONE } from "@/lib/timezone";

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

      const [rulesRes, overridesRes, blockedRes] = await Promise.all([
        supabase
          .from("availability_rules")
          .select("*")
          .order("day_of_week", { ascending: true }),
        supabase
          .from("date_overrides")
          .select("*")
          .order("date_iso", { ascending: true }),
        supabase
          .from("blocked_ranges")
          .select("*")
          .order("start_date_iso", { ascending: true }),
      ]);

      if (rulesRes.error || overridesRes.error || blockedRes.error) {
        console.error("GET /api/availability Supabase error:", {
          rulesError: rulesRes.error,
          overridesError: overridesRes.error,
          blockedError: blockedRes.error,
        });
        return apiError(
          "Failed to load schedule availability.",
          500,
          "DB_QUERY_FAILED"
        );
      }

      const availabilityRules = (
        (rulesRes.data ?? []) as DbAvailabilityRuleRow[]
      ).map(mapAvailabilityRuleRowToDomain);

      const overrides = (
        (overridesRes.data ?? []) as DbDateOverrideRow[]
      ).map(mapDateOverrideRowToDomain);

      const blockedRanges = (
        (blockedRes.data ?? []) as DbBlockedRangeRow[]
      ).map(mapBlockedRangeRowToDomain);

      return apiOk({
        source: "supabase" as const,
        masterTimeZone: ANCHOR_TIMEZONE,
        availabilityRules,
        overrides,
        blockedRanges,
      });
    }

    return apiOk({
      source: "demo" as const,
      masterTimeZone: ANCHOR_TIMEZONE,
      availabilityRules: AVAILABILITY_RULES_SEED,
      overrides: DATE_OVERRIDES_SEED,
      blockedRanges: BLOCKED_RANGES_SEED,
    });
  } catch (err) {
    console.error("GET /api/availability unexpected error:", err);
    return apiError(
      "Unable to process availability request.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
