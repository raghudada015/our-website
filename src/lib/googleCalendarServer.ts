/**
 * Google Calendar 2-Way Sync & OAuth 2.0 Integration Helper
 * Platform: Pujya Shree Raghu Dada
 *
 * Uses zero external npm dependencies (Node built-in crypto + native fetch).
 * Gracefully degrades whenever Google OAuth credentials or Supabase persistence
 * are not configured, and never blocks core booking or inquiry workflows on
 * transient third-party API errors.
 */

import {
  createHmac,
  createSign,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { siteConfig } from "./siteConfig";
import { getSupabaseAdminClient, isSupabaseConfigured } from "./supabaseServer";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  istDateTimeToUtc,
} from "./timezone";
import type {
  BlockedDateRange,
  Booking,
  GoogleCalendarEventItem,
  GoogleCalendarMode,
  GoogleCalendarStatus,
  GoogleOAuthHealthStatus,
} from "./types";

export const GOOGLE_OAUTH_STATE_COOKIE = "raghudada_gcal_oauth_state";
const INTEGRATION_PROVIDER_KEY = "google_calendar";
const TOKEN_REFRESH_BUFFER_MS = 300_000; // 5-minute safety margin ahead of expiry

const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ");

export const GOOGLE_SETUP_LINKS = {
  enableCalendarApiUrl:
    "https://console.cloud.google.com/apis/library/calendar-json.googleapis.com",
  consentScreenUrl:
    "https://console.cloud.google.com/apis/credentials/consent",
  credentialsUrl: "https://console.cloud.google.com/apis/credentials",
};

interface DeskIntegrationRow {
  provider: string;
  is_connected: boolean;
  status?: string | null;
  account_email: string | null;
  calendar_id: string;
  access_token: string | null;
  refresh_token: string | null;
  token_expires_at: string | null;
  updated_at: string;
}

interface ParsedServiceAccount {
  clientEmail: string;
  privateKey: string;
  calendarId: string;
}

interface ServiceAccountTokenCache {
  accessToken: string;
  calendarId: string;
  expiresAtMs: number;
}

let serviceAccountTokenCache: ServiceAccountTokenCache | null = null;

function parseServiceAccountConfig(): ParsedServiceAccount | null {
  const rawKey = (process.env.GOOGLE_SERVICE_ACCOUNT_KEY ?? "").trim();
  const calendarId = (process.env.GOOGLE_CALENDAR_ID ?? "").trim();
  if (!rawKey || !calendarId) return null;

  let jsonText = rawKey;
  if (!rawKey.startsWith("{")) {
    try {
      jsonText = Buffer.from(rawKey, "base64").toString("utf8").trim();
    } catch {
      return null;
    }
  }

  try {
    const parsed = JSON.parse(jsonText) as {
      client_email?: unknown;
      private_key?: unknown;
    };
    const clientEmail =
      typeof parsed.client_email === "string"
        ? parsed.client_email.trim()
        : "";
    const privateKeyRaw =
      typeof parsed.private_key === "string" ? parsed.private_key : "";
    const privateKey = privateKeyRaw.replace(/\\n/g, "\n").trim();

    if (!clientEmail || !privateKey) {
      return null;
    }

    return {
      clientEmail,
      privateKey,
      calendarId,
    };
  } catch {
    return null;
  }
}

export function isServiceAccountConfigured(): boolean {
  return parseServiceAccountConfig() !== null;
}

interface BusyCacheEntry {
  expiresAtMs: number;
  ranges: BlockedDateRange[];
}

const freeBusyCache = new Map<string, BusyCacheEntry>();

export function invalidateGoogleCalendarCache(): void {
  freeBusyCache.clear();
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_DESK_PASSCODE?.trim() ||
    process.env.ADMIN_PASSCODE?.trim() ||
    "raghudada_gcal_dev_secret"
  );
}

