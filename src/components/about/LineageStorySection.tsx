import { ACHARYA_PROFILE } from "@/lib/mockData";

const PROOF_ITEMS = [
  {
    label: "Parampara",
    value: "Son of Pujya Shree Harshad Dada",
  },
  {
    label: "Global Reach",
    value: "India, USA, UK, Canada, UAE & Australia",
  },
  {
    label: "Discourses",
    value: "315+ YouTube Videos & Viral Daily Reels",
  },
] as const;

export function LineageStorySection() {
  return (
    <section
      aria-labelledby="lineage-story-heading"
      className="-mt-px border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        {/* Left Sticky-Friendly Sidebar */}
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            The Parampara
          </p>
          <h2
            id="lineage-story-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl"
          >
            Rooted in Devotion, Guided by Shastra
          </h2>

          {/* Framed Sanskrit Pull-Quote Card */}
          <div className="mt-6 rounded-2xl border border-border-subtle bg-ivory p-6">
            <p
              lang="sa"
              className="font-display text-xl font-semibold leading-snug text-kumkum"
            >
              {ACHARYA_PROFILE.mantra}
            </p>
            <div
              aria-hidden="true"
              className="my-3.5 h-px w-12 bg-marigold/70"
            />
            <p className="text-xs leading-relaxed text-umber sm:text-sm">
              Devotion to Shri Radha-Krishna and Shri Dwarkadhish forms the
              quiet anchor behind every Katha, Kundli reading, and sacred
              Sankalp.
            </p>
          </div>
        </div>

        {/* Right Editorial Narrative */}
        <div className="lg:col-span-8">
          <div className="space-y-6 text-sm leading-relaxed text-umber sm:text-base">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                Upbringing &amp; Lineage
              </h3>
              <p className="mt-2">
                Raised within the sacred Vaishnav and Vedic traditions of his
                father, revered Bhagwatacharya{" "}
                <strong className="font-semibold text-ink">
                  Pujya Shree Harshad Dada
                </strong>
                , Pujya Shree Raghu Dada was immersed from an early age in the
                study of Shrimad Bhagwat Mahapuran, Sanskrit shlokas, Jyotish
                Shastra, and traditional ritual vidhi. Learning directly inside a
                living Katha parampara shaped both his scriptural discipline and
                his deep reverence for authentic Sanatan Dharma.
              </p>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                A Youngster Bhagwatacharya for Modern Families
              </h3>
              <p className="mt-2">
                Known warmly as a{" "}
                <span className="italic text-ink">
                  Youngster Bhagwatacharya
                </span>
                , his voice resonates naturally with elders and younger
                generations alike. Whether speaking from the Vyaspeeth during a
                seven-day Katha or sharing short daily reflections across
                Instagram and YouTube (
                <a
                  href={ACHARYA_PROFILE.socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
                >
                  {ACHARYA_PROFILE.socials.youtubeHandle}
                </a>
                ), he translates timeless spiritual truths into calm,
                approachable clarity for everyday family life.
              </p>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                Serving India &amp; the Global Diaspora
              </h3>
              <p className="mt-2">
                Today, families across India as well as the USA, UK, Canada,
                UAE, and Australia connect with Pujya Shree Raghu Dada through
                two clear paths: fixed-slot online consultations for honest
                Janma Kundli, Muhurat, and Vastu guidance, and direct personal
                coordination with his desk for Live NRI E-Poojas, in-person
                Vedic rituals, and Shrimad Bhagwat Kathas.
              </p>
            </div>
          </div>

          {/* 3-Stat Quiet Proof Strip */}
          <div className="mt-8 grid grid-cols-1 gap-5 border-t border-border-subtle pt-6 sm:grid-cols-3">
            {PROOF_ITEMS.map((item) => (
              <div key={item.label}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
                  {item.label}
                </p>
                <p className="mt-1 font-serif text-base font-semibold leading-snug text-ink">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
