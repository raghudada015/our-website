import Link from "next/link";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { siteConfig } from "@/lib/siteConfig";

export type PolicyRoute = "/privacy" | "/terms" | "/cancellation-policy";

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

export interface LegalPageShellProps {
  activeHref: PolicyRoute;
  title: string;
  lastUpdated: string;
  summaryTitle: string;
  summaryPoints: readonly string[];
  sections: readonly LegalSection[];
}

const POLICY_NAV_LINKS: ReadonlyArray<{
  href: PolicyRoute;
  label: string;
}> = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cancellation-policy", label: "Cancellation & Rescheduling" },
];

export function LegalPageShell({
  activeHref,
  title,
  lastUpdated,
  summaryTitle,
  summaryPoints,
  sections,
}: LegalPageShellProps) {
  return (
    <main className="flex-1 overflow-x-clip bg-ivory py-12 pb-24 md:py-20 md:pb-20">
      {/* Header Band */}
      <header className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
          Official Policy
        </p>
        <h1 className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-xs font-medium text-umber sm:text-sm">
          Last Updated: {lastUpdated} • {ACHARYA_PROFILE.name}
        </p>

        {/* Sibling Policy Navigation Pills */}
        <nav
          aria-label="Policy documents"
          className="mt-6 flex flex-wrap gap-2.5"
        >
          {POLICY_NAV_LINKS.map((item) => {
            const isActive = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "border-kumkum bg-kumkum text-ivory"
                    : "border-border-subtle bg-parchment/70 text-ink hover:border-marigold hover:bg-parchment"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Reading Container */}
      <div className="mx-auto mt-8 max-w-3xl space-y-8 px-4 sm:px-6">
        {/* Top Parchment Summary Callout */}
        <section
          aria-labelledby="policy-summary-heading"
          className="rounded-2xl border border-border-subtle bg-parchment p-5 sm:p-6"
        >
          <h2
            id="policy-summary-heading"
            className="font-display text-xl font-semibold text-ink"
          >
            {summaryTitle}
          </h2>
          <ul className="mt-3 space-y-2">
            {summaryPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-umber"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Detailed Editorial Sections */}
        <div className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-ivory">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="p-5 sm:p-7"
            >
              <h2
                id={`${section.id}-heading`}
                className="font-display text-xl font-semibold text-ink sm:text-2xl"
              >
                {section.heading}
              </h2>

              <div className="mt-3 space-y-3">
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-umber sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 ? (
                <ul className="mt-4 space-y-2 border-t border-border-subtle pt-4">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/90"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-kumkum"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        {/* Bottom Desk Contact Card */}
        <section
          aria-labelledby="policy-desk-contact-heading"
          className="rounded-2xl border border-border-subtle bg-parchment p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Radhe Radhe • Official Desk Assistance
          </p>
          <h2
            id="policy-desk-contact-heading"
            className="mt-1.5 font-display text-2xl font-semibold text-ink"
          >
            Questions About a Booking, Refund, or Data Request?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-umber">
            Reach Pujya Shree Raghu Dada&apos;s official Seva &amp; Katha Desk (
            {siteConfig.locationDisplay}) via WhatsApp, phone, email (
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
            >
              {siteConfig.supportEmail}
            </a>
            ), or our inquiry form.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={ACHARYA_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
            >
              WhatsApp Desk ({ACHARYA_PROFILE.kathaContactDisplay}) ↗
            </a>
            <a
              href={`tel:${ACHARYA_PROFILE.kathaContactE164}`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-marigold"
            >
              Call {ACHARYA_PROFILE.kathaContactDisplay}
            </a>
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-marigold"
            >
              Email {siteConfig.supportEmail}
            </a>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum/40 bg-ivory px-5 py-2 text-sm font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-parchment"
            >
              Contact &amp; Inquiry Form →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
