import { connection, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError, apiOk, isValidIsoDate } from "@/lib/apiResponse";
import { fetchGoogleCalendarEvents } from "@/lib/googleCalendarServer";

export async function GET(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  const startDate = request.nextUrl.searchParams.get("start")?.trim() ?? "";
  const endDate = request.nextUrl.searchParams.get("end")?.trim() ?? "";

  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
    return apiError(
      "start and end query parameters must be valid YYYY-MM-DD dates.",
      400,
      "INVALID_DATE_RANGE"
    );
  }

  try {
    const events = await fetchGoogleCalendarEvents(startDate, endDate);
    return apiOk({ events });
  } catch (err) {
    console.error("GET /api/integrations/google-calendar/events error:", err);
    return apiOk({ events: [] });
  }
}
