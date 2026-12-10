"use client";

import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SACRED_COPY } from "@/lib/i18n";

export function ContactHeaderSection() {
  const { locale } = useAppStore();
  const copy = SACRED_COPY[locale].contactPage;

  return (
    <section className="border-b border-border-subtle bg-ivory pt-12 pb-10 md:pt-16 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] leading-relaxed text-marigold">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2.5 font-display text-4xl font-semibold leading-snug tracking-tight text-ink md:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-3.5 text-sm leading-relaxed text-umber sm:text-base">
            {copy.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
