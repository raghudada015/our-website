import { connection, NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { apiError } from "@/lib/apiResponse";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  buildGoogleOAuthConsentUrl,
  createOAuthStateToken,
} from "@/lib/googleCalendarServer";

export async function GET(request: NextRequest) {
  await connection();

  if (!(await isAdminAuthenticated())) {
    return apiError("Unauthorized desk session.", 401, "UNAUTHORIZED");
  }

  const stateToken = createOAuthStateToken();
  const consentUrl = buildGoogleOAuthConsentUrl(
    stateToken,
    request.nextUrl.origin
  );

  if (!consentUrl) {
    const redirectBack = new URL(
      "/admin?tab=overview&gcal=not_configured",
      request.nextUrl.origin
    );
    return NextResponse.redirect(redirectBack);
  }

  const response = NextResponse.redirect(consentUrl);
  response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, stateToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  return response;
}
