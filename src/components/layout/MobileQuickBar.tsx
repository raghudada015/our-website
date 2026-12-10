import Link from "next/link";

const WHATSAPP_DESK_URL = "https://wa.me/916355580770";

export function MobileQuickBar() {
  return (
    <div
      role="region"
      aria-label="Quick booking and WhatsApp actions"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-ivory/95 px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-8px_rgba(35,27,21,0.12)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <Link
          href="/book"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-3.5 py-2 text-sm font-semibold text-ivory shadow-[var(--shadow-subtle)] transition-colors hover:border-marigold hover:bg-kumkum-hover"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 text-marigold"
          >
            <rect
              x="3"
              y="4.5"
              width="14"
              height="12.5"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M6.5 2.75V5.5M13.5 2.75V5.5M3 8.25H17"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span>Book Slot</span>
        </Link>

        <a
          href={WHATSAPP_DESK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-marigold"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 text-kumkum"
          >
            <path
              d="M10 3C6.13 3 3 5.95 3 9.58C3 11.08 3.54 12.47 4.45 13.58L3.7 16.7L6.97 15.88C7.9 16.29 8.93 16.52 10 16.52C13.87 16.52 17 13.57 17 9.94C17 6.31 13.87 3 10 3Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span>WhatsApp Desk</span>
        </a>
      </div>
    </div>
  );
}
