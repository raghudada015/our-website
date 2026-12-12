"use client";

import { useId, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  clampStarRating,
  SacredStarRatingInput,
} from "@/components/ui/SacredStarRating";
import type {
  DevoteeReflection,
  ReflectionOfferingCategory,
} from "@/lib/types";

const OFFERING_CATEGORIES: ReadonlyArray<ReflectionOfferingCategory> = [
  "Astrology & Kundli",
  "Vastu Shastra",
  "Live NRI E-Pooja",
  "Shrimad Bhagwat Katha",
];

export interface ShareReflectionFormProps {
  defaultName?: string;
  defaultCity?: string;
  defaultCountry?: string;
  defaultCategory?: ReflectionOfferingCategory;
  defaultRating?: number;
  referenceId?: string;
  onSuccess?: () => void;
}

export function ShareReflectionForm({
  defaultName = "",
  defaultCity = "",
  defaultCountry = "",
  defaultCategory = "Astrology & Kundli",
  defaultRating = 5,
  referenceId,
  onSuccess,
}: ShareReflectionFormProps) {
  const { upsertDevoteeReflection } = useAppStore();
  const fieldPrefix = useId();

  const [devoteeName, setDevoteeName] = useState(defaultName);
  const [offeringCategory, setOfferingCategory] =
    useState<ReflectionOfferingCategory>(defaultCategory);
  const [rating, setRating] = useState<number>(() =>
    clampStarRating(defaultRating)
  );
  const [city, setCity] = useState(defaultCity);
  const [country, setCountry] = useState(defaultCountry);
  const [quote, setQuote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const trimmedLength = quote.trim().length;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const nameClean = devoteeName.trim();
    const cityClean = city.trim();
    const countryClean = country.trim();
    const quoteClean = quote.trim();

    if (nameClean.length < 2 || nameClean.length > 80) {
      setErrorMsg("Please enter your name or family name (2–80 characters).");
      return;
    }
    if (cityClean.length < 2 || cityClean.length > 60) {
      setErrorMsg("Please enter your city (2–60 characters).");
      return;
    }
    if (countryClean.length < 2 || countryClean.length > 60) {
      setErrorMsg("Please enter your country (2–60 characters).");
      return;
    }
    if (quoteClean.length < 20 || quoteClean.length > 500) {
      setErrorMsg(
        "Please share 2–3 calm sentences between 20 and 500 characters."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reflections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          devoteeName: nameClean,
          city: cityClean,
          country: countryClean,
          offeringCategory,
          rating: clampStarRating(rating),
          quote: quoteClean,
          ...(referenceId ? { referenceId } : {}),
        }),
      });

      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        reflection?: DevoteeReflection;
      };

      if (response.status === 201 && json.ok && json.reflection) {
        upsertDevoteeReflection(json.reflection, { skipAdminSync: true });
        setSubmitted(true);
        onSuccess?.();
        return;
      }

      setErrorMsg(
        json.error ||
          "Unable to submit your reflection right now. Please try again."
      );
    } catch {
      setErrorMsg(
        "Network error while submitting reflection. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="border border-[#C88A2B] bg-[#F3ECE1] p-5 text-sm leading-relaxed text-[#231B15]"
      >
        Radhe Radhe — Thank you for sharing your words. Pujya Shree Raghu
        Dada&apos;s desk reviews all reflections before publishing.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 border border-border-subtle bg-[#FAF6F0] p-5 md:p-6"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C88A2B]">
          DEVOTEE GRATITUDE
        </p>
        <h3 className="font-display text-2xl font-semibold text-[#231B15]">
          Share Your Sacred Experience
        </h3>
        <p className="text-sm leading-relaxed text-[#5C4E44]">
          All submitted reflections are reviewed calmly by the desk before
          appearing on our site.
        </p>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="border border-[#7A1C1C]/45 bg-[#F3ECE1] px-4 py-3 text-sm font-medium text-[#7A1C1C]"
        >
          {errorMsg}
        </div>
      ) : null}

      <SacredStarRatingInput
        idPrefix={fieldPrefix}
        value={rating}
        onChange={(nextRating) => {
          setRating(nextRating);
          if (errorMsg) setErrorMsg(null);
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${fieldPrefix}-name`}
            className="block text-sm font-semibold text-[#231B15]"
          >
            Devotee / Family Name <span className="text-[#7A1C1C]">*</span>
          </label>
          <input
            id={`${fieldPrefix}-name`}
            type="text"
            required
            maxLength={80}
            value={devoteeName}
            onChange={(e) => {
              setDevoteeName(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="e.g., Nirav & Priya Mehta"
            className="mt-1.5 min-h-[44px] w-full border border-border-strong bg-[#FAF6F0] px-3.5 py-2 text-base text-[#231B15] placeholder:text-[#5C4E44]/60 focus:border-[#7A1C1C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${fieldPrefix}-category`}
            className="block text-sm font-semibold text-[#231B15]"
          >
            Sacred Offering Category <span className="text-[#7A1C1C]">*</span>
          </label>
          <select
            id={`${fieldPrefix}-category`}
            value={offeringCategory}
            onChange={(e) =>
              setOfferingCategory(e.target.value as ReflectionOfferingCategory)
            }
            className="mt-1.5 min-h-[44px] w-full border border-border-strong bg-[#FAF6F0] px-3.5 py-2 text-base text-[#231B15] focus:border-[#7A1C1C] focus:outline-none"
          >
            {OFFERING_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${fieldPrefix}-city`}
            className="block text-sm font-semibold text-[#231B15]"
          >
            City <span className="text-[#7A1C1C]">*</span>
          </label>
          <input
            id={`${fieldPrefix}-city`}
            type="text"
            required
            maxLength={60}
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="e.g., Ahmedabad or Edison, NJ"
            className="mt-1.5 min-h-[44px] w-full border border-border-strong bg-[#FAF6F0] px-3.5 py-2 text-base text-[#231B15] placeholder:text-[#5C4E44]/60 focus:border-[#7A1C1C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${fieldPrefix}-country`}
            className="block text-sm font-semibold text-[#231B15]"
          >
            Country <span className="text-[#7A1C1C]">*</span>
          </label>
          <input
            id={`${fieldPrefix}-country`}
            type="text"
            required
            maxLength={60}
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="e.g., India, United States, UK"
            className="mt-1.5 min-h-[44px] w-full border border-border-strong bg-[#FAF6F0] px-3.5 py-2 text-base text-[#231B15] placeholder:text-[#5C4E44]/60 focus:border-[#7A1C1C] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor={`${fieldPrefix}-quote`}
            className="block text-sm font-semibold text-[#231B15]"
          >
            Reflection Message <span className="text-[#7A1C1C]">*</span>
          </label>
          <span
            className={`text-xs font-medium ${
              trimmedLength > 500 ? "text-[#7A1C1C]" : "text-[#5C4E44]"
            }`}
          >
            {quote.length} / 500
          </span>
        </div>
        <textarea
          id={`${fieldPrefix}-quote`}
          rows={4}
          maxLength={500}
          required
          value={quote}
          onChange={(e) => {
            setQuote(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Please share 2–3 calm sentences about your Vedic consultation, Live NRI E-Pooja, or Shrimad Bhagwat Katha experience..."
          className="mt-1.5 min-h-[110px] w-full border border-border-strong bg-[#FAF6F0] px-3.5 py-2.5 text-base leading-relaxed text-[#231B15] placeholder:text-[#5C4E44]/60 focus:border-[#7A1C1C] focus:outline-none"
        />
      </div>

      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center border border-[#7A1C1C] bg-[#7A1C1C] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#611515] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
        >
          {isSubmitting
            ? "Submitting Reflection..."
            : "Submit Reflection for Desk Review →"}
        </button>
      </div>
    </form>
  );
}