export function getGoogleOAuthConfig(requestOrigin?: string): {
  configured: boolean;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
} {
  const clientId = (process.env.GOOGLE_OAUTH_CLIENT_ID ?? "").trim();
  const clientSecret = (process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "").trim();
  const baseOrigin = (requestOrigin || siteConfig.siteUrl).replace(/\/+$/, "");
  const redirectUri =
    (process.env.GOOGLE_OAUTH_REDIRECT_URI ?? "").trim() ||
    `${baseOrigin}/api/integrations/google-calendar/callback`;

  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    redirectUri,
  };
}

export function createOAuthStateToken(): string {
  const payload = {
    nonce: randomBytes(16).toString("hex"),
    exp: Date.now() + 10 * 60 * 1000,
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSigningSecret())
    .update(b64)
    .digest("hex");
  return `${b64}.${sig}`;
}

export function verifyOAuthStateToken(token?: string | null): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [b64, receivedHex] = parts;
  if (!b64 || !receivedHex) return false;

  const expectedHex = createHmac("sha256", getSigningSecret())
    .update(b64)
    .digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(receivedHex.trim().toLowerCase(), "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  if (!timingSafeEqual(expectedBuf, receivedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(b64, "base64url").toString("utf8")
    ) as { exp?: number };
    return typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function buildGoogleOAuthConsentUrl(
  stateToken: string,
  requestOrigin?: string
): string | null {
  const cfg = getGoogleOAuthConfig(requestOrigin);
  if (!cfg.configured) return null;

  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPES,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state: stateToken,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function readIntegrationRow(): Promise<DeskIntegrationRow | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdminClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("desk_integrations")
    .select("*")
    .eq("provider", INTEGRATION_PROVIDER_KEY)
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as DeskIntegrationRow;
}

function deriveOAuthStatus(
  oauthConfigured: boolean,
  row: DeskIntegrationRow | null
): GoogleOAuthHealthStatus {
  if (row?.status === "needs_reconnect") {
    return "needs_reconnect";
  }
  if (oauthConfigured && row?.is_connected && row.refresh_token) {
    return "connected";
  }
  return "disconnected";
}

export async function getGoogleCalendarStatus(
  requestOrigin?: string
): Promise<GoogleCalendarStatus> {
  const cfg = getGoogleOAuthConfig(requestOrigin);
  const serviceAccount = parseServiceAccountConfig();
  const row = await readIntegrationRow();

  const oauthStatus = deriveOAuthStatus(cfg.configured, row);
  const serviceAccountConfigured = Boolean(serviceAccount);

  let activeMode: GoogleCalendarMode = "local-only";
  if (oauthStatus === "connected") {
    activeMode = "oauth";
  } else if (serviceAccountConfigured) {
    activeMode = "service-account";
  }

  return {
    configured: cfg.configured || serviceAccountConfigured,
    connected: activeMode !== "local-only",
    status: oauthStatus,
    activeMode,
    serviceAccountConfigured,
    accountEmail: row?.account_email ?? serviceAccount?.clientEmail,
    calendarId:
      row?.calendar_id || serviceAccount?.calendarId || "primary",
    redirectUri: cfg.redirectUri,
    setupLinks: GOOGLE_SETUP_LINKS,
  };
}

