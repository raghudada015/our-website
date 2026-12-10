"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { detectDefaultCurrency } from "@/lib/currency";
import {
  ANCHOR_TIMEZONE,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "@/lib/timezone";
import type { CurrencyCode, IanaTimezone } from "@/lib/types";

export type DisplayCurrency = Extract<CurrencyCode, "INR" | "USD" | "GBP">;

interface PreferencesSnapshot {
  timezone: IanaTimezone;
  timeZone: IanaTimezone;
  detectedTimezone: IanaTimezone;
  timezoneShort: string;
  currency: DisplayCurrency;
  isIndiaVisitor: boolean;
  isHydrated: boolean;
  clientSessionTimestamp: number | null;
}

interface PreferencesContextValue extends PreferencesSnapshot {
  setCurrency: (currency: DisplayCurrency) => void;
  setTimezone: (timezone: IanaTimezone) => void;
  setTimeZone: (timezone: IanaTimezone) => void;
}

const CURRENCY_STORAGE_KEY = "raghudada_currency";
const LEGACY_CURRENCY_STORAGE_KEY = "raghudada.pref.currency";
const TIMEZONE_STORAGE_KEY = "raghudada.pref.timezone";

const SERVER_SNAPSHOT: PreferencesSnapshot = {
  timezone: ANCHOR_TIMEZONE,
  timeZone: ANCHOR_TIMEZONE,
  detectedTimezone: ANCHOR_TIMEZONE,
  timezoneShort: "IST",
  currency: "INR",
  isIndiaVisitor: true,
  isHydrated: false,
  clientSessionTimestamp: null,
};

let cachedClientSnapshot: PreferencesSnapshot | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  cachedClientSnapshot = null;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined") {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === CURRENCY_STORAGE_KEY ||
        event.key === LEGACY_CURRENCY_STORAGE_KEY ||
        event.key === TIMEZONE_STORAGE_KEY
      ) {
        notifyListeners();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return () => {
    listeners.delete(listener);
  };
}

function detectBrowserTimezone(): IanaTimezone {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolved || ANCHOR_TIMEZONE;
  } catch {
    return ANCHOR_TIMEZONE;
  }
}

function readStoredCurrency(): DisplayCurrency | null {
  try {
    const primary = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (primary === "INR" || primary === "USD" || primary === "GBP") {
      return primary;
    }
    const legacy = window.localStorage.getItem(LEGACY_CURRENCY_STORAGE_KEY);
    return legacy === "INR" || legacy === "USD" || legacy === "GBP"
      ? legacy
      : null;
  } catch {
    return null;
  }
}

function readStoredTimezone(): IanaTimezone | null {
  try {
    const raw = window.localStorage.getItem(TIMEZONE_STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

function getClientSnapshot(): PreferencesSnapshot {
  if (cachedClientSnapshot) {
    return cachedClientSnapshot;
  }

  const detectedTz = detectBrowserTimezone();
  const timezone = readStoredTimezone() ?? detectedTz;
  const isIndia = isIndiaTimezone(timezone);
  const currency =
    readStoredCurrency() ??
    (timezone !== detectedTz
      ? isIndia
        ? "INR"
        : "USD"
      : detectDefaultCurrency());

  cachedClientSnapshot = {
    timezone,
    timeZone: timezone,
    detectedTimezone: detectedTz,
    timezoneShort: getTimezoneShortCode(timezone),
    currency,
    isIndiaVisitor: isIndia,
    isHydrated: true,
    clientSessionTimestamp: Date.now(),
  };

  return cachedClientSnapshot;
}

function getServerSnapshot(): PreferencesSnapshot {
  return SERVER_SNAPSHOT;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const setCurrency = useCallback((nextCurrency: DisplayCurrency) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency);
        window.localStorage.setItem(LEGACY_CURRENCY_STORAGE_KEY, nextCurrency);
      } catch {
        // Ignore storage restrictions in private browsing modes.
      }
    }
    notifyListeners();
  }, []);

  const setTimezone = useCallback((nextTimezone: IanaTimezone) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(TIMEZONE_STORAGE_KEY, nextTimezone);
      } catch {
        // Ignore storage restrictions in private browsing modes.
      }
    }
    notifyListeners();
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      ...snapshot,
      setCurrency,
      setTimezone,
      setTimeZone: setTimezone,
    }),
    [snapshot, setCurrency, setTimezone]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
