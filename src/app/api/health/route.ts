import { connection, NextResponse } from "next/server";
import { isCustomAdminPasscodeConfigured } from "@/lib/adminAuth";
import { apiOk } from "@/lib/apiResponse";
import { getGoogleCalendarStatus } from "@/lib/googleCalendarServer";
import {
  getRazorpayKeyMode,
  isRazorpayConfigured,
  isRazorpayWebhookConfigured,
} from "@/lib/razorpayServer";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabaseServer";
import { ANCHOR_TIMEZONE } from "@/lib/timezone";
import type { GoogleCalendarMode } from "@/lib/types";

export async function GET() {
  await connection();

  const timestampIST =
    new Intl.DateTimeFormat("en-IN", {
      timeZone: ANCHOR_TIMEZONE,
      dateStyle: "medium",
      timeStyle: "medium",
      hour12: true,
    }).format(new Date()) + " IST";

  const supabaseEnabled = isSupabaseConfigured();
  let databaseReachable: boolean | null = null;
  let schemaReady: boolean | null = null;
  let databaseError: string | null = null;
  let servicesCount: number | null = null;

  if (supabaseEnabled) {
    try {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        databaseReachable = false;
        schemaReady = false;
        databaseError = "Database client could not be initialized.";
      } else {
        // Use real GET queries (never `head: true`) so missing tables (404 PGRST205) are caught accurately
        const [srvRes, bkgRes, payRes, inqRes] = await Promise.all([
          supabase.from("services").select("id", { count: "exact" }).limit(1),
          supabase.from("bookings").select("id").limit(1),
          supabase.from("payments").select("id").limit(1),
          supabase.from("service_inquiries").select("id").limit(1),
        ]);

        const firstErr =
          srvRes.error || bkgRes.error || payRes.error || inqRes.error;
        if (firstErr) {
          databaseReachable = false;
          schemaReady = firstErr.code === "PGRST205" ? false : null;
          databaseError =
            firstErr.code === "PGRST205"
              ? `${firstErr.message} — Run supabase/schema.sql & supabase/reset_and_seed.sql on this Supabase project.`
              : firstErr.message;
        } else {
          databaseReachable = true;
          schemaReady = true;
          if (typeof srvRes.count === "number") {
            servicesCount = srvRes.count;
          }
        }
      }
    } catch (err) {
      databaseReachable = false;
      schemaReady = false;
      databaseError =
        err instanceof Error ? err.message : "Unable to reach Supabase.";
    }
  }

  let googleCalendarMode: GoogleCalendarMode = "local-only";
  try {
    const gcal = await getGoogleCalendarStatus();
    googleCalendarMode = gcal.activeMode;
  } catch {
    googleCalendarMode = "local-only";
  }

  const paymentsMode = isRazorpayConfigured() ? getRazorpayKeyMode() : "demo";
  const webhookConfigured = isRazorpayWebhookConfigured();

  const checks = {
    database: supabaseEnabled ? ("supabase" as const) : ("demo-local" as const),
    ...(supabaseEnabled
      ? {
          databaseReachable,
          schemaReady,
          servicesCount,
          ...(databaseError ? { databaseError } : {}),
        }
      : {}),
    paymentsMode,
    webhookConfigured,
    adminPasscodeCustom: isCustomAdminPasscodeConfigured(),
    googleCalendarMode,
  };

  if (supabaseEnabled && (databaseReachable === false || schemaReady === false)) {
    return NextResponse.json(
      {
        ok: false,
        status: "degraded",
        timestampIST,
        checks,
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return apiOk({
    status: "healthy" as const,
    timestampIST,
    checks,
  });
}
