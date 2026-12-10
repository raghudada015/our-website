"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import {
  formatServicePriceLabel,
  isFixedSlotService,
} from "@/lib/currency";
import type { Service, ServiceCategory } from "@/lib/types";

type CategoryFilterId = "all" | "astrology_vastu" | "pooja" | "katha";

const CATEGORY_FILTERS: ReadonlyArray<{
  id: CategoryFilterId;
  label: string;
}> = [
  { id: "all", label: "All Offerings" },
  { id: "astrology_vastu", label: "Astrology & Vastu" },
  { id: "pooja", label: "Pooja & Live E-Pooja" },
  { id: "katha", label: "Bhagwat Katha" },
];

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  vedic_astrology: "Vedic Astrology",
  muhurat_vastu: "Vastu Shastra",
  online_pooja: "Live E-Pooja",
  in_person_vidhi: "Pooja & Vidhi",
  bhagwat_katha: "Bhagwat Katha",
};

function getDeliveryModeBadge(service: Service): string {
  if (service.kind === "katha_inquiry") {
    return "On-Site Event";
  }
  if (service.category === "online_pooja") {
    return "Live Video from India";
  }

  const hasOnline = service.deliveryModes.some(
    (mode) => mode === "online_video" || mode === "online_audio"
  );
  const hasInPerson = service.deliveryModes.some(
    (mode) =>
      mode === "in_person_residence" || mode === "in_person_temple"
  );

  if (hasOnline && hasInPerson) {
    return service.category === "in_person_vidhi"
      ? "On-Site / Online"
      : "Online / In-Person";
  }
  if (hasOnline) {
    return "Online Video";
  }
  return "In-Person";
}

function matchesFilter(service: Service, filter: CategoryFilterId): boolean {
  if (filter === "all") return true;
  if (filter === "astrology_vastu") {
    return (
      service.category === "vedic_astrology" ||
      service.category === "muhurat_vastu"
    );
  }
  if (filter === "pooja") {
    return (
      service.category === "online_pooja" ||
      service.category === "in_person_vidhi"
    );
  }
  return service.category === "bhagwat_katha";
}

export function FeaturedServicesSection() {
  const [activeFilter, setActiveFilter] = useState<CategoryFilterId>("all");
  const { services } = useAppStore();
  const { currency } = usePreferences();

  const displayedServices = useMemo(() => {
    const active = services.filter((service) => service.isActive);

    if (activeFilter === "all") {
      return [...active]
        .sort((a, b) => {
          if (a.isFeatured !== b.isFeatured) {
            return a.isFeatured ? -1 : 1;
          }
          return a.sortOrder - b.sortOrder;
        })
        .slice(0, 6);
    }

    return active
      .filter((service) => matchesFilter(service, activeFilter))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [activeFilter, services]);

  return (
    <section
      aria-labelledby="featured-services-heading"
      className="bg-ivory py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            Sacred Offerings
          </p>
          <h2
            id="featured-services-heading"
            className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
          >
            Personal Guidance, Vedic Rituals &amp; Shrimad Bhagwat Katha
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
            Book fixed-slot Vedic astrology and Vastu consultations online, or
            connect directly with our desk to plan personalized Pooja Vidhis and
            Shrimad Bhagwat Kathas.
          </p>
        </div>

        {/* Interactive Category Filter Pills */}
        <div className="mt-8 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div
            role="group"
            aria-label="Filter sacred offerings by category"
            className="inline-flex min-w-full flex-nowrap items-center gap-2.5 pb-1 sm:flex-wrap"
          >
            {CATEGORY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  aria-pressed={isActive}
                  className={`inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "border border-kumkum bg-kumkum text-ivory"
                      : "border border-border-subtle bg-parchment/55 text-ink hover:border-marigold hover:bg-parchment"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Service Cards Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedServices.map((service) => {
            const isFixedSlot = isFixedSlotService(service);
            const isKatha = service.kind === "katha_inquiry";
            const isPoojaInquiry = !isFixedSlot && !isKatha;

            const priceOrInquiryLabel = formatServicePriceLabel(
              service,
              currency
            );

            const durationLabel = isKatha
              ? "Multi-day Event"
              : isPoojaInquiry
                ? "Personalized Vidhi"
                : `${service.durationMinutes} mins`;

            const ctaHref = isFixedSlot
              ? `/book?service=${service.slug}`
              : isKatha
                ? "/contact?intent=katha"
                : `/contact?intent=pooja&service=${service.slug}`;

            const ctaLabel = isFixedSlot
              ? "Book Fixed Slot"
              : isKatha
                ? "Inquire for Katha Dates"
                : "Connect to Plan Pooja";

            return (
              <article
                key={service.id}
                className="group relative flex flex-col rounded-2xl border border-border-subtle bg-parchment/60 p-6 transition-colors hover:border-marigold/80"
              >
                {/* Subtle top marigold hairline accent on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full bg-marigold opacity-0 transition-opacity group-hover:opacity-100"
                />

                {/* Top Metadata Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full border border-border-subtle bg-ivory px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-kumkum">
                    {CATEGORY_LABELS[service.category]}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-marigold/40 bg-ivory/80 px-2.5 py-0.5 text-[11px] font-medium text-umber">
                    {getDeliveryModeBadge(service)}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink">
                  {service.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-umber">
                  {service.shortDescription}
                </p>

                {/* Practical Details Row */}
                <div className="mt-auto pt-5">
                  <div className="flex items-end justify-between gap-4 border-t border-border-subtle pt-4">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-umber">
                        {isFixedSlot ? "Duration" : "Format"}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {durationLabel}
                      </p>
                    </div>

                    <div className="text-right">
                      {isFixedSlot ? (
                        <>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-umber">
                            Consultation Fee
                          </p>
                          <p className="mt-0.5 font-display text-xl font-semibold leading-none text-kumkum">
                            {priceOrInquiryLabel}
                          </p>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-marigold/45 bg-ivory px-3 py-1 text-xs font-semibold text-umber">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-marigold"
                          />
                          <span>
                            {service.pricingLabel ??
                              (isKatha
                                ? "Custom Event & Dates"
                                : "Connect for Muhurat & Dakshina")}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Full-width Mobile-Friendly CTA */}
                  <Link
                    href={ctaHref}
                    className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isFixedSlot
                        ? "border-kumkum bg-kumkum text-ivory hover:border-marigold hover:bg-kumkum-hover"
                        : isPoojaInquiry
                          ? "border-kumkum bg-ivory text-kumkum hover:border-marigold hover:bg-parchment"
                          : "border-border-strong bg-ivory text-ink hover:border-marigold hover:bg-parchment"
                    }`}
                  >
                    <span>{ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Section Footer Row */}
        <div className="mt-10 flex justify-center border-t border-border-subtle pt-8 md:justify-end">
          <Link
            href="/services"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-kumkum underline decoration-marigold/70 underline-offset-4 transition-colors hover:text-kumkum-hover"
          >
            <span>Explore Complete Service Catalog &amp; Samagri Details</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
