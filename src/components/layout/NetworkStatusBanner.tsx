"use client";

import { useSyncExternalStore } from "react";

function subscribeToNetworkStatus(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getClientNetworkStatus(): boolean {
  if (typeof navigator === "undefined") {
    return true;
  }
  return navigator.onLine;
}

function getServerNetworkStatus(): boolean {
  return true;
}

export function NetworkStatusBanner() {
  const isOnline = useSyncExternalStore(
    subscribeToNetworkStatus,
    getClientNetworkStatus,
    getServerNetworkStatus
  );

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print border-b border-[#C88A2B] bg-[#F3ECE1] px-4 py-2 text-center text-xs text-ink"
    >
      You appear to be offline. Saved schedule details remain visible, and live
      slot booking or lookup will resume automatically once connected.
    </div>
  );
}