export async function exchangeAndStoreGoogleOAuthCode(params: {
  code: string;
  requestOrigin?: string;
}): Promise<{ ok: true; accountEmail?: string } | { ok: false; error: string }> {
  const cfg = getGoogleOAuthConfig(params.requestOrigin);
  if (!cfg.configured) {
    return {
      ok: false,
      error: "Google OAuth Client ID and Secret are not configured.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error:
        "Supabase PostgreSQL must be configured to persist Google Calendar tokens.",
    };
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { ok: false, error: "Supabase database client unavailable." };
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: params.code,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      redirect_uri: cfg.redirectUri,
      grant_type: "authorization_code",
    }).toString(),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => "");
    console.error("Google OAuth token exchange failed:", errText);
    return {
      ok: false,
      error: "Google authorization failed or expired. Please try again.",
    };
  }

  const tokenJson = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };

  if (!tokenJson.access_token) {
    return { ok: false, error: "Google did not return an access token." };
  }

  let accountEmail: string | null = null;
  try {
    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );
    if (profileRes.ok) {
      const profileJson = (await profileRes.json()) as { email?: string };
      if (profileJson.email) {
        accountEmail = profileJson.email;
      }
    }
  } catch {
    // Non-fatal; email display is informational only.
  }

  const existing = await readIntegrationRow();
  const refreshToken = tokenJson.refresh_token || existing?.refresh_token || null;

  if (!refreshToken) {
    return {
      ok: false,
      error:
        "Google did not grant offline refresh access. Please remove prior access and reconnect.",
    };
  }

  const expiresAtIso = new Date(
    Date.now() + Math.max(60, (tokenJson.expires_in ?? 3600) - 60) * 1000
  ).toISOString();

  const { error: upsertErr } = await supabase.from("desk_integrations").upsert(
    {
      provider: INTEGRATION_PROVIDER_KEY,
      is_connected: true,
      status: "connected",
      account_email: accountEmail ?? existing?.account_email ?? null,
      calendar_id: existing?.calendar_id || "primary",
      access_token: tokenJson.access_token,
      refresh_token: refreshToken,
      token_expires_at: expiresAtIso,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "provider" }
  );

  if (upsertErr) {
    // Retry without `status` column if DB hasn't run latest schema migration yet
    const fallbackRes = await supabase.from("desk_integrations").upsert(
      {
        provider: INTEGRATION_PROVIDER_KEY,
        is_connected: true,
        account_email: accountEmail ?? existing?.account_email ?? null,
        calendar_id: existing?.calendar_id || "primary",
        access_token: tokenJson.access_token,
        refresh_token: refreshToken,
        token_expires_at: expiresAtIso,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "provider" }
    );
    if (fallbackRes.error) {
      console.error("Failed storing Google Calendar token:", fallbackRes.error);
      return {
        ok: false,
        error:
          "Failed saving Google Calendar tokens in desk_integrations table. Ensure schema.sql was executed.",
      };
    }
  }

  invalidateGoogleCalendarCache();
  return { ok: true, accountEmail: accountEmail ?? undefined };
}

