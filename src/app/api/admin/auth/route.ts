import { connection, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthenticated,
  isCustomAdminPasscodeConfigured,
  verifyAdminPasscode,
} from "@/lib/adminAuth";
import { apiError, apiOk } from "@/lib/apiResponse";

const MAX_FAILED_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

const failedAttemptsByIp = new Map<
  string,
  { count: number; resetAt: number }
>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function checkRateLimit(ip: string, now: number): {
  limited: boolean;
  retryAfterSeconds: number;
} {
  const record = failedAttemptsByIp.get(ip);
  if (!record) {
    return { limited: false, retryAfterSeconds: 0 };
  }
  if (now > record.resetAt) {
    failedAttemptsByIp.delete(ip);
    return { limited: false, retryAfterSeconds: 0 };
  }
  if (record.count >= MAX_FAILED_ATTEMPTS) {
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { limited: false, retryAfterSeconds: 0 };
}

function recordFailedAttempt(ip: string, now: number): void {
  const existing = failedAttemptsByIp.get(ip);
  if (!existing || now > existing.resetAt) {
    failedAttemptsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    existing.count += 1;
    failedAttemptsByIp.set(ip, existing);
  }
}

export async function GET() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  return apiOk({
    authenticated,
    customPasscode: isCustomAdminPasscodeConfigured(),
  });
}

export async function POST(request: NextRequest) {
  await connection();

  const ip = getClientIp(request);
  const now = Date.now();
  const limitStatus = checkRateLimit(ip, now);

  if (limitStatus.limited) {
    return apiError(
      `Too many incorrect passcode attempts. Please wait ${limitStatus.retryAfterSeconds} seconds before trying again.`,
      429,
      "RATE_LIMITED"
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError("Malformed JSON request body.", 400, "INVALID_JSON");
  }

  const passcode =
    rawBody &&
    typeof rawBody === "object" &&
    typeof (rawBody as { passcode?: unknown }).passcode === "string"
      ? (rawBody as { passcode: string }).passcode
      : "";

  if (!verifyAdminPasscode(passcode)) {
    recordFailedAttempt(ip, now);
    return apiError("Invalid desk passcode.", 401, "INVALID_PASSCODE");
  }

  failedAttemptsByIp.delete(ip);

  const token = createAdminSessionToken();
  const response = apiOk({ authenticated: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return response;
}

export async function DELETE() {
  await connection();
  const response = apiOk({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    ...getAdminCookieOptions(),
    maxAge: 0,
  });
  return response;
}
