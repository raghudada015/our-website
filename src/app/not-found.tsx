import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-[#FAF6F0] px-4 py-16">
      <div className="w-full max-w-xl space-y-5 border border-border-subtle bg-[#F3ECE1] p-6 text-center md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
          RADHE RADHE • PAGE NOT FOUND
        </p>

        <h1 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
          This Sacred Path Could Not Be Found
        </h1>

        <p className="text-sm leading-relaxed text-umber md:text-base">
          The link may have moved or expired. You can explore sacred offerings,
          book an Astrology or Vastu consultation, or connect directly with
          Pujya Shree Raghu Dada&apos;s desk below.
        </p>

        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <Link
            href="/book"
            className="inline-flex min-h-[48px] items-center justify-center border border-kumkum bg-kumkum px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
          >
            Book Consultation →
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[48px] items-center justify-center border border-border-strong bg-ivory px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
          >
            Inquire for Pooja / Katha
          </Link>
          <Link
            href="/services"
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-ivory px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-marigold"
          >
            Sacred Offerings
          </Link>
          <Link
            href="/track"
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-ivory px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-marigold"
          >
            Track Booking / Inquiry
          </Link>
        </div>
      </div>
    </section>
  );
}
