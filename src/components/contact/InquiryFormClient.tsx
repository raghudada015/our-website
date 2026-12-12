"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  BhagwatVyaspeethArtwork,
  VastuMandalaArtwork,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { isInquiryService } from "@/lib/currency";
import { SACRED_COPY } from "@/lib/i18n";
import {
  clearSavedDevoteeProfile,
  loadSavedDevoteeProfile,
  recordSavedSacredReference,
  saveDevoteeProfile,
  type SavedPreferredLanguage,
} from "@/lib/devoteeMemory";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type { ServiceInquiry, ServiceInquiryIntent } from "@/lib/types";

const INTENT_TABS: ReadonlyArray<{
  id: ServiceInquiryIntent;
  label: string;
}> = [
  { id: "pooja", label: "Pooja & Vidhi" },
  { id: "e-pooja", label: "Live NRI E-Pooja" },
  { id: "katha", label: "Shrimad Bhagwat Katha" },
  { id: "general", label: "General Inquiry" },
];

const VISUAL_INTENT_CARDS: ReadonlyArray<{
  id: Exclude<ServiceInquiryIntent, "general">;
  title: string;
  subtitle: string;
  badge: string;
}> = [
  {
    id: "e-pooja",
    title: "Live NRI E-Pooja",
    subtitle: "Video Sankalp from India • Gotra & Nakshatra recited live",
    badge: "Zoom / WhatsApp",
  },
  {
    id: "pooja",
    title: "On-Site Pooja / Griha Pravesh",
    subtitle: "Griha Pravesh, Vastu Shanti, Rudrabhishek & Navgraha Havan",
    badge: "Home / Mandir",
  },
  {
    id: "katha",
    title: "Shrimad Bhagwat Katha",
    subtitle: "7-Day Saptah, 3–5 Day Ram / Shiv Katha & NRI Satsang",
    badge: "Vyaspeeth Desk",
  },
];

function renderIntentArtwork(id: Exclude<ServiceInquiryIntent, "general">) {
  switch (id) {
    case "e-pooja":
      return <VedicHavanArtwork className="h-8 w-8" />;
    case "pooja":
      return <VastuMandalaArtwork className="h-8 w-8" />;
    case "katha":
      return (
        <div className="h-8 w-8 overflow-hidden rounded-lg p-0.5">
          <BhagwatVyaspeethArtwork className="h-full w-full" />
        </div>
      );
  }
}

const KATHA_FORMATS = [
  "7-Day Shrimad Bhagwat Saptah",
  "3–5 Day Spiritual Discourse",
  "International / NRI Satsang Tour",
  "Bhajan Sandhya / Temple Festival",
] as const;

type SamagriPref = "Need Desk Guidance / Arrangement" | "Family Will Arrange";

interface InquiryFormState {
  fullName: string;
  phoneWhatsApp: string;
  email: string;
  cityCountry: string;
  selectedPoojaId: string;
  preferredDateOrMonth: string;
  samagriPreference: SamagriPref;
  familyGotraOrNotes: string;
  kathaFormat: string;
  hostCommitteeName: string;
  expectedGatheringSize: string;
  kathaVenueMessage: string;
  generalSubject: string;
  generalMessage: string;
}

type FormFieldKey = keyof InquiryFormState;
type ValidationErrors = Partial<Record<FormFieldKey, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_DOM_IDS: Partial<Record<FormFieldKey, string>> = {
  fullName: "inq-fullName",
  phoneWhatsApp: "inq-phoneWhatsApp",
  email: "inq-email",
  cityCountry: "inq-cityCountry",
  generalMessage: "inq-generalMessage",
};

function parseValidIntent(raw: string | null): ServiceInquiryIntent | null {
  if (
    raw === "pooja" ||
    raw === "e-pooja" ||
    raw === "katha" ||
    raw === "general"
  ) {
    return raw;
  }
  return null;
}

