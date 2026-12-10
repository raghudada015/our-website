"use client";

import { useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import type {
  DeliveryMode,
  IntakeRequirement,
  Service,
  ServiceBookingMode,
  ServiceCategory,
  ServiceKind,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

export interface ServiceEditDrawerProps {
  isOpen: boolean;
  service: Service | null;
  nextSortOrder: number;
  onClose: () => void;
  onSaved?: (savedTitle: string, isNew: boolean) => void;
}

const CATEGORY_OPTIONS: ReadonlyArray<{
  value: ServiceCategory;
  label: string;
  helper: string;
  bookingMode: ServiceBookingMode;
  kind: ServiceKind;
}> = [
  {
    value: "vedic_astrology",
    label: "Astrology (Kundli & Jyotish)",
    helper: "Fixed-slot paid consultation",
    bookingMode: "fixed-slot",
    kind: "consultation",
  },
  {
    value: "muhurat_vastu",
    label: "Vastu & Muhurat",
    helper: "Fixed-slot paid consultation",
    bookingMode: "fixed-slot",
    kind: "consultation",
  },
  {
    value: "online_pooja",
    label: "Live E-Pooja (NRI Video Sankalp)",
    helper: "Connect-to-finalize ritual",
    bookingMode: "connect-inquiry",
    kind: "pooja_vidhi",
  },
  {
    value: "in_person_vidhi",
    label: "Pooja & Vidhi (In-Person / Havan)",
    helper: "Connect-to-finalize ritual",
    bookingMode: "connect-inquiry",
    kind: "pooja_vidhi",
  },
  {
    value: "bhagwat_katha",
    label: "Shrimad Bhagwat Katha",
    helper: "Connect-to-finalize discourse event",
    bookingMode: "connect-inquiry",
    kind: "katha_inquiry",
  },
];

const QUICK_DURATIONS = [30, 45, 60, 90] as const;

const INQUIRY_LABEL_SUGGESTIONS = [
  "Connect for Muhurat & Dakshina",
  "Dakshina Discussed on Call",
  "Custom Event & Dates",
] as const;

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getBookingModeForCategory(
  category: ServiceCategory
): ServiceBookingMode {
  return category === "vedic_astrology" || category === "muhurat_vastu"
    ? "fixed-slot"
    : "connect-inquiry";
}

function getKindForCategory(category: ServiceCategory): ServiceKind {
  if (category === "vedic_astrology" || category === "muhurat_vastu") {
    return "consultation";
  }
  if (category === "bhagwat_katha") {
    return "katha_inquiry";
  }
  return "pooja_vidhi";
}

function getDefaultIntakeRequirements(
  category: ServiceCategory
): IntakeRequirement {
  if (category === "vedic_astrology") {
    return {
      requiresBirthDetails: true,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    };
  }
  if (category === "muhurat_vastu") {
    return {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: true,
      requiresSamagriPreference: false,
    };
  }
  if (category === "online_pooja") {
    return {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: true,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    };
  }
  return {
    requiresBirthDetails: false,
    requiresGotraAndSankalpam: true,
    requiresVenueAddress: true,
    requiresSamagriPreference: true,
  };
}

function ServiceEditDrawerBody({
  service,
  nextSortOrder,
  onClose,
  onSaved,
}: {
  service: Service | null;
  nextSortOrder: number;
  onClose: () => void;
  onSaved?: (savedTitle: string, isNew: boolean) => void;
}) {
  const { services, upsertService } = useAppStore();
  const isEditing = service !== null;

  const [title, setTitle] = useState(service?.title ?? "");
  const [slug, setSlug] = useState(service?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [category, setCategory] = useState<ServiceCategory>(
    service?.category ?? "vedic_astrology"
  );
  const [shortDescription, setShortDescription] = useState(
    service?.shortDescription ?? ""
  );
  const [isActive, setIsActive] = useState(service?.isActive ?? true);

  // Fixed-slot fields (Astrology & Vastu)
  const [inrFee, setInrFee] = useState(() =>
    service?.pricing ? String(Math.round(service.pricing.inrMinor / 100)) : "1100"
  );
  const [usdFee, setUsdFee] = useState(() =>
    service?.pricing ? String(Math.round(service.pricing.usdMinor / 100)) : "31"
  );
  const [durationMinutes, setDurationMinutes] = useState(() =>
    service?.durationMinutes && service.durationMinutes > 0
      ? String(service.durationMinutes)
      : "45"
  );
  const [supportsOnlineVideo, setSupportsOnlineVideo] = useState(() =>
    service
      ? service.deliveryModes.includes("online_video")
      : true
  );
  const [supportsInPerson, setSupportsInPerson] = useState(() =>
    service
      ? service.deliveryModes.includes("in_person_temple") ||
        service.deliveryModes.includes("in_person_residence")
      : true
  );

  // Connect-inquiry fields (Pooja, Live E-Pooja, Bhagwat Katha)
  const [pricingLabel, setPricingLabel] = useState(
    service?.pricingLabel ?? "Connect for Muhurat & Dakshina"
  );

  // Shared highlights
  const [highlightsText, setHighlightsText] = useState(() =>
    service?.highlights?.length ? service.highlights.join("\n") : ""
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  useDrawerBehavior(true, onClose);

  const bookingMode = getBookingModeForCategory(category);
  const isFixedSlot = bookingMode === "fixed-slot";

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!slugTouched) {
      setSlug(toSlug(nextTitle));
    }
    if (errors.title) {
      setErrors((prev) => ({ ...prev, title: "" }));
    }
  };

  const handleSlugChange = (nextSlug: string) => {
    setSlugTouched(true);
    setSlug(toSlug(nextSlug));
    if (errors.slug) {
      setErrors((prev) => ({ ...prev, slug: "" }));
    }
  };

  const handleCategoryChange = (nextCategory: ServiceCategory) => {
    setCategory(nextCategory);
    const nextBookingMode = getBookingModeForCategory(nextCategory);
    if (nextBookingMode === "connect-inquiry" && !pricingLabel.trim()) {
      setPricingLabel(
        nextCategory === "bhagwat_katha"
          ? "Custom Event & Dates"
          : "Connect for Muhurat & Dakshina"
      );
    }
    setErrors({});
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    const trimmedTitle = title.trim();
    const cleanedSlug = toSlug(slug || trimmedTitle);
    const trimmedDescription = shortDescription.trim();

    if (!trimmedTitle) {
      nextErrors.title = "Service title is required.";
    }
    if (!cleanedSlug) {
      nextErrors.slug = "A lowercase URL slug is required.";
    } else {
      const duplicateSlug = services.some(
        (existing) =>
          existing.slug.toLowerCase() === cleanedSlug &&
          existing.id !== service?.id
      );
      if (duplicateSlug) {
        nextErrors.slug = "Another service already uses this slug.";
      }
    }

    if (!trimmedDescription) {
      nextErrors.shortDescription = "Short summary is required.";
    }

    const parsedInr = Number(inrFee);
    const parsedUsd = Number(usdFee);
    const parsedDuration = Number(durationMinutes);

    if (isFixedSlot) {
      if (!Number.isFinite(parsedInr) || parsedInr <= 0) {
        nextErrors.inrFee = "Enter a valid INR fee greater than 0.";
      }
      if (!Number.isFinite(parsedUsd) || parsedUsd <= 0) {
        nextErrors.usdFee = "Enter a valid USD fee greater than 0.";
      }
      if (!Number.isFinite(parsedDuration) || parsedDuration < 15) {
        nextErrors.durationMinutes = "Duration must be at least 15 minutes.";
      }
      if (!supportsOnlineVideo && !supportsInPerson) {
        nextErrors.deliveryModes =
          "Select at least one consultation mode (Online Video or In-Person).";
      }
    } else if (!pricingLabel.trim()) {
      nextErrors.pricingLabel =
        "Provide a dignified inquiry label (e.g., Connect for Muhurat & Dakshina).";
    }

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const highlights = highlightsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean);

    let nextDeliveryModes: DeliveryMode[];
    if (isFixedSlot) {
      const modes: DeliveryMode[] = [];
      if (supportsOnlineVideo) {
        modes.push("online_video");
      }
      if (supportsInPerson) {
        const preservedInPerson = service?.deliveryModes.find(
          (m) => m === "in_person_temple" || m === "in_person_residence"
        );
        modes.push(
          preservedInPerson ??
            (category === "muhurat_vastu"
              ? "in_person_residence"
              : "in_person_temple")
        );
      }
      if (service?.deliveryModes.includes("online_audio")) {
        modes.push("online_audio");
      }
      nextDeliveryModes = modes;
    } else if (category === "online_pooja") {
      nextDeliveryModes = ["online_video"];
    } else if (category === "bhagwat_katha") {
      nextDeliveryModes = ["on_site_katha"];
    } else {
      nextDeliveryModes =
        service?.deliveryModes.length &&
        !service.deliveryModes.includes("on_site_katha")
          ? service.deliveryModes
          : ["in_person_residence", "online_video"];
    }

    const nowIso = new Date().toISOString();

    const payload: Service = {
      id: service?.id ?? `srv-${cleanedSlug.slice(0, 20)}-${Date.now().toString(36)}`,
      slug: cleanedSlug,
      title: trimmedTitle,
      sanskritSubtitle: service?.sanskritSubtitle,
      kind: getKindForCategory(category),
      bookingMode,
      category,
      shortDescription: trimmedDescription,
      fullDescription:
        service?.fullDescription && isEditing
          ? service.fullDescription
          : trimmedDescription,
      highlights:
        highlights.length > 0
          ? highlights
          : isFixedSlot
            ? [
                "Personalized 1-on-1 session with Pujya Shree Raghu Dada",
                "Timezone-synced fixed appointment",
              ]
            : [
                "Auspicious Muhurat & Sankalp coordination with the Seva Desk",
                "Dakshina decided transparently before confirmation",
              ],
      preparationNotes: service?.preparationNotes,
      deliveryModes: nextDeliveryModes,
      durationMinutes: isFixedSlot
        ? Math.round(parsedDuration)
        : category === "bhagwat_katha"
          ? 0
          : service?.durationMinutes || 90,
      bufferAfterMinutes: isFixedSlot ? service?.bufferAfterMinutes ?? 15 : 0,
      advanceBookingMinHours: service?.advanceBookingMinHours ?? 12,
      advanceBookingMaxDays: service?.advanceBookingMaxDays ?? 45,
      // Enforce strict business rule: null pricing for connect-inquiry services
      pricing: isFixedSlot
        ? {
            inrMinor: Math.round(parsedInr * 100),
            usdMinor: Math.round(parsedUsd * 100),
            pricingModel: "fixed",
            allowCurrencyConversion:
              service?.pricing?.allowCurrencyConversion ?? true,
          }
        : null,
      pricingLabel: isFixedSlot ? undefined : pricingLabel.trim(),
      intakeRequirements:
        service && service.category === category
          ? service.intakeRequirements
          : getDefaultIntakeRequirements(category),
      badge: service?.badge,
      isFeatured: service?.isFeatured ?? false,
      isActive,
      sortOrder: service?.sortOrder ?? nextSortOrder,
      createdAt: service?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    upsertService(payload);
    onSaved?.(trimmedTitle, !isEditing);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-border-subtle bg-[#FAF6F0]">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border-subtle bg-parchment px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              {isEditing ? "Edit Catalog Offering" : "New Catalog Offering"}
            </p>
            <h2
              id="service-drawer-title"
              className="truncate font-display text-lg font-semibold text-ink sm:text-xl"
            >
              {isEditing ? service.title : "Add Service"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close service editor drawer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-[#FAF6F0] px-4 text-sm font-semibold text-ink transition-colors hover:border-marigold"
          >
            Close
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-y-auto"
        >
          <div className="flex-1 space-y-6 p-4 sm:p-6">
            {/* Core Information */}
            <div className="space-y-4 rounded-xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
              <div>
                <label
                  htmlFor="srv-title"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Service Title <span className="text-kumkum">*</span>
                </label>
                <input
                  id="srv-title"
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g., Complete Janma Kundli & Life Guidance"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-subtle bg-[#FAF6F0] px-3.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                />
                {errors.title ? (
                  <p className="mt-1 text-xs font-medium text-kumkum">
                    {errors.title}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="srv-slug"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  URL Slug <span className="text-kumkum">*</span>
                </label>
                <input
                  id="srv-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="complete-janma-kundli-life-guidance"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-subtle bg-[#FAF6F0] px-3.5 font-mono text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none sm:text-sm"
                />
                <p className="mt-1 text-xs text-umber">
                  Used in links like{" "}
                  <span className="font-mono text-ink">
                    {isFixedSlot
                      ? `/book?service=${slug || "slug"}`
                      : `/contact?service=${slug || "slug"}`}
                  </span>
                </p>
                {errors.slug ? (
                  <p className="mt-1 text-xs font-medium text-kumkum">
                    {errors.slug}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="srv-category"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Category &amp; Booking Track
                </label>
                <select
                  id="srv-category"
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as ServiceCategory)
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-subtle bg-[#FAF6F0] px-3.5 text-base text-ink focus:border-kumkum focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Booking Mode Track Indicator (Enforced by Business Rule) */}
              <div className="rounded-lg border border-border-subtle bg-[#FAF6F0] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                    Booking Mode
                  </span>
                  <span
                    className={
                      isFixedSlot
                        ? "rounded-full border border-kumkum/30 bg-kumkum/10 px-2.5 py-0.5 text-xs font-semibold text-kumkum"
                        : "rounded-full border border-marigold/50 bg-marigold/15 px-2.5 py-0.5 text-xs font-semibold text-ink"
                    }
                  >
                    {isFixedSlot
                      ? "Fixed-Slot Paid Booking"
                      : "Connect-to-Finalize Inquiry"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-umber">
                  {isFixedSlot
                    ? "Astrology & Vastu services use fixed INR/USD fees and instant IST-synced slot checkout on /book."
                    : "Pooja, Live NRI E-Pooja & Shrimad Bhagwat Katha remain inquiry-first — no fixed prices are shown online so Muhurat, Samagri, and Dakshina are finalized directly."}
                </p>
              </div>

              <div>
                <label
                  htmlFor="srv-summary"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Short Summary <span className="text-kumkum">*</span>
                </label>
                <textarea
                  id="srv-summary"
                  rows={3}
                  value={shortDescription}
                  onChange={(e) => {
                    setShortDescription(e.target.value);
                    if (errors.shortDescription) {
                      setErrors((prev) => ({ ...prev, shortDescription: "" }));
                    }
                  }}
                  placeholder="Concise description shown on Home, Services, and Checkout..."
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-[#FAF6F0] p-3.5 text-base leading-relaxed text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                />
                {errors.shortDescription ? (
                  <p className="mt-1 text-xs font-medium text-kumkum">
                    {errors.shortDescription}
                  </p>
                ) : null}
              </div>

              {/* Active / Visible Toggle */}
              <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-border-subtle bg-[#FAF6F0] px-3.5 py-2.5">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Active &amp; Visible on Website
                  </p>
                  <p className="text-xs text-umber">
                    Pause anytime without losing service history
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-5 w-5 accent-kumkum"
                />
              </label>
            </div>

            {/* Conditional Pricing & Schedule / Inquiry Config */}
            {isFixedSlot ? (
              <div className="space-y-4 rounded-xl border border-border-subtle bg-[#FAF6F0] p-4 sm:p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
                    Fixed-Slot Pricing &amp; Duration
                  </p>
                  <p className="mt-0.5 text-xs text-umber">
                    Reflected immediately across /, /services, and /book.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="srv-inr"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      INR Fee (₹) <span className="text-kumkum">*</span>
                    </label>
                    <input
                      id="srv-inr"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      value={inrFee}
                      onChange={(e) => {
                        setInrFee(e.target.value);
                        if (errors.inrFee) {
                          setErrors((prev) => ({ ...prev, inrFee: "" }));
                        }
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-subtle bg-parchment/40 px-3.5 text-base font-medium text-ink focus:border-kumkum focus:outline-none"
                    />
                    {errors.inrFee ? (
                      <p className="mt-1 text-xs font-medium text-kumkum">
                        {errors.inrFee}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="srv-usd"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      USD Fee ($) <span className="text-kumkum">*</span>
                    </label>
                    <input
                      id="srv-usd"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      value={usdFee}
                      onChange={(e) => {
                        setUsdFee(e.target.value);
                        if (errors.usdFee) {
                          setErrors((prev) => ({ ...prev, usdFee: "" }));
                        }
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-subtle bg-parchment/40 px-3.5 text-base font-medium text-ink focus:border-kumkum focus:outline-none"
                    />
                    {errors.usdFee ? (
                      <p className="mt-1 text-xs font-medium text-kumkum">
                        {errors.usdFee}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="srv-duration"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                  >
                    Session Duration (Minutes){" "}
                    <span className="text-kumkum">*</span>
                  </label>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {QUICK_DURATIONS.map((mins) => {
                      const active = Number(durationMinutes) === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => {
                            setDurationMinutes(String(mins));
                            if (errors.durationMinutes) {
                              setErrors((prev) => ({
                                ...prev,
                                durationMinutes: "",
                              }));
                            }
                          }}
                          className={
                            active
                              ? "min-h-[44px] rounded-lg border border-kumkum bg-kumkum px-3.5 text-sm font-semibold text-[#FAF6F0]"
                              : "min-h-[44px] rounded-lg border border-border-subtle bg-parchment/60 px-3.5 text-sm font-medium text-ink hover:border-marigold"
                          }
                        >
                          {mins} mins
                        </button>
                      );
                    })}
                    <input
                      id="srv-duration"
                      type="number"
                      min={15}
                      step={5}
                      inputMode="numeric"
                      value={durationMinutes}
                      onChange={(e) => {
                        setDurationMinutes(e.target.value);
                        if (errors.durationMinutes) {
                          setErrors((prev) => ({
                            ...prev,
                            durationMinutes: "",
                          }));
                        }
                      }}
                      aria-label="Custom session duration in minutes"
                      className="min-h-[44px] w-24 rounded-lg border border-border-subtle bg-parchment/40 px-3 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>
                  {errors.durationMinutes ? (
                    <p className="mt-1 text-xs font-medium text-kumkum">
                      {errors.durationMinutes}
                    </p>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                    Supported Consultation Modes{" "}
                    <span className="text-kumkum">*</span>
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-border-subtle bg-parchment/50 px-3.5 py-2">
                      <input
                        type="checkbox"
                        checked={supportsOnlineVideo}
                        onChange={(e) => {
                          setSupportsOnlineVideo(e.target.checked);
                          if (errors.deliveryModes) {
                            setErrors((prev) => ({
                              ...prev,
                              deliveryModes: "",
                            }));
                          }
                        }}
                        className="h-4 w-4 accent-kumkum"
                      />
                      <span className="text-sm font-medium text-ink">
                        Online Video
                      </span>
                    </label>

                    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-border-subtle bg-parchment/50 px-3.5 py-2">
                      <input
                        type="checkbox"
                        checked={supportsInPerson}
                        onChange={(e) => {
                          setSupportsInPerson(e.target.checked);
                          if (errors.deliveryModes) {
                            setErrors((prev) => ({
                              ...prev,
                              deliveryModes: "",
                            }));
                          }
                        }}
                        className="h-4 w-4 accent-kumkum"
                      />
                      <span className="text-sm font-medium text-ink">
                        In-Person
                      </span>
                    </label>
                  </div>
                  {errors.deliveryModes ? (
                    <p className="mt-1 text-xs font-medium text-kumkum">
                      {errors.deliveryModes}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="space-y-4 rounded-xl border border-border-subtle bg-[#FAF6F0] p-4 sm:p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
                    Inquiry Label (No Fixed Numeric Pricing)
                  </p>
                  <p className="mt-0.5 text-xs text-umber">
                    Shown instead of any rupee or dollar amount so devotees connect
                    with the desk first.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="srv-inquiry-label"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                  >
                    Display Label <span className="text-kumkum">*</span>
                  </label>
                  <input
                    id="srv-inquiry-label"
                    type="text"
                    value={pricingLabel}
                    onChange={(e) => {
                      setPricingLabel(e.target.value);
                      if (errors.pricingLabel) {
                        setErrors((prev) => ({ ...prev, pricingLabel: "" }));
                      }
                    }}
                    placeholder="Connect for Muhurat & Dakshina"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-subtle bg-parchment/40 px-3.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
                  />
                  {errors.pricingLabel ? (
                    <p className="mt-1 text-xs font-medium text-kumkum">
                      {errors.pricingLabel}
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {INQUIRY_LABEL_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          setPricingLabel(suggestion);
                          if (errors.pricingLabel) {
                            setErrors((prev) => ({ ...prev, pricingLabel: "" }));
                          }
                        }}
                        className="min-h-[36px] rounded-full border border-border-subtle bg-parchment px-3 text-xs font-medium text-umber transition-colors hover:border-marigold hover:text-ink"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Highlights Editor */}
            <div className="rounded-xl border border-border-subtle bg-parchment/50 p-4 sm:p-5">
              <label
                htmlFor="srv-highlights"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
              >
                What&apos;s Included / Highlights (One per line)
              </label>
              <textarea
                id="srv-highlights"
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={
                  "Complete Lagna & Navamsha analysis\nPractical Sattvik remedies\nTimezone-synced video consultation"
                }
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-[#FAF6F0] p-3.5 text-base leading-relaxed text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
              <p className="mt-1 text-xs text-umber">
                Each line appears as a clean bullet on the Services page.
              </p>
            </div>
          </div>

          {/* Sticky Drawer Footer */}
          <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-2.5 border-t border-border-subtle bg-parchment px-4 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-subtle bg-[#FAF6F0] px-5 text-sm font-semibold text-ink transition-colors hover:border-marigold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-kumkum bg-kumkum px-6 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-kumkum/90"
            >
              {isEditing ? "Save Changes" : "Create Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ServiceEditDrawer({
  isOpen,
  service,
  nextSortOrder,
  onClose,
  onSaved,
}: ServiceEditDrawerProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <ServiceEditDrawerBody
      key={service?.id ?? "create-new-service"}
      service={service}
      nextSortOrder={nextSortOrder}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}