export async function disconnectGoogleCalendar(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = getSupabaseAdminClient();
  if (!supabase) return false;

  const { error } = await supabase
    .from("desk_integrations")
    .update({
      is_connected: false,
      status: "disconnected",
      access_token: null,
      refresh_token: null,
      token_expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("provider", INTEGRATION_PROVIDER_KEY);

  invalidateGoogleCalendarCache();
  return !error;
}

async function markOAuthNeedsReconnect(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("desk_integrations")
    .update({
      is_connected: false,
      status: "needs_reconnect",
      access_token: null,
      token_expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("provider", INTEGRATION_PROVIDER_KEY);

  if (error) {
    await supabase
      .from("desk_integrations")
      .update({
        is_connected: false,
        access_token: null,
        token_expires_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("provider", INTEGRATION_PROVIDER_KEY);
  }
  invalidateGoogleCalendarCache();
}

async function getOAuthAccessToken(): Promise<{
  accessToken: string;
  calendarId: string;
  mode: "oauth";
} | null> {
  const cfg = getGoogleOAuthConfig();
  if (!cfg.configured) return null;

  const row = await readIntegrationRow();
  if (
    !row ||
    !row.is_connected ||
    !row.refresh_token ||
    row.status === "needs_reconnect"
  ) {
    return null;
  }

  const calendarId = row.calendar_id || "primary";
  const expiresMs = row.token_expires_at
    ? Date.parse(row.token_expires_at)
    : 0;

  // Enforce 5-minute safety buffer ahead of access token expiry
  if (row.access_token && expiresMs > Date.now() + TOKEN_REFRESH_BUFFER_MS) {
    return { accessToken: row.access_token, calendarId, mode: "oauth" };
  }

  const refreshRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      refresh_token: row.refresh_token,
      grant_type: "refresh_token",
    }).toString(),
  });

  if (!refreshRes.ok) {
    try {
      const errBody = (await refreshRes.json()) as { error?: string };
      if (
        errBody.error === "invalid_grant" ||
        errBody.error === "unauthorized_client" ||
        refreshRes.status === 400 ||
        refreshRes.status === 401
      ) {
        await markOAuthNeedsReconnect();
      }
    } catch {
      if (refreshRes.status === 400 || refreshRes.status === 401) {
        await markOAuthNeedsReconnect();
      }
    }
    return null;
  }

  const refreshJson = (await refreshRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!refreshJson.access_token) return null;

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const expiresAtIso = new Date(
      Date.now() + Math.max(60, refreshJson.expires_in ?? 3600) * 1000
    ).toISOString();
    await supabase
      .from("desk_integrations")
      .update({
        access_token: refreshJson.access_token,
        token_expires_at: expiresAtIso,
        status: "connected",
        updated_at: new Date().toISOString(),
      })
      .eq("provider", INTEGRATION_PROVIDER_KEY);
  }

  return { accessToken: refreshJson.access_token, calendarId, mode: "oauth" };
}

async function getServiceAccountAccessToken(): Promise<{
  accessToken: string;
  calendarId: string;
  mode: "service-account";
} | null> {
  const sa = parseServiceAccountConfig();
  if (!sa) return null;

  if (
    serviceAccountTokenCache &&
    serviceAccountTokenCache.calendarId === sa.calendarId &&
    serviceAccountTokenCache.expiresAtMs > Date.now() + TOKEN_REFRESH_BUFFER_MS
  ) {
    return {
      accessToken: serviceAccountTokenCache.accessToken,
      calendarId: serviceAccountTokenCache.calendarId,
      mode: "service-account",
    };
  }

  try {
    const nowSec = Math.floor(Date.now() / 1000);
    const headerB64 = Buffer.from(
      JSON.stringify({ alg: "RS256", typ: "JWT" }),
      "utf8"
    ).toString("base64url");
    const claimsB64 = Buffer.from(
      JSON.stringify({
        iss: sa.clientEmail,
        scope: "https://www.googleapis.com/auth/calendar",
        aud: "https://oauth2.googleapis.com/token",
        exp: nowSec + 3600,
        iat: nowSec,
      }),
      "utf8"
    ).toString("base64url");

    const unsignedJwt = `${headerB64}.${claimsB64}`;
    const signer = createSign("RSA-SHA256");
    signer.update(unsignedJwt);
    signer.end();
    const signatureB64 = signer.sign(sa.privateKey).toString("base64url");
    const assertion = `${unsignedJwt}.${signatureB64}`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }).toString(),
    });

    if (!tokenRes.ok) {
      return null;
    }

    const json = (await tokenRes.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!json.access_token) return null;

    serviceAccountTokenCache = {
      accessToken: json.access_token,
      calendarId: sa.calendarId,
      expiresAtMs: Date.now() + Math.max(60, json.expires_in ?? 3600) * 1000,
    };

    return {
      accessToken: json.access_token,
      calendarId: sa.calendarId,
      mode: "service-account",
    };
  } catch {
    return null;
  }
}

async function getValidAccessToken(): Promise<{
  accessToken: string;
  calendarId: string;
  mode: "oauth" | "service-account";
} | null> {
  const oauthAuth = await getOAuthAccessToken();
  if (oauthAuth) return oauthAuth;

  return getServiceAccountAccessToken();
}

