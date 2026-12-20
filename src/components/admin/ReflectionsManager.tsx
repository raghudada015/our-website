"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  buildReviewCollectUrl,
  buildReviewRequestWhatsAppUrl,
} from "@/lib/reviewLinks";
import { AdminMutationBanner } from "./AdminMutationBanner";
import {
  clampStarRating,
  SacredStarRatingDisplay,
  SacredStarRatingInput,
} from "@/components/ui/SacredStarRating";
import type {
  DevoteeReflection,
  ReflectionOfferingCategory,
  ReflectionRegion,
} from "@/lib/types";

const REGION_OPTIONS: ReadonlyArray<ReflectionRegion> = [
  "India",
  "Global / NRI",
];

const OFFERING_OPTIONS: ReadonlyArray<ReflectionOfferingCategory> = [
  "Astrology & Kundli",
  "Vastu Shastra",
  "Live NRI E-Pooja",
  "Shrimad Bhagwat Katha",
];

interface ReflectionFormState {
  id: string | null;
  devoteeName: string;
  city: string;
  country: string;
  region: ReflectionRegion;
  offeringCategory: ReflectionOfferingCategory;
  rating: number;
  quote: string;
  isFeatured: boolean;
  isPublished: boolean;
}

function createEmptyReflectionForm(): ReflectionFormState {
  return {
    id: null,
    devoteeName: "",
    city: "",
    country: "",
    region: "India",
    offeringCategory: "Astrology & Kundli",
    rating: 5,
    quote: "",
    isFeatured: false,
    isPublished: true,
  };
}

