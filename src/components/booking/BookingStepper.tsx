"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";

export type BookingStepNumber = 1 | 2 | 3 | 4;

interface StepDef {
  number: BookingStepNumber;
  shortCode: string;
  title: string;
  mobileTitle: string;
  compactChip: string;
}

interface BookingStepperProps {
  currentStep: BookingStepNumber;
  maxReachedStep: BookingStepNumber;
  onStepSelect?: (step: BookingStepNumber) => void;
}

const BOOKING_STEPS: readonly StepDef[] = [
  {
    number: 1,
    shortCode: "1",
    title: "1. Service",
    mobileTitle: "Service",
    compactChip: "Service",
  },
  {
    number: 2,
    shortCode: "2",
    title: "2. Date & Time",
    mobileTitle: "Date & Time",
    compactChip: "Slot",
  },
  {
    number: 3,
    shortCode: "3",
    title: "3. Birth / Vastu Details",
    mobileTitle: "Birth / Vastu Details",
    compactChip: "Details",
  },
  {
    number: 4,
    shortCode: "4",
    title: "4. Confirm",
    mobileTitle: "Confirm",
    compactChip: "Pay",
  },
];

export function BookingStepper({
  currentStep,
  maxReachedStep,
  onStepSelect,
}: BookingStepperProps) {
  const { preferredCurrency } = useAppStore();
  const { timezoneShort } = usePreferences();

  const activeStepDef =
    BOOKING_STEPS.find((item) => item.number === currentStep) ??
    BOOKING_STEPS[0];

  const currencyChip =
    preferredCurrency === "INR"
      ? "INR ₹"
      : preferredCurrency === "GBP"
        ? "GBP £"
        : "USD $";

  const progressPct = (currentStep / BOOKING_STEPS.length) * 100;

  return (
    <nav
      aria-label="Booking progress"
      className="sticky top-16 z-30 -mx-4 border-y border-[var(--gold-hairline)] bg-[#FAF6F0]/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:bg-[#F1E8DC]/85 sm:p-4 md:top-[69px]"
    >
      {/* Top Status Strip: Step + Live Currency & Timezone Badge */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase tracking-[0.14em] text-kumkum">
            Step {currentStep} of 4
          </span>
          <span className="text-umber md:hidden">• {activeStepDef.mobileTitle}</span>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#C59B27]/40 bg-ivory px-2.5 py-1 text-[11px] font-medium tabular-nums text-ink">
          <span className="font-semibold text-kumkum">{currencyChip}</span>
          <span aria-hidden="true" className="text-[#C59B27]">
            •
          </span>
          <span>
            Schedule: <strong>IST</strong>
          </span>
          {timezoneShort !== "IST" ? (
            <>
              <span aria-hidden="true" className="hidden text-[#C59B27] sm:inline">
                •
              </span>
              <span className="hidden text-umber sm:inline">
                Local: <strong>{timezoneShort}</strong>
              </span>
            </>
          ) : null}
        </div>
      </div>

      {/* Slim Continuous Gold Progress Hairline */}
      <div
        aria-hidden="true"
        className="mb-3 h-1 w-full overflow-hidden rounded-full bg-border-subtle md:hidden"
      >
        <div
          className="h-full rounded-full bg-kumkum transition-[width] duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Mobile 4-Tile Compact Selector (< md) */}
      <div className="grid grid-cols-4 gap-1.5 md:hidden">
        {BOOKING_STEPS.map((item) => {
          const isCompleted = item.number < currentStep;
          const isCurrent = item.number === currentStep;
          const isClickable =
            Boolean(onStepSelect) &&
            (isCompleted || item.number <= maxReachedStep) &&
            item.number !== currentStep;

          return (
            <button
              key={item.number}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepSelect?.(item.number)}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={item.title}
              className={`flex min-h-[42px] items-center justify-center gap-1 rounded-xl border px-1 text-[10.5px] font-semibold transition-colors sm:text-[11px] ${
                isCurrent
                  ? "border-kumkum bg-kumkum text-ivory"
                  : isCompleted
                    ? "border-[#C59B27]/65 bg-ivory text-kumkum hover:bg-parchment"
                    : "border-border-subtle bg-ivory/65 text-umber/75"
              }`}
            >
              <span>{item.shortCode}.</span>
              <span>{item.compactChip}</span>
              {isCompleted ? (
                <span aria-hidden="true" className="text-marigold">
                  ✓
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Desktop 4-Step Hairline Bar (md+) */}
      <ol className="hidden md:grid md:grid-cols-4 md:gap-3">
        {BOOKING_STEPS.map((item, index) => {
          const isCompleted = item.number < currentStep;
          const isCurrent = item.number === currentStep;
          const isClickable =
            Boolean(onStepSelect) &&
            (isCompleted || item.number <= maxReachedStep) &&
            item.number !== currentStep;

          return (
            <li key={item.number} className="relative flex items-center">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepSelect?.(item.number)}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  isCurrent
                    ? "border border-kumkum/45 bg-ivory shadow-xs"
                    : isClickable
                      ? "cursor-pointer hover:bg-ivory/75"
                      : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? "border-kumkum bg-kumkum text-ivory"
                      : isCompleted
                        ? "border-marigold bg-marigold text-ivory"
                        : "border-border-strong bg-ivory text-umber"
                  }`}
                >
                  {isCompleted ? (
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    item.shortCode
                  )}
                </span>

                <span
                  className={`block truncate font-serif text-sm font-semibold ${
                    isCurrent
                      ? "text-kumkum"
                      : isCompleted
                        ? "text-ink"
                        : "text-umber"
                  }`}
                >
                  {item.title}
                </span>
              </button>

              {index < BOOKING_STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="ml-1 hidden h-px w-3 shrink-0 bg-[#C59B27]/45 lg:block"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
