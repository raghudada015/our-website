"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { ACHARYA_PROFILE } from "@/lib/mockData";

interface AdminAccessGateProps {
  children: (controls: { onLock: () => void }) => ReactNode;
}

type AuthGateStatus = "checking" | "locked" | "unlocked";

export function AdminAccessGate({ children }: AdminAccessGateProps) {
  const { syncAdminStateFromServer } = useAppStore();

  const [authStatus, setAuthStatus] = useState<AuthGateStatus>("checking");
  const [customPasscode, setCustomPasscode] = useState(true);
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for an existing valid HttpOnly admin session cookie on mount
  useEffect(() => {
    let cancelled = false;

    async function checkExistingSession() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const json = res.ok
          ? ((await res.json()) as {
              ok?: boolean;
              authenticated?: boolean;
              customPasscode?: boolean;
            })
          : null;

        if (cancelled) return;

        if (typeof json?.customPasscode === "boolean") {
          setCustomPasscode(json.customPasscode);
        }

        if (json?.ok && json.authenticated) {
          await syncAdminStateFromServer();
          if (!cancelled) {
            setAuthStatus("unlocked");
          }
          return;
        }
      } catch {
        // Fall back to locked prompt cleanly
      }

      if (!cancelled) {
        setAuthStatus("locked");
      }
    }

    void checkExistingSession();

    return () => {
      cancelled = true;
    };
  }, [syncAdminStateFromServer]);

  const handleLock = useCallback(() => {
    setAuthStatus("locked");
    setPin("");
    setError(null);
  }, []);

  const handleUnlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pin.trim()) {
      setError("Please enter the Desk Access PIN.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: pin.trim() }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        authenticated?: boolean;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.authenticated) {
        setError(json.error || "Incorrect Desk PIN. Please try again.");
        setIsSubmitting(false);
        return;
      }

      await syncAdminStateFromServer();
      setPin("");
      setError(null);
      setIsSubmitting(false);
      setAuthStatus("unlocked");
    } catch {
      setError("Unable to reach authentication service. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (authStatus === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
        <div className="rounded-2xl border border-border-subtle bg-parchment px-8 py-6 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            Verifying Desk Session…
          </p>
        </div>
      </main>
    );
  }

  if (authStatus === "unlocked") {
    return <>{children({ onLock: handleLock })}</>;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-parchment p-6 sm:p-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            {ACHARYA_PROFILE.salutation}
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Pujya Shree Raghu Dada • Desk Portal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-umber">
            Authorized Seva Desk access for managing consultations, Pooja &amp;
            Katha inquiries, and IST availability blocks.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-desk-pin"
              className="block text-sm font-semibold text-ink"
            >
              Desk Access PIN
            </label>
            <input
              id="admin-desk-pin"
              type="password"
              inputMode={customPasscode ? "text" : "numeric"}
              autoComplete="one-time-code"
              placeholder={
                customPasscode ? "Enter Authorized Passcode" : "Enter Desk PIN"
              }
              value={pin}
              onChange={(event) => {
                setPin(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              className={`mt-1.5 min-h-[48px] w-full rounded-xl border bg-ivory px-4 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none ${
                error ? "border-kumkum" : "border-border-strong"
              }`}
            />
            {!customPasscode ? (
              <p className="mt-1.5 text-xs text-umber">Demo Desk PIN: 1080</p>
            ) : null}
            {error ? (
              <p className="mt-1.5 text-xs font-medium text-kumkum">{error}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-wait disabled:opacity-80"
          >
            {isSubmitting ? "Unlocking Portal…" : "Unlock Desk Portal"}
          </button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-4 text-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-sm font-medium text-umber transition-colors hover:text-kumkum"
          >
            <span aria-hidden="true">←</span>
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
