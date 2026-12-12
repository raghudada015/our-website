"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  clearSavedDevoteeProfile,
  fromDevoteeLanguageCode,
  loadSavedDevoteeProfile,
  saveDevoteeProfile,
  toDevoteeLanguageCode,
} from "@/lib/devoteeMemory";
import type { DevoteeLanguage, Service } from "@/lib/types";

export type VastuPropertyType =
  | "Residential Home / Flat"
  | "Office / Shop / Commercial"
  | "New Plot / Under Construction";

export type VastuFacingDirection =
  | "North"
  | "East"
  | "South"
  | "West"
  | "North-East"
  | "South-East"
  | "Not Sure";

export interface BookingIntakeFormState {
  fullName: string;
  email: string;
  phoneWhatsApp: string;
  countryCity: string;
  preferredLanguage: DevoteeLanguage;
  dateOfBirth: string;
  timeOfBirth: string;
  isBirthTimeUnknown: boolean;
  placeOfBirth: string;
  partnerName: string;
  partnerDateOfBirth: string;
  partnerTimeOfBirth: string;
  partnerPlaceOfBirth: string;
  astrologyQuestions: string;
  vastuPropertyType: VastuPropertyType;
  vastuFacingDirection: VastuFacingDirection;
  vastuPropertyLocation: string;
  vastuFloorPlanNote: string;
  vastuQuestions: string;
  palmHandDominance: "Right Hand" | "Left Hand" | "Both Hands";
  palmPhotoNote: string;
  palmQuestions: string;
}

export const INITIAL_BOOKING_INTAKE_STATE: BookingIntakeFormState = {
  fullName: "",
  email: "",
  phoneWhatsApp: "",
  countryCity: "",
  preferredLanguage: "en",
  dateOfBirth: "",
  timeOfBirth: "",
  isBirthTimeUnknown: false,
  placeOfBirth: "",
  partnerName: "",
  partnerDateOfBirth: "",
  partnerTimeOfBirth: "",
  partnerPlaceOfBirth: "",
  astrologyQuestions: "",
  vastuPropertyType: "Residential Home / Flat",
  vastuFacingDirection: "Not Sure",
  vastuPropertyLocation: "",
  vastuFloorPlanNote: "",
  vastuQuestions: "",
  palmHandDominance: "Both Hands",
  palmPhotoNote: "",
  palmQuestions: "",
};

interface StepIntakeFormProps {
  service: Service;
  intakeData: BookingIntakeFormState;
  onChange: (next: BookingIntakeFormState) => void;
  onBack: () => void;
  onContinue: () => void;
}

type IntakeFieldKey = keyof BookingIntakeFormState;
type ValidationErrors = Partial<Record<IntakeFieldKey, string>>;

const LANGUAGE_OPTIONS: ReadonlyArray<{
  code: DevoteeLanguage;
  label: string;
}> = [
  { code: "en", label: "English" },
  { code: "gu", label: "Gujarati" },
  { code: "hi", label: "Hindi" },
];

const VASTU_PROPERTY_TYPES: readonly VastuPropertyType[] = [
  "Residential Home / Flat",
  "Office / Shop / Commercial",
  "New Plot / Under Construction",
];

const VASTU_DIRECTIONS: readonly VastuFacingDirection[] = [
  "North",
  "East",
  "South",
  "West",
  "North-East",
  "South-East",
  "Not Sure",
];