function toIstHHMM(date: Date): string {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  const [h, m] = formatted.split(":");
  const hh = h === "24" ? "00" : h.padStart(2, "0");
  return `${hh}:${m.padStart(2, "0")}`;
}

function enumerateDatesBetween(startISO: string, endISO: string): string[] {
  const out: string[] = [];
  const startMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startISO);
  const endMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(endISO);
  if (!startMatch || !endMatch) return out;

  let cursor = Date.UTC(
    Number(startMatch[1]),
    Number(startMatch[2]) - 1,
    Number(startMatch[3])
  );
  const endMs = Date.UTC(
    Number(endMatch[1]),
    Number(endMatch[2]) - 1,
    Number(endMatch[3])
  );

  let guard = 0;
  while (cursor <= endMs && guard < 45) {
    const d = new Date(cursor);
    out.push(
      `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
        d.getUTCDate()
      ).padStart(2, "0")}`
    );
    cursor += 24 * 60 * 60 * 1000;
    guard += 1;
  }
  return out;
}

/**
 * Fetches anonymized Google Calendar busy blocks (in IST) for public slot computation.
 * Zero event titles or devotee PII leave this helper.
 */
export async function fetchGoogleCalendarBusyRanges(
  startDateISO: string,
  endDateISO: string
): Promise<BlockedDateRange[]> {
  const cacheKey = `${startDateISO}_${endDateISO}`;
  const cached = freeBusyCache.get(cacheKey);
  if (cached && cached.expiresAtMs > Date.now()) {
    return cached.ranges;
  }

  try {
    const auth = await getValidAccessToken();
    if (!auth) return [];

    const timeMin = istDateTimeToUtc(startDateISO, "00:00").toISOString();
    const timeMax = istDateTimeToUtc(endDateISO, "23:59").toISOString();

    const res = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        timeMin,
        timeMax,
        timeZone: ANCHOR_TIMEZONE,
        items: [{ id: auth.calendarId }],
      }),
    });

    if (!res.ok) return [];
    const data = (await res.json()) as {
      calendars?: Record<
        string,
        { busy?: Array<{ start?: string; end?: string }> }
      >;
    };

    const busyIntervals = data.calendars?.[auth.calendarId]?.busy ?? [];
    const generatedBlocks: BlockedDateRange[] = [];
    const nowIso = new Date().toISOString();

    busyIntervals.forEach((interval, idx) => {
      if (!interval.start || !interval.end) return;
      const startDate = new Date(interval.start);
      const endDate = new Date(interval.end);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        return;
      }

      const startDayISO = formatDateISOInTimezone(startDate, ANCHOR_TIMEZONE);
      // Subtract 1ms from exclusive end boundary so midnight endings belong to previous day
      const adjustedEnd = new Date(endDate.getTime() - 1);
      const endDayISO = formatDateISOInTimezone(adjustedEnd, ANCHOR_TIMEZONE);

      const days = enumerateDatesBetween(startDayISO, endDayISO);
      for (const dayISO of days) {
        const dayStartTime =
          dayISO === startDayISO ? toIstHHMM(startDate) : "00:00";
        const dayEndTime =
          dayISO === endDayISO ? toIstHHMM(endDate) : "23:59";
        const finalEnd = dayEndTime === "00:00" ? "23:59" : dayEndTime;

        generatedBlocks.push({
          id: `gcal-busy-${idx}-${dayISO}`,
          title: "Scheduled Google Calendar Event",
          reasonType: "personal_sadhana",
          startDate: dayISO,
          endDate: dayISO,
          anchorTimezone: ANCHOR_TIMEZONE,
          affectedServiceKinds: "all",
          partialDayWindow:
            dayStartTime === "00:00" && finalEnd === "23:59"
              ? undefined
              : {
                  startTime: dayStartTime,
                  endTime: finalEnd,
                },
          isPublicOnCalendar: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      }
    });

    freeBusyCache.set(cacheKey, {
      expiresAtMs: Date.now() + 20_000,
      ranges: generatedBlocks,
    });

    return generatedBlocks;
  } catch {
    return [];
  }
}

