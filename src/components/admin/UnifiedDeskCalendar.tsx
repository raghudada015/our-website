"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  BlockReasonType,
  GoogleCalendarEventItem,
  GoogleCalendarStatus,
} from "@/lib/types";
import { WeeklyScheduleEditor } from "./WeeklyScheduleEditor";
import { AdminMutationBanner } from "./AdminMutationBanner";

interface UnifiedDeskCalendarProps {
  todayIstISO: string;
  onInspectBooking?: (bookingId: string) => void;
  onInspectInquiry?: (inquiryId: string) => void;
}

const WEEKDAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const QUICK_EVENT_PRESETS: ReadonlyArray<{
  label: string;
  reasonType: BlockReasonType;
  defaultTitle: string;
}> = [
  { label: "Mandir Seva", reasonType: "temple_utsav", defaultTitle: "Mandir Seva & Aarti" },
  {
    label: "Personal / Sadhana",
    reasonType: "personal_sadhana",
    defaultTitle: "Panditji Personal / Sadhana Time",
  },
  { label: "Travel", reasonType: "travel", defaultTitle: "Outstation Travel" },
  {
    label: "Katha Satsang",
    reasonType: "bhagwat_katha",
    defaultTitle: "Katha / Samiti Meeting",
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function getMonthRangeISO(year: number, monthIndex0: number): {
  startISO: string;
  endISO: string;
  monthLabel: string;
  cells: Array<{ dateISO: string | null; dayNum: number | null }>;
} {
  const firstDay = new Date(Date.UTC(year, monthIndex0, 1, 12, 0, 0));
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  const startWeekday = firstDay.getUTCDay();

  const startISO = `${year}-${pad2(monthIndex0 + 1)}-01`;
  const endISO = `${year}-${pad2(monthIndex0 + 1)}-${pad2(daysInMonth)}`;
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(firstDay);

  const cells: Array<{ dateISO: string | null; dayNum: number | null }> = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push({ dateISO: null, dayNum: null });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      dateISO: `${year}-${pad2(monthIndex0 + 1)}-${pad2(day)}`,
      dayNum: day,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ dateISO: null, dayNum: null });
  }

  return { startISO, endISO, monthLabel, cells };
}

function formatIstClock(utcIso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(utcIso))
    .replace(/\s+/g, " ")
    .trim();
}