export function InquiryFormClient() {
  const searchParams = useSearchParams();
  const { services, locale, createServiceInquiry, ingestServerInquiry } =
    useAppStore();
  const inquiryPriceNote = SACRED_COPY[locale].servicesPage.inquiryPriceNote;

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

  const kathaService = useMemo(
    () =>
      services.find(
        (service) => service.isActive && service.kind === "katha_inquiry"
      ) ?? null,
    [services]
  );

  const rawIntentParam = searchParams.get("intent");
  const rawServiceParam = searchParams.get("service")?.trim() ?? "";

  const matchedService = useMemo(() => {
    if (!rawServiceParam) return null;
    return (
      services.find(
        (item) =>
          item.isActive &&
          (item.id === rawServiceParam || item.slug === rawServiceParam)
      ) ?? null
    );
  }, [rawServiceParam, services]);

  const initialIntent = useMemo<ServiceInquiryIntent>(() => {
    const explicitIntent = parseValidIntent(rawIntentParam);
    if (explicitIntent) {
      if (
        explicitIntent === "pooja" &&
        matchedService?.category === "online_pooja"
      ) {
        return "e-pooja";
      }
      return explicitIntent;
    }
    if (matchedService?.category === "online_pooja") return "e-pooja";
    if (matchedService?.category === "bhagwat_katha") return "katha";
    return "pooja";
  }, [rawIntentParam, matchedService]);

  const initialPoojaId = useMemo(() => {
    if (matchedService && matchedService.kind === "pooja_vidhi") {
      return matchedService.id;
    }
    if (initialIntent === "e-pooja") {
      const ePooja = poojaServices.find((s) => s.category === "online_pooja");
      if (ePooja) return ePooja.id;
    }
    return poojaServices[0]?.id ?? "custom";
  }, [matchedService, initialIntent, poojaServices]);

  const [intent, setIntent] = useState<ServiceInquiryIntent>(initialIntent);
  const [form, setForm] = useState<InquiryFormState>({
    fullName: "",
    phoneWhatsApp: "",
    email: "",
    cityCountry: "",
    selectedPoojaId: initialPoojaId,
    preferredDateOrMonth: "",
    samagriPreference: "Need Desk Guidance / Arrangement",
    familyGotraOrNotes: "",
    kathaFormat: KATHA_FORMATS[0],
    hostCommitteeName: "",
    expectedGatheringSize: "",
    kathaVenueMessage: "",
    generalSubject: "",
    generalMessage: "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] =
    useState<ServiceInquiry | null>(null);
  const [savedBannerName, setSavedBannerName] = useState<string | null>(null);
  const [rememberOnDevice, setRememberOnDevice] = useState(false);
  const [copiedTrackLink, setCopiedTrackLink] = useState(false);

  const savedPreferredLangRef = useRef<SavedPreferredLanguage>("English");
  const hasAppliedSavedRef = useRef(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!submittedInquiry) return;
    const intentLabel =
      INTENT_TABS.find((t) => t.id === submittedInquiry.intent)?.label ??
      "Service Inquiry";
    recordSavedSacredReference({
      referenceId: submittedInquiry.inquiryReference,
      kind: "inquiry",
      title: submittedInquiry.serviceTitle || intentLabel,
      contactIdentifier:
        submittedInquiry.email || submittedInquiry.phoneWhatsApp,
      dateLabel:
        submittedInquiry.preferredDateOrMonth || "Desk Coordination",
    });
  }, [submittedInquiry]);

  useEffect(() => {
    if (hasAppliedSavedRef.current) return;
    hasAppliedSavedRef.current = true;

    const timer = window.setTimeout(() => {
      const saved = loadSavedDevoteeProfile();
      if (!saved) return;

      const formattedCityCountry = [saved.city, saved.country]
        .filter(Boolean)
        .join(", ");

      savedPreferredLangRef.current = saved.preferredLanguage;

      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || saved.fullName,
        phoneWhatsApp: prev.phoneWhatsApp || saved.phoneWhatsApp,
        email: prev.email || saved.email,
        cityCountry: prev.cityCountry || formattedCityCountry,
      }));
      setSavedBannerName(saved.fullName || saved.email);
      setRememberOnDevice(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleClearSavedProfile = () => {
    clearSavedDevoteeProfile();
    setSavedBannerName(null);
    setRememberOnDevice(false);
    setForm((prev) => ({
      ...prev,
      fullName: "",
      phoneWhatsApp: "",
      email: "",
      cityCountry: "",
    }));
  };

  const updateField = <K extends FormFieldKey>(
    key: K,
    value: InquiryFormState[K]
  ) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleIntentChange = (nextIntent: ServiceInquiryIntent) => {
    setIntent(nextIntent);
    if (nextIntent === "e-pooja") {
      const ePooja = poojaServices.find((s) => s.category === "online_pooja");
      setForm((prev) => ({
        ...prev,
        selectedPoojaId: ePooja ? ePooja.id : prev.selectedPoojaId,
        samagriPreference: "Need Desk Guidance / Arrangement",
      }));
    } else if (nextIntent === "pooja") {
      const onSitePooja =
        poojaServices.find(
          (s) =>
            s.slug.includes("griha-pravesh") ||
            s.category !== "online_pooja"
        ) ?? poojaServices[0];
      if (onSitePooja) {
        updateField("selectedPoojaId", onSitePooja.id);
      }
    } else if (nextIntent === "katha") {
      setForm((prev) => ({
        ...prev,
        kathaFormat: prev.kathaFormat || KATHA_FORMATS[0],
      }));
    }
  };

  const validate = (): ValidationErrors => {
    const nextErrors: ValidationErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    const digits = form.phoneWhatsApp.replace(/\D/g, "");
    if (!form.phoneWhatsApp.trim()) {
      nextErrors.phoneWhatsApp =
        "Please enter your WhatsApp or phone number with country code.";
    } else if (digits.length < 7) {
      nextErrors.phoneWhatsApp =
        "Please include your country code and complete number.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!form.cityCountry.trim()) {
      nextErrors.cityCountry =
        "Please enter your city and country (e.g., Surat, India or London, UK).";
    }

    if (intent === "general" && !form.generalMessage.trim()) {
      nextErrors.generalMessage = "Please enter your message or question.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const orderedKeys: FormFieldKey[] = [
        "fullName",
        "phoneWhatsApp",
        "email",
        "cityCountry",
        "generalMessage",
      ];
      const firstKey = orderedKeys.find((key) => validationErrors[key]);
      const domId = firstKey ? FIELD_DOM_IDS[firstKey] : undefined;
      if (domId && typeof document !== "undefined") {
        const el = document.getElementById(domId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.focus({ preventScroll: true });
        }
      }
      return;
    }

    const parts = form.cityCountry
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const city =
      parts.length > 1 ? parts.slice(0, -1).join(", ") : parts[0] || "";
    const country =
      parts.length > 1 ? parts[parts.length - 1] : form.cityCountry.trim();

    let serviceId: string | undefined;
    let serviceTitle: string | undefined;
    let familyGotraOrNotes = "";

    if (intent === "pooja" || intent === "e-pooja") {
      const selectedService = poojaServices.find(
        (item) => item.id === form.selectedPoojaId
      );
      serviceId = selectedService?.id;
      serviceTitle =
        selectedService?.title ?? "Other / Custom Vedic Ritual";
      familyGotraOrNotes = [
        `Samagri Preference: ${form.samagriPreference}`,
        form.familyGotraOrNotes.trim()
          ? `Gotra / Sankalp & Notes: ${form.familyGotraOrNotes.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");
    } else if (intent === "katha") {
      serviceId = kathaService?.id;
      serviceTitle = form.kathaFormat;
      familyGotraOrNotes = [
        `Format: ${form.kathaFormat}`,
        form.hostCommitteeName.trim()
          ? `Host / Committee: ${form.hostCommitteeName.trim()}`
          : "",
        form.expectedGatheringSize.trim()
          ? `Expected Gathering: ${form.expectedGatheringSize.trim()}`
          : "",
        form.kathaVenueMessage.trim()
          ? `Venue & Notes: ${form.kathaVenueMessage.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");
    } else {
      serviceTitle = form.generalSubject.trim() || "General Inquiry";
      familyGotraOrNotes = [
        form.generalSubject.trim()
          ? `Subject: ${form.generalSubject.trim()}`
          : "",
        form.generalMessage.trim(),
      ]
        .filter(Boolean)
        .join(" | ");
    }

    const payloadNotes =
      familyGotraOrNotes || "Submitted via website inquiry form.";

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent,
          serviceId,
          serviceTitle,
          fullName: form.fullName,
          email: form.email,
          phoneWhatsApp: form.phoneWhatsApp,
          country: country || "India",
          city: city || form.cityCountry.trim(),
          preferredDateOrMonth: form.preferredDateOrMonth,
          familyGotraOrNotes: payloadNotes,
        }),
      });

      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        inquiry?: ServiceInquiry;
      };

      if (!response.ok || !json.ok || !json.inquiry) {
        setSubmitError(
          json.error || "Please review your details and submit again."
        );
        setIsSubmitting(false);
        return;
      }

      if (rememberOnDevice) {
        saveDevoteeProfile({
          fullName: form.fullName,
          phoneWhatsApp: form.phoneWhatsApp,
          email: form.email,
          city: city || form.cityCountry.trim(),
          country: country || "India",
          preferredLanguage: savedPreferredLangRef.current,
        });
      } else {
        clearSavedDevoteeProfile();
      }

      ingestServerInquiry(json.inquiry);
      setSubmittedInquiry(json.inquiry);
      setIsSubmitting(false);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      // Offline / network error fallback in local demo mode
      const result = createServiceInquiry({
        intent,
        serviceId,
        serviceTitle,
        fullName: form.fullName,
        email: form.email,
        phoneWhatsApp: form.phoneWhatsApp,
        country,
        city,
        preferredDateOrMonth: form.preferredDateOrMonth,
        familyGotraOrNotes: payloadNotes,
      });

      if (rememberOnDevice) {
        saveDevoteeProfile({
          fullName: form.fullName,
          phoneWhatsApp: form.phoneWhatsApp,
          email: form.email,
          city: city || form.cityCountry.trim(),
          country: country || "India",
          preferredLanguage: savedPreferredLangRef.current,
        });
      } else {
        clearSavedDevoteeProfile();
      }

      setSubmittedInquiry(result.inquiry);
      setIsSubmitting(false);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const resetForm = () => {
    setSubmittedInquiry(null);
    setCopiedTrackLink(false);
    setErrors({});
    setForm((prev) => ({
      ...prev,
      preferredDateOrMonth: "",
      familyGotraOrNotes: "",
      hostCommitteeName: "",
      expectedGatheringSize: "",
      kathaVenueMessage: "",
      generalSubject: "",
      generalMessage: "",
    }));
  };

  if (submittedInquiry) {
    const intentLabel =
      INTENT_TABS.find((t) => t.id === submittedInquiry.intent)?.label ??
      "Service Inquiry";

    const whatsappText = encodeURIComponent(
      [
        "Radhe Radhe! I just submitted an inquiry on the website.",
        `Reference: ${submittedInquiry.inquiryReference}`,
        `Inquiry Type: ${intentLabel}`,
        submittedInquiry.serviceTitle
          ? `Offering: ${submittedInquiry.serviceTitle}`
          : "",
        `Name: ${submittedInquiry.fullName}`,
        `Location: ${submittedInquiry.city}, ${submittedInquiry.country}`,
      ]
        .filter(Boolean)
        .join("\n")
    );
    const whatsappHref = `${ACHARYA_PROFILE.whatsappUrl}?text=${whatsappText}`;

    return (
      <section
        aria-live="polite"
        className="rounded-2xl border border-border-subtle bg-parchment/80 p-6 md:p-8"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-marigold/65 bg-ivory text-kumkum"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path
                d="M4.5 10.5L8 14L15.5 6.5"
                stroke="#C88A2B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
              Radhe Radhe • Inquiry Logged
            </p>
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              Inquiry Received
            </h2>
          </div>
        </div>

        <div className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-border-subtle bg-ivory px-4 py-1.5">
          <span className="text-xs text-umber">Reference ID:</span>
          <span className="font-mono text-sm font-semibold tracking-wider text-kumkum">
            {submittedInquiry.inquiryReference}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-umber">
          Thank you,{" "}
          <strong className="font-semibold text-ink">
            {submittedInquiry.fullName}
          </strong>
          . Pujya Shree Raghu Dada&apos;s Seva Desk has received your request and
          typically responds within <strong className="text-ink">12–24 hours</strong>{" "}
          to discuss Muhurat, Vidhi requirements, Samagri, and Dakshina.
        </p>

        <dl className="mt-6 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-ivory p-4 text-sm">
          <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-umber">Inquiry Category</dt>
            <dd className="font-semibold text-ink sm:text-right">
              {intentLabel}
            </dd>
          </div>
          {submittedInquiry.serviceTitle ? (
            <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
              <dt className="text-umber">Selected Offering</dt>
              <dd className="font-medium text-ink sm:text-right">
                {submittedInquiry.serviceTitle}
              </dd>
            </div>
          ) : null}
          <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-umber">Location</dt>
            <dd className="font-medium text-ink sm:text-right">
              {submittedInquiry.city}
              {submittedInquiry.country !== submittedInquiry.city
                ? `, ${submittedInquiry.country}`
                : ""}
            </dd>
          </div>
          {submittedInquiry.preferredDateOrMonth ? (
            <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
              <dt className="text-umber">Preferred Dates</dt>
              <dd className="font-medium text-ink sm:text-right">
                {submittedInquiry.preferredDateOrMonth}
              </dd>
            </div>
          ) : null}
          <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-umber">Contact</dt>
            <dd className="font-medium text-ink sm:text-right">
              {submittedInquiry.phoneWhatsApp} • {submittedInquiry.email}
            </dd>
          </div>
        </dl>

        {/* Direct Status Link Strip */}
        <div className="mt-5 flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-[#F3ECE1] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-umber">
              Direct Status Link
            </p>
            <Link
              href={`/track?ref=${encodeURIComponent(
                submittedInquiry.inquiryReference
              )}`}
              className="mt-0.5 block truncate font-mono text-xs font-medium text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover sm:text-sm"
            >
              /track?ref={submittedInquiry.inquiryReference}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              if (typeof window === "undefined") return;
              const fullUrl = `${window.location.origin}/track?ref=${encodeURIComponent(
                submittedInquiry.inquiryReference
              )}`;
              void navigator.clipboard
                .writeText(fullUrl)
                .then(() => {
                  setCopiedTrackLink(true);
                  if (copyTimerRef.current) {
                    clearTimeout(copyTimerRef.current);
                  }
                  copyTimerRef.current = setTimeout(() => {
                    setCopiedTrackLink(false);
                  }, 2500);
                })
                .catch(() => {
                  setCopiedTrackLink(false);
                });
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-border-strong bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40 sm:text-sm"
          >
            {copiedTrackLink ? "Copied ✓" : "Copy Track Link"}
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full border border-kumkum bg-kumkum px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
          >
            <span>Continue on WhatsApp with Reference</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            onClick={resetForm}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-marigold"
          >
            Submit Another Inquiry
          </button>
        </div>
      </section>
    );
  }

  const inputBaseClass =
    "min-h-[48px] w-full rounded-xl border bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#C59B27]/35 bg-ivory p-5 shadow-[var(--shadow-subtle)] sm:p-6 md:p-8"
    >
      {/* Visual 3-Card Pooja & Katha Intent Planner */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.16em] text-marigold"
          >
            Step 01 • Choose Your Sacred Seva
          </p>
          <button
            type="button"
            onClick={() => handleIntentChange("general")}
            aria-pressed={intent === "general"}
            className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors ${
              intent === "general"
                ? "border-kumkum bg-kumkum text-ivory"
                : "border-border-subtle bg-parchment/70 text-umber hover:border-marigold hover:text-ink"
            }`}
          >
            General Desk Question
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Pooja and Katha inquiry types"
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {VISUAL_INTENT_CARDS.map((card) => {
            const isActive = intent === card.id;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleIntentChange(card.id)}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40 ${
                  isActive
                    ? "border-[#9E3B24] bg-[#FAF6F0] shadow-[var(--shadow-subtle)] ring-1 ring-[#C59B27]/50"
                    : "border-[#C59B27]/30 bg-parchment/55 hover:border-[#C59B27]/75 hover:bg-ivory"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                      isActive
                        ? "border-[#C59B27]/60 bg-[#F1E8DC]"
                        : "border-border-subtle bg-ivory"
                    }`}
                  >
                    {renderIntentArtwork(card.id)}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      isActive
                        ? "border-kumkum/40 bg-kumkum text-ivory"
                        : "border-border-subtle bg-ivory text-umber"
                    }`}
                  >
                    {card.badge}
                  </span>
                </div>

                <div className="mt-3">
                  <p className="font-display text-lg font-semibold leading-snug text-ink">
                    {card.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-umber">
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Common Contact Fields */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border-subtle pt-6 sm:grid-cols-2">
        {savedBannerName ? (
          <div className="sm:col-span-2 flex items-center justify-between gap-3 rounded-xl border border-[#C59B27]/40 bg-[#F3ECE1] px-4 py-3 text-xs text-umber">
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

        <div className="sm:col-span-2">
          <label
            htmlFor="inq-fullName"
            className="block text-sm font-semibold text-ink"
          >
            Full Name <span className="text-kumkum">*</span>
          </label>
          <input
            id="inq-fullName"
            type="text"
            required
            autoComplete="name"
            placeholder="E.g., Neha & Vikram Parekh"
            value={form.fullName}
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

        <div>
          <label
            htmlFor="inq-phoneWhatsApp"
            className="block text-sm font-semibold text-ink"
          >
            WhatsApp / Phone (with Country Code){" "}
            <span className="text-kumkum">*</span>
          </label>
          <input
            id="inq-phoneWhatsApp"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+91 98765 43210 or +1 (732) 555-0188"
            value={form.phoneWhatsApp}
            onChange={(e) => updateField("phoneWhatsApp", e.target.value)}
            aria-invalid={Boolean(errors.phoneWhatsApp)}
            className={`mt-1.5 ${inputBaseClass} ${
              errors.phoneWhatsApp ? "border-kumkum" : "border-border-strong"
            }`}
          />
          {errors.phoneWhatsApp ? (
            <p className="mt-1.5 text-xs font-medium text-kumkum">
              {errors.phoneWhatsApp}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="inq-email"
            className="block text-sm font-semibold text-ink"
          >
            Email Address <span className="text-kumkum">*</span>
          </label>
          <input
            id="inq-email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
            value={form.email}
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

        <div className="sm:col-span-2">
          <label
            htmlFor="inq-cityCountry"
            className="block text-sm font-semibold text-ink"
          >
            City &amp; Country <span className="text-kumkum">*</span>
          </label>
          <input
            id="inq-cityCountry"
            type="text"
            required
            placeholder="E.g., Surat, India or Edison, NJ, USA"
            value={form.cityCountry}
            onChange={(e) => updateField("cityCountry", e.target.value)}
            aria-invalid={Boolean(errors.cityCountry)}
            className={`mt-1.5 ${inputBaseClass} ${
              errors.cityCountry ? "border-kumkum" : "border-border-strong"
            }`}
          />
          {errors.cityCountry ? (
            <p className="mt-1.5 text-xs font-medium text-kumkum">
              {errors.cityCountry}
            </p>
          ) : null}
        </div>
      </div>

      {/* Dynamic Intent-Specific Fields */}
      <div className="mt-6 space-y-4 border-t border-border-subtle pt-6">
        {intent === "pooja" || intent === "e-pooja" ? (
          <>
            <div>
              <label
                htmlFor="inq-poojaSelect"
                className="block text-sm font-semibold text-ink"
              >
                Select Pooja / Vedic Ritual
              </label>
              <select
                id="inq-poojaSelect"
                value={form.selectedPoojaId}
                onChange={(e) =>
                  updateField("selectedPoojaId", e.target.value)
                }
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              >
                {poojaServices.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
                <option value="custom">Other / Custom Vedic Ritual</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inq-preferredDateOrMonth"
                className="block text-sm font-semibold text-ink"
              >
                Preferred Date / Tithi / Month
              </label>
              <input
                id="inq-preferredDateOrMonth"
                type="text"
                placeholder="E.g., 2026-12-23, Margashirsha Purnima, or January 2027"
                value={form.preferredDateOrMonth}
                onChange={(e) =>
                  updateField("preferredDateOrMonth", e.target.value)
                }
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-ink">
                Samagri Preference
              </span>
              <div
                role="radiogroup"
                aria-label="Samagri preference"
                className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
              >
                {(
                  [
                    "Need Desk Guidance / Arrangement",
                    "Family Will Arrange",
                  ] as const
                ).map((option) => {
                  const isSelected = form.samagriPreference === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => updateField("samagriPreference", option)}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        isSelected
                          ? "border-kumkum bg-kumkum text-ivory"
                          : "border-border-strong bg-parchment/50 text-ink hover:border-marigold"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-familyGotraOrNotes"
                className="block text-sm font-semibold text-ink"
              >
                Family Gotra, Sankalp Names &amp; Notes
              </label>
              <textarea
                id="inq-familyGotraOrNotes"
                rows={3}
                placeholder="E.g., Kashyap Gotra, family member names for Sankalp, on-site city or Live Video preference..."
                value={form.familyGotraOrNotes}
                onChange={(e) =>
                  updateField("familyGotraOrNotes", e.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>
          </>
        ) : intent === "katha" ? (
          <>
            <div>
              <label
                htmlFor="inq-kathaFormat"
                className="block text-sm font-semibold text-ink"
              >
                Katha Format
              </label>
              <select
                id="inq-kathaFormat"
                value={form.kathaFormat}
                onChange={(e) => updateField("kathaFormat", e.target.value)}
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              >
                {KATHA_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inq-kathaDate"
                className="block text-sm font-semibold text-ink"
              >
                Preferred Month / Tentative Dates
              </label>
              <input
                id="inq-kathaDate"
                type="text"
                placeholder="E.g., February 2027 or July 12–18, 2027"
                value={form.preferredDateOrMonth}
                onChange={(e) =>
                  updateField("preferredDateOrMonth", e.target.value)
                }
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inq-hostCommittee"
                  className="block text-sm font-semibold text-ink"
                >
                  Host / Committee Name
                </label>
                <input
                  id="inq-hostCommittee"
                  type="text"
                  placeholder="Family or Samaj / Mandir Trust"
                  value={form.hostCommitteeName}
                  onChange={(e) =>
                    updateField("hostCommitteeName", e.target.value)
                  }
                  className={`mt-1.5 ${inputBaseClass} border-border-strong`}
                />
              </div>

              <div>
                <label
                  htmlFor="inq-gatheringSize"
                  className="block text-sm font-semibold text-ink"
                >
                  Expected Gathering Size
                </label>
                <input
                  id="inq-gatheringSize"
                  type="text"
                  placeholder="E.g., 300–500 devotees"
                  value={form.expectedGatheringSize}
                  onChange={(e) =>
                    updateField("expectedGatheringSize", e.target.value)
                  }
                  className={`mt-1.5 ${inputBaseClass} border-border-strong`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-kathaVenueMessage"
                className="block text-sm font-semibold text-ink"
              >
                Venue Details &amp; Message
              </label>
              <textarea
                id="inq-kathaVenueMessage"
                rows={3}
                placeholder="Share venue type (temple, community hall, residence), travel notes, or questions for our Katha Desk..."
                value={form.kathaVenueMessage}
                onChange={(e) =>
                  updateField("kathaVenueMessage", e.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label
                htmlFor="inq-generalSubject"
                className="block text-sm font-semibold text-ink"
              >
                Subject
              </label>
              <input
                id="inq-generalSubject"
                type="text"
                placeholder="How can our desk help you?"
                value={form.generalSubject}
                onChange={(e) => updateField("generalSubject", e.target.value)}
                className={`mt-1.5 ${inputBaseClass} border-border-strong`}
              />
            </div>

            <div>
              <label
                htmlFor="inq-generalMessage"
                className="block text-sm font-semibold text-ink"
              >
                Message <span className="text-kumkum">*</span>
              </label>
              <textarea
                id="inq-generalMessage"
                rows={4}
                required
                placeholder="Write your question or inquiry for Pujya Shree Raghu Dada's Seva Desk..."
                value={form.generalMessage}
                onChange={(e) => updateField("generalMessage", e.target.value)}
                aria-invalid={Boolean(errors.generalMessage)}
                className={`mt-1.5 w-full rounded-xl border bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none ${
                  errors.generalMessage
                    ? "border-kumkum"
                    : "border-border-strong"
                }`}
              />
              {errors.generalMessage ? (
                <p className="mt-1.5 text-xs font-medium text-kumkum">
                  {errors.generalMessage}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>

      {/* Panchang Muhurat & Dakshina Clarity */}
      <div className="mt-6 rounded-xl border border-[#C59B27]/45 bg-parchment/75 p-4 text-xs leading-relaxed text-umber sm:text-sm">
        <strong className="font-semibold text-ink">{inquiryPriceNote}.</strong>{" "}
        No online payment is collected here. Pujya Shree Raghu Dada&apos;s desk
        confirms your Panchang Muhurat, Vidhi Samagri checklist, and mutually
        agreed Dakshina directly before finalizing.
      </div>

      {/* Opt-In Device Autofill */}
      <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#C59B27]/35 bg-[#FAF6F0] px-4 py-2.5 text-sm text-ink">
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

      {submitError ? (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-kumkum bg-parchment px-4 py-3 text-xs font-medium text-kumkum sm:text-sm"
        >
          {submitError}
        </div>
      ) : null}

      {/* Submit Action */}
      <div className="mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-wait disabled:opacity-80"
        >
          <span>
            {isSubmitting
              ? "Submitting Request to Desk..."
              : "Submit Inquiry to Seva Desk"}
          </span>
          {!isSubmitting ? <span aria-hidden="true">→</span> : null}
        </button>
      </div>
    </form>
  );
}
