import { connection, NextResponse } from "next/server";
import { apiOk } from "@/lib/apiResponse";
import { getGoogleCalendarStatus } from "@/lib/googleCalendarServer";
import { isEmailConfigured } from "@/lib/notificationsServer";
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
  let servicesCount: number | null = null;

  if (supabaseEnabled) {
    try {
      const supabase = getSupabaseAdminClient();
      if (!supabase) {
        databaseReachable = false;
      } else {
        // Lightweight COUNT query keeps Supabase Free Tier active on daily uptime pings
        const { count, error } = await supabase
          .from("services")
          .select("id", { count: "exact", head: true });
        databaseReachable = !error;
        if (!error && typeof count === "number") {
          servicesCount = count;
        }
      }
    } catch {
      databaseReachable = false;
    }
  }

  let googleCalendarMode: GoogleCalendarMode = "local-only";
  try {
    const gcal = await getGoogleCalendarStatus();
    googleCalendarMode = gcal.activeMode;
  } catch {
    googleCalendarMode = "local-only";
  }

  const adminPasscodeVal = (
    process.env.ADMIN_DESK_PASSCODE?.trim() ||
    process.env.ADMIN_PASSCODE?.trim() ||
    ""
  ).trim();

  const paymentsMode = isRazorpayConfigured() ? getRazorpayKeyMode() : "demo";
  const webhookConfigured = isRazorpayWebhookConfigured();

  const checks = {
    database: supabaseEnabled ? ("supabase" as const) : ("demo-local" as const),
    ...(supabaseEnabled ? { databaseReachable, servicesCount } : {}),
    paymentsMode,
    webhookConfigured,
    email: isEmailConfigured(),
    adminPasscodeCustom: Boolean(adminPasscodeVal && adminPasscodeVal !== "1080"),
    googleCalendarMode,
  };

  if (supabaseEnabled && databaseReachable === false) {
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
