"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialPhotoFrame } from "@/components/ui/EditorialPhotoFrame";
import {
  MobileCarouselDots,
  useSnapCarousel,
} from "@/components/ui/MotionPrimitives";
import { VedicHavanArtwork } from "@/components/ui/SacredIllustrations";
import { isInquiryService } from "@/lib/currency";
import { SACRED_COPY } from "@/lib/i18n";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { Service } from "@/lib/types";

function SacredCheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className="mt-0.5 h-4 w-4 shrink-0 text-[#9E3B24]"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.75" stroke="#C59B27" strokeWidth="1.2" />
      <path
        d="M5.2 8.2L7.1 10.1L10.9 6.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getPoojaDeliveryBadge(service: Service): string {
  if (service.category === "online_pooja") {
    return "Live Video from India";
  }
  const hasOnline = service.deliveryModes.includes("online_video");
  const hasOnSite =
    service.deliveryModes.includes("in_person_residence") ||
    service.deliveryModes.includes("in_person_temple");

  if (hasOnSite && hasOnline) {
    return "On-Site / Live Sankalp";
  }
  if (hasOnline) {
    return "Live Video Participation";
  }
  return "On-Site Vidhi";
}

const NRI_EPOOJA_STEPS = [
  "Share family members' names, Gotra, and preferred tithi or auspicious date window.",
  "Pujya Shree Raghu Dada performs the authentic Vedic Vidhi in India at the finalized Muhurat.",
  "Your family joins live via Zoom or WhatsApp Video for Sankalp, Mantra, and Aarti from anywhere in the world.",
] as const;

const SAMAGRI_DAKSHINA_POINTS = [
  "Receive a clear, itemized Samagri checklist once your ritual scope is finalized.",
  "For Live E-Poojas and select India rituals, Samagri can be arranged directly by our Seva Desk.",
  "Dakshina is discussed transparently during your inquiry call — no hidden charges or rigid online tiers.",
] as const;

