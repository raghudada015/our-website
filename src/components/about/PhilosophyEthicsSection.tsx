const ETHICS_PILLARS = [
  {
    number: "01",
    title: "Zero Fear, Pure Clarity",
    description:
      "Astrology is a lamp for timing and awareness, never a tool for fear. Every Kundli and Vastu reading focuses on honest insight and doable, dharma-aligned remedies.",
  },
  {
    number: "02",
    title: "Transparent Process",
    description:
      "Astrology and Vastu sessions have clear fixed slots and fees in INR/USD. For Poojas, Live E-Poojas, and Bhagwat Kathas, details and Dakshina are discussed openly on a call before anything is confirmed.",
  },
  {
    number: "03",
    title: "Strict Confidentiality",
    description:
      "Personal birth charts, family matters, and business decisions shared during consultations remain strictly private.",
  },
  {
    number: "04",
    title: "Authentic Vedic Vidhi",
    description:
      "Whether performing an on-site ritual in India or a Live NRI E-Pooja over video, mantras and Sankalp follow traditional scripture without shortcuts.",
  },
] as const;

export function PhilosophyEthicsSection() {
  return (
    <section
      aria-labelledby="philosophy-ethics-heading"
      className="bg-ivory py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Ethics &amp; Approach
          </p>
          <h2
            id="philosophy-ethics-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl"
          >
            A Grounded, Transparent Approach to Vedic Guidance
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
            Every consultation and ritual is guided by clarity, compassion, and
            deep respect for your family&apos;s faith and traditions.
          </p>
        </div>

        {/* 4 Editorial Ethics Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {ETHICS_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="rounded-2xl border border-border-subtle bg-parchment/80 p-6 md:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="font-display text-2xl font-semibold leading-none text-marigold tabular-nums">
                  {pillar.number}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-10 bg-kumkum/45"
                />
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-umber sm:text-[15px]">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
