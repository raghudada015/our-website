import { NextResponse } from "next/server";
import { ANCHOR_TIMEZONE } from "./timezone";

export type ApiOkResponse<T extends Record<string, unknown>> = {
  ok: true;
} & T;

export interface ApiErrorResponse {
  ok: false;
  error: string;
  code?: string;
}

/**
 * Standardized JSON success response for Next.js App Router API endpoints.
 */
export function apiOk<T extends Record<string, unknown>>(
  data: T,
  status = 200,
  cacheControl = "no-store"
): NextResponse<ApiOkResponse<T>> {
  return NextResponse.json(
    { ok: true, ...data } as ApiOkResponse<T>,
    {
      status,
      headers: {
        "Cache-Control": cacheControl,
      },
    }
  );
}

/**
 * Standardized JSON error response with Cache-Control: no-store.
 */
export function apiError(
  message: string,
  status = 400,
  code?: string,
  extraHeaders?: Record<string, string>
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      ok: false,
      error: message,
      ...(code ? { code } : {}),
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(extraHeaders ?? {}),
      },
    }
  );
}

/**
 * Validates strict YYYY-MM-DD calendar date strings (rejecting impossible dates like 2026-02-30).
 */
export function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Validates an incoming IANA timezone identifier via Intl.DateTimeFormat,
 * gracefully falling back to Asia/Kolkata if invalid or omitted.
 */
export function sanitizeTimeZone(tz?: string | null): string {
  const candidate = (tz ?? "").trim();
  if (!candidate) {
    return ANCHOR_TIMEZONE;
  }

  try {
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: candidate });
    return fmt.resolvedOptions().timeZone || candidate;
  } catch {
    return ANCHOR_TIMEZONE;
  }
}
