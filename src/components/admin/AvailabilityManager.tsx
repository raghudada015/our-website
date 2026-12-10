"use client";

import { AvailabilityMonthPreview } from "./AvailabilityMonthPreview";
import { DateOverridesSection } from "./DateOverridesSection";
import { KathaBlockerSection } from "./KathaBlockerSection";
import { KathaScheduleManager } from "./KathaScheduleManager";
import { MediaCuratorManager } from "./MediaCuratorManager";
import { WeeklyScheduleEditor } from "./WeeklyScheduleEditor";

export function AvailabilityManager() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
              Schedule Engine Control
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Schedule, IST Hours &amp; Katha Blocks
            </h1>
          </div>

          <span className="inline-flex self-start rounded-full border border-marigold/60 bg-parchment px-4 py-1.5 text-xs font-semibold text-kumkum sm:self-auto">
            Master Timezone: IST (Asia/Kolkata)
          </span>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-parchment/75 px-4 py-3 text-xs leading-relaxed text-umber sm:text-sm">
          Changes saved here sync immediately with{" "}
          <code className="font-semibold text-ink">/book</code> — every fixed
          Astrology &amp; Vastu slot is computed from these IST rules and
          converted live into each visitor&apos;s local timezone.
        </div>
      </div>

      {/* 30-Day IST Schedule Matrix */}
      <AvailabilityMonthPreview />

      {/* 1. Multi-Day Katha / Holiday Blocker */}
      <KathaBlockerSection />

      {/* 2. Public Katha & Sacred Utsav Announcements */}
      <KathaScheduleManager />

      {/* 3. Sacred Media Curator (/media) */}
      <MediaCuratorManager />

      {/* 4. Weekly IST Recurring Windows */}
      <WeeklyScheduleEditor />

      {/* 5. Single-Date Overrides */}
      <DateOverridesSection />
    </div>
  );
}
