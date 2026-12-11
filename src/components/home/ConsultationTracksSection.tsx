"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  CountryFlag,
  type CountryFlagCode,
} from "@/components/ui/CountryFlag";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { Reveal, SpotlightCard } from "@/components/ui/MotionPrimitives";

const NRI_COUNTRIES: ReadonlyArray<{ code: CountryFlagCode; name: string }> = [
  { code: "US", name: "USA" },
  { code: "UK", name: "UK / London" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "AE", name: "UAE" },
];

export function ConsultationTracksSection() {
  const router = useRouter();
  const { preferredCurrency, setPreferredCurrency } = useAppStore();
  const { timezoneShort } = usePreferences();

  const isGbpSelected = preferredCurrency === "GBP";

  const handleBookTrack = (currency: "INR" | "USD" | "GBP") => {
    setPreferredCurrency(currency);
    router.push("/book?service=complete-janma-kundli-life-guidance");
  };

  return (
    <section
      id="consultation-tracks"
      aria-labelledby="consultation-tracks-heading"
      className="scroll-mt-16"
    >
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        className="border-y border-[#C59B27]/25 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-kumkum"
          >
            Two Dedicated Consultation Tracks
          </p>
          <h2
            id="consultation-tracks-heading"
            className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
          >
            India &amp; Overseas (NRI) Guidance
          </h2>
        </Reveal>

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* TRACK 1: OVERSEAS / NRI */}
          <Reveal delay={0.06}>
            <SpotlightCard className="flex h-full flex-col justify-between rounded-3xl border border-marigold/65 bg-ivory p-6 shadow-[var(--shadow-card)] transition-colors hover:border-marigold sm:p-8">
              <div className="flex h-full flex-col justify-between">
                <div>
                  {/* Supported Countries Highlighted at Top */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {NRI_COUNTRIES.map((country) => (
                      <span
                        key={country.name}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-parchment px-2.5 py-1 text-[11px] font-semibold text-ink"
                      >
                        <CountryFlag
                          code={country.code}
                          className="h-3 w-4.5 shrink-0 rounded-[2px] border border-black/10"
                        />
                        <span>{country.name}</span>
                      </span>
                    ))}
                    <span className="inline-flex items-center rounded-full border border-marigold/50 bg-parchment/70 px-2.5 py-1 text-[11px] font-semibold text-kumkum">
                      + Worldwide
                    </span>
                  </div>

                  {/* Icon + Title */}
                  <div className="mt-5 flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-marigold/50 bg-parchment text-kumkum">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-6 w-6"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="9"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        />
                        <ellipse
                          cx="12"
                          cy="12"
                          rx="4.2"
                          ry="9"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                        <path
                          d="M3.5 9.5H20.5M3.5 14.5H20.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-marigold">
                        Overseas / NRI Track
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-ink sm:text-[26px]">
                        Global NRI Consultation
                      </h3>
                    </div>
                  </div>

                  {/* Explicit 15-Minute Session Badge */}
                  <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-kumkum/25 bg-kumkum/5 px-3.5 py-2 text-xs font-semibold text-kumkum sm:text-sm">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      className="h-4 w-4 shrink-0"
                    >
                      <circle
                        cx="10"
                        cy="10"
                        r="7.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                      <path
                        d="M10 6V10L12.5 11.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>15-Minute Call &amp; Kundli Analysis</span>
                  </div>

                  {/* Pricing Base Box: ~$25 USD / ~£20 GBP (₹2,100 eq.) */}
                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4 rounded-2xl border border-border-subtle bg-parchment/75 px-5 py-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
                        NRI Fee (₹2,100 Eq.)
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                        <span className="font-display text-3xl font-semibold text-kumkum sm:text-4xl">
                          {isGbpSelected ? "~£20 GBP" : "~$25 USD"}
                        </span>
                        <span className="text-sm font-medium text-umber">
                          {isGbpSelected ? "/ ~$25 USD" : "/ ~£20 GBP"}
                        </span>
                      </div>
                    </div>

                    <div
                      role="group"
                      aria-label="NRI display currency"
                      className="inline-flex rounded-full border border-border-strong bg-ivory p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setPreferredCurrency("USD")}
                        aria-pressed={!isGbpSelected}
                        className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-colors ${
                          !isGbpSelected
                            ? "bg-kumkum text-ivory"
                            : "text-umber hover:text-ink"
                        }`}
                      >
                        USD $
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreferredCurrency("GBP")}
                        aria-pressed={isGbpSelected}
                        className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-colors ${
                          isGbpSelected
                            ? "bg-kumkum text-ivory"
                            : "text-umber hover:text-ink"
                        }`}
                      >
                        GBP £
                      </button>
                    </div>
                  </div>

                  {/* Visual Highlight Chips */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      "Direct 1-on-1 Call",
                      `Syncs to ${timezoneShort}`,
                      ".ics Calendar Pass",
                    ].map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-parchment/60 px-3 py-1 text-xs font-medium text-ink"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-marigold" />
                        <span>{chip}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => handleBookTrack(isGbpSelected ? "GBP" : "USD")}
                    className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-marigold hover:bg-kumkum-hover"
                  >
                    <span>
                      Book NRI Consultation ({isGbpSelected ? "£20 GBP" : "$25 USD"})
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* TRACK 2: INDIA RESIDENTS */}
          <Reveal delay={0.12}>
            <SpotlightCard className="flex h-full flex-col justify-between rounded-3xl border border-border-strong bg-ivory p-6 shadow-[var(--shadow-card)] transition-colors hover:border-marigold sm:p-8">
              <div className="flex h-full flex-col justify-between">
                <div>
                  {/* Domestic India Pill */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-marigold/60 bg-parchment px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-kumkum">
                      <CountryFlag
                        code="IN"
                        className="h-3 w-4.5 shrink-0 rounded-[2px] border border-black/10"
                      />
                      <span>India Residents • Domestic Track</span>
                    </span>
                    <span className="inline-flex items-center rounded-full border border-border-subtle bg-parchment/60 px-2.5 py-1 text-[11px] font-medium text-umber">
                      All Indian Cities (IST)
                    </span>
                  </div>

                  {/* Icon + Title */}
                  <div className="mt-5 flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-kumkum/30 bg-parchment text-kumkum">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-6 w-6"
                      >
                        <path
                          d="M12 4C10 7 9 9.2 12 11.5C15 9.2 14 7 12 4Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M5 14C5 17.3 8.1 19.5 12 19.5C15.9 19.5 19 17.3 19 14H5Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-marigold">
                        India Residents Track
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-ink sm:text-[26px]">
                        India Kundli Consultation
                      </h3>
                    </div>
                  </div>

                  {/* Calm Personal Guidance Badge (NO minute limit shown) */}
                  <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-marigold/40 bg-parchment/80 px-3.5 py-2 text-xs font-semibold text-ink sm:text-sm">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-marigold"
                    />
                    <span>Personal Kundli &amp; Life Guidance</span>
                  </div>

                  {/* India Pricing Box: ₹501 */}
                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4 rounded-2xl border border-border-subtle bg-parchment/75 px-5 py-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
                        Domestic India Dakshina
                      </p>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span className="font-display text-3xl font-semibold text-kumkum sm:text-4xl">
                          ₹501
                        </span>
                        <span className="text-sm font-medium text-umber">
                          INR • Complete Kundli Consultation
                        </span>
                      </div>
                    </div>
                    <span className="rounded-full border border-border-subtle bg-ivory px-3 py-1 text-[11px] font-semibold text-ink">
                      UPI / Cards
                    </span>
                  </div>

                  {/* Visual Highlight Chips (No minute limit) */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      "Video / Call / In-Person",
                      "Birth Chart & Remedies",
                      "Sacred Voucher",
                    ].map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-parchment/60 px-3 py-1 text-xs font-medium text-ink"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-kumkum" />
                        <span>{chip}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => handleBookTrack("INR")}
                    className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-kumkum bg-ivory px-6 py-3 text-sm font-semibold text-kumkum shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:bg-kumkum hover:text-ivory"
                  >
                    <span>Book India Kundli Consultation (₹501)</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
