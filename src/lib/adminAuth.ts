import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "raghudada_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 43_200; // 12 hours

function getExpectedPasscode(): string {
  return (
    process.env.ADMIN_DESK_PASSCODE?.trim() ||
    process.env.ADMIN_PASSCODE?.trim() ||
    "1080"
  );
}

/**
 * Returns true when an environment passcode other than the default demo PIN ("1080") is active.
 */
export function isCustomAdminPasscodeConfigured(): boolean {
  const configured = (
    process.env.ADMIN_DESK_PASSCODE?.trim() ||
    process.env.ADMIN_PASSCODE?.trim() ||
    ""
  ).trim();
  return Boolean(configured && configured !== "1080");
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_DESK_PASSCODE?.trim() ||
    process.env.ADMIN_PASSCODE?.trim() ||
    "raghudada_dev_secret_1080"
  );
}

/**
 * Constant-time comparison over SHA-256 digests so passcode verification
 * leaks neither length nor character timing information.
 */
export function verifyAdminPasscode(input: string): boolean {
  if (typeof input !== "string" || input.trim().length === 0) {
    return false;
  }

  const inputDigest = createHash("sha256").update(input.trim(), "utf8").digest();
  const expectedDigest = createHash("sha256")
    .update(getExpectedPasscode(), "utf8")
    .digest();

  return timingSafeEqual(inputDigest, expectedDigest);
}

interface AdminSessionPayload {
  exp: number;
  nonce: string;
}

/**
 * Generates `<base64urlPayload>.<hmacSha256Hex>` valid for 12 hours.
 */
export function createAdminSessionToken(): string {
  const payload: AdminSessionPayload = {
    exp: Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000,
    nonce: randomBytes(16).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signatureHex = createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("hex");

  return `${payloadB64}.${signatureHex}`;
}

/**
 * Verifies HMAC signature and expiration timestamp of an admin session token.
 */
export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, receivedHex] = parts;
  if (!payloadB64 || !receivedHex) {
    return false;
  }

  const expectedHex = createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(receivedHex.trim().toLowerCase(), "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  if (!timingSafeEqual(expectedBuf, receivedBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<AdminSessionPayload>;
    return typeof decoded.exp === "number" && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

/**
 * Checks whether the current Next.js request carries a valid admin session cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminSessionToken(token);
  } catch {
    return false;
  }
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  };
}
