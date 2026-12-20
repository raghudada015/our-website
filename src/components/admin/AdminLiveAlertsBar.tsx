"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  fireCapacitorDeskNotification,
  getCapacitorNotificationStatus,
  initCapacitorAdminShell,
  isCapacitorNativeApp,
  requestCapacitorNotificationPermission,
  type NativeNotificationState,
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

function detectIsIosDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  const isTouchMac =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || isTouchMac;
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
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
    }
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

/**
 * Displays a notification in iOS 16.4+ Home Screen Web Apps (which require
 * ServiceWorkerRegistration.showNotification instead of `new Notification`)
 * as well as Android/Desktop browsers. Never throws on notification display.
 */
async function showWebOrSwNotification(params: {
  title: string;
  body: string;
  tag: string;
}) {
  if (typeof window === "undefined") return;

  try {
    if ("serviceWorker" in navigator) {
      const reg =
        (await navigator.serviceWorker.getRegistration("/admin")) ||
        (await navigator.serviceWorker.ready);
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(params.title, {
          body: params.body,
          icon: "/icon.png",
          badge: "/icon.png",
          tag: params.tag,
        });
        return;
      }
    }
  } catch {
    // Fall through to window.Notification if SW showNotification is unavailable.
  }

  try {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(params.title, {
        body: params.body,
        icon: "/icon.png",
        tag: params.tag,
      });
    }
  } catch {
    // Ignore iOS Safari constructor restriction when SW is unavailable.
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

function buildQuickWhatsAppLink(
  phone: string | undefined,
  text: string
): string | null {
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
  const [nativeNotifState, setNativeNotifState] =
    useState<NativeNotificationState>("unavailable");
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCapacitorNative, setIsCapacitorNative] = useState(false);
  const [isStandaloneInstalled, setIsStandaloneInstalled] = useState(false);
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [notifOffPopupDismissed, setNotifOffPopupDismissed] = useState(false);
  const [notifSettingsHint, setNotifSettingsHint] = useState<string | null>(
    null
  );
  const [isRequestingNotif, setIsRequestingNotif] = useState(false);

  const baselineCapturedRef = useRef(false);
  const seenBookingIdsRef = useRef<Set<string>>(new Set());
  const seenInquiryIdsRef = useRef<Set<string>>(new Set());
  const seenReflectionIdsRef = useRef<Set<string>>(new Set());
  const soundEnabledRef = useRef(soundEnabled);

  const isInstalledAdminApp = isCapacitorNative || isStandaloneInstalled;

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setIsIosDevice(detectIsIosDevice());

      try {
        if (window.localStorage.getItem(SOUND_PREF_KEY) === "muted") {
          setSoundEnabled(false);
        }
      } catch {
        // Ignore storage errors.
      }

      if ("serviceWorker" in navigator) {
        void navigator.serviceWorker
          .register("/admin-sw.js", { scope: "/admin" })
          .catch(() => undefined);
      }

      if (isCapacitorNativeApp()) {
        setIsCapacitorNative(true);
        void initCapacitorAdminShell().then((permState) => {
          setNativeNotifState(permState);
        });
        return;
      }

      const standalone =
        window.matchMedia?.("(display-mode: standalone)").matches ||
        Boolean(
          (window.navigator as unknown as { standalone?: boolean }).standalone
        );

      if (standalone) {
        setIsStandaloneInstalled(true);
        // NOTE: Do NOT call Notification.requestPermission() automatically here.
        // iOS Safari strictly requires a direct button tap (`Turn On Notifications`).
        if ("Notification" in window) {
          setNotifPermission(Notification.permission);
        } else {
          setNotifPermission("unsupported");
        }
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

  const handleTurnOnNotifications = async () => {
    if (isRequestingNotif) return;
    setNotifSettingsHint(null);

    // Unlock Web Audio synchronously inside user tap so iPhone plays future chimes cleanly.
    setSoundEnabled(true);
    try {
      window.localStorage.setItem(SOUND_PREF_KEY, "on");
    } catch {
      // Ignore storage errors.
    }
    playSacredAlertChime();

    if (isCapacitorNative) {
      setIsRequestingNotif(true);
      const status = await requestCapacitorNotificationPermission();
      setNativeNotifState(status);
      setIsRequestingNotif(false);
      if (status === "granted") {
        setNotifOffPopupDismissed(false);
        return;
      }
      setNotifSettingsHint(
        "Notifications are turned OFF in your phone settings. Open Settings → Apps → Raghu Dada Seva Desk → Notifications → Allow."
      );
      return;
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifPermission("unsupported");
      if (isIosDevice) {
        setNotifSettingsHint(
          "On iPhone, real lock-screen alerts require iOS 16.4+ and installing from Safari: tap Share (↑) → Add to Home Screen, then open the Seva Desk icon."
        );
      } else {
        setNotifSettingsHint(
          "Browser push popups are unavailable on this device, so In-App Bell Sound & Live Banners have been turned ON."
        );
      }
      return;
    }

    setIsRequestingNotif(true);
    let perm: NotificationPermission = Notification.permission;
    try {
      // Support both Promise and legacy callback form safely
      perm = await Promise.resolve(Notification.requestPermission());
      setNotifPermission(perm);
    } catch {
      perm = Notification.permission;
      setNotifPermission(perm);
    } finally {
      setIsRequestingNotif(false);
    }

    if (perm === "granted") {
      void showWebOrSwNotification({
        title: "Pujya Shree Raghu Dada — Seva Desk Active",
        body: "Automatic consultation & inquiry notifications are now ON.",
        tag: "seva-desk-enabled",
      });
      setNotifOffPopupDismissed(false);
      return;
    }

    if (isIosDevice) {
      setNotifSettingsHint(
        "Notifications are OFF on this iPhone for Seva Desk. Open iPhone Settings → Notifications → Raghu Dada Seva Desk → Turn ON Allow Notifications, then return to this app."
      );
    } else {
      setNotifSettingsHint(
        "Notifications are blocked in your browser/app settings. Open your browser Site Settings or Phone App Settings → Notifications → Allow."
      );
    }
  };

  const runManualSync = useCallback(async () => {
    setIsRefreshing(true);
    await syncAdminStateFromServer();
    setLastSyncedLabel(formatIstNow());
    setIsRefreshing(false);
  }, [syncAdminStateFromServer]);

  // Installed Admin App ONLY: background automatic 15s polling + OS permission re-check on focus
  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setLastSyncedLabel(formatIstNow());
    }, 0);

    if (!isInstalledAdminApp) {
      return () => {
        window.clearTimeout(initTimer);
      };
    }

    const syncPermissionsAndState = () => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      void syncAdminStateFromServer().then(() => {
        setLastSyncedLabel(formatIstNow());
      });
      if (isCapacitorNative) {
        void getCapacitorNotificationStatus().then((status) => {
          setNativeNotifState(status);
        });
      } else if (typeof window !== "undefined" && "Notification" in window) {
        setNotifPermission(Notification.permission);
      }
    };

    const pollInterval = window.setInterval(
      syncPermissionsAndState,
      POLL_INTERVAL_MS
    );
    window.addEventListener("focus", syncPermissionsAndState);
    document.addEventListener("visibilitychange", syncPermissionsAndState);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(pollInterval);
      window.removeEventListener("focus", syncPermissionsAndState);
      document.removeEventListener("visibilitychange", syncPermissionsAndState);
    };
  }, [isInstalledAdminApp, isCapacitorNative, syncAdminStateFromServer]);

  // Detect brand-new incoming consultations, inquiries, or pending reviews (Installed Admin App ONLY)
  useEffect(() => {
    if (!isInstalledAdminApp || dataSource !== "supabase") return;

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
          booking.status === "confirmed"
            ? "Confirmed"
            : "Checkout Hold / Pending";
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
      if (isCapacitorNative) {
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
          void showWebOrSwNotification({
            title: item.title,
            body: item.subtitle,
            tag: item.id,
          });
        }
      }

      const scheduleTimer = window.setTimeout(() => {
        setAlerts((prev) => [...newlyArrived, ...prev].slice(0, 8));
      }, 0);
      return () => window.clearTimeout(scheduleTimer);
    }
  }, [
    isInstalledAdminApp,
    isCapacitorNative,
    bookings,
    inquiries,
    devoteeReflections,
    dataSource,
  ]);

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  };

  // Installed Admin App ONLY: check whether OS/App notifications are currently OFF or muted
  const isNotificationOffInInstalledApp =
    isInstalledAdminApp &&
    ((isCapacitorNative && nativeNotifState !== "granted") ||
      (!isCapacitorNative &&
        notifPermission !== "unsupported" &&
        notifPermission !== "granted") ||
      !soundEnabled);

  const showTurnOnNotificationPopup =
    isNotificationOffInInstalledApp && !notifOffPopupDismissed;

  // Normal Website Browser View (Quiet — no background notification alerts or prompts)
  if (!isInstalledAdminApp) {
    return (
      <div className="mb-5">
        <div className="flex flex-col gap-2.5 rounded-2xl border border-border-subtle bg-parchment/70 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-ink">
            <span className="font-semibold">Website Browser View</span>
            <span className="text-umber">
              {isIosDevice
                ? "For automatic iPhone alerts, open this page in Safari → Share (↑) → Add to Home Screen."
                : "Automatic live notifications activate when opened inside the installed Admin App."}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {installPromptEvent ? (
              <button
                type="button"
                onClick={() => void handleInstallDeskApp()}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C59B27] bg-kumkum px-3.5 py-1 text-[11px] font-semibold text-ivory transition-colors hover:bg-[#611515]"
              >
                <span>Install Desk App (Auto Alerts)</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => void runManualSync()}
              disabled={isRefreshing}
              className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-60"
            >
              {isRefreshing ? "Refreshing…" : "Refresh Data"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-5 space-y-3">
      {/* Turn On Notifications Popup when Installed App has notifications OFF */}
      {showTurnOnNotificationPopup ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="turn-on-notif-heading"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#0E0805]/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border-2 border-[#C59B27] bg-[#FAF6F0] p-5 text-ink shadow-xl sm:p-6">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-kumkum">
                Notifications Turned Off
              </p>
              <h2
                id="turn-on-notif-heading"
                className="font-display text-2xl font-semibold text-ink"
              >
                Turn On Admin Notifications
              </h2>
              <p className="text-sm leading-relaxed text-umber">
                Notifications or sound alerts are currently OFF for{" "}
                <strong className="text-ink">Raghu Dada Seva Desk</strong>. Tap
                below to turn them ON so every new client consultation &amp;
                inquiry alerts you immediately.
              </p>
            </div>

            {notifPermission === "denied" && !notifSettingsHint ? (
              <div
                role="status"
                className="rounded-xl border border-[#C88A2B] bg-[#F3ECE1] p-3 text-xs leading-relaxed text-ink"
              >
                {isIosDevice
                  ? "On iPhone, notifications were previously denied. Open iPhone Settings → Notifications → Raghu Dada Seva Desk → Turn ON Allow Notifications, then tap Turn On Notifications below to re-check."
                  : "Notifications were previously blocked in device Settings. Please Allow Notifications for Raghu Dada Seva Desk, then tap below to re-check."}
              </div>
            ) : null}

            {notifSettingsHint ? (
              <div
                role="status"
                className="rounded-xl border border-[#C88A2B] bg-[#F3ECE1] p-3 text-xs leading-relaxed text-ink"
              >
                {notifSettingsHint}
              </div>
            ) : null}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={isRequestingNotif}
                onClick={() => void handleTurnOnNotifications()}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515] disabled:opacity-60"
              >
                {isRequestingNotif
                  ? "Activating..."
                  : notifPermission === "denied"
                    ? "Re-check & Turn On"
                    : "Turn On Notifications"}
              </button>
              <button
                type="button"
                onClick={() => setNotifOffPopupDismissed(true)}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-parchment px-4 py-2 text-xs font-medium text-umber hover:text-ink"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Installed App Live Notification Status Bar */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#C59B27]/45 bg-parchment/80 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-ink">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2D6A4F] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2D6A4F]" />
          </span>
          <span className="font-semibold">
            {isCapacitorNative
              ? "Seva Desk App • Automatic Live Alerts"
              : "Installed Admin App • Automatic Live Alerts"}
          </span>
          <span className="text-umber">
            Checks every 15s
            {lastSyncedLabel ? ` • Last synced: ${lastSyncedLabel} IST` : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
              soundEnabled
                ? "border-[#2D6A4F]/40 bg-[#FAF6F0] text-[#1B4332]"
                : "border-kumkum/40 bg-[#FDF2EE] text-kumkum"
            }`}
          >
            <span aria-hidden="true">{soundEnabled ? "🔔" : "🔕"}</span>
            <span>{soundEnabled ? "Bell Sound: On" : "Bell Sound: Off"}</span>
          </button>

          {isNotificationOffInInstalledApp ? (
            <button
              type="button"
              onClick={() => {
                setNotifOffPopupDismissed(false);
                void handleTurnOnNotifications();
              }}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-3 py-1 text-[11px] font-semibold text-ivory transition-colors hover:bg-[#611515]"
            >
              Turn On Alerts
            </button>
          ) : (
            <span className="inline-flex min-h-[36px] items-center rounded-full border border-[#2D6A4F]/40 bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#1B4332]">
              Auto Alerts Active ✓
            </span>
          )}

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

      {/* Real-Time Arrival Banners inside Installed Admin App */}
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