export function UnifiedDeskCalendar({
  todayIstISO,
  onInspectBooking,
  onInspectInquiry,
}: UnifiedDeskCalendarProps) {
  const searchParams = useSearchParams();
  const {
    bookings,
    blockedRanges,
    // kathaEvents,
    addBlockedRange,
    removeBlockedRange,
  } = useAppStore();

  const [initialYear, initialMonth] = useMemo(() => {
    const parts = todayIstISO.split("-").map(Number);
    return [parts[0] || 2026, (parts[1] || 12) - 1] as const;
  }, [todayIstISO]);

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [selectedDateISO, setSelectedDateISO] = useState(todayIstISO);

  // Google Calendar connection state
  const [gcalStatus, setGcalStatus] = useState<GoogleCalendarStatus | null>(null);
  const [gcalEvents, setGcalEvents] = useState<GoogleCalendarEventItem[]>([]);
  const [isLoadingGcal, setIsLoadingGcal] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [copiedRedirect, setCopiedRedirect] = useState(false);
  const [showHoursModal, setShowHoursModal] = useState(false);

  // Quick Panditji Event / Time Blocker Form
  const [isBlockFormOpen, setIsBlockFormOpen] = useState(false);
  const [blockTitle, setBlockTitle] = useState("Mandir Seva & Aarti");
  const [blockReasonType, setBlockReasonType] =
    useState<BlockReasonType>("temple_utsav");
  const [blockMode, setBlockMode] = useState<"timed" | "all-day">("timed");
  const [blockStartTime, setBlockStartTime] = useState("10:00");
  const [blockEndTime, setBlockEndTime] = useState("13:00");
  const [blockEndDate, setBlockEndDate] = useState(todayIstISO);
  const [blockNotes, setBlockNotes] = useState("");
  const [blockError, setBlockError] = useState<string | null>(null);
  const [agendaBlockError, setAgendaBlockError] = useState<string | null>(null);
  const [blockFeedback, setBlockFeedback] = useState<string | null>(null);
  const [isSavingBlock, setIsSavingBlock] = useState(false);
  const [busyBlockId, setBusyBlockId] = useState<string | null>(null);

  const monthMeta = useMemo(
    () => getMonthRangeISO(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const gcalParamNotice = useMemo(() => {
    const gcalParam = searchParams.get("gcal");
    const errDetail = searchParams.get("gcal_error");
    if (gcalParam === "connected") {
      return {
        type: "success" as const,
        text: "Google Calendar connected cleanly. Busy events and new bookings now sync in both directions.",
      };
    }
    if (gcalParam === "not_configured") {
      return {
        type: "info" as const,
        text: "Add Google OAuth keys in .env.local to activate one-click Google Calendar sign-in.",
      };
    }
    if (gcalParam === "denied") {
      return {
        type: "error" as const,
        text: "Google Calendar authorization was cancelled before completing.",
      };
    }
    if (gcalParam === "error" || gcalParam === "invalid_state") {
      return {
        type: "error" as const,
        text: errDetail || "Could not finish Google Calendar authorization. Please try again.",
      };
    }
    return null;
  }, [searchParams]);

  const fetchGoogleSnapshot = useCallback(
    async (signal?: AbortSignal): Promise<{
      status: GoogleCalendarStatus | null;
      events: GoogleCalendarEventItem[];
    }> => {
      const statusRes = await fetch("/api/integrations/google-calendar/status", {
        cache: "no-store",
        signal,
      });
      if (!statusRes.ok) {
        return { status: null, events: [] };
      }
      const statusJson = (await statusRes.json()) as {
        ok?: boolean;
        status?: GoogleCalendarStatus;
      };
      if (!statusJson.ok || !statusJson.status) {
        return { status: null, events: [] };
      }

      if (!statusJson.status.connected) {
        return { status: statusJson.status, events: [] };
      }

      const evRes = await fetch(
        `/api/integrations/google-calendar/events?start=${monthMeta.startISO}&end=${monthMeta.endISO}`,
        { cache: "no-store", signal }
      );
      if (!evRes.ok) {
        return { status: statusJson.status, events: [] };
      }
      const evJson = (await evRes.json()) as {
        ok?: boolean;
        events?: GoogleCalendarEventItem[];
      };

      return {
        status: statusJson.status,
        events: evJson.ok && Array.isArray(evJson.events) ? evJson.events : [],
      };
    },
    [monthMeta.startISO, monthMeta.endISO]
  );

  const loadGoogleStatusAndEvents = useCallback(async () => {
    setIsLoadingGcal(true);
    try {
      const result = await fetchGoogleSnapshot();
      if (result.status) {
        setGcalStatus(result.status);
        setGcalEvents(result.events);
      }
    } catch {
      // Keep desk view serene in offline/demo fallback
    } finally {
      setIsLoadingGcal(false);
    }
  }, [fetchGoogleSnapshot]);

  useEffect(() => {
    const controller = new AbortController();
    fetchGoogleSnapshot(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.status) {
          setGcalStatus(result.status);
          setGcalEvents(result.events);
        }
      })
      .catch(() => {
        // Ignore abort / offline fallback cleanly
      });

    return () => {
      controller.abort();
    };
  }, [fetchGoogleSnapshot]);

  const activeConsultations = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            b.serviceKind === "consultation" &&
            b.status !== "cancelled_by_admin" &&
            b.status !== "cancelled_by_client" &&
            b.status !== "no_show"
        )
        .sort((a, b) => a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc)),
    [bookings]
  );

  // Per-date lookup helpers for the month grid
  const getDaySummary = useCallback(
    (dateISO: string) => {
      const dayConsultations = activeConsultations.filter(
        (b) =>
          formatDateISOInTimezone(
            new Date(b.slot.startTimeUtc),
            ANCHOR_TIMEZONE
          ) === dateISO
      );

      const dayBlocks = blockedRanges.filter(
        (blk) => blk.startDate <= dateISO && dateISO <= blk.endDate
      );

      const approvedCeremonyBlocks = dayBlocks.filter(
        (blk) =>
          Boolean(blk.linkedInquiryId) ||
          blk.reasonType === "bhagwat_katha"
      );

      const personalBlocks = dayBlocks.filter(
        (blk) =>
          !blk.linkedInquiryId && blk.reasonType !== "bhagwat_katha"
      );

      // const dayPublicKathas = kathaEvents.filter(
      //   (k) => k.startDateISO <= dateISO && dateISO <= k.endDateISO
      // );

      const dayGoogleEvents = gcalEvents.filter(
        (ev) => ev.startDateISO <= dateISO && dateISO <= ev.endDateISO
      );

      return {
        dayConsultations,
        approvedCeremonyBlocks,
        personalBlocks,
        // dayPublicKathas,
        dayGoogleEvents,
      };
    },
    [activeConsultations, blockedRanges, gcalEvents]
  );

  const selectedAgenda = useMemo(
    () => getDaySummary(selectedDateISO),
    [getDaySummary, selectedDateISO]
  );

  const selectedDateReadable = useMemo(() => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selectedDateISO);
    if (!match) return selectedDateISO;
    const mid = new Date(
      Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 6, 30)
    );
    return formatReadableDateInTimezone(mid, ANCHOR_TIMEZONE);
  }, [selectedDateISO]);

  const handleSelectDate = (dateISO: string) => {
    setSelectedDateISO(dateISO);
    setBlockEndDate(dateISO);
    setBlockError(null);
    setBlockFeedback(null);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleAddPanditBlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingBlock) return;
    setBlockError(null);
    setAgendaBlockError(null);
    setBlockFeedback(null);

    const trimmedTitle = blockTitle.trim();
    if (trimmedTitle.length < 2) {
      setBlockError("Please enter a short event or block title.");
      return;
    }

    const effectiveEndDate =
      blockMode === "all-day" ? blockEndDate : selectedDateISO;
    if (effectiveEndDate < selectedDateISO) {
      setBlockError("End date must be on or after start date.");
      return;
    }

    if (blockMode === "timed") {
      if (!blockStartTime || !blockEndTime || blockEndTime <= blockStartTime) {
        setBlockError("End time must be later than start time.");
        return;
      }
    }

    setIsSavingBlock(true);
    const result = await addBlockedRange({
      title: trimmedTitle,
      reasonType: blockReasonType,
      startDate: selectedDateISO,
      endDate: effectiveEndDate,
      anchorTimezone: ANCHOR_TIMEZONE,
      affectedServiceKinds: "all",
      partialDayWindow:
        blockMode === "timed"
          ? { startTime: blockStartTime, endTime: blockEndTime }
          : undefined,
      isPublicOnCalendar: false,
      notes: blockNotes.trim() || undefined,
    });
    setIsSavingBlock(false);

    if (!result.ok) {
      setBlockError(
        result.error ?? "Unable to save calendar block to Supabase."
      );
      return;
    }

    setBlockNotes("");
    setIsBlockFormOpen(false);
    setBlockFeedback(
      blockMode === "timed"
        ? `Blocked ${blockStartTime}–${blockEndTime} IST on ${selectedDateISO}. Consultation bookings during this window are paused.`
        : `Blocked ${selectedDateISO}${
            effectiveEndDate !== selectedDateISO ? ` to ${effectiveEndDate}` : ""
          } on calendar.`
    );

    if (gcalStatus?.connected) {
      window.setTimeout(() => {
        void loadGoogleStatusAndEvents();
      }, 900);
    }
  };

  const handleRemoveAgendaBlock = async (
    blockId: string,
    blockTitleLabel: string,
    prefix: string
  ) => {
    setAgendaBlockError(null);
    setBlockFeedback(null);
    setBusyBlockId(blockId);
    const result = await removeBlockedRange(blockId);
    setBusyBlockId(null);
    if (!result.ok) {
      setAgendaBlockError(
        result.error ?? `Unable to update "${blockTitleLabel}" in Supabase.`
      );
      return;
    }
    setBlockFeedback(`${prefix} "${blockTitleLabel}".`);
  };

  const handleDisconnectGoogle = async () => {
    try {
      await fetch("/api/integrations/google-calendar/status", {
        method: "DELETE",
      });
      await loadGoogleStatusAndEvents();
    } catch {
      // Ignore network hiccup
    }
  };

  return (
    <section
      aria-labelledby="unified-calendar-heading"
      className="no-print space-y-5 rounded-2xl border border-border-subtle bg-[#FAF6F0] p-5 md:p-6"
    >
      {/* Top Bar: Unified Calendar Title + Google Calendar Sync Status */}
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
            UNIFIED DESK SCHEDULE • SINGLE CALENDAR VIEW
          </p>
          <h2
            id="unified-calendar-heading"
            className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl"
          >
            Consultations, Approved Kathas &amp; Panditji Event Calendar
          </h2>
          <p className="mt-0.5 text-xs text-umber">
            Paid Astrology/Vastu slots auto-appear here. Katha &amp; Pooja
            inquiries only block the calendar once Panditji approves them.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowHoursModal(true)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border-strong bg-parchment px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
          >
            Default IST Hours
          </button>

          {gcalStatus?.connected ? (
            <>
              <span className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2D6A4F]/35 bg-[#2D6A4F]/10 px-3.5 py-2 text-xs font-semibold text-[#1B4332]">
                <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />
                <span>
                  {gcalStatus.activeMode === "service-account"
                    ? "Service Account Active"
                    : "Google Connected"}
                  {gcalStatus.accountEmail
                    ? ` (${gcalStatus.accountEmail})`
                    : ""}
                </span>
              </span>
              <button
                type="button"
                disabled={isLoadingGcal}
                onClick={() => void loadGoogleStatusAndEvents()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-60"
              >
                {isLoadingGcal ? "Syncing..." : "Sync Now"}
              </button>
              {gcalStatus.activeMode === "oauth" ? (
                <button
                  type="button"
                  onClick={() => void handleDisconnectGoogle()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-kumkum/35 bg-ivory px-3.5 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum"
                >
                  Disconnect
                </button>
              ) : null}
            </>
          ) : gcalStatus?.configured ? (
            <a
              href="/api/integrations/google-calendar/connect"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
            >
              Connect Google Calendar →
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowSetupGuide((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-marigold bg-parchment px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-marigold/15"
            >
              {showSetupGuide
                ? "Hide Google Setup Links"
                : "Connect Google Calendar (Setup Links)"}
            </button>
          )}
        </div>
      </div>

      {/* OAuth Reconnect Alert Banner (e.g., after Gmail password change or revoked grant) */}
      {gcalStatus?.status === "needs_reconnect" ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#C88A2B] bg-[#F3ECE1] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-kumkum">
              Google Calendar Reconnect Needed
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink">
              Google Calendar OAuth permission expired or was revoked (for
              example, after a password change).{" "}
              {gcalStatus.activeMode === "service-account"
                ? "Your Service Account fail-safe is still syncing busy slots automatically; reconnect OAuth to restore automatic Google Meet links."
                : "Reconnect now to restore live Google Calendar sync and automatic Google Meet links."}
            </p>
          </div>
          <a
            href="/api/integrations/google-calendar/connect"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
          >
            Reconnect Google Calendar →
          </a>
        </div>
      ) : null}

      {/* OAuth callback banner */}
      {gcalParamNotice ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            gcalParamNotice.type === "success"
              ? "border-[#2D6A4F]/40 bg-[#2D6A4F]/10 text-[#1B4332]"
              : gcalParamNotice.type === "error"
                ? "border-kumkum/40 bg-kumkum/10 text-kumkum"
                : "border-marigold bg-parchment text-ink"
          }`}
        >
          {gcalParamNotice.text}
        </div>
      ) : null}

      {/* Security Reminder for Primary Account (raghudada015@gmail.com) */}
      <div className="rounded-xl border border-border-subtle bg-parchment/60 px-4 py-2.5 text-xs leading-relaxed text-umber">
        <strong className="font-semibold text-ink">
          Calendar Account (raghudada015@gmail.com):
        </strong>{" "}
        After connecting Google OAuth for live slot &amp; event sync, advise
        Dada to update his personal Google/Apple account password so his primary
        account remains protected.
      </div>

      {/* Google OAuth Credentials / Console Links Helper */}
      {showSetupGuide && !gcalStatus?.connected ? (
        <div className="space-y-3 rounded-xl border border-marigold bg-[#F3ECE1] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-kumkum">
            Google Calendar 2-Way Sync — Required Links &amp; Keys
          </p>
          <p className="text-xs leading-relaxed text-umber">
            Add <code className="font-mono text-ink">GOOGLE_OAUTH_CLIENT_ID</code>{" "}
            and{" "}
            <code className="font-mono text-ink">
              GOOGLE_OAUTH_CLIENT_SECRET
            </code>{" "}
            into <code className="font-mono text-ink">.env.local</code> using these
            Google Cloud links, then restart your server:
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <a
              href="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-between rounded-lg border border-border-strong bg-ivory px-3.5 py-2 text-xs font-semibold text-ink hover:border-kumkum hover:text-kumkum"
            >
              <span>1. Enable Calendar API</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://console.cloud.google.com/apis/credentials/consent"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-between rounded-lg border border-border-strong bg-ivory px-3.5 py-2 text-xs font-semibold text-ink hover:border-kumkum hover:text-kumkum"
            >
              <span>2. OAuth Consent Screen</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://console.cloud.google.com/apis/credentials"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-between rounded-lg border border-border-strong bg-ivory px-3.5 py-2 text-xs font-semibold text-ink hover:border-kumkum hover:text-kumkum"
            >
              <span>3. Create OAuth Client ID</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-ivory px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-umber">
                Authorized Redirect URI (paste into Google Cloud OAuth Client)
              </p>
              <code className="block truncate font-mono text-xs text-kumkum">
                {gcalStatus?.redirectUri ||
                  "http://localhost:3000/api/integrations/google-calendar/callback"}
              </code>
            </div>
            <button
              type="button"
              onClick={() => {
                const uri =
                  gcalStatus?.redirectUri ||
                  `${window.location.origin}/api/integrations/google-calendar/callback`;
                void navigator.clipboard.writeText(uri).then(() => {
                  setCopiedRedirect(true);
                  window.setTimeout(() => setCopiedRedirect(false), 2000);
                });
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-border-strong bg-parchment px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
            >
              {copiedRedirect ? "Copied ✓" : "Copy Redirect URI"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-umber">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-kumkum" />
          Paid Consultation
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-marigold" />
          Approved Katha / Pooja
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-umber" />
          Panditji Blocked Event
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2D6A4F]" />
          Google Calendar Sync
        </span>
      </div>

      {/* Main Split: Calendar Grid + Day Agenda & Quick Block */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Month Calendar Grid */}
        <div className="rounded-xl border border-border-subtle bg-parchment/45 p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <h3 className="font-display text-lg font-semibold text-ink">
              {monthMeta.monthLabel}
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-strong bg-ivory px-3 text-xs font-semibold text-ink hover:border-marigold"
              >
                ‹ Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewYear(initialYear);
                  setViewMonth(initialMonth);
                  handleSelectDate(todayIstISO);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-strong bg-ivory px-3 text-xs font-semibold text-kumkum hover:border-marigold"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-strong bg-ivory px-3 text-xs font-semibold text-ink hover:border-marigold"
              >
                Next ›
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-umber">
            {WEEKDAY_HEADERS.map((day) => (
              <div key={day} className="py-1.5">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {monthMeta.cells.map((cell, index) => {
              if (!cell.dateISO || !cell.dayNum) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-[60px] rounded-lg bg-parchment/25 sm:min-h-[68px]"
                  />
                );
              }

              const dateISO = cell.dateISO;
              const isSelected = dateISO === selectedDateISO;
              const isToday = dateISO === todayIstISO;
              const summary = getDaySummary(dateISO);
              const consultCount = summary.dayConsultations.length;
              const hasCeremony = summary.approvedCeremonyBlocks.length > 0;
              // summary.dayPublicKathas.length > 0
              const hasPersonalBlock = summary.personalBlocks.length > 0;
              const hasGoogle = summary.dayGoogleEvents.length > 0;

              return (
                <button
                  key={dateISO}
                  type="button"
                  onClick={() => handleSelectDate(dateISO)}
                  className={`flex min-h-[60px] flex-col items-start justify-between rounded-lg border p-1.5 text-left transition-colors sm:min-h-[68px] sm:p-2 ${
                    isSelected
                      ? "border-kumkum bg-ivory"
                      : isToday
                        ? "border-marigold bg-parchment/85 hover:border-kumkum/60"
                        : "border-border-subtle bg-ivory/80 hover:border-marigold"
                  }`}
                >
                  <span
                    className={`text-xs font-semibold ${
                      isSelected
                        ? "text-kumkum"
                        : isToday
                          ? "text-marigold"
                          : "text-ink"
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  <div className="flex w-full flex-wrap items-center gap-1 pt-1">
                    {consultCount > 0 ? (
                      <span
                        title={`${consultCount} Consultation(s)`}
                        className="inline-flex items-center rounded bg-kumkum px-1.5 py-0.5 text-[10px] font-semibold leading-none text-ivory"
                      >
                        {consultCount}C
                      </span>
                    ) : null}
                    {hasCeremony ? (
                      <span
                        title="Approved Katha / Pooja"
                        className="h-2 w-2 rounded-full bg-marigold"
                      />
                    ) : null}
                    {hasPersonalBlock ? (
                      <span
                        title="Panditji Blocked Time"
                        className="h-2 w-2 rounded-full bg-umber"
                      />
                    ) : null}
                    {hasGoogle ? (
                      <span
                        title="Google Calendar Event"
                        className="h-2 w-2 rounded-full bg-[#2D6A4F]"
                      />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Day Agenda + Panditji Quick Block Time / Event */}
        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-border-subtle bg-parchment/60 p-4 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-col gap-2 border-b border-border-subtle pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-marigold">
                  Selected Date Agenda (IST)
                </p>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {selectedDateReadable}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsBlockFormOpen((prev) => !prev);
                  setBlockError(null);
                  setBlockFeedback(null);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-kumkum bg-kumkum px-3.5 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
              >
                {isBlockFormOpen
                  ? "Close Event Form"
                  : "+ Block Time / Add Event"}
              </button>
            </div>

            <AdminMutationBanner
              successMessage={blockFeedback}
              errorMessage={agendaBlockError}
              onDismissSuccess={() => setBlockFeedback(null)}
              onDismissError={() => setAgendaBlockError(null)}
            />

            {/* Inline Quick Block / Event Form for Panditji */}
            {isBlockFormOpen ? (
              <form
                onSubmit={(e) => void handleAddPanditBlock(e)}
                className="space-y-3 rounded-xl border border-marigold bg-ivory p-3.5"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-kumkum">
                  Panditji Quick Block (Hides `/book` Slots Automatically)
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_EVENT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setBlockTitle(preset.defaultTitle);
                        setBlockReasonType(preset.reasonType);
                      }}
                      className="min-h-[36px] rounded-full border border-border-subtle bg-parchment px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-marigold"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="quick-block-title"
                    className="block text-xs font-semibold text-ink"
                  >
                    Event / Block Title
                  </label>
                  <input
                    id="quick-block-title"
                    type="text"
                    value={blockTitle}
                    onChange={(e) => setBlockTitle(e.target.value)}
                    placeholder="e.g., Temple Seva or Travel to Dwarka"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={blockMode === "timed"}
                    onClick={() => setBlockMode("timed")}
                    className={`min-h-[44px] rounded-lg border px-3 text-xs font-semibold ${
                      blockMode === "timed"
                        ? "border-kumkum bg-kumkum text-ivory"
                        : "border-border-strong bg-parchment/60 text-ink"
                    }`}
                  >
                    Specific IST Hours
                  </button>
                  <button
                    type="button"
                    aria-pressed={blockMode === "all-day"}
                    onClick={() => setBlockMode("all-day")}
                    className={`min-h-[44px] rounded-lg border px-3 text-xs font-semibold ${
                      blockMode === "all-day"
                        ? "border-kumkum bg-kumkum text-ivory"
                        : "border-border-strong bg-parchment/60 text-ink"
                    }`}
                  >
                    Full Day / Multi-Day
                  </button>
                </div>

                {blockMode === "timed" ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="quick-block-start-time"
                        className="block text-xs font-semibold text-ink"
                      >
                        From (IST)
                      </label>
                      <input
                        id="quick-block-start-time"
                        type="time"
                        value={blockStartTime}
                        onChange={(e) => setBlockStartTime(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="quick-block-end-time"
                        className="block text-xs font-semibold text-ink"
                      >
                        Until (IST)
                      </label>
                      <input
                        id="quick-block-end-time"
                        type="time"
                        value={blockEndTime}
                        onChange={(e) => setBlockEndTime(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="quick-block-end-date"
                      className="block text-xs font-semibold text-ink"
                    >
                      Through Date (Inclusive)
                    </label>
                    <input
                      id="quick-block-end-date"
                      type="date"
                      min={selectedDateISO}
                      value={blockEndDate}
                      onChange={(e) => setBlockEndDate(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="quick-block-notes"
                    className="block text-xs font-semibold text-ink"
                  >
                    Optional Note
                  </label>
                  <input
                    id="quick-block-notes"
                    type="text"
                    value={blockNotes}
                    onChange={(e) => setBlockNotes(e.target.value)}
                    placeholder="Private desk note..."
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-border-strong bg-ivory px-3 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                  />
                </div>

                {blockError ? (
                  <p className="text-xs font-medium text-kumkum">{blockError}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={isSavingBlock}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingBlock
                    ? "Saving to Live Site..."
                    : "Save & Block on Calendar ✓"}
                </button>
              </form>
            ) : null}

            {/* Selected Day Unified Agenda List */}
            <div className="space-y-2.5">
              {selectedAgenda.dayConsultations.length === 0 &&
              selectedAgenda.approvedCeremonyBlocks.length === 0 &&
              selectedAgenda.personalBlocks.length === 0 &&
              selectedAgenda.dayGoogleEvents.length === 0 ? (
                <div className="rounded-xl border border-border-subtle bg-ivory px-4 py-5 text-center text-xs text-umber">
                  No consultations, approved Kathas, or blocks scheduled on{" "}
                  <strong className="font-semibold text-ink">
                    {selectedDateISO}
                  </strong>
                  . Public consultation slots follow Default IST Hours.
                </div>
              ) : (
                <>
                  {/* 1. Consultations */}
                  {selectedAgenda.dayConsultations.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-xl border border-kumkum/35 bg-ivory p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-kumkum px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ivory">
                            Consultation • {formatIstClock(booking.slot.startTimeUtc)} IST
                          </span>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            {booking.clientNameSnapshot}
                          </p>
                          <p className="text-xs text-umber">
                            {booking.bookingReference} •{" "}
                            {booking.serviceTitleSnapshot}
                          </p>
                        </div>
                        {onInspectBooking ? (
                          <button
                            type="button"
                            onClick={() => onInspectBooking(booking.id)}
                            className="inline-flex min-h-[38px] shrink-0 items-center rounded-lg border border-border-strong bg-parchment px-2.5 text-xs font-semibold text-ink hover:border-kumkum"
                          >
                            Inspect
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}

                  {/* 2. Approved Kathas & Poojas */}
                  {selectedAgenda.approvedCeremonyBlocks.map((blk) => (
                    <div
                      key={blk.id}
                      className="rounded-xl border border-marigold bg-ivory p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block rounded-full border border-marigold/50 bg-parchment px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-kumkum">
                            Approved Katha / Pooja •{" "}
                            {blk.partialDayWindow
                              ? `${blk.partialDayWindow.startTime}–${blk.partialDayWindow.endTime} IST`
                              : `${blk.startDate} to ${blk.endDate}`}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            {blk.title}
                          </p>
                          {blk.notes ? (
                            <p className="text-xs text-umber">{blk.notes}</p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {blk.linkedInquiryId && onInspectInquiry ? (
                            <button
                              type="button"
                              onClick={() =>
                                onInspectInquiry(blk.linkedInquiryId!)
                              }
                              className="inline-flex min-h-[38px] items-center rounded-lg border border-border-strong bg-parchment px-2.5 text-xs font-semibold text-ink hover:border-kumkum"
                            >
                              Inquiry
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              void handleRemoveAgendaBlock(
                                blk.id,
                                blk.title,
                                "Unlocked date block"
                              )
                            }
                            disabled={busyBlockId === blk.id}
                            className="inline-flex min-h-[38px] items-center rounded-lg border border-kumkum/35 bg-ivory px-2.5 text-xs font-semibold text-kumkum hover:border-kumkum disabled:opacity-50"
                          >
                            {busyBlockId === blk.id ? "..." : "Unlock"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* 4. Panditji Personal / Event Blocks */}
                  {selectedAgenda.personalBlocks.map((blk) => (
                    <div
                      key={blk.id}
                      className="rounded-xl border border-umber/35 bg-ivory p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-umber/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink">
                            Panditji Block •{" "}
                            {blk.partialDayWindow
                              ? `${blk.partialDayWindow.startTime}–${blk.partialDayWindow.endTime} IST`
                              : blk.startDate === blk.endDate
                                ? "All Day IST"
                                : `${blk.startDate} to ${blk.endDate}`}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            {blk.title}
                          </p>
                          {blk.notes ? (
                            <p className="text-xs text-umber">{blk.notes}</p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleRemoveAgendaBlock(
                              blk.id,
                              blk.title,
                              "Removed block"
                            )
                          }
                          disabled={busyBlockId === blk.id}
                          className="inline-flex min-h-[38px] shrink-0 items-center rounded-lg border border-kumkum/35 bg-ivory px-2.5 text-xs font-semibold text-kumkum hover:border-kumkum disabled:opacity-50"
                        >
                          {busyBlockId === blk.id ? "..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* 5. Google Calendar Live Events */}
                  {selectedAgenda.dayGoogleEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-xl border border-[#2D6A4F]/35 bg-[#2D6A4F]/5 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-[#2D6A4F]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#1B4332]">
                            Google Calendar •{" "}
                            {ev.isAllDay
                              ? "All Day"
                              : `${ev.startTimeIST}–${ev.endTimeIST} IST`}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            {ev.title}
                          </p>
                        </div>
                        {ev.htmlLink ? (
                          <a
                            href={ev.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] shrink-0 items-center rounded-lg border border-[#2D6A4F]/35 bg-ivory px-2.5 text-xs font-semibold text-[#1B4332] hover:border-[#2D6A4F]"
                          >
                            Open ↗
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Default Daily IST Consultation Hours */}
      {showHoursModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="default-ist-hours-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close Default IST Hours modal"
            onClick={() => setShowHoursModal(false)}
            className="fixed inset-0 bg-ink/45"
          />
          <div className="relative z-10 max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border-subtle bg-ivory p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <div>
                <h3
                  id="default-ist-hours-modal-title"
                  className="font-display text-xl font-semibold text-ink"
                >
                  Default Daily IST Consultation Hours
                </h3>
                <p className="text-xs text-umber">
                  These base hours ensure /book only offers daytime/evening
                  slots when Google Calendar has no events.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHoursModal(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-parchment px-4 text-xs font-semibold text-ink hover:border-marigold"
              >
                Done
              </button>
            </div>
            <WeeklyScheduleEditor />
          </div>
        </div>
      ) : null}
    </section>
  );
}