export function PoojaCatalogSection() {
  const { services, locale } = useAppStore();
  const servicesCopy = SACRED_COPY[locale].servicesPage;

  const poojaServices = useMemo(
    () =>
      services
        .filter(
          (service) =>
            service.isActive &&
            service.kind === "pooja_vidhi" &&
            isInquiryService(service)
        )
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const { trackRef, activeIndex, onScroll, scrollToIndex } = useSnapCarousel(
    poojaServices.length
  );

  return (
    <section
      id="pooja-epooja"
      aria-labelledby="pooja-epooja-heading"
      className="scroll-mt-20 bg-ivory py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Real Pooja Altar Photography */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] leading-relaxed text-marigold">
              {servicesCopy.track2Heading}
            </p>
            <h2
              id="pooja-epooja-heading"
              className="mt-2.5 font-display text-3xl font-semibold leading-snug tracking-tight text-ink md:text-4xl"
            >
              Vedic Poojas, Havan &amp; Live NRI E-Pooja
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
              Whether performed in person in India or via Live Video Sankalp for
              overseas families, every ritual is tailored to your family&apos;s
              Muhurat and tradition, with Dakshina decided together on a call.
            </p>
          </div>

          <div className="lg:col-span-5">
            <EditorialPhotoFrame
              src={MEDIA_ASSETS.galleryVedicPooja.src}
              alt={MEDIA_ASSETS.galleryVedicPooja.alt}
              aspect={MEDIA_ASSETS.galleryVedicPooja.aspect}
              variant="framed"
              eyebrow={MEDIA_ASSETS.galleryVedicPooja.eyebrow}
              fallbackTitle={MEDIA_ASSETS.galleryVedicPooja.fallbackTitle}
              fallbackSubtitle={MEDIA_ASSETS.galleryVedicPooja.fallbackSubtitle}
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
        </div>

        {/* Pooja & Live E-Pooja Cards Grid (Swipe Carousel on Mobile) */}
        <div className="mt-10">
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
          >
            {poojaServices.map((service) => {
              const whatsappText = encodeURIComponent(
                `Radhe Radhe! I would like to connect to plan "${service.title}" and discuss auspicious Muhurat, Samagri & Dakshina.`
              );
              const whatsappHref = `${ACHARYA_PROFILE.whatsappUrl}?text=${whatsappText}`;

              return (
                <article
                  key={service.id}
                  className="group relative flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-border-subtle bg-parchment/75 p-6 transition-colors hover:border-marigold/80 md:w-auto md:max-w-none md:shrink"
                >
                {/* Understated marigold top hairline on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full bg-marigold opacity-0 transition-opacity group-hover:opacity-100"
                />

                <div>
                  {/* Top Metadata Row */}
                  <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/45 bg-[#FAF6F0]">
                        <VedicHavanArtwork className="h-8 w-8" />
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[10px] font-semibold text-kumkum">
                          {getPoojaDeliveryBadge(service)}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-border-subtle bg-ivory/75 px-2.5 py-0.5 text-[10px] font-medium text-umber">
                          {service.durationMinutes} Min Vidhi
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-marigold/45 bg-ivory px-2.5 py-1 text-[10px] font-semibold text-kumkum">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-marigold"
                      />
                      <span>{servicesCopy.inquiryPriceNote}</span>
                    </span>
                  </div>

                  {/* Title & Concise 2-Line Description */}
                  <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                    {service.title}
                  </h3>
                  {service.sanskritSubtitle ? (
                    <p
                      lang="sa"
                      className="mt-0.5 font-serif text-xs text-kumkum/90 sm:text-sm"
                    >
                      {service.sanskritSubtitle}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm leading-relaxed text-umber line-clamp-2">
                    {service.shortDescription}
                  </p>

                  {/* What's Included (3 Checkmarks) */}
                  <div className="mt-4 rounded-xl border border-border-subtle bg-ivory/70 p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                      What&apos;s Included
                    </p>
                    <ul className="mt-2 space-y-2">
                      {service.highlights.slice(0, 3).map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2 text-xs leading-relaxed text-ink/90 sm:text-sm"
                        >
                          <SacredCheckIcon />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Mobile-First Dual Action Footer */}
                <div className="mt-5 flex flex-col gap-2 border-t border-border-subtle pt-4">
                  <Link
                    href={`/contact?intent=pooja&service=${service.slug}`}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-4 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                  >
                    <span>Connect to Inquire</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:bg-ivory/90 sm:text-sm"
                  >
                    <span>WhatsApp Desk Directly</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-transparent px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:bg-ivory/75 sm:text-sm"
                  >
                    <span>View Offering Details</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
              );
            })}
          </div>

          <MobileCarouselDots
            count={poojaServices.length}
            activeIndex={activeIndex}
            onSelectIndex={scrollToIndex}
            label="Pooja and E-Pooja offerings carousel indicator"
          />
        </div>

        {/* Live NRI E-Pooja & Samagri Transparency Box */}
        <div className="mt-10 rounded-2xl border border-border-subtle bg-parchment p-6 md:p-8">
          <div className="grid grid-cols-1 gap-8 divide-y divide-border-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Left Column: How Live NRI E-Pooja Works */}
            <div className="md:pr-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
                Worldwide Sankalp Participation
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
                How Live NRI E-Pooja Works
              </h3>
              <ol className="mt-4 space-y-3">
                {NRI_EPOOJA_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-ivory font-display text-xs font-semibold text-kumkum">
                      0{index + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-umber">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Right Column: Samagri & Dakshina Clarity */}
            <div className="pt-8 md:pl-8 md:pt-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
                Transparent Coordination
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
                Samagri &amp; Dakshina Clarity
              </h3>
              <ol className="mt-4 space-y-3">
                {SAMAGRI_DAKSHINA_POINTS.map((point, index) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-ivory font-display text-xs font-semibold text-kumkum">
                      0{index + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-umber">{point}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
