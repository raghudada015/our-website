"use client";

import Link from "next/link";

export function NavbarBrandLockup({
  honorificName,
  eyebrow,
  onNavigate,
}: {
  honorificName: string;
  eyebrow: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="group flex min-w-0 items-center gap-2 focus-visible:rounded-md sm:gap-2.5"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-marigold/60 bg-parchment text-kumkum shadow-[var(--shadow-subtle)] transition-colors group-hover:border-marigold group-hover:bg-kumkum group-hover:text-ivory sm:h-10 sm:w-10"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 sm:h-5 sm:w-5">
          <path
            d="M12 3.5C10.2 6.4 9.5 9.1 9.5 11.4C9.5 13.7 10.6 15.5 12 16.5C13.4 15.5 14.5 13.7 14.5 11.4C14.5 9.1 13.8 6.4 12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M6.2 14.2C7.4 11.9 9.1 11 10.6 11.4M17.8 14.2C16.6 11.9 14.9 11 13.4 11.4M7.5 18.2C9.1 17.5 10.6 17.1 12 17.1C13.4 17.1 14.9 17.5 16.5 18.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="19.8" r="1.1" fill="#C59B27" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-serif text-[15px] font-semibold leading-tight tracking-tight text-ink sm:text-lg xl:text-xl">
          {honorificName}
        </span>
        <span className="hidden text-[11px] font-medium leading-snug tracking-wide text-umber xl:block">
          {eyebrow}
        </span>
      </span>
    </Link>
  );
}