export function ReflectionsManager() {
  const {
    devoteeReflections,
    upsertDevoteeReflection,
    deleteDevoteeReflection,
  } = useAppStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formState, setFormState] = useState<ReflectionFormState>(() =>
    createEmptyReflectionForm()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [copiedReviewLink, setCopiedReviewLink] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  const reviewCollectUrl = useMemo(() => buildReviewCollectUrl(), []);
  const genericWhatsAppShareUrl = useMemo(
    () => buildReviewRequestWhatsAppUrl(),
    []
  );

  const handleCopyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewCollectUrl);
      setCopiedReviewLink(true);
      window.setTimeout(() => setCopiedReviewLink(false), 2500);
    } catch {
      setCopiedReviewLink(false);
    }
  };

  const pendingCount = useMemo(
    () => devoteeReflections.filter((item) => !item.isPublished).length,
    [devoteeReflections]
  );

  const sortedReflections = useMemo(() => {
    return [...devoteeReflections].sort((a, b) => {
      if (a.isPublished !== b.isPublished) {
        return Number(a.isPublished) - Number(b.isPublished);
      }
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [devoteeReflections]);

  const handleToggleAdd = () => {
    setFormError(null);
    setFeedbackMsg(null);
    if (isFormOpen && formState.id === null) {
      setIsFormOpen(false);
      return;
    }
    setFormState(createEmptyReflectionForm());
    setIsFormOpen(true);
  };

  const handleEdit = (item: DevoteeReflection) => {
    setFormError(null);
    setFeedbackMsg(null);
    setFormState({
      id: item.id,
      devoteeName: item.devoteeName,
      city: item.city,
      country: item.country,
      region: item.region,
      offeringCategory: item.offeringCategory,
      rating: clampStarRating(item.rating),
      quote: item.quote,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
    });
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setFormError(null);
    setFormState(createEmptyReflectionForm());
  };

  const runToggleReflection = async (
    item: DevoteeReflection,
    patch: Partial<DevoteeReflection>,
    successText: string
  ) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyItemId(item.id);
    const result = await upsertDevoteeReflection({
      ...item,
      ...patch,
    });
    setBusyItemId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to update reflection from ${item.devoteeName}.`
      );
      return;
    }
    setFeedbackMsg(successText);
  };

  const handleTogglePublished = async (item: DevoteeReflection) => {
    const nextPublished = !item.isPublished;
    await runToggleReflection(
      item,
      { isPublished: nextPublished },
      nextPublished
        ? `Published reflection from ${item.devoteeName}.`
        : `Unpublished reflection from ${item.devoteeName}.`
    );
  };

  const handleToggleFeatured = async (item: DevoteeReflection) => {
    const nextFeatured = !item.isFeatured;
    await runToggleReflection(
      item,
      {
        isFeatured: nextFeatured,
        isPublished: nextFeatured ? true : item.isPublished,
      },
      nextFeatured
        ? `Pinned ${item.devoteeName}'s reflection to Featured on Home.`
        : `Removed Featured highlight for ${item.devoteeName}.`
    );
  };

  const handleDelete = async (item: DevoteeReflection) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyItemId(item.id);
    const result = await deleteDevoteeReflection(item.id);
    setBusyItemId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to remove reflection from ${item.devoteeName}.`
      );
      return;
    }
    if (formState.id === item.id) {
      setIsFormOpen(false);
      setFormState(createEmptyReflectionForm());
    }
    setFeedbackMsg(`Removed reflection from ${item.devoteeName}.`);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setActionError(null);
    setFeedbackMsg(null);

    const devoteeName = formState.devoteeName.trim();
    const city = formState.city.trim();
    const country = formState.country.trim();
    const quote = formState.quote.trim();

    if (!devoteeName || !city || !country || !quote) {
      setFormError(
        "Please fill in devotee name, city, country, and the reflection quote."
      );
      return;
    }

    const nextItem: DevoteeReflection = {
      id: formState.id ?? `ref-${Date.now().toString(36)}`,
      devoteeName,
      city,
      country,
      region: formState.region,
      offeringCategory: formState.offeringCategory,
      rating: clampStarRating(formState.rating),
      quote,
      isFeatured: formState.isFeatured,
      isPublished: formState.isPublished,
    };

    setIsSaving(true);
    const result = await upsertDevoteeReflection(nextItem);
    setIsSaving(false);
    if (!result.ok) {
      setFormError(
        result.error ??
          "Unable to save devotee reflection to Supabase. Please retry."
      );
      return;
    }

    setIsFormOpen(false);
    setFormState(createEmptyReflectionForm());
    setFeedbackMsg(
      formState.id
        ? `Updated reflection from ${nextItem.devoteeName}.`
        : `Added reflection from ${nextItem.devoteeName}.`
    );
  };

  return (
    <section
      aria-labelledby="reflections-manager-heading"
      className="bg-[#FAF6F0] border border-border-subtle p-5 md:p-6 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
            CURATED TESTIMONIAL PLAQUES • INDIA &amp; NRI
          </p>
          <h2
            id="reflections-manager-heading"
            className="mt-1 font-display text-xl font-semibold text-ink"
          >
            Devotee Reflections &amp; Blessings
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-umber">
            Curate verified family notes displayed cleanly on the Home and
            Services pages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAdd}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
        >
          {isFormOpen && formState.id === null
            ? "Close Form"
            : "+ Add Reflection"}
        </button>
      </div>

      {pendingCount > 0 ? (
        <div
          role="status"
          className="border border-[#C88A2B] bg-[#F3ECE1] px-4 py-3 text-sm font-medium text-ink"
        >
          {pendingCount} devotee reflection(s) awaiting desk review
        </div>
      ) : null}

      {/* Direct Client Review Collection Link Box */}
      <div className="space-y-2.5 border border-[#C59B27]/45 bg-[#F3ECE1]/80 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-marigold">
              Client Review Collection Link
            </p>
            <p className="mt-0.5 text-xs text-umber">
              Share this direct link with devotees after a consultation, Pooja, or
              Katha to collect verified testimonials.
            </p>
            <p className="mt-1.5 break-all font-mono text-xs font-semibold text-ink">
              {reviewCollectUrl}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyReviewLink()}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
            >
              {copiedReviewLink ? "Copied Review Link ✓" : "Copy Review Link"}
            </button>
            <a
              href={genericWhatsAppShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center border border-[#C59B27]/55 bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum"
            >
              Share on WhatsApp ↗
            </a>
            <a
              href="/review"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
            >
              Preview Form ↗
            </a>
          </div>
        </div>
      </div>

      <AdminMutationBanner
        successMessage={feedbackMsg}
        errorMessage={actionError}
        onDismissSuccess={() => setFeedbackMsg(null)}
        onDismissError={() => setActionError(null)}
      />

      {isFormOpen ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="border border-border-subtle bg-parchment/75 p-4 md:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <h3 className="font-display text-base font-semibold text-ink">
              {formState.id
                ? "Edit Devotee Reflection"
                : "New Devotee Reflection"}
            </h3>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex min-h-[44px] items-center justify-center px-3 text-xs font-medium text-umber underline underline-offset-4 hover:text-ink"
            >
              Cancel
            </button>
          </div>

          {formError ? (
            <div
              role="alert"
              className="border border-kumkum/35 bg-kumkum/10 px-3.5 py-2.5 text-xs text-kumkum"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="ref-devotee-name"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Devotee / Family Name *
              </label>
              <input
                id="ref-devotee-name"
                type="text"
                required
                value={formState.devoteeName}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    devoteeName: e.target.value,
                  }))
                }
                placeholder="e.g., Chirag & Neha Patel"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ref-offering"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Offering Category *
              </label>
              <select
                id="ref-offering"
                value={formState.offeringCategory}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    offeringCategory: e.target
                      .value as ReflectionOfferingCategory,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              >
                {OFFERING_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ref-city"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                City *
              </label>
              <input
                id="ref-city"
                type="text"
                required
                value={formState.city}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, city: e.target.value }))
                }
                placeholder="e.g., Edison, NJ or Ahmedabad"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ref-country"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
                >
                  Country *
                </label>
                <input
                  id="ref-country"
                  type="text"
                  required
                  value={formState.country}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      country: e.target.value,
                    }))
                  }
                  placeholder="e.g., United States"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ref-region"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
                >
                  Region *
                </label>
                <select
                  id="ref-region"
                  value={formState.region}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      region: e.target.value as ReflectionRegion,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                >
                  {REGION_OPTIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <SacredStarRatingInput
                idPrefix="ref-admin-rating"
                value={formState.rating}
                onChange={(nextRating) =>
                  setFormState((prev) => ({ ...prev, rating: nextRating }))
                }
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="ref-quote"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Reflection Quote (2–3 concise sentences) *
              </label>
              <textarea
                id="ref-quote"
                rows={3}
                required
                value={formState.quote}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, quote: e.target.value }))
                }
                placeholder="Share the devotee's grounded reflection in respectful language..."
                className="mt-1.5 w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2.5 text-base leading-relaxed text-ink focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={formState.isPublished}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      isPublished: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-kumkum"
                />
                <span>Published on Website</span>
              </label>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={formState.isFeatured}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      isFeatured: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-kumkum"
                />
                <span>Featured First</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink hover:border-marigold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory hover:bg-[#611515] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <span
                    aria-hidden="true"
                    className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-ivory/35 border-t-ivory"
                  />
                ) : null}
                {isSaving
                  ? "Saving..."
                  : formState.id
                    ? "Save Changes"
                    : "Save Reflection"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {sortedReflections.length === 0 ? (
        <div className="border border-dashed border-border-subtle bg-parchment/50 p-6 text-center text-sm text-umber">
          No devotee reflections added yet. Use{" "}
          <span className="font-semibold text-ink">+ Add Reflection</span> above
          to publish family blessings.
        </div>
      ) : (
        <ul className="space-y-3">
          {sortedReflections.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-4 border border-border-subtle bg-parchment/55 p-4 lg:flex-row lg:items-start lg:justify-between"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-ink">
                    {item.offeringCategory}
                  </span>
                  <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-umber">
                    {item.region}
                  </span>
                  <span className="inline-flex items-center gap-1.5 border border-marigold/40 bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                    <SacredStarRatingDisplay
                      rating={item.rating}
                      sizeClassName="h-3.5 w-3.5"
                    />
                    <span className="tabular-nums">
                      {clampStarRating(item.rating)}/5
                    </span>
                  </span>
                  {item.isFeatured ? (
                    <span className="border border-marigold/55 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5012]">
                      Featured
                    </span>
                  ) : null}
                  <span
                    className={`border px-2.5 py-0.5 text-[11px] font-medium ${
                      item.isPublished
                        ? "border-[#2D6A4F]/30 bg-[#2D6A4F]/10 text-[#1B4332]"
                        : "border-[#C88A2B] bg-[#FAF6F0] text-[#7A1C1C]"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Pending Review"}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-ink">
                  &ldquo;{item.quote}&rdquo;
                </p>

                <p className="text-xs font-medium text-umber">
                  <span className="text-ink">{item.devoteeName}</span> —{" "}
                  {item.city}, {item.country}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  disabled={busyItemId === item.id}
                  className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggleFeatured(item)}
                  disabled={busyItemId === item.id}
                  className={
                    item.isFeatured
                      ? "inline-flex min-h-[44px] items-center justify-center border border-marigold bg-marigold/15 px-3.5 py-2 text-xs font-semibold text-[#7A5012] transition-colors disabled:opacity-50"
                      : "inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-50"
                  }
                >
                  {item.isFeatured ? "Featured ★" : "Feature"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleTogglePublished(item)}
                  disabled={busyItemId === item.id}
                  className={
                    item.isPublished
                      ? "inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-50"
                      : "inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515] disabled:opacity-50"
                  }
                >
                  {busyItemId === item.id
                    ? "Saving..."
                    : item.isPublished
                      ? "Unpublish"
                      : "Approve & Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  disabled={busyItemId === item.id}
                  className="inline-flex min-h-[44px] items-center justify-center border border-kumkum/30 bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-kumkum transition-colors hover:bg-kumkum/10 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
