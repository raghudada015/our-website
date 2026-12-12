"use client";

import { EditorialBackground } from "@/components/ui/EditorialBackground";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  MobileCarouselDots,
  Reveal,
  SpotlightCard,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";

const GALLERY_ITEMS = [
  {
    id: "katha-stage",
    asset: MEDIA_ASSETS.galleryKathaStage,
    title: "Vyaspeeth Katha",
    caption:
      "Seven-day Shrimad Bhagwat discourses sharing Krishna-prem and practical Dharma.",
  },
  {
    id: "vedic-pooja",
    asset: MEDIA_ASSETS.galleryVedicPooja,
    title: "Vedic Pooja & Havan",
    caption:
      "Traditional Sankalp, Griha Pravesh, Aushadhi Yagya & Live NRI E-Poojas.",
  },
  {
    id: "online-guidance",
    asset: MEDIA_ASSETS.galleryOnlineGuidance,
    title: "Global 1-on-1 Guidance",
    caption:
      "Private Kundli, Milan, Vastu & Hastrekha sessions across international timezones.",
  },
] as const;

export function SacredGallerySection() {
  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    GALLERY_ITEMS.length
  );

  return (
    <section aria-labelledby="sacred-gallery-heading">
      <EditorialBackground
        variant="sandstone-process"
        showSwissGrid
        className="border-y border-[var(--gold-hairline)] py-16 md:py-22"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
              Glimpses of Seva &amp; Katha
            </p>
            <h2
              id="sacred-gallery-heading"
              className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              On Vyaspeeth, at the Altar &amp; in Guidance
            </h2>
          </Reveal>

          {/* 3-Card Photo Gallery (Snap Carousel on Mobile) */}
          <div className="mt-9">
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
            >
              {GALLERY_ITEMS.map((item, idx) => (
                <Reveal
                  key={item.id}
                  delay={idx * 0.06}
                  className="w-[82vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                >
                  <SpotlightCard className="h-full rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0] p-3.5 shadow-[var(--shadow-subtle)]">
                    <figure className="flex h-full flex-col">
                      <EditorialPhotoFrame
                        src={item.asset.src}
                        alt={item.asset.alt}
                        aspect={item.asset.aspect}
                        variant="framed"
                        eyebrow={item.asset.eyebrow}
                        fallbackTitle={item.asset.fallbackTitle}
                        fallbackSubtitle={item.asset.fallbackSubtitle}
                        className="border-0 bg-transparent p-0 sm:p-0"
                        sizes="(max-width: 768px) 82vw, 33vw"
                      />

                      <figcaption className="px-1.5 pb-1.5 pt-4">
                        <h3 className="font-display text-xl font-semibold leading-snug text-[#1E1B18] sm:text-2xl">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#5C534A]">
                          {item.caption}
                        </p>
                      </figcaption>
                    </figure>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>

            <MobileCarouselDots
              count={GALLERY_ITEMS.length}
              activeIndex={activeIndex}
              onSelectIndex={scrollToIndex}
              label="Sacred gallery carousel indicator"
            />
          </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
