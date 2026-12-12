"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  MAX_DESK_BACKUP_BYTES,
  parseAndValidateDeskBackup,
  type DeskBackupPayload,
} from "@/lib/deskBackup";
import { ANCHOR_TIMEZONE, formatDateISOInTimezone } from "@/lib/timezone";

import type { GoogleCalendarMode } from "@/lib/types";

interface HealthChecks {
  database: "supabase" | "demo-local";
  databaseReachable?: boolean | null;
  paymentsMode: "live" | "test" | "demo";
  webhookConfigured: boolean;
  email: boolean;
  adminPasscodeCustom: boolean;
  googleCalendarMode: GoogleCalendarMode;
}

interface HealthResponse {
  ok: boolean;
  status: "healthy" | "degraded";
  timestampIST: string;
  checks: HealthChecks;
}

interface StatusCardItem {
  id: string;
  label: string;
  statusLabel: string;
  tone: "ready" | "attention" | "error" | "neutral";
  detail: string;
}

function getToneClasses(tone: StatusCardItem["tone"]): {
  badge: string;
  dot: string;
} {
  if (tone === "ready") {
    return {
      badge: "border-[#2D6A4F]/25 bg-[#2D6A4F]/10 text-[#1B4332]",
      dot: "bg-[#2D6A4F]",
    };
  }
  if (tone === "error") {
    return {
      badge: "border-kumkum/30 bg-kumkum/10 text-kumkum",
      dot: "bg-kumkum",
    };
  }
  if (tone === "neutral") {
    return {
      badge: "border-border-strong/60 bg-[#EAE2D3] text-umber",
      dot: "bg-umber",
    };
  }
  return {
    badge: "border-marigold/40 bg-marigold/15 text-[#7A5012]",
    dot: "bg-marigold",
  };
}

function formatIstTimestampLabel(date: Date): string {
  const datePart = formatDateISOInTimezone(date, ANCHOR_TIMEZONE);
  const timePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
  return `${datePart} ${timePart} IST`;
}

async function fetchHealthStatus(signal?: AbortSignal): Promise<HealthResponse> {
  const res = await fetch("/api/health", {
    method: "GET",
    cache: "no-store",
    signal,
  });
  return (await res.json()) as HealthResponse;
}

