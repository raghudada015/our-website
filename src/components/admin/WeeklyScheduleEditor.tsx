"use client";

import { useState } from "react";
import {
  useAppStore,
  type AdminMutationResult,
} from "@/components/layout/AppStoreProvider";
import { parseTimeToMinutes } from "@/lib/slotEngine";
import type { AvailabilityRule, DayOfWeek, TimeWindow } from "@/lib/types";

const DAY_NAMES: Record<DayOfWeek, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

function WeekdayRuleRow({
  rule,
  onSave,
}: {
  rule: AvailabilityRule;
  onSave: (
    dayOfWeek: DayOfWeek,
    patch: Partial<Omit<AvailabilityRule, "dayOfWeek">>
  ) => Promise<AdminMutationResult>;
}) {
  const [isActive, setIsActive] = useState(rule.isActive);
  const [windows, setWindows] = useState<TimeWindow[]>(
    rule.windows.length > 0
      ? rule.windows
      : [{ startTime: "09:00", endTime: "12:00" }]
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleActive = () => {
    const nextActive = !isActive;
    setIsActive(nextActive);
    setError(null);
    setSaved(false);
    if (nextActive && windows.length === 0) {
      setWindows([{ startTime: "09:00", endTime: "12:00" }]);
    }
  };

  const handleWindowChange = (
    index: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    setError(null);
    setSaved(false);
    setWindows((prev) =>
      prev.map((win, idx) =>
        idx === index ? { ...win, [field]: value } : win
      )
    );
  };

  const handleAddWindow = () => {
    setError(null);
    setSaved(false);
    setWindows((prev) => [...prev, { startTime: "16:30", endTime: "21:00" }]);
  };

  const handleRemoveWindow = (index: number) => {
    setError(null);
    setSaved(false);
    setWindows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    if (isSaving) return;
    setError(null);
    setSaved(false);

    if (isActive) {
      if (windows.length === 0) {
        setError("Add at least one IST time window or mark as Day Off.");
        return;
      }

      for (let i = 0; i < windows.length; i += 1) {
        const win = windows[i];
        try {
          const startMin = parseTimeToMinutes(win.startTime);
          const endMin = parseTimeToMinutes(win.endTime);
          if (endMin <= startMin) {
            setError(
              `Window ${i + 1}: End time must be later than start time.`
            );
            return;
          }
        } catch {
          setError(`Window ${i + 1}: Enter valid HH:mm IST times.`);
          return;
        }
      }
    }

    setIsSaving(true);
    const result = await onSave(rule.dayOfWeek, {
      isActive,
      windows,
    });
    setIsSaving(false);

    if (!result.ok) {
      setError(
        result.error ?? "Unable to save weekly schedule to Supabase. Retry."
      );
      return;
    }

    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="min-w-[100px] font-display text-lg font-semibold text-ink">
            {DAY_NAMES[rule.dayOfWeek]}
          </span>

          <button
            type="button"
            aria-pressed={isActive}
            onClick={handleToggleActive}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              isActive
                ? "border-kumkum bg-kumkum text-ivory"
                : "border-border-strong bg-parchment text-umber"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                isActive ? "bg-marigold" : "bg-umber/50"
              }`}
            />
            <span>{isActive ? "Open" : "Day Off"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {saved ? (
            <span className="text-xs font-semibold text-emerald-700">
              Synced to Live Website ✓
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-parchment/75 px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {isActive ? (
        <div className="mt-3.5 space-y-2.5">
          {windows.map((win, index) => (
            <div
              key={`${rule.dayOfWeek}-win-${index}`}
              className="flex flex-wrap items-center gap-2.5"
            >
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`start-${rule.dayOfWeek}-${index}`}>
                  {DAY_NAMES[rule.dayOfWeek]} window {index + 1} start IST
                </label>
                <input
                  id={`start-${rule.dayOfWeek}-${index}`}
                  type="time"
                  value={win.startTime}
                  onChange={(e) =>
                    handleWindowChange(index, "startTime", e.target.value)
                  }
                  className="min-h-[44px] rounded-xl border border-border-strong bg-ivory px-3 py-1.5 text-base text-ink focus:border-kumkum focus:outline-none"
                />
                <span className="text-xs font-medium text-umber">to</span>
                <label className="sr-only" htmlFor={`end-${rule.dayOfWeek}-${index}`}>
                  {DAY_NAMES[rule.dayOfWeek]} window {index + 1} end IST
                </label>
                <input
                  id={`end-${rule.dayOfWeek}-${index}`}
                  type="time"
                  value={win.endTime}
                  onChange={(e) =>
                    handleWindowChange(index, "endTime", e.target.value)
                  }
                  className="min-h-[44px] rounded-xl border border-border-strong bg-ivory px-3 py-1.5 text-base text-ink focus:border-kumkum focus:outline-none"
                />
                <span className="text-xs font-medium text-umber">IST</span>
              </div>

              {windows.length > 1 ? (
                <button
                  type="button"
                  onClick={() => handleRemoveWindow(index)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-border-subtle bg-parchment/50 px-3 py-1 text-xs font-semibold text-kumkum hover:border-kumkum"
                >
                  Remove
                </button>
              ) : null}
            </div>
          ))}

          <div>
            <button
              type="button"
              onClick={handleAddWindow}
              className="inline-flex min-h-[44px] items-center rounded-full border border-border-subtle bg-parchment/60 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-marigold"
            >
              + Add Window
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-xs text-umber">
          No fixed consultation slots offered on {DAY_NAMES[rule.dayOfWeek]}.
        </p>
      )}

      {error ? (
        <p className="mt-2 text-xs font-medium text-kumkum">{error}</p>
      ) : null}
    </div>
  );
}

export function WeeklyScheduleEditor() {
  const { availabilityRules, updateAvailabilityRule } = useAppStore();

  const orderedRules = ([0, 1, 2, 3, 4, 5, 6] as const).map((day) => {
    const existing = availabilityRules.find((r) => r.dayOfWeek === day);
    return (
      existing ?? {
        id: `rule-day-${day}`,
        label: `${DAY_NAMES[day]} Schedule`,
        dayOfWeek: day,
        anchorTimezone: "Asia/Kolkata",
        windows: [],
        slotIntervalMinutes: 30,
        isActive: false,
      }
    );
  });

  return (
    <section
      aria-labelledby="weekly-schedule-heading"
      className="space-y-4 rounded-2xl border border-border-subtle bg-parchment/60 p-5 md:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
          Weekly Recurring Hours
        </p>
        <h2
          id="weekly-schedule-heading"
          className="mt-1 font-display text-2xl font-semibold text-ink"
        >
          Weekly IST Consultation Windows
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
          Set standard weekly opening hours in India Standard Time (IST). Save
          any day after adjusting its windows.
        </p>
      </div>

      <div className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-ivory">
        {orderedRules.map((rule) => (
          <WeekdayRuleRow
            key={`${rule.id}-${rule.isActive}-${rule.windows
              .map((w) => `${w.startTime}-${w.endTime}`)
              .join("_")}`}
            rule={rule}
            onSave={updateAvailabilityRule}
          />
        ))}
      </div>
    </section>
  );
}