/**
 * Fetches full event summaries strictly for the authenticated Admin Unified Calendar.
 */
export async function fetchGoogleCalendarEvents(
  startDateISO: string,
  endDateISO: string
): Promise<GoogleCalendarEventItem[]> {
  try {
    const auth = await getValidAccessToken();
    if (!auth) return [];

    const timeMin = encodeURIComponent(
      istDateTimeToUtc(startDateISO, "00:00").toISOString()
    );
    const timeMax = encodeURIComponent(
      istDateTimeToUtc(endDateISO, "23:59").toISOString()
    );

    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
      auth.calendarId
    )}/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime&timeZone=${encodeURIComponent(
      ANCHOR_TIMEZONE
    )}`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });

    if (!res.ok) return [];

    const json = (await res.json()) as {
      items?: Array<{
        id?: string;
        summary?: string;
        htmlLink?: string;
        hangoutLink?: string;
        start?: { date?: string; dateTime?: string };
        end?: { date?: string; dateTime?: string };
      }>;
    };

    const items: GoogleCalendarEventItem[] = [];
    for (const ev of json.items ?? []) {
      if (!ev.id) continue;
      if (ev.start?.date && ev.end?.date) {
        const endExclusive = new Date(`${ev.end.date}T00:00:00Z`);
        endExclusive.setUTCDate(endExclusive.getUTCDate() - 1);
        const endInclusiveISO = `${endExclusive.getUTCFullYear()}-${String(
          endExclusive.getUTCMonth() + 1
        ).padStart(2, "0")}-${String(endExclusive.getUTCDate()).padStart(2, "0")}`;

        items.push({
          id: ev.id,
          title: ev.summary || "Busy (Google Calendar)",
          startDateISO: ev.start.date,
          endDateISO:
            endInclusiveISO >= ev.start.date ? endInclusiveISO : ev.start.date,
          isAllDay: true,
          htmlLink: ev.htmlLink,
          hangoutLink: ev.hangoutLink,
        });
      } else if (ev.start?.dateTime && ev.end?.dateTime) {
        const sDate = new Date(ev.start.dateTime);
        const eDate = new Date(ev.end.dateTime);
        items.push({
          id: ev.id,
          title: ev.summary || "Scheduled Event (Google Calendar)",
          startDateISO: formatDateISOInTimezone(sDate, ANCHOR_TIMEZONE),
          endDateISO: formatDateISOInTimezone(eDate, ANCHOR_TIMEZONE),
          startTimeIST: toIstHHMM(sDate),
          endTimeIST: toIstHHMM(eDate),
          isAllDay: false,
          htmlLink: ev.htmlLink,
          hangoutLink: ev.hangoutLink,
        });
      }
    }
    return items;
  } catch {
    return [];
  }
}

export async function createGoogleEventForBooking(params: {
  booking: Booking;
  serviceTitle: string;
}): Promise<{ googleEventId?: string; meetingUrl?: string }> {
  try {
    const auth = await getValidAccessToken();
    if (!auth) return {};

    const { booking, serviceTitle } = params;
    const isOnline =
      booking.deliveryMode === "online_video" ||
      booking.deliveryMode === "online_audio";

    const descriptionLines = [
      `Reference: ${booking.bookingReference}`,
      `Service: ${serviceTitle}`,
      `Devotee: ${booking.clientNameSnapshot}`,
      `WhatsApp: ${booking.clientPhoneSnapshot}`,
      `Email: ${booking.clientEmailSnapshot}`,
      `Mode: ${isOnline ? "Online Video Consultation" : "In-Person Session"}`,
      booking.consultationIntake?.primaryQuestions
        ? `Questions / Focus: ${booking.consultationIntake.primaryQuestions}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const canAttachMeetAndInvite = auth.mode === "oauth";

    const baseEventBody: Record<string, unknown> = {
      summary: `${booking.bookingReference} — ${booking.clientNameSnapshot} (${serviceTitle})`,
      description: descriptionLines,
      start: {
        dateTime: booking.slot.startTimeUtc,
        timeZone: ANCHOR_TIMEZONE,
      },
      end: {
        dateTime: booking.slot.endTimeUtc,
        timeZone: ANCHOR_TIMEZONE,
      },
      ...(canAttachMeetAndInvite && booking.clientEmailSnapshot
        ? { attendees: [{ email: booking.clientEmailSnapshot }] }
        : {}),
    };

    const requestConference = canAttachMeetAndInvite && isOnline;

    let res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
        auth.calendarId
      )}/events?conferenceDataVersion=${requestConference ? "1" : "0"}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          requestConference
            ? {
                ...baseEventBody,
                conferenceData: {
                  createRequest: {
                    requestId: `rd-${booking.bookingReference}-${Date.now()}`,
                    conferenceSolutionKey: { type: "hangoutsMeet" },
                  },
                },
              }
            : baseEventBody
        ),
      }
    );

    if (!res.ok && requestConference) {
      // Retry without conferenceData if Google Workspace / free account rejects hangoutsMeet request
      res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
          auth.calendarId
        )}/events`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(baseEventBody),
        }
      );
    }

    if (!res.ok) return {};
    const created = (await res.json()) as {
      id?: string;
      hangoutLink?: string;
    };

    invalidateGoogleCalendarCache();
    return {
      googleEventId: created.id,
      meetingUrl: created.hangoutLink,
    };
  } catch {
    return {};
  }
}

export async function createGoogleEventForBlockedBlock(params: {
  title: string;
  startDateISO: string;
  endDateISO: string;
  partialDayWindow?: { startTime: string; endTime: string };
  notes?: string;
}): Promise<{ googleEventId?: string }> {
  try {
    const auth = await getValidAccessToken();
    if (!auth) return {};

    let body: Record<string, unknown>;
    if (params.partialDayWindow) {
      const startUtc = istDateTimeToUtc(
        params.startDateISO,
        params.partialDayWindow.startTime
      ).toISOString();
      const endUtc = istDateTimeToUtc(
        params.endDateISO,
        params.partialDayWindow.endTime
      ).toISOString();

      body = {
        summary: params.title,
        description: params.notes || "Scheduled via Pujya Shree Raghu Dada Seva Desk",
        start: { dateTime: startUtc, timeZone: ANCHOR_TIMEZONE },
        end: { dateTime: endUtc, timeZone: ANCHOR_TIMEZONE },
      };
    } else {
      const endExclusive = new Date(`${params.endDateISO}T00:00:00Z`);
      endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
      const endExclusiveISO = `${endExclusive.getUTCFullYear()}-${String(
        endExclusive.getUTCMonth() + 1
      ).padStart(2, "0")}-${String(endExclusive.getUTCDate()).padStart(2, "0")}`;

      body = {
        summary: params.title,
        description: params.notes || "Blocked on Seva Desk Calendar",
        start: { date: params.startDateISO },
        end: { date: endExclusiveISO },
      };
    }

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
        auth.calendarId
      )}/events`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) return {};
    const created = (await res.json()) as { id?: string };
    invalidateGoogleCalendarCache();
    return { googleEventId: created.id };
  } catch {
    return {};
  }
}

export async function deleteGoogleCalendarEvent(
  googleEventId?: string | null
): Promise<void> {
  if (!googleEventId) return;
  try {
    const auth = await getValidAccessToken();
    if (!auth) return;

    await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
        auth.calendarId
      )}/events/${encodeURIComponent(googleEventId)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${auth.accessToken}` },
      }
    );
    invalidateGoogleCalendarCache();
  } catch {
    // Non-blocking cleanup
  }
}
