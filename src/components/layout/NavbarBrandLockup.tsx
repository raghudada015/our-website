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
      className="group flex min-w-0 flex-col focus-visible:rounded-md"
    >
      <span className="truncate font-serif text-[15px] font-semibold leading-tight tracking-tight text-ink transition-colors group-hover:text-kumkum sm:text-lg xl:text-xl">
        {honorificName}
      </span>
      <span className="block truncate text-[10px] font-medium leading-tight tracking-wide text-umber md:hidden xl:block xl:text-[11px] xl:leading-snug">
        {eyebrow}
      </span>
    </Link>
  );
}
