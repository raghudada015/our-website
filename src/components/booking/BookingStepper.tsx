"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SACRED_COPY } from "@/lib/i18n";

export type BookingStepNumber = 1 | 2 | 3 | 4;

interface StepDef {
  number: BookingStepNumber;
  shortCode: string;
  title: string;
  mobileTitle: string;
}

interface BookingStepperProps {
  currentStep: BookingStepNumber;
  maxReachedStep: BookingStepNumber;
  onStepSelect?: (step: BookingStepNumber) => void;
}

export function BookingStepper({
  currentStep,
  maxReachedStep,
  onStepSelect,
}: BookingStepperProps) {
  const { locale } = useAppStore();
  const stepTitles = SACRED_COPY[locale].bookPage.steps;
  const bookingSteps: readonly StepDef[] = [
    {
      number: 1,
      shortCode: "01",
      title: stepTitles[0],
      mobileTitle: stepTitles[0],
    },
    {
      number: 2,
      shortCode: "02",
      title: stepTitles[1],
      mobileTitle: stepTitles[1],
    },
    {
      number: 3,
      shortCode: "03",
      title: stepTitles[2],
      mobileTitle: stepTitles[2],
    },
    {
      number: 4,
      shortCode: "04",
      title: stepTitles[3],
      mobileTitle: stepTitles[3],
    },
  ];

  const activeStepDef =
    bookingSteps.find((item) => item.number === currentStep) ??
    bookingSteps[0];

  return (
    <nav aria-label="Booking progress">
      {/* Mobile Compact Progress Header (< md) */}
      <div className="rounded-2xl border border-border-subtle bg-parchment/85 p-4 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-kumkum">
            Step {currentStep} of 4 — {activeStepDef.mobileTitle}
          </p>
          <span className="font-display text-sm font-semibold text-umber">
            {currentStep}/4
          </span>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {bookingSteps.map((item) => {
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
                aria-label={`Step ${item.number}: ${item.title}`}
                className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold transition-colors ${
                  isCurrent
                    ? "border-kumkum bg-kumkum text-ivory"
                    : isCompleted
                      ? "border-marigold bg-ivory text-kumkum hover:bg-parchment"
                      : "border-border-subtle bg-ivory/60 text-umber/75"
                }`}
              >
                <span>{item.shortCode}</span>
                {isCompleted ? (
                  <span aria-hidden="true" className="text-marigold">
                    ✓
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop 4-Column Hairline Stepper (md+) */}
      <ol className="hidden rounded-2xl border border-border-subtle bg-parchment/75 p-4 md:grid md:grid-cols-4 md:gap-4">
        {bookingSteps.map((item, index) => {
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
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                  isCurrent
                    ? "bg-ivory border border-kumkum/45"
                    : isClickable
                      ? "hover:bg-ivory/70"
                      : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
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

                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-umber">
                    Step {item.shortCode}
                  </span>
                  <span
                    className={`block truncate font-serif text-base font-semibold ${
                      isCurrent
                        ? "text-kumkum"
                        : isCompleted
                          ? "text-ink"
                          : "text-umber"
                    }`}
                  >
                    {item.title}
                  </span>
                </span>
              </button>

              {index < bookingSteps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="ml-2 hidden h-px w-4 shrink-0 bg-border-subtle lg:block"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
