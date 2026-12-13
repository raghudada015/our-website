"use client";

interface AdminMutationBannerProps {
  successMessage: string | null;
  errorMessage: string | null;
  onDismissSuccess?: () => void;
  onDismissError?: () => void;
}

/**
 * Shared confirmation & error feedback banner for Supabase-synced admin saves.
 */
export function AdminMutationBanner({
  successMessage,
  errorMessage,
  onDismissSuccess,
  onDismissError,
}: AdminMutationBannerProps) {
  if (!successMessage && !errorMessage) {
    return null;
  }

  return (
    <div className="space-y-2">
      {errorMessage ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B91C1C]/45 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#7F1D1D] sm:text-sm"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B91C1C] text-[11px] font-bold text-white"
            >
              !
            </span>
            <p className="min-w-0">{errorMessage}</p>
          </div>
          {onDismissError ? (
            <button
              type="button"
              onClick={onDismissError}
              className="min-h-[36px] shrink-0 rounded-lg px-2.5 text-xs font-semibold text-[#7F1D1D] underline-offset-4 hover:underline"
            >
              Dismiss
            </button>
          ) : null}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#15803D]/35 bg-[#ECFDF5] px-4 py-3 text-xs font-medium text-[#14532D] sm:text-sm"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              <span aria-hidden="true">✓</span>
              <span>Synced to Live Website</span>
            </span>
            <p className="min-w-0">{successMessage}</p>
          </div>
          {onDismissSuccess ? (
            <button
              type="button"
              onClick={onDismissSuccess}
              className="min-h-[36px] shrink-0 rounded-lg px-2.5 text-xs font-semibold text-[#14532D] underline-offset-4 hover:underline"
            >
              Dismiss
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
