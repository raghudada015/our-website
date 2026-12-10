"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  buildDocumentHandoffWhatsAppUrl,
  getSessionPrepItems,
  isVastuCategory,
  type PrepCategory,
} from "@/lib/sessionPrep";

export interface SessionPrepCardProps {
  bookingRef: string;
  devoteeName: string;
  serviceTitle: string;
  category: PrepCategory;
  dateISO: string;
  startTimeIST: string;
}

const prepListeners = new Set<() => void>();

function subscribePrep(listener: () => void): () => void {
  prepListeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith("raghudada_prep_")) {
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      prepListeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    prepListeners.delete(listener);
  };
}

function readPrepRaw(storageKey: string): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

export function SessionPrepCard({
  bookingRef,
  devoteeName,
  serviceTitle,
  category,
  dateISO,
  startTimeIST,
}: SessionPrepCardProps) {
  const storageKey = `raghudada_prep_${bookingRef}`;

  const checkedIdsJson = useSyncExternalStore(
    subscribePrep,
    () => readPrepRaw(storageKey),
    () => "[]"
  );

  const checkedIds = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(checkedIdsJson);
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === "string")
        : [];
    } catch {
      return [];
    }
  }, [checkedIdsJson]);

  const items = useMemo(() => getSessionPrepItems(category), [category]);
  const isVastu = isVastuCategory(category);

  const toggleItem = useCallback(
    (itemId: string) => {
      const nextIds = checkedIds.includes(itemId)
        ? checkedIds.filter((id) => id !== itemId)
        : [...checkedIds, itemId];

      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(nextIds));
        } catch {
          // Ignore storage quota errors in restricted browsing modes.
        }
      }
      prepListeners.forEach((listener) => listener());
    },
    [checkedIds, storageKey]
  );

  const whatsappUrl = useMemo(
    () =>
      buildDocumentHandoffWhatsAppUrl({
        bookingRef,
        devoteeName,
        serviceTitle,
        category,
        dateISO,
        startTimeIST,
      }),
    [bookingRef, devoteeName, serviceTitle, category, dateISO, startTimeIST]
  );

  const completedCount = items.filter((item) =>
    checkedIds.includes(item.id)
  ).length;

  return (
    <section
      aria-labelledby="session-prep-heading"
      className="no-print bg-[#F3ECE1] border border-border-subtle p-5 md:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold">
            PRE-SESSION PREPARATION
          </p>
          <h2
            id="session-prep-heading"
            className="mt-1 font-display text-2xl font-semibold text-ink"
          >
            Prepare for Your Consultation
          </h2>
        </div>

        <span className="border border-border-subtle bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-umber">
          {completedCount} of {items.length} ready
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const checked = checkedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggleItem(item.id)}
              className="flex min-h-[48px] w-full items-start gap-3.5 border border-[#E2D5C1] bg-[#FAF6F0] p-3.5 text-left transition-colors hover:border-marigold"
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-xs font-bold transition-colors ${
                  checked
                    ? "border-kumkum bg-kumkum text-ivory"
                    : "border-border-strong bg-parchment/50 text-transparent"
                }`}
              >
                ✓
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-semibold transition-colors ${
                    checked ? "text-umber line-through" : "text-ink"
                  }`}
                >
                  {item.label}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-umber">
                  {item.detail}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom WhatsApp Document Handoff Strip */}
      <div className="border-t border-border-subtle pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs leading-relaxed text-umber">
          {isVastu
            ? "Attach your floor plan image or PDF directly in WhatsApp so Pujya Shree Raghu Dada can review North orientation beforehand."
            : "You may attach an existing Janma Kundli PDF or birth note in WhatsApp with your reference ID ahead of time."}
        </p>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-kumkum bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum hover:text-ivory"
        >
          {isVastu
            ? "Share Floor Plan on WhatsApp ↗"
            : "Share Kundli PDF on WhatsApp ↗"}
        </a>
      </div>
    </section>
  );
}
