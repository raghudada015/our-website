"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  fireCapacitorDeskNotification,
  initCapacitorAdminShell,
  isCapacitorNativeApp,
} from "@/lib/capacitorAdminBridge";
import { formatMoney } from "@/lib/currency";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";

const SOUND_PREF_KEY = "raghudada_admin_alert_sound";
const POLL_INTERVAL_MS = 15_000;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface LiveDeskAlert {
  id: string;
  kind: "booking" | "inquiry" | "reflection";
  targetId: string;
  title: string;
  subtitle: string;
  whatsappUrl?: string | null;
  arrivedAtLabel: string;
}

function playSacredAlertChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [528, 660];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.6);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 1000);
  } catch {
    // Ignore autoplay AudioContext restrictions before user interaction.
  }
}

function formatIstNow(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());
}

function buildQuickWhatsAppLink(phone: string | undefined, text: string): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function AdminLiveAlertsBar({
  onInspectBooking,
  onInspectInquiry,
  onOpenReviewsTab,
}: {
  onInspectBooking: (bookingId: string) => void;
  onInspectInquiry: (inquiryId: string) => void;
  onOpenReviewsTab: () => void;
}) {
  const {
    bookings,
    inquiries,
    devoteeReflections,
    dataSource,
    syncAdminStateFromServer,
  } = useAppStore();

  const [alerts, setAlerts] = useState<LiveDeskAlert[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [notifPermission, setNotifPermission] = useState<
    NotificationPermission | "unsupported"
  >("unsupported");
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCapacitorNative, setIsCapacitorNative] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandaloneInstalled, setIsStandaloneInstalled] = useState(false);

  const baselineCapturedRef = useRef(false);
  const seenBookingIdsRef = useRef<Set<string>>(new Set());
  const seenInquiryIdsRef = useRef<Set<string>>(new Set());
  const seenReflectionIdsRef = useRef<Set<string>>(new Set());
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        if (window.localStorage.getItem(SOUND_PREF_KEY) === "muted") {
          setSoundEnabled(false);
        }
      } catch {
        // Ignore storage errors.
      }
      if ("Notification" in window) {
        setNotifPermission(Notification.permission);
      }
      if (isCapacitorNativeApp()) {
        setIsCapacitorNative(true);
        void initCapacitorAdminShell();
      } else if (
        window.matchMedia?.("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone
      ) {
        setIsStandaloneInstalled(true);
      }

      if ("serviceWorker" in navigator) {
        void navigator.serviceWorker
          .register("/admin-sw.js", { scope: "/admin" })
          .catch(() => undefined);
      }
    }, 0);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPromptEvent(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstallPromptEvent(null);
      setIsStandaloneInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallDeskApp = async () => {
    if (!installPromptEvent) return;
    try {
      await installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstallPromptEvent(null);
        setIsStandaloneInstalled(true);
      }
    } catch {
      // Ignore user dismissal errors.
    }
  };

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_PREF_KEY, next ? "on" : "muted");
      } catch {
        // Ignore storage errors.
      }
      if (next) playSacredAlertChime();
      return next;
    });
  };

  const handleEnableBrowserPopups = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifPermission("unsupported");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotifPermission(permission);
      if (permission === "granted") {
        if (soundEnabledRef.current) playSacredAlertChime();
        new Notification("Pujya Shree Raghu Dada — Seva Desk Active", {
          body: "You will now receive instant alerts whenever a client books a consultation or submits an inquiry.",
        });
      }
    } catch {
      // Ignore permission rejection errors.
    }
  };

  const runManualSync = useCallback(async () => {
    setIsRefreshing(true);
    await syncAdminStateFromServer();
    setLastSyncedLabel(formatIstNow());
    setIsRefreshing(false);
  }, [syncAdminStateFromServer]);

  // Background live poll every 15s + tab focus refresh
  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setLastSyncedLabel(formatIstNow());
    }, 0);

    const pollInterval = window.setInterval(() => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      void syncAdminStateFromServer().then(() => {
        setLastSyncedLabel(formatIstNow());
      });
    }, POLL_INTERVAL_MS);

    const onFocusOrVisible = () => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      void syncAdminStateFromServer().then(() => {
        setLastSyncedLabel(formatIstNow());
      });
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(pollInterval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [syncAdminStateFromServer]);

  // Detect brand-new incoming consultations, inquiries, or pending reviews
  useEffect(() => {
    if (dataSource !== "supabase") return;

    const activeConsultationIds = bookings
      .filter(
        (b) =>
          b.status === "confirmed" ||
          b.status === "rescheduled" ||
          b.status === "pending_confirmation" ||
          b.status === "pending_payment"
      )
      .map((b) => b.id);
    const activeInquiryIds = inquiries
      .filter((i) => i.status === "new")
      .map((i) => i.id);
    const pendingReflectionIds = devoteeReflections
      .filter((r) => !r.isPublished)
      .map((r) => r.id);

    if (!baselineCapturedRef.current) {
      seenBookingIdsRef.current = new Set(activeConsultationIds);
      seenInquiryIdsRef.current = new Set(activeInquiryIds);
      seenReflectionIdsRef.current = new Set(pendingReflectionIds);
      baselineCapturedRef.current = true;
      return;
    }

    const newlyArrived: LiveDeskAlert[] = [];
    const nowLabel = formatIstNow();

    for (const booking of bookings) {
      if (
        (booking.status === "confirmed" ||
          booking.status === "rescheduled" ||
          booking.status === "pending_confirmation" ||
          booking.status === "pending_payment") &&
        !seenBookingIdsRef.current.has(booking.id)
      ) {
        seenBookingIdsRef.current.add(booking.id);
        const dateLabel = formatReadableDateInTimezone(
          new Date(booking.slot.startTimeUtc),
          ANCHOR_TIMEZONE
        );
        const feeLabel = formatMoney(booking.quotedAmount);
        const statusWord =
          booking.status === "confirmed" ? "Confirmed" : "Checkout Hold / Pending";
        const msgText = `Radhe Radhe ${booking.clientNameSnapshot.split(" ")[0]} ji 🙏 We have received your ${booking.serviceTitleSnapshot} booking (${booking.bookingReference}) for ${dateLabel}.`;

        newlyArrived.push({
          id: `alert-booking-${booking.id}`,
          kind: "booking",
          targetId: booking.id,
          title: `New Consultation (${statusWord}): ${booking.clientNameSnapshot}`,
          subtitle: `${booking.serviceTitleSnapshot} • ${feeLabel} • ${dateLabel} • Ref ${booking.bookingReference}`,
          whatsappUrl: buildQuickWhatsAppLink(
            booking.clientPhoneSnapshot,
            msgText
          ),
          arrivedAtLabel: nowLabel,
        });
      }
    }

    for (const inquiry of inquiries) {
      if (
        inquiry.status === "new" &&
        !seenInquiryIdsRef.current.has(inquiry.id)
      ) {
        seenInquiryIdsRef.current.add(inquiry.id);
        const msgText = `Radhe Radhe ${inquiry.fullName.split(" ")[0]} ji 🙏 Pujya Shree Raghu Dada's Seva Desk has received your ${inquiry.serviceTitle || inquiry.intent} inquiry (${inquiry.inquiryReference}). We will connect shortly.`;

        newlyArrived.push({
          id: `alert-inquiry-${inquiry.id}`,
          kind: "inquiry",
          targetId: inquiry.id,
          title: `New Pooja / Katha Inquiry: ${inquiry.fullName}`,
          subtitle: `${inquiry.serviceTitle || inquiry.intent} • ${inquiry.city}, ${inquiry.country} • Ref ${inquiry.inquiryReference}`,
          whatsappUrl: buildQuickWhatsAppLink(inquiry.phoneWhatsApp, msgText),
          arrivedAtLabel: nowLabel,
        });
      }
    }

    for (const reflection of devoteeReflections) {
      if (
        !reflection.isPublished &&
        !seenReflectionIdsRef.current.has(reflection.id)
      ) {
        seenReflectionIdsRef.current.add(reflection.id);
        newlyArrived.push({
          id: `alert-ref-${reflection.id}`,
          kind: "reflection",
          targetId: reflection.id,
          title: `New Devotee Review Received: ${reflection.devoteeName}`,
          subtitle: `${reflection.offeringCategory} • ${reflection.city}, ${reflection.country} (${reflection.rating}★)`,
          arrivedAtLabel: nowLabel,
        });
      }
    }

    if (newlyArrived.length > 0) {
      if (soundEnabledRef.current) {
        playSacredAlertChime();
      }
      if (
        typeof window !== "undefined" &&
        isCapacitorNativeApp()
      ) {
        for (const item of newlyArrived.slice(0, 3)) {
          void fireCapacitorDeskNotification({
            title: item.title,
            body: item.subtitle,
          });
        }
      } else if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        for (const item of newlyArrived.slice(0, 3)) {
          try {
            new Notification(item.title, {
              body: item.subtitle,
              tag: item.id,
            });
          } catch {
            // Ignore browser Notification failures.
          }
        }
      }

      const scheduleTimer = window.setTimeout(() => {
        setAlerts((prev) => [...newlyArrived, ...prev].slice(0, 8));
      }, 0);
      return () => window.clearTimeout(scheduleTimer);
    }
  }, [bookings, inquiries, devoteeReflections, dataSource]);

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="mb-5 space-y-3">
      {/* Compact Live Desk Notification Control Strip */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#C59B27]/45 bg-parchment/80 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-ink">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2D6A4F] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2D6A4F]" />
          </span>
          <span className="font-semibold">Live Client Notification Monitor</span>
          <span className="text-umber">
            Auto-checks every 15s{lastSyncedLabel ? ` • Last synced: ${lastSyncedLabel} IST` : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
              soundEnabled
                ? "border-[#2D6A4F]/40 bg-[#FAF6F0] text-[#1B4332]"
                : "border-border-subtle bg-ivory text-umber"
            }`}
          >
            <span aria-hidden="true">{soundEnabled ? "🔔" : "🔕"}</span>
            <span>{soundEnabled ? "Bell Sound: On" : "Bell Sound: Muted"}</span>
          </button>

          {notifPermission !== "unsupported" ? (
            <button
              type="button"
              onClick={() => void handleEnableBrowserPopups()}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                notifPermission === "granted"
                  ? "border-[#2D6A4F]/40 bg-[#FAF6F0] text-[#1B4332]"
                  : "border-kumkum/60 bg-kumkum px-3 py-1 text-ivory hover:bg-[#611515]"
              }`}
            >
              <span>
                {notifPermission === "granted"
                  ? "Desktop Alerts: On ✓"
                  : notifPermission === "denied"
                    ? "Browser Alerts Blocked"
                    : "Enable Desktop Alerts"}
              </span>
            </button>
          ) : null}

          {isCapacitorNative ? (
            <span className="inline-flex min-h-[36px] items-center rounded-full border border-[#2D6A4F]/40 bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#1B4332]">
              Capacitor App Mode ✓
            </span>
          ) : installPromptEvent && !isStandaloneInstalled ? (
            <button
              type="button"
              onClick={() => void handleInstallDeskApp()}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C59B27] bg-kumkum px-3.5 py-1 text-[11px] font-semibold text-ivory transition-colors hover:bg-[#611515]"
            >
              <span>Install Desk App</span>
            </button>
          ) : isStandaloneInstalled ? (
            <span className="inline-flex min-h-[36px] items-center rounded-full border border-[#2D6A4F]/40 bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#1B4332]">
              Installed App ✓
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => void runManualSync()}
            disabled={isRefreshing}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-60"
          >
            {isRefreshing ? "Checking…" : "Check Now"}
          </button>
        </div>
      </div>

      {/* Real-Time Arrival Banners */}
      {alerts.map((alert) => (
        <div
          key={alert.id}
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border-2 border-[#C59B27] bg-[#FBF3DC] p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-kumkum px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ivory">
                Just Received • {alert.arrivedAtLabel} IST
              </span>
            </div>
            <p className="font-display text-lg font-semibold leading-snug text-ink">
              {alert.title}
            </p>
            <p className="text-xs text-umber">{alert.subtitle}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (alert.kind === "booking") {
                  onInspectBooking(alert.targetId);
                } else if (alert.kind === "inquiry") {
                  onInspectInquiry(alert.targetId);
                } else {
                  onOpenReviewsTab();
                }
                dismissAlert(alert.id);
              }}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full border border-kumkum bg-kumkum px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
            >
              {alert.kind === "booking"
                ? "Open Consultation →"
                : alert.kind === "inquiry"
                  ? "Open Inquiry →"
                  : "Review Testimonial →"}
            </button>

            {alert.whatsappUrl ? (
              <a
                href={alert.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#C59B27] bg-[#FAF6F0] px-4 py-1.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum"
              >
                WhatsApp Client ↗
              </a>
            ) : null}

            <button
              type="button"
              onClick={() => dismissAlert(alert.id)}
              aria-label="Dismiss notification"
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-ivory px-3 py-1.5 text-xs font-medium text-umber hover:text-ink"
            >
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
