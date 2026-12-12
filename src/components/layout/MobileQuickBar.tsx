"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

export function MobileQuickBar() {
  const pathname = usePathname();

  // Hide on /book checkout, /services/[slug] detail pages, and /admin
  // so sticky checkout or admin controls are never covered.
  const isBookingCheckout =
    pathname === "/book" || (pathname?.startsWith("/book/") ?? false);
  const isServiceDetail =
    Boolean(pathname?.startsWith("/services/")) && pathname !== "/services";
  const isAdminRoute =
    pathname === "/admin" || (pathname?.startsWith("/admin/") ?? false);

  if (isBookingCheckout || isServiceDetail || isAdminRoute) {
    return null;
  }

  const isServicesIndex = pathname === "/services";

  return (
    <div
      role="region"
      aria-label="Mobile quick dock navigation"
      className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pt-1 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-3 gap-1.5 rounded-2xl border border-[#C59B27]/45 bg-[#FAF6F0]/92 p-1.5 shadow-[var(--shadow-elevated)] backdrop-blur-md">
        <Link
          href="/book"
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#9E3B24] bg-[#9E3B24] px-2.5 py-2 text-xs font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 shrink-0 text-[#E5C158]"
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
          <span className="truncate">Book Slot</span>
        </Link>

        <Link
          href="/services"
          className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
            isServicesIndex
              ? "border-[#C59B27] bg-parchment text-kumkum"
              : "border-[#C59B27]/35 bg-parchment/85 text-ink hover:border-[#C59B27]"
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 shrink-0 text-kumkum"
          >
            <rect
              x="3"
              y="3"
              width="14"
              height="14"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <polygon
              points="10,3 17,10 10,17 3,10"
              stroke="#C59B27"
              strokeWidth="1.3"
            />
          </svg>
          <span className="truncate">Services</span>
        </Link>

        <a
          href={ACHARYA_PROFILE.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-ivory px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-[#C59B27]"
        >
          <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
          <span className="truncate">WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
