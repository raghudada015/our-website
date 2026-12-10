export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center space-y-3 bg-[#FAF6F0] px-4 py-16 text-center"
    >
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#C88A2B]"
      />
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-umber">
        RADHE RADHE • PREPARING SACRED SPACE
      </p>
    </div>
  );
}
