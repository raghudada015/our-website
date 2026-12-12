import { ACHARYA_PROFILE } from "@/lib/mockData";

const PROOF_ITEMS = [
  {
    label: "Sacred Base & Yatra",
    value: "Surat, Gujarat • Serving Global Devotees",
  },
  {
    label: "Katha Heritage",
    value: "Vrindavan • Haridwar • Gujarat & TV Broadcasts",
  },
  {
    label: "Discourses & Seva",
    value: "315+ Videos, Bhakt Charitra & Gau Seva",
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
                Based in{" "}
                <strong className="font-semibold text-ink">
                  Surat, Gujarat
                </strong>{" "}
                and raised within the Vaishnav and Vedic Katha parampara of his
                father, revered Bhagwatacharya{" "}
                <strong className="font-semibold text-ink">
                  Pujya Shree Harshad Dada
                </strong>{" "}
                (whose Kathas have graced Vrindavan, Haridwar, and devotional
                broadcasts on Valam TV and Shree Sanatan TV), Pujya Shree Raghu
                Dada was immersed early in Shrimad Bhagwat Mahapuran, Sanskrit
                shlokas, Jyotish Shastra, and traditional ritual vidhi.
              </p>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                A Yuvakathakar Bridging Dharma &amp; Modern Youth
              </h3>
              <p className="mt-2">
                Known lovingly among young devotees and elders alike as a{" "}
                <span className="italic text-ink">
                  Youngster Bhagwatacharya (Yuvakathakar)
                </span>
                , his discourses weave eternal{" "}
                <strong className="font-semibold text-ink">
                  Bhakt Charitra
                </strong>{" "}
                stories—including <em>Sakubai no Prasanga</em>,{" "}
                <em>Govardhan Leela</em>, and <em>Satyanarayan Katha</em>—into
                practical strength for modern careers and family harmony across{" "}
                <a
                  href={ACHARYA_PROFILE.socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
                >
                  {ACHARYA_PROFILE.socials.youtubeHandle}
                </a>{" "}
                and{" "}
                <a
                  href={ACHARYA_PROFILE.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
                >
                  {ACHARYA_PROFILE.socials.instagramHandle}
                </a>
                .
              </p>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                Serving India, NRI Families &amp; Gau Seva
              </h3>
              <p className="mt-2">
                Today, families across India as well as the USA, UK, Canada,
                UAE, Australia, and New Zealand connect with his desk for
                Janma Kundli, Vastu, and Hastrekha clarity, Live NRI E-Poojas
                and Aushadhi Yagyas, and compassionate{" "}
                <strong className="font-semibold text-ink">
                  Gau Seva (ગૌ સેવા વોહી પ્રભુ સેવા)
                </strong>
                .
              </p>
            </div>
          </div>

          {/* Visual Parampara Milestones Timeline */}
          <div className="mt-10 rounded-2xl border border-[#C59B27]/35 bg-ivory p-5 sm:p-6">
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9E3B24]"
            >
              Sacred Journey Timeline
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  stage: "01 • Gurukul & Roots",
                  title: "Bhagwat Parampara",
                  detail:
                    "Immersed early in Sanskrit, Shrimad Bhagwat Mahapuran, and Jyotish beneath Pujya Shree Harshad Dada.",
                },
                {
                  stage: "02 • Vyaspeeth Voice",
                  title: "Yuvakathakar Ministry",
                  detail:
                    "Delivering seven-day Kathas and Bhakt Charitra series resonating with youth and elders from Surat to Vrindavan.",
                },
                {
                  stage: "03 • Global Guidance",
                  title: "Digital & Ritual Seva",
                  detail:
                    "Serving families in India, USA, UK, Canada, UAE & Australia through Kundli readings, Live E-Pooja, and Gau Seva.",
                },
              ].map((step) => (
                <div
                  key={step.stage}
                  className="rounded-xl border border-border-subtle bg-parchment/60 p-4"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-marigold">
                    {step.stage}
                  </p>
                  <h4 className="mt-1 font-display text-lg font-semibold text-ink">
                    {step.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-umber">
                    {step.detail}
                  </p>
                </div>
              ))}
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
