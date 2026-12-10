import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";

const GALLERY_ITEMS = [
  {
    id: "katha-stage",
    asset: MEDIA_ASSETS.galleryKathaStage,
    title: "Shrimad Bhagwat Katha",
    caption:
      "Seven-day discourses sharing Krishna-prem and practical Dharma.",
  },
  {
    id: "vedic-pooja",
    asset: MEDIA_ASSETS.galleryVedicPooja,
    title: "Authentic Vedic Pooja & Havan",
    caption:
      "Traditional Sankalp, Griha Pravesh, and Live NRI E-Poojas.",
  },
  {
    id: "online-guidance",
    asset: MEDIA_ASSETS.galleryOnlineGuidance,
    title: "Global 1-on-1 Consultations",
    caption:
      "Private Kundli and Vastu guidance for families across timezones.",
  },
] as const;

export function SacredGallerySection() {
  return (
    <section
      aria-labelledby="sacred-gallery-heading"
      className="border-y border-border-subtle bg-parchment py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Glimpses of Seva &amp; Katha
          </p>
          <h2
            id="sacred-gallery-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl"
          >
            On Stage, in Ritual &amp; in Guidance
          </h2>
        </div>

        {/* 3-Card Editorial Photo Frame Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col rounded-2xl border border-border-subtle bg-ivory p-3.5"
            >
              <EditorialPhotoFrame
                src={item.asset.src}
                alt={item.asset.alt}
                aspect={item.asset.aspect}
                variant="framed"
                eyebrow={item.asset.eyebrow}
                fallbackTitle={item.asset.fallbackTitle}
                fallbackSubtitle={item.asset.fallbackSubtitle}
                className="border-0 bg-transparent p-0 sm:p-0"
                sizes="(max-width: 768px) 100vw, 33vw"
              />

              <figcaption className="px-1.5 pb-1.5 pt-4">
                <h3 className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-umber">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