export function SystemReadinessCard() {
  const {
    dataSource,
    services,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    inquiries,
    clients,
    payments,
    kathaEvents,
    devoteeReflections,
    mediaItems,
    restoreDeskBackup,
  } = useAppStore();

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    fileName: string;
    payload: DeskBackupPayload;
    summary: { exportedAtLabel: string; counts: Record<string, number> };
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealthStatus(controller.signal)
      .then((payload) => {
        if (controller.signal.aborted) return;
        if (payload && payload.checks) {
          setHealth(payload);
          setCheckError(null);
        } else {
          setCheckError("Unexpected response from diagnostics endpoint.");
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setCheckError("Unable to reach /api/health diagnostics right now.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsChecking(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  const handleRefresh = () => {
    setIsChecking(true);
    setCheckError(null);
    fetchHealthStatus()
      .then((payload) => {
        if (payload && payload.checks) {
          setHealth(payload);
          setCheckError(null);
        } else {
          setCheckError("Unexpected response from diagnostics endpoint.");
        }
      })
      .catch(() => {
        setCheckError("Unable to reach /api/health diagnostics right now.");
      })
      .finally(() => {
        setIsChecking(false);
      });
  };

  const handleDownloadBackup = () => {
    const now = new Date();
    const dateISO = formatDateISOInTimezone(now, ANCHOR_TIMEZONE);
    const snapshot = {
      exportedAtISO: now.toISOString(),
      exportedAtIST: formatIstTimestampLabel(now),
      dataSource,
      services,
      availabilityRules,
      overrides,
      blockedRanges,
      bookings,
      inquiries,
      clients,
      payments,
      kathaEvents,
      devoteeReflections,
      mediaItems,
    };

    const json = JSON.stringify(snapshot, null, 2);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `raghudada-desk-backup-${dateISO}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setBackupNotice(
      `Exported ${bookings.length} bookings, ${inquiries.length} inquiries, ${services.length} services.`
    );
  };

  const handleTriggerRestorePicker = () => {
    setRestoreError(null);
    setRestoreSuccess(null);
    fileInputRef.current?.click();
  };

  const handleBackupFileSelected = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setRestoreError(null);
    setRestoreSuccess(null);
    setPendingRestore(null);

    if (file.size > MAX_DESK_BACKUP_BYTES) {
      setRestoreError(
        `File "${file.name}" exceeds the 2 MB limit (${(
          file.size /
          (1024 * 1024)
        ).toFixed(2)} MB).`
      );
      return;
    }

    try {
      const rawText = await file.text();
      const parsed = parseAndValidateDeskBackup(rawText);
      if (!parsed.ok) {
        setRestoreError(parsed.error);
        return;
      }

      setPendingRestore({
        fileName: file.name,
        payload: parsed.payload,
        summary: parsed.summary,
      });
    } catch {
      setRestoreError("Could not read the selected backup file.");
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    restoreDeskBackup(pendingRestore.payload);
    const restoredCounts = pendingRestore.summary.counts;
    setRestoreSuccess(
      `Restored "${pendingRestore.fileName}" (${restoredCounts.Consultations ?? 0} consultations, ${restoredCounts["Sacred Inquiries"] ?? 0} inquiries, ${restoredCounts.Services ?? 0} services).`
    );
    setPendingRestore(null);
  };

  const handleCancelRestore = () => {
    setPendingRestore(null);
    setRestoreError(null);
  };

  const checks = health?.checks;

  const statusItems: StatusCardItem[] = checks
    ? [
        {
          id: "database",
          label: "Database",
          statusLabel:
            checks.database === "supabase"
              ? checks.databaseReachable === false
                ? "Supabase Unreachable"
                : "Supabase Live"
              : "Local Demo Mode",
          tone:
            checks.database === "supabase"
              ? checks.databaseReachable === false
                ? "error"
                : "ready"
              : "attention",
          detail:
            checks.database === "supabase"
              ? checks.databaseReachable === false
                ? "Warning: Supabase credentials are set, but connection ping failed."
                : "PostgreSQL persistence active across bookings, inquiries & schedule."
              : "Using browser localStorage demo store without external database.",
        },
        {
          id: "payments",
          label: "Payments (INR/USD)",
          statusLabel:
            checks.paymentsMode === "live"
              ? "Razorpay Live"
              : checks.paymentsMode === "test"
                ? "Razorpay Test Mode"
                : "Demo Mode",
          tone:
            checks.paymentsMode === "live"
              ? "ready"
              : checks.paymentsMode === "test"
                ? "attention"
                : "neutral",
          detail:
            checks.paymentsMode === "live"
              ? "Live rzp_live_ keys active — real INR/USD checkout & holds enforced."
              : checks.paymentsMode === "test"
                ? "Razorpay sandbox (rzp_test_) active — switch to rzp_live_ keys before launch."
                : "Payment gateway keys empty — simulated checkout active without real charges.",
        },
        {
          id: "webhook",
          label: "Razorpay Webhook (payment.captured)",
          statusLabel: checks.webhookConfigured
            ? "Configured"
            : "Action Needed before Live",
          tone: checks.webhookConfigured ? "ready" : "attention",
          detail: checks.webhookConfigured
            ? "HMAC webhook signature verified for payment.captured, payment.failed & refunds."
            : "Set RAZORPAY_WEBHOOK_SECRET before live launch so mobile UPI closures still confirm.",
        },
        {
          id: "gcal",
          label: "Google Calendar Sync",
          statusLabel:
            checks.googleCalendarMode === "oauth"
              ? "OAuth + Auto Meet"
              : checks.googleCalendarMode === "service-account"
                ? "Service Account Backup"
                : "Local Schedule Only",
          tone:
            checks.googleCalendarMode === "oauth"
              ? "ready"
              : checks.googleCalendarMode === "service-account"
                ? "attention"
                : "neutral",
          detail:
            checks.googleCalendarMode === "oauth"
              ? "2-way Google Calendar sync & auto Google Meet room creation active."
              : checks.googleCalendarMode === "service-account"
                ? "Fail-safe service account sync active (connect OAuth in Calendar tab for Meet links)."
                : "Connect Google Calendar in Calendar tab to block busy slots & issue Meet rooms.",
        },
        {
          id: "email",
          label: "Transactional Email",
          statusLabel: checks.email ? "Resend Active" : "Email Skipped",
          tone: checks.email ? "ready" : "attention",
          detail: checks.email
            ? "Confirmations, reschedules & desk alerts active via Resend."
            : "Receipts & inquiry alerts skipped cleanly until RESEND_API_KEY is set.",
        },
        {
          id: "passcode",
          label: "Desk Passcode",
          statusLabel: checks.adminPasscodeCustom
            ? "Custom Secret Set"
            : "Default (1080) — Change Before Launch",
          tone: checks.adminPasscodeCustom ? "ready" : "attention",
          detail: checks.adminPasscodeCustom
            ? "Production desk passcode configured in environment."
            : "Replace default demo PIN 1080 via ADMIN_DESK_PASSCODE prior to launch.",
        },
      ]
    : [];

  const needsLaunchConfig = Boolean(
    checks &&
      (checks.database !== "supabase" ||
        checks.databaseReachable === false ||
        checks.paymentsMode !== "live" ||
        !checks.webhookConfigured ||
        !checks.email ||
        !checks.adminPasscodeCustom)
  );

  return (
    <section
      aria-labelledby="system-readiness-heading"
      className="border border-border-subtle bg-[#FAF6F0] p-5 md:p-6 space-y-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-marigold">
            OPERATIONS &amp; LAUNCH DIAGNOSTICS
          </p>
          <h2
            id="system-readiness-heading"
            className="mt-1 font-display text-xl text-ink"
          >
            System Readiness &amp; Desk Data Backup
          </h2>
          <p className="mt-1 text-xs text-umber">
            {health?.timestampIST
              ? `Last checked: ${health.timestampIST}`
              : isChecking
                ? "Checking server integration readiness..."
                : "Status diagnostics check"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isChecking}
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-parchment px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-marigold disabled:opacity-60"
          >
            {isChecking ? "Checking..." : "Refresh Check"}
          </button>

          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-medium text-ivory transition-colors hover:bg-[#611515]"
          >
            Download Desk Backup (.json)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleBackupFileSelected(e)}
            className="sr-only"
            aria-label="Choose desk backup JSON file"
          />

          <button
            type="button"
            onClick={handleTriggerRestorePicker}
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-parchment px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-marigold"
          >
            Restore Backup (.json)
          </button>
        </div>
      </div>

      {restoreError ? (
        <div
          role="alert"
          className="border border-kumkum/40 bg-kumkum/10 px-4 py-3 text-xs font-medium text-kumkum"
        >
          {restoreError}
        </div>
      ) : null}

      {restoreSuccess ? (
        <div
          role="status"
          className="border border-[#2D6A4F]/40 bg-[#2D6A4F]/10 px-4 py-3 text-xs font-medium text-[#1B4332]"
        >
          {restoreSuccess}
        </div>
      ) : null}

      {pendingRestore ? (
        <div className="space-y-3 border border-[#C88A2B] bg-[#F3ECE1] p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                Preview Validated Backup Snapshot
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink">
                File:{" "}
                <span className="font-mono">{pendingRestore.fileName}</span>
              </p>
            </div>
            <p className="text-xs text-umber">
              Backup Timestamp:{" "}
              <strong className="font-semibold text-ink">
                {pendingRestore.summary.exportedAtLabel}
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {[
              "Consultations",
              "Sacred Inquiries",
              "Services",
              "Katha Events",
              "Reflections",
              "Media Items",
            ].map((label) => (
              <div
                key={label}
                className="border border-border-subtle bg-[#FAF6F0] px-3 py-2"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-umber">
                  {label}
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold text-ink">
                  {pendingRestore.summary.counts[label] ?? 0}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleConfirmRestore}
              className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
            >
              Confirm &amp; Restore Snapshot
            </button>
            <button
              type="button"
              onClick={handleCancelRestore}
              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {checkError ? (
        <div
          role="status"
          className="border border-kumkum/30 bg-kumkum/10 px-4 py-3 text-xs text-kumkum"
        >
          {checkError}
        </div>
      ) : null}

      {checks ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {statusItems.map((item) => {
            const toneClasses = getToneClasses(item.tone);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between border border-border-subtle bg-parchment/70 p-3.5"
              >
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-umber">
                    {item.label}
                  </p>
                  <div
                    className={`mt-2 inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-medium ${toneClasses.badge}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${toneClasses.dot}`}
                    />
                    <span>{item.statusLabel}</span>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-umber">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "Database",
            "Payments (INR/USD)",
            "Razorpay Webhook (payment.captured)",
            "Google Calendar Sync",
            "Transactional Email",
            "Desk Passcode",
          ].map((label) => (
            <div
              key={label}
              className="border border-border-subtle bg-parchment/60 p-3.5"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-umber">
                {label}
              </p>
              <p className="mt-2 text-xs text-umber">Loading status...</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-3 text-xs text-umber sm:flex-row sm:items-center sm:justify-between">
        {needsLaunchConfig ? (
          <p>
            One or more production environment variables are still in demo mode —
            review <code className="font-mono text-ink">LAUNCH_CHECKLIST.md</code>{" "}
            before going live.
          </p>
        ) : checks ? (
          <p>
            All production integrations report active. Download regular JSON
            backups for offline desk records.
          </p>
        ) : (
          <p>
            Diagnostics display boolean configuration readiness only — no secret
            keys or credentials are exposed.
          </p>
        )}

        {backupNotice ? (
          <p className="font-medium text-ink">{backupNotice}</p>
        ) : null}
      </div>
    </section>
  );
}
