"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";

const WHATSAPP_DESK_URL = "https://wa.me/916355580770";

export function MobileQuickBar() {
  const pathname = usePathname();

  // Hide bottom sticky quick bar on /book checkout & offering detail pages
  // so it never covers sticky Pay / Confirm or mobile offering CTA buttons.
  const isBookingCheckout =
    pathname === "/book" || (pathname?.startsWith("/book/") ?? false);
  const isServiceDetail =
    Boolean(pathname?.startsWith("/services/")) && pathname !== "/services";

  if (isBookingCheckout || isServiceDetail) {
    return null;
  }

  const isKathaRoute = pathname === "/katha" || (pathname?.startsWith("/katha/") ?? false);
  const primaryHref = isKathaRoute ? "/contact?intent=katha" : "/book";
  const primaryLabel = isKathaRoute ? "Invite for Katha" : "Book Slot";

  return (
    <div
      role="region"
      aria-label="Quick booking and WhatsApp actions"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#C59B27]/35 bg-ivory/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-8px_rgba(35,27,21,0.12)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <Link
          href={primaryHref}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-3.5 py-2 text-sm font-semibold text-ivory shadow-[var(--shadow-subtle)] transition-colors hover:border-marigold hover:bg-kumkum-hover"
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
          <span>{primaryLabel}</span>
        </Link>

        <a
          href={WHATSAPP_DESK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-border-strong bg-parchment px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-marigold"
        >
          <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
          <span>WhatsApp Desk</span>
        </a>
      </div>
    </div>
  );
}