const FIELD_DOM_IDS: Partial<Record<IntakeFieldKey, string>> = {
  fullName: "intake-fullName",
  email: "intake-email",
  phoneWhatsApp: "intake-phoneWhatsApp",
  countryCity: "intake-countryCity",
  dateOfBirth: "intake-dateOfBirth",
  timeOfBirth: "intake-timeOfBirth",
  placeOfBirth: "intake-placeOfBirth",
  vastuPropertyLocation: "intake-vastuPropertyLocation",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function StepIntakeForm({
  service,
  intakeData,
  onChange,
  onBack,
  onContinue,
}: StepIntakeFormProps) {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showPartnerBlock, setShowPartnerBlock] = useState(true);
  const [savedBannerName, setSavedBannerName] = useState<string | null>(null);
  const [rememberOnDevice, setRememberOnDevice] = useState(false);

  const initialIntakeRef = useRef(intakeData);
  const onChangeRef = useRef(onChange);
  const hasAppliedSavedRef = useRef(false);

  useEffect(() => {
    initialIntakeRef.current = intakeData;
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (hasAppliedSavedRef.current) return;
    hasAppliedSavedRef.current = true;

    const timer = window.setTimeout(() => {
      const saved = loadSavedDevoteeProfile();
      if (!saved) return;

      const latest = initialIntakeRef.current;
      const formattedCityCountry = [saved.city, saved.country]
        .filter(Boolean)
        .join(", ");

      const nextFullName = latest.fullName || saved.fullName;
      const nextEmail = latest.email || saved.email;
      const nextPhone = latest.phoneWhatsApp || saved.phoneWhatsApp;
      const nextCountryCity = latest.countryCity || formattedCityCountry;
      const nextLang =
        latest.preferredLanguage === "en" && saved.preferredLanguage !== "English"
          ? toDevoteeLanguageCode(saved.preferredLanguage)
          : latest.preferredLanguage;

      if (
        nextFullName !== latest.fullName ||
        nextEmail !== latest.email ||
        nextPhone !== latest.phoneWhatsApp ||
        nextCountryCity !== latest.countryCity ||
        nextLang !== latest.preferredLanguage
      ) {
        onChangeRef.current({
          ...latest,
          fullName: nextFullName,
          email: nextEmail,
          phoneWhatsApp: nextPhone,
          countryCity: nextCountryCity,
          preferredLanguage: nextLang,
        });
      }

      setSavedBannerName(saved.fullName || saved.email);
      setRememberOnDevice(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleClearSavedProfile = () => {
    clearSavedDevoteeProfile();
    setSavedBannerName(null);
    setRememberOnDevice(false);
    onChange({
      ...intakeData,
      fullName: "",
      email: "",
      phoneWhatsApp: "",
      countryCity: "",
      preferredLanguage: "en",
    });
  };

  const isVastuService = service.category === "muhurat_vastu";
  const isPalmistryService =
    service.slug.includes("palmistry") ||
    service.slug.includes("hastrekha") ||
    service.title.toLowerCase().includes("palmistry") ||
    service.title.toLowerCase().includes("hastrekha");
  const isKundliMilan =
    !isVastuService &&
    !isPalmistryService &&
    (service.slug.includes("kundli-milan") ||
      service.title.toLowerCase().includes("milan") ||
      service.title.toLowerCase().includes("marriage"));

  const updateField = <K extends IntakeFieldKey>(
    key: K,
    value: BookingIntakeFormState[K]
  ) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    onChange({
      ...intakeData,
      [key]: value,
    });
  };

  const validate = (): ValidationErrors => {
    const nextErrors: ValidationErrors = {};

    if (!intakeData.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!intakeData.email.trim()) {
      nextErrors.email =
        "Please enter an email address for your receipt and meeting link.";
    } else if (!EMAIL_REGEX.test(intakeData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    const digitsOnly = intakeData.phoneWhatsApp.replace(/\D/g, "");
    if (!intakeData.phoneWhatsApp.trim()) {
      nextErrors.phoneWhatsApp =
        "Please enter your WhatsApp / mobile number with country code.";
    } else if (digitsOnly.length < 7) {
      nextErrors.phoneWhatsApp =
        "Please include your country code and complete phone number.";
    }

    if (!intakeData.countryCity.trim()) {
      nextErrors.countryCity =
        "Please enter your city and country (e.g., Surat, India or Edison, NJ, USA).";
    }

    if (isVastuService) {
      if (!intakeData.vastuPropertyLocation.trim()) {
        nextErrors.vastuPropertyLocation =
          "Please enter the property city and country.";
      }
    } else if (!isPalmistryService) {
      if (!intakeData.dateOfBirth.trim()) {
        nextErrors.dateOfBirth = "Please select your date of birth.";
      }
      if (!intakeData.isBirthTimeUnknown && !intakeData.timeOfBirth.trim()) {
        nextErrors.timeOfBirth =
          "Please enter your birth time or check 'Exact birth time is unknown'.";
      }
      if (!intakeData.placeOfBirth.trim()) {
        nextErrors.placeOfBirth =
          "Please enter your birth city, state, and country.";
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const orderedKeys: IntakeFieldKey[] = [
        "fullName",
        "email",
        "phoneWhatsApp",
        "countryCity",
        "dateOfBirth",
        "timeOfBirth",
        "placeOfBirth",
        "vastuPropertyLocation",
      ];
      const firstErrorKey = orderedKeys.find((key) => validationErrors[key]);
      const domId = firstErrorKey ? FIELD_DOM_IDS[firstErrorKey] : undefined;
      if (domId && typeof document !== "undefined") {
        const element = document.getElementById(domId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
          element.focus({ preventScroll: true });
        }
      }
      return;
    }

    if (rememberOnDevice) {
      const parts = intakeData.countryCity
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      const city =
        parts.length > 1 ? parts.slice(0, -1).join(", ") : parts[0] || "";
      const country =
        parts.length > 1 ? parts[parts.length - 1] : intakeData.countryCity.trim();

      saveDevoteeProfile({
        fullName: intakeData.fullName,
        phoneWhatsApp: intakeData.phoneWhatsApp,
        email: intakeData.email,
        city,
        country,
        preferredLanguage: fromDevoteeLanguageCode(
          intakeData.preferredLanguage
        ),
      });
    } else {
      clearSavedDevoteeProfile();
    }

    onContinue();
  };

  const inputBaseClass =
    "min-h-[48px] w-full rounded-xl border bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Section A: Contact & Session Preferences */}
      <section
        aria-labelledby="intake-contact-heading"
        className="rounded-2xl border border-border-subtle bg-parchment/60 p-5 sm:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
          Step 03 • Contact &amp; Preferences
        </p>
        <h2
          id="intake-contact-heading"
          className="mt-1.5 font-display text-2xl font-semibold text-ink"
        >
          Devotee Contact &amp; Language
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
          Your booking confirmation, video link, and reminders are sent to these
          details.
        </p>

        {savedBannerName ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#C59B27]/40 bg-[#F3ECE1] px-4 py-3 text-xs text-umber">
            <span>
              Saved details for{" "}
              <strong className="font-semibold text-ink">
                {savedBannerName}
              </strong>{" "}
              pre-filled on this device.
            </span>
            <button
              type="button"
              onClick={handleClearSavedProfile}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-ivory px-3.5 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum"
            >
              Clear
            </button>
          </div>
        ) : null}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <label
              htmlFor="intake-fullName"
              className="block text-sm font-semibold text-ink"
            >
              Full Name <span className="text-kumkum">*</span>
            </label>
            <input
              id="intake-fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="E.g., Aarav Patel"
              value={intakeData.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              className={`mt-1.5 ${inputBaseClass} ${
                errors.fullName ? "border-kumkum" : "border-border-strong"
              }`}
            />
            {errors.fullName ? (
              <p className="mt-1.5 text-xs font-medium text-kumkum">
                {errors.fullName}
              </p>
            ) : null}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="intake-email"
              className="block text-sm font-semibold text-ink"
            >
              Email Address <span className="text-kumkum">*</span>
            </label>
            <input
              id="intake-email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={intakeData.email}
              onChange={(e) => updateField("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
              className={`mt-1.5 ${inputBaseClass} ${
                errors.email ? "border-kumkum" : "border-border-strong"
              }`}
            />
            {errors.email ? (
              <p className="mt-1.5 text-xs font-medium text-kumkum">
                {errors.email}
              </p>
            ) : null}
          </div>

          {/* WhatsApp / Mobile */}
          <div>
            <label
              htmlFor="intake-phoneWhatsApp"
              className="block text-sm font-semibold text-ink"
            >
              WhatsApp / Mobile Number <span className="text-kumkum">*</span>
            </label>
            <input
              id="intake-phoneWhatsApp"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+91 98765 43210 or +1 (555) 234-5678"
              value={intakeData.phoneWhatsApp}
              onChange={(e) => updateField("phoneWhatsApp", e.target.value)}
              aria-invalid={Boolean(errors.phoneWhatsApp)}
              className={`mt-1.5 ${inputBaseClass} ${
                errors.phoneWhatsApp ? "border-kumkum" : "border-border-strong"
              }`}
            />
            <p className="mt-1 text-[11px] text-umber">
              Used for WhatsApp Video call &amp; session reminders
            </p>
            {errors.phoneWhatsApp ? (
              <p className="mt-1 text-xs font-medium text-kumkum">
                {errors.phoneWhatsApp}
              </p>
            ) : null}
          </div>

          {/* Country & City */}
          <div className="sm:col-span-2">
            <label
              htmlFor="intake-countryCity"
              className="block text-sm font-semibold text-ink"
            >
              Country &amp; City <span className="text-kumkum">*</span>
            </label>
            <input
              id="intake-countryCity"
              type="text"
              required
              placeholder="E.g., Surat, India or Edison, NJ, USA"
              value={intakeData.countryCity}
              onChange={(e) => updateField("countryCity", e.target.value)}
              aria-invalid={Boolean(errors.countryCity)}
              className={`mt-1.5 ${inputBaseClass} ${
                errors.countryCity ? "border-kumkum" : "border-border-strong"
              }`}
            />
            {errors.countryCity ? (
              <p className="mt-1.5 text-xs font-medium text-kumkum">
                {errors.countryCity}
              </p>
            ) : null}
          </div>

          {/* Preferred Language */}
          <div className="sm:col-span-2">
            <span className="block text-sm font-semibold text-ink">
              Preferred Consultation Language
            </span>
            <div
              role="radiogroup"
              aria-label="Preferred consultation language"
              className="mt-2 flex flex-wrap gap-2.5"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = intakeData.preferredLanguage === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => updateField("preferredLanguage", option.code)}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${
                      isSelected
                        ? "border-kumkum bg-kumkum text-ivory"
                        : "border-border-strong bg-ivory text-ink hover:border-marigold"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section B: Dynamic Consultation Details */}
      {isVastuService ? (
        <section
          aria-labelledby="intake-vastu-heading"
          className="rounded-2xl border border-border-subtle bg-parchment/60 p-5 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
            Vastu Assessment Details
          </p>
          <h2
            id="intake-vastu-heading"
            className="mt-1.5 font-display text-2xl font-semibold text-ink"
          >
            Property &amp; Vastu Details
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="intake-vastuPropertyType"
                className="block text-sm font-semibold text-ink"
              >
                Property Type
              </label>
              <select
                id="intake-vastuPropertyType"
                value={intakeData.vastuPropertyType}
                onChange={(e) =>
                  updateField(
                    "vastuPropertyType",
                    e.target.value as VastuPropertyType
                  )
                }
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              >
                {VASTU_PROPERTY_TYPES.map((typeOption) => (
                  <option key={typeOption} value={typeOption}>
                    {typeOption}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="intake-vastuFacingDirection"
                className="block text-sm font-semibold text-ink"
              >
                Main Entrance / Facing Direction
              </label>
              <select
                id="intake-vastuFacingDirection"
                value={intakeData.vastuFacingDirection}
                onChange={(e) =>
                  updateField(
                    "vastuFacingDirection",
                    e.target.value as VastuFacingDirection
                  )
                }
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              >
                {VASTU_DIRECTIONS.map((dir) => (
                  <option key={dir} value={dir}>
                    {dir}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="intake-vastuPropertyLocation"
                className="block text-sm font-semibold text-ink"
              >
                Property City &amp; Country{" "}
                <span className="text-kumkum">*</span>
              </label>
              <input
                id="intake-vastuPropertyLocation"
                type="text"
                required
                placeholder="E.g., Vesu, Surat, India or Jumeirah, Dubai, UAE"
                value={intakeData.vastuPropertyLocation}
                onChange={(e) =>
                  updateField("vastuPropertyLocation", e.target.value)
                }
                aria-invalid={Boolean(errors.vastuPropertyLocation)}
                className={`mt-1.5 ${inputBaseClass} ${
                  errors.vastuPropertyLocation
                    ? "border-kumkum"
                    : "border-border-strong"
                }`}
              />
              {errors.vastuPropertyLocation ? (
                <p className="mt-1.5 text-xs font-medium text-kumkum">
                  {errors.vastuPropertyLocation}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="intake-vastuFloorPlanNote"
                className="block text-sm font-semibold text-ink"
              >
                Floor Plan Note{" "}
                <span className="text-xs font-normal text-umber">
                  (Optional)
                </span>
              </label>
              <input
                id="intake-vastuFloorPlanNote"
                type="text"
                placeholder="E.g., 3BHK flat on 5th floor, North direction marked on plan"
                value={intakeData.vastuFloorPlanNote}
                onChange={(e) =>
                  updateField("vastuFloorPlanNote", e.target.value)
                }
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              />
              <p className="mt-1.5 text-xs leading-relaxed text-umber">
                Have a floor plan PDF/photo? You can share it directly on our
                WhatsApp desk right after booking confirmation — no heavy upload
                needed now.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="intake-vastuQuestions"
                className="block text-sm font-semibold text-ink"
              >
                Main Vastu Questions / Goals
              </label>
              <textarea
                id="intake-vastuQuestions"
                rows={3}
                placeholder="E.g., Kitchen and mandir placement, main door alignment, or non-demolition remedies..."
                value={intakeData.vastuQuestions}
                onChange={(e) => updateField("vastuQuestions", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>
        </section>
      ) : isPalmistryService ? (
        <section
          aria-labelledby="intake-palmistry-heading"
          className="rounded-2xl border border-border-subtle bg-parchment/60 p-5 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
            Hastrekha Preparation
          </p>
          <h2
            id="intake-palmistry-heading"
            className="mt-1.5 font-display text-2xl font-semibold text-ink"
          >
            Palmistry (Hastrekha) &amp; Palm Photo Guidance
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="block text-sm font-semibold text-ink">
                Which hand(s) would you like analyzed?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["Both Hands", "Right Hand", "Left Hand"] as const).map(
                  (hand) => {
                    const active = intakeData.palmHandDominance === hand;
                    return (
                      <button
                        key={hand}
                        type="button"
                        onClick={() => updateField("palmHandDominance", hand)}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-kumkum bg-kumkum text-ivory"
                            : "border-border-strong bg-ivory text-ink hover:border-marigold"
                        }`}
                      >
                        {hand}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-marigold/45 bg-ivory p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-kumkum">
                Optional Palm Photo Guidance
              </p>
              <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
                Take clear, unblurred photos of your left and right palms in
                natural daylight. After booking, you can send them directly to
                our official WhatsApp desk (<strong>+91 63555 80770</strong>)
                with your Booking Reference, or note any details below.
              </p>
              <div className="mt-3">
                <label
                  htmlFor="intake-palmPhotoFile"
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-parchment px-4 py-1.5 text-xs font-semibold text-ink hover:border-marigold"
                >
                  <span>Attach Palm Photo Reference (Optional)</span>
                  <input
                    id="intake-palmPhotoFile"
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      if (files.length > 0) {
                        const names = files.map((f) => f.name).join(", ");
                        updateField(
                          "palmPhotoNote",
                          `Selected for WhatsApp sharing: ${names}`
                        );
                      }
                    }}
                  />
                </label>
              </div>
              <input
                id="intake-palmPhotoNote"
                type="text"
                placeholder="Optional note (e.g., Will share right & left palm photos on WhatsApp)"
                value={intakeData.palmPhotoNote}
                onChange={(e) => updateField("palmPhotoNote", e.target.value)}
                className={`mt-3 ${inputBaseClass} border-border-strong`}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="intake-palmQuestions"
                className="block text-sm font-semibold text-ink"
              >
                Key Questions for Hastrekha Reading (Optional)
              </label>
              <textarea
                id="intake-palmQuestions"
                rows={3}
                placeholder="E.g., Career line, marriage prospects, health, or foreign settlement signs..."
                value={intakeData.palmQuestions}
                onChange={(e) => updateField("palmQuestions", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="intake-astrology-heading"
          className="rounded-2xl border border-border-subtle bg-parchment/60 p-5 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold">
            Jyotish Preparation
          </p>
          <h2
            id="intake-astrology-heading"
            className="mt-1.5 font-display text-2xl font-semibold text-ink"
          >
            Birth Chart (Janma Kundli) Details
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Date of Birth */}
            <div>
              <label
                htmlFor="intake-dateOfBirth"
                className="block text-sm font-semibold text-ink"
              >
                Date of Birth <span className="text-kumkum">*</span>
              </label>
              <input
                id="intake-dateOfBirth"
                type="date"
                required
                value={intakeData.dateOfBirth}
                onChange={(e) => updateField("dateOfBirth", e.target.value)}
                aria-invalid={Boolean(errors.dateOfBirth)}
                className={`mt-1.5 ${inputBaseClass} ${
                  errors.dateOfBirth ? "border-kumkum" : "border-border-strong"
                }`}
              />
              {errors.dateOfBirth ? (
                <p className="mt-1.5 text-xs font-medium text-kumkum">
                  {errors.dateOfBirth}
                </p>
              ) : null}
            </div>

            {/* Time of Birth */}
            <div>
              <label
                htmlFor="intake-timeOfBirth"
                className="block text-sm font-semibold text-ink"
              >
                Exact Birth Time{" "}
                {!intakeData.isBirthTimeUnknown ? (
                  <span className="text-kumkum">*</span>
                ) : null}
              </label>
              <input
                id="intake-timeOfBirth"
                type="time"
                disabled={intakeData.isBirthTimeUnknown}
                value={intakeData.timeOfBirth}
                onChange={(e) => updateField("timeOfBirth", e.target.value)}
                aria-invalid={Boolean(errors.timeOfBirth)}
                className={`mt-1.5 ${inputBaseClass} disabled:cursor-not-allowed disabled:bg-parchment disabled:text-umber/60 ${
                  errors.timeOfBirth ? "border-kumkum" : "border-border-strong"
                }`}
              />
              {errors.timeOfBirth ? (
                <p className="mt-1.5 text-xs font-medium text-kumkum">
                  {errors.timeOfBirth}
                </p>
              ) : null}

              <label className="mt-2.5 flex min-h-[44px] cursor-pointer items-start gap-2.5 text-xs text-ink sm:text-sm">
                <input
                  type="checkbox"
                  checked={intakeData.isBirthTimeUnknown}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.timeOfBirth;
                      return next;
                    });
                    onChange({
                      ...intakeData,
                      isBirthTimeUnknown: checked,
                      timeOfBirth: checked ? "" : intakeData.timeOfBirth,
                    });
                  }}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-border-strong accent-kumkum"
                />
                <span>Exact birth time is unknown / approximate</span>
              </label>

              {intakeData.isBirthTimeUnknown ? (
                <p className="mt-1 rounded-lg border border-border-subtle bg-ivory px-3 py-2 text-xs leading-relaxed text-umber">
                  Prashna Kundli and Chandra-chart analysis will be used calmly
                  during your consultation.
                </p>
              ) : null}
            </div>

            {/* Place of Birth */}
            <div className="sm:col-span-2">
              <label
                htmlFor="intake-placeOfBirth"
                className="block text-sm font-semibold text-ink"
              >
                Birth City{" "}
                <span className="text-xs font-normal text-umber">
                  (City, State &amp; Country)
                </span>{" "}
                <span className="text-kumkum">*</span>
              </label>
              <input
                id="intake-placeOfBirth"
                type="text"
                required
                placeholder="E.g., Vadodara, Gujarat, India"
                value={intakeData.placeOfBirth}
                onChange={(e) => updateField("placeOfBirth", e.target.value)}
                aria-invalid={Boolean(errors.placeOfBirth)}
                className={`mt-1.5 ${inputBaseClass} ${
                  errors.placeOfBirth ? "border-kumkum" : "border-border-strong"
                }`}
              />
              {errors.placeOfBirth ? (
                <p className="mt-1.5 text-xs font-medium text-kumkum">
                  {errors.placeOfBirth}
                </p>
              ) : null}
            </div>

            {/* Smart Conditional Partner Details for Kundli Milan */}
            {isKundliMilan ? (
              <div className="sm:col-span-2 rounded-xl border border-marigold/45 bg-ivory p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-kumkum">
                      Kundli Milan Compatibility
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-semibold text-ink">
                      Partner&apos;s Birth Details{" "}
                      <span className="font-sans text-xs font-normal text-umber">
                        (Optional)
                      </span>
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPartnerBlock((prev) => !prev)}
                    aria-expanded={showPartnerBlock}
                    className="min-h-[44px] rounded-full border border-border-subtle bg-parchment px-3.5 py-1 text-xs font-semibold text-kumkum hover:border-marigold"
                  >
                    {showPartnerBlock ? "Collapse" : "Add Details"}
                  </button>
                </div>

                {showPartnerBlock ? (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="intake-partnerName"
                        className="block text-sm font-semibold text-ink"
                      >
                        Partner Full Name
                      </label>
                      <input
                        id="intake-partnerName"
                        type="text"
                        placeholder="Partner's full name"
                        value={intakeData.partnerName}
                        onChange={(e) =>
                          updateField("partnerName", e.target.value)
                        }
                        className={`mt-1.5 ${inputBaseClass} border-border-strong`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="intake-partnerDateOfBirth"
                        className="block text-sm font-semibold text-ink"
                      >
                        Partner Date of Birth
                      </label>
                      <input
                        id="intake-partnerDateOfBirth"
                        type="date"
                        value={intakeData.partnerDateOfBirth}
                        onChange={(e) =>
                          updateField("partnerDateOfBirth", e.target.value)
                        }
                        className={`mt-1.5 ${inputBaseClass} border-border-strong`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="intake-partnerTimeOfBirth"
                        className="block text-sm font-semibold text-ink"
                      >
                        Partner Birth Time
                      </label>
                      <input
                        id="intake-partnerTimeOfBirth"
                        type="time"
                        value={intakeData.partnerTimeOfBirth}
                        onChange={(e) =>
                          updateField("partnerTimeOfBirth", e.target.value)
                        }
                        className={`mt-1.5 ${inputBaseClass} border-border-strong`}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="intake-partnerPlaceOfBirth"
                        className="block text-sm font-semibold text-ink"
                      >
                        Partner Place of Birth
                      </label>
                      <input
                        id="intake-partnerPlaceOfBirth"
                        type="text"
                        placeholder="City, State & Country"
                        value={intakeData.partnerPlaceOfBirth}
                        onChange={(e) =>
                          updateField("partnerPlaceOfBirth", e.target.value)
                        }
                        className={`mt-1.5 ${inputBaseClass} border-border-strong`}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Specific Questions */}
            <div className="sm:col-span-2">
              <label
                htmlFor="intake-astrologyQuestions"
                className="block text-sm font-semibold text-ink"
              >
                Up to 3 Questions{" "}
                <span className="text-xs font-normal text-umber">
                  (Optional — career, marriage, health, peace)
                </span>
              </label>
              <textarea
                id="intake-astrologyQuestions"
                rows={3}
                placeholder="Share up to 3 focused questions for your session..."
                value={intakeData.astrologyQuestions}
                onChange={(e) =>
                  updateField("astrologyQuestions", e.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>
        </section>
      )}

      {/* Confidentiality & Privacy Strip */}
      <div className="rounded-2xl border border-border-subtle bg-parchment p-4 text-xs leading-relaxed text-umber sm:text-sm">
        <strong className="font-semibold text-ink">
          Privacy &amp; Confidentiality:
        </strong>{" "}
        All birth charts, family details, and property layouts are kept strictly
        confidential and reviewed only by Pujya Shree Raghu Dada.
      </div>

      {/* Opt-In Device Autofill */}
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#C59B27]/35 bg-[#FAF6F0] px-4 py-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={rememberOnDevice}
          onChange={(event) => setRememberOnDevice(event.target.checked)}
          className="h-4 w-4 shrink-0 accent-kumkum"
        />
        <span>
          Remember my name, city &amp; WhatsApp on this device for future
          consultations or Pooja inquiries
        </span>
      </label>

      {/* Bottom Action Row */}
      <div className="flex flex-col-reverse gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold sm:w-auto"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Date &amp; Time</span>
        </button>

        <button
          type="submit"
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover sm:w-auto"
        >
          <span>Continue to Review &amp; Pay</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
