"use client";

import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";
import { ACHARYA_PROFILE, TESTIMONIALS_SEED } from "@/lib/mockData";

function inferCountryCode(location: string): CountryFlagCode {
  const lower = location.toLowerCase();
  if (lower.includes("usa") || lower.includes("nj") || lower.includes("ny")) return "US";
  if (lower.includes("uk") || lower.includes("london")) return "UK";
  if (lower.includes("canada") || lower.includes("toronto")) return "CA";
  if (lower.includes("australia") || lower.includes("sydney")) return "AU";
  if (lower.includes("uae") || lower.includes("dubai")) return "AE";
  return "IN";
}

function StarRow({ count = 5 }: { count?: number }) {
  return (
    <div
      className="inline-flex items-center gap-0.5 text-marigold"
      aria-label={`${count} out of 5 stars`}
    >
      {Array.from({ length: count }).map((_, index) => (
        <svg
          key={index}
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.172c.969 0 1.371 1.24.588 1.81l-3.375 2.453a1 1 0 00-.364 1.118l1.288 3.966c.3.922-.755 1.688-1.539 1.118l-3.376-2.452a1 1 0 00-1.175 0l-3.376 2.452c-.784.57-1.838-.196-1.539-1.118l1.288-3.966a1 1 0 00-.364-1.118L2.053 9.394c-.783-.57-.38-1.81.588-1.81h4.172a1 1 0 00.95-.69l1.286-3.967z" />
        </svg>
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-ivory py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-marigold">
                Devotee Experiences
              </p>
              <h2
                id="testimonials-heading"
                className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl"
              >
                Trusted Across India &amp; Worldwide
              </h2>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-parchment p-4 sm:flex-row sm:items-center sm:justify-between lg:min-w-[330px]">
              <div>
                <div className="flex items-center gap-2">
                  <StarRow count={5} />
                  <span className="text-xs font-semibold text-ink">5.0</span>
                </div>
                <p className="mt-1 text-xs font-medium text-umber">
                  Verified on Google Profile
                </p>
              </div>

              <a
                href={ACHARYA_PROFILE.socials.googleProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-marigold hover:bg-parchment/70"
              >
                <span>View Google Reviews</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </Reveal>

        {/* Visual Testimonials Grid with Country Flags */}
        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS_SEED.map((item, index) => {
            const flagCode = inferCountryCode(item.location);
            return (
              <Reveal key={item.id} delay={(index % 3) * 0.05}>
                <SpotlightCard className="h-full rounded-2xl border border-border-subtle bg-parchment/65 p-6 transition-all hover:-translate-y-0.5 hover:border-marigold/80 hover:bg-ivory hover:shadow-[var(--shadow-card)]">
                  <article className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StarRow count={item.rating} />
                        <span className="inline-flex items-center rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                          {item.serviceLabel}
                        </span>
                      </div>

                      <blockquote className="mt-4 text-sm leading-relaxed text-ink/90 sm:text-[15px]">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    <footer className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                      <div>
                        <p className="font-serif text-base font-semibold text-ink">
                          {item.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-umber">
                          <CountryFlag
                            code={flagCode}
                            className="h-3 w-4.5 shrink-0 rounded-[2px] border border-black/10"
                          />
                          <span>{item.location}</span>
                        </p>
                      </div>
                    </footer>
                  </article>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
