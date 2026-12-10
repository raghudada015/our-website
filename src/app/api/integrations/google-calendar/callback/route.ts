import { cookies } from "next/headers";
import { connection, NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  exchangeAndStoreGoogleOAuthCode,
  verifyOAuthStateToken,
} from "@/lib/googleCalendarServer";

export async function GET(request: NextRequest) {
  await connection();

  const searchParams = request.nextUrl.searchParams;
  const oauthError = searchParams.get("error");
  const code = searchParams.get("code") ?? "";
  const state = searchParams.get("state") ?? "";

  const redirectTarget = new URL("/admin?tab=overview", request.nextUrl.origin);

  const cookieStore = await cookies();
  const storedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;

  const clearCookieRedirect = (paramKey: string, value: string) => {
    redirectTarget.searchParams.set(paramKey, value);
    const res = NextResponse.redirect(redirectTarget);
    res.cookies.delete(GOOGLE_OAUTH_STATE_COOKIE);
    return res;
  };

  if (oauthError) {
    return clearCookieRedirect("gcal", "denied");
  }

  if (
    !code ||
    !state ||
    !storedState ||
    state !== storedState ||
    !verifyOAuthStateToken(storedState)
  ) {
    return clearCookieRedirect("gcal", "invalid_state");
  }

  const exchanged = await exchangeAndStoreGoogleOAuthCode({
    code,
    requestOrigin: request.nextUrl.origin,
  });

  if (!exchanged.ok) {
    redirectTarget.searchParams.set("gcal_error", exchanged.error);
    return clearCookieRedirect("gcal", "error");
  }

  return clearCookieRedirect("gcal", "connected");
}
