import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";
import {
  disconnectGoogleCalendar,
  getGoogleCalendarStatus,
} from "@/lib/googleCalendarServer";

export async function GET(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  try {
    const status = await getGoogleCalendarStatus(request.nextUrl.origin);
    return apiOk({ status });
  } catch (err) {
    console.error("GET /api/integrations/google-calendar/status error:", err);
    return apiError(
      "Unable to inspect Google Calendar connection status.",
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

  try {
    await disconnectGoogleCalendar();
    const status = await getGoogleCalendarStatus(request.nextUrl.origin);
    return apiOk({ disconnected: true, status });
  } catch (err) {
    console.error(
      "DELETE /api/integrations/google-calendar/status error:",
      err
    );
    return apiError(
      "Unable to disconnect Google Calendar right now.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
