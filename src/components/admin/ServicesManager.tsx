"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  formatMoney,
  isFixedSlotService,
  isInquiryService,
} from "@/lib/currency";
import type { DeliveryMode, Service, ServiceCategory } from "@/lib/types";
import { ReflectionsManager } from "./ReflectionsManager";
import { ServiceEditDrawer } from "./ServiceEditDrawer";

type TrackFilter = "all" | "fixed-slot" | "connect-inquiry";

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  vedic_astrology: "Astrology",
  muhurat_vastu: "Vastu & Muhurat",
  online_pooja: "Live E-Pooja",
  in_person_vidhi: "Pooja & Vidhi",
  bhagwat_katha: "Bhagwat Katha",
};

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person",
  in_person_residence: "On-Site / In-Person",
  on_site_katha: "On-Site Katha",
};

function formatModesSummary(modes: DeliveryMode[]): string {
  const labels = Array.from(new Set(modes.map((m) => MODE_LABELS[m] ?? m)));
  return labels.join(" • ");
}

export function ServicesManager() {
  const { services, toggleServiceActive } = useAppStore();

  const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const sortedServices = useMemo(
    () => [...services].sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const fixedSlotServices = useMemo(
    () => sortedServices.filter((service) => isFixedSlotService(service)),
    [sortedServices]
  );

  const inquiryServices = useMemo(
    () => sortedServices.filter((service) => isInquiryService(service)),
    [sortedServices]
  );

  const editingService = useMemo(
    () =>
      editingServiceId
        ? sortedServices.find((s) => s.id === editingServiceId) ?? null
        : null,
    [editingServiceId, sortedServices]
  );

  const nextSortOrder = useMemo(() => {
    const maxOrder = sortedServices.reduce(
      (max, item) => Math.max(max, item.sortOrder),
      0
    );
    return maxOrder + 1;
  }, [sortedServices]);

  const handleOpenCreate = () => {
    setEditingServiceId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (service: Service) => {
    setEditingServiceId(service.id);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingServiceId(null);
  };

  const handleSaved = (savedTitle: string, isNew: boolean) => {
    setSavedBanner(
      isNew
        ? `Added "${savedTitle}" to the live catalog.`
        : `Updated "${savedTitle}" across the live website.`
    );
  };

  const showFixedSection =
    trackFilter === "all" || trackFilter === "fixed-slot";
  const showInquirySection =
    trackFilter === "all" || trackFilter === "connect-inquiry";

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Catalog &amp; Pricing Controls
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Services &amp; Dual-Currency Pricing
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-umber">
            Manage Astrology &amp; Vastu fixed fees (INR &amp; USD) alongside
            connect-to-finalize Pooja and Katha offerings. Changes update the
            public catalog and{" "}
            <span className="font-mono text-xs text-ink">/book</span> checkout
            immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-kumkum bg-kumkum px-5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-kumkum/90"
        >
          + Add Service
        </button>
      </div>

      {/* Save Confirmation Banner */}
      {savedBanner ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-marigold/60 bg-parchment px-4 py-3 text-sm text-ink"
        >
          <p className="font-medium">{savedBanner}</p>
          <button
            type="button"
            onClick={() => setSavedBanner(null)}
            className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-umber hover:text-ink"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Track Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter offerings by booking track"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            {
              id: "all" as const,
              label: `All Offerings (${sortedServices.length})`,
            },
            {
              id: "fixed-slot" as const,
              label: `Fixed-Slot (Astrology & Vastu) (${fixedSlotServices.length})`,
            },
            {
              id: "connect-inquiry" as const,
              label: `Connect-to-Finalize (Pooja & Katha) (${inquiryServices.length})`,
            },
          ] as const
        ).map((pill) => {
          const active = trackFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTrackFilter(pill.id)}
              className={
                active
                  ? "min-h-[44px] rounded-full border border-kumkum bg-kumkum px-4 text-xs font-semibold text-[#FAF6F0] sm:text-sm"
                  : "min-h-[44px] rounded-full border border-border-subtle bg-parchment/70 px-4 text-xs font-medium text-umber transition-colors hover:border-marigold hover:text-ink sm:text-sm"
              }
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Section 1: Fixed-Slot Consultations (Astrology & Vastu) */}
      {showFixedSection ? (
        <section
          aria-labelledby="fixed-slot-section-heading"
          className="space-y-4 rounded-2xl border border-border-subtle bg-parchment/50 p-4 sm:p-6"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-kumkum">
                Track 01 • Instant Paid Booking
              </p>
              <h2
                id="fixed-slot-section-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                Fixed-Slot Consultations (Astrology &amp; Vastu)
              </h2>
            </div>
            <p className="text-xs text-umber">
              {fixedSlotServices.filter((s) => s.isActive).length} active on{" "}
              <span className="font-mono text-ink">/book</span>
            </p>
          </div>

          {fixedSlotServices.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle bg-[#FAF6F0] p-6 text-center text-sm text-umber">
              No Astrology or Vastu consultations configured yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {fixedSlotServices.map((service) => {
                const inrText = service.pricing
                  ? formatMoney({
                      amountMinor: service.pricing.inrMinor,
                      currency: "INR",
                    })
                  : "—";
                const usdText = service.pricing
                  ? formatMoney({
                      amountMinor: service.pricing.usdMinor,
                      currency: "USD",
                    })
                  : "—";

                return (
                  <article
                    key={service.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                      service.isActive
                        ? "border-border-subtle bg-[#FAF6F0]"
                        : "border-border-subtle/70 bg-parchment/40 opacity-80"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-umber">
                          {CATEGORY_LABELS[service.category]}
                        </span>
                        <span
                          className={
                            service.isActive
                              ? "rounded-full border border-marigold/50 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink"
                              : "rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-umber"
                          }
                        >
                          {service.isActive ? "Active" : "Paused"}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-umber sm:text-sm">
                        {service.shortDescription}
                      </p>

                      {/* Dual-Currency & Duration Block */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-parchment/60 px-3.5 py-2.5">
                        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                          <span className="text-kumkum">{inrText}</span>
                          <span className="text-umber/60" aria-hidden="true">
                            •
                          </span>
                          <span>{usdText}</span>
                        </div>
                        <span className="text-xs font-medium text-umber">
                          {service.durationMinutes} mins
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs text-umber">
                        Modes: {formatModesSummary(service.deliveryModes)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-4">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(service)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-kumkum/40 bg-[#FAF6F0] px-3.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-kumkum hover:text-[#FAF6F0] sm:text-sm"
                      >
                        Edit Fee &amp; Details
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleServiceActive(service.id)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-subtle bg-parchment/70 px-4 text-xs font-semibold text-ink transition-colors hover:border-marigold sm:text-sm"
                      >
                        {service.isActive ? "Pause" : "Activate"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {/* Section 2: Personalized Offerings (Pooja, Live E-Pooja & Bhagwat Katha) */}
      {showInquirySection ? (
        <section
          aria-labelledby="inquiry-section-heading"
          className="space-y-4 rounded-2xl border border-border-subtle bg-parchment/50 p-4 sm:p-6"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
                Track 02 • Connect-to-Finalize (No Fixed Prices)
              </p>
              <h2
                id="inquiry-section-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                Personalized Offerings (Pooja, Live E-Pooja &amp; Bhagwat
                Katha)
              </h2>
            </div>
            <p className="text-xs text-umber">
              {inquiryServices.filter((s) => s.isActive).length} active on{" "}
              <span className="font-mono text-ink">/services</span>
            </p>
          </div>

          {inquiryServices.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle bg-[#FAF6F0] p-6 text-center text-sm text-umber">
              No Pooja or Bhagwat Katha offerings configured yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {inquiryServices.map((service) => (
                <article
                  key={service.id}
                  className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                    service.isActive
                      ? "border-border-subtle bg-[#FAF6F0]"
                      : "border-border-subtle/70 bg-parchment/40 opacity-80"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-umber">
                        {CATEGORY_LABELS[service.category]}
                      </span>
                      <span
                        className={
                          service.isActive
                            ? "rounded-full border border-marigold/50 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink"
                            : "rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-umber"
                        }
                      >
                        {service.isActive ? "Active" : "Paused"}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-umber sm:text-sm">
                      {service.shortDescription}
                    </p>

                    {/* Dignified Inquiry Label Pill — zero numeric pricing */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-parchment/60 px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-kumkum sm:text-sm">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-marigold"
                          aria-hidden="true"
                        />
                        {service.pricingLabel ??
                          "Connect for Muhurat & Dakshina"}
                      </span>
                      <span className="text-[11px] font-medium text-umber">
                        Direct Desk Call
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs text-umber">
                      Modes: {formatModesSummary(service.deliveryModes)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(service)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-kumkum/40 bg-[#FAF6F0] px-3.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-kumkum hover:text-[#FAF6F0] sm:text-sm"
                    >
                      Edit Details
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleServiceActive(service.id)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-subtle bg-parchment/70 px-4 text-xs font-semibold text-ink transition-colors hover:border-marigold sm:text-sm"
                    >
                      {service.isActive ? "Pause" : "Activate"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* Section 3: Devotee Reflections & Blessings Curator */}
      <ReflectionsManager />

      {/* Create / Edit Slide-Over Drawer */}
      <ServiceEditDrawer
        isOpen={drawerOpen}
        service={editingService}
        nextSortOrder={nextSortOrder}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
    </div>
  );
}
