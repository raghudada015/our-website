"use client";

import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { StatusBar, Style } from "@capacitor/status-bar";

let nextNotificationId = 1001;

export function isCapacitorNativeApp(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function initCapacitorAdminShell(): Promise<boolean> {
  if (!isCapacitorNativeApp()) return false;

  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: "#FAF6F0" });
  } catch {
    // Ignore on platforms where StatusBar API is unavailable.
  }

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== "granted") {
      await LocalNotifications.requestPermissions();
    }
    await LocalNotifications.createChannel({
      id: "seva-desk-alerts",
      name: "Seva Desk Consultations & Inquiries",
      description:
        "Immediate alerts when a devotee books a consultation or sends an inquiry.",
      importance: 5,
      visibility: 1,
      vibration: true,
    });
  } catch {
    // Ignore permission errors gracefully.
  }

  return true;
}

export async function fireCapacitorDeskNotification(params: {
  title: string;
  body: string;
}): Promise<void> {
  if (!isCapacitorNativeApp()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch {
    // Ignore haptic unavailability.
  }

  try {
    const id = nextNotificationId;
    nextNotificationId = (nextNotificationId % 99_999) + 1;
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: params.title,
          body: params.body,
          channelId: "seva-desk-alerts",
          schedule: { at: new Date(Date.now() + 150) },
        },
      ],
    });
  } catch {
    // Ignore scheduling failure if user denied OS notification permission.
  }
}
