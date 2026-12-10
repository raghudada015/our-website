"use client";

import Link from "next/link";
import { useEffect } from "react";
import { siteConfig } from "@/lib/siteConfig";

interface AppErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: AppErrorProps) {
  useEffect(() => {
    console.error("Application error boundary:", error);
  }, [error]);

  const whatsappDigits = siteConfig.deskPhoneE164.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappDigits}`;

  return (
    <div className="bg-[#FAF6F0] px-4 py-1">
      <section className="mx-auto my-16 w-full max-w-xl space-y-4 border border-border-subtle bg-[#F3ECE1] p-6 text-center md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
          TEMPORARY INTERRUPTION
        </p>

        <h1 className="font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
          We Encountered a Brief Interruption
        </h1>

        <p className="text-sm leading-relaxed text-umber md:text-base">
          An unexpected view interruption occurred. Your saved consultation,
          inquiry, and schedule details remain unaffected.
        </p>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center border border-border-strong bg-ivory px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
          >
            Return Home
          </Link>
        </div>

        <div className="border-t border-border-subtle pt-4">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center text-xs font-medium text-umber underline decoration-marigold/60 underline-offset-4 transition-colors hover:text-kumkum sm:text-sm"
          >
            Need urgent desk support? WhatsApp {siteConfig.deskPhoneDisplay} ↗
          </a>
        </div>
      </section>
    </div>
  );
}
