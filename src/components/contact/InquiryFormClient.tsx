"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import {
  BhagwatVyaspeethArtwork,
  PurnaKalashArtwork,
  SacredRitualEmblem,
  VedicHavanArtwork,
} from "@/components/ui/SacredIllustrations";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { isInquiryService } from "@/lib/currency";
import {
  clearSavedDevoteeProfile,
  loadSavedDevoteeProfile,
  recordSavedSacredReference,
  saveDevoteeProfile,
  type SavedPreferredLanguage,
} from "@/lib/devoteeMemory";
import { SACRED_COPY } from "@/lib/i18n";
import {
  ACHARYA_PROFILE,
  SACRED_PUJAS_PATHS_LIST,
  SACRED_YAGNAS_LIST,
  SHREEMAD_BHAGWAT_KATHA_SPEC,
} from "@/lib/mockData";
import {
  mergeInquiryCatalogWithServices,
  type LiveRitualEntry,
} from "@/lib/serviceHelpers";
import type {
  Service,
  ServiceInquiry,
  ServiceInquiryIntent,
} from "@/lib/types";

type InquiryCategoryTab = "yagna" | "puja-path" | "katha" | "general";
type ExecutionMode = "pooja" | "e-pooja";
type SamagriPref = "Need Desk Guidance / Arrangement" | "Family Will Arrange";

const KATHA_FORMATS = [
  "7-Day Shreemad Bhagwat Saptah",
  "3–5 Day Spiritual Discourse",
  "International / NRI Satsang Tour",
  "Bhajan Sandhya / Temple Festival",
] as const;

const VISUAL_CATEGORY_CARDS: ReadonlyArray<{
  id: Exclude<InquiryCategoryTab, "general">;
  title: string;
  subtitle: string;
  badge: string;
}> = [
  {
    id: "yagna",
    title: "Yagna",
    subtitle: "8 Vedic Havan & planetary shanti rituals",
    badge: "8 Yagnas",
  },
  {
    id: "puja-path",
    title: "Puja & Path",
    subtitle: "Home, Office, Videsh Visa Puja & Paths",
    badge: "9 Pujas & Paths",
  },
  {
    id: "katha",
    title: "Shreemad Bhagwat Katha",
    subtitle: "7-Day Saptah & global Vyaspeeth tours",
    badge: "Vyaspeeth Desk",
  },
];

function renderCategoryArtwork(id: Exclude<InquiryCategoryTab, "general">) {
  switch (id) {
    case "yagna":
      return <VedicHavanArtwork className="h-8 w-8" />;
    case "puja-path":
      return <PurnaKalashArtwork className="h-8 w-8" />;
    case "katha":
      return (
        <div className="h-8 w-8 overflow-hidden rounded-lg p-0.5">
          <BhagwatVyaspeethArtwork className="h-full w-full" />
        </div>
      );
  }
}

interface InquiryFormState {
  fullName: string;
  phoneWhatsApp: string;
  email: string;
  cityCountry: string;
  selectedRitualTitle: string;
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

function findMatchingCatalogItem(
  query: string,
  list: readonly LiveRitualEntry[]
): LiveRitualEntry | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  return (
    list.find(
      (item) =>
        item.title.toLowerCase() === normalized ||
        item.slug.toLowerCase() === normalized ||
        item.id.toLowerCase() === normalized ||
        item.serviceSlug?.toLowerCase() === normalized
    ) ??
    list.find(
      (item) =>
        item.title.toLowerCase().includes(normalized) ||
        normalized.includes(item.title.toLowerCase().replace(" yagna", "").replace(" puja", ""))
    ) ??
    null
  );
}

function parseInitialSelection(params: {
  rawIntent: string | null;
  rawRitual: string | null;
  rawServiceTitle: string | null;
  rawServiceCategory: string | null;
  yagnas: readonly LiveRitualEntry[];
  pujasPaths: readonly LiveRitualEntry[];
  kathaServices: readonly Service[];
}): {
  category: InquiryCategoryTab;
  executionMode: ExecutionMode;
  ritualTitle: string;
} {
  const ritualQuery = (params.rawRitual ?? params.rawServiceTitle ?? "").trim();

  if (ritualQuery) {
    const matchedYagna = findMatchingCatalogItem(ritualQuery, params.yagnas);
    if (matchedYagna) {
      return {
        category: "yagna",
        executionMode: params.rawIntent === "e-pooja" ? "e-pooja" : "pooja",
        ritualTitle: matchedYagna.title,
      };
    }

    const matchedPuja = findMatchingCatalogItem(ritualQuery, params.pujasPaths);
    if (matchedPuja) {
      return {
        category: "puja-path",
        executionMode:
          params.rawIntent === "e-pooja" ||
          matchedPuja.intent === "e-pooja" ||
          matchedPuja.slug === "videsh-visa-puja"
            ? params.rawIntent === "pooja"
              ? "pooja"
              : "e-pooja"
            : "pooja",
        ritualTitle: matchedPuja.title,
      };
    }

    if (
      ritualQuery.toLowerCase().includes("katha") ||
      ritualQuery.toLowerCase().includes("bhagwat") ||
      ritualQuery.toLowerCase().includes("saptah")
    ) {
      return {
        category: "katha",
        executionMode: "pooja",
        ritualTitle:
          params.kathaServices[0]?.title || SHREEMAD_BHAGWAT_KATHA_SPEC.title,
      };
    }
  }

  if (params.rawIntent === "katha" || params.rawServiceCategory === "bhagwat_katha") {
    return {
      category: "katha",
      executionMode: "pooja",
      ritualTitle:
        params.kathaServices[0]?.title || SHREEMAD_BHAGWAT_KATHA_SPEC.title,
    };
  }

  if (params.rawIntent === "general") {
    return {
      category: "general",
      executionMode: "pooja",
      ritualTitle: "General Inquiry",
    };
  }

  if (params.rawIntent === "e-pooja" || params.rawServiceCategory === "online_pooja") {
    const firstEPooja = params.pujasPaths.find(
      (p) => p.slug === "videsh-visa-puja" || p.intent === "e-pooja"
    );
    return {
      category: "puja-path",
      executionMode: "e-pooja",
      ritualTitle:
        params.rawServiceTitle ||
        firstEPooja?.title ||
        params.pujasPaths[0]?.title ||
        SACRED_PUJAS_PATHS_LIST[0].title,
    };
  }

  return {
    category: "puja-path",
    executionMode: "pooja",
    ritualTitle:
      params.rawServiceTitle ||
      params.pujasPaths[0]?.title ||
      SACRED_PUJAS_PATHS_LIST[0].title,
  };
}

export function InquiryFormClient() {
  const searchParams = useSearchParams();
  const { services, locale, createServiceInquiry, ingestServerInquiry } =
    useAppStore();
  const inquiryPriceNote = SACRED_COPY[locale].servicesPage.inquiryPriceNote;

  const rawIntentParam = searchParams.get("intent");
  const rawRitualParam = searchParams.get("ritual");
  const rawServiceParam = searchParams.get("service")?.trim() ?? "";

  const mergedInquiry = useMemo(
    () =>
      mergeInquiryCatalogWithServices({
        services,
        yagnasSeed: SACRED_YAGNAS_LIST,
        pujasSeed: SACRED_PUJAS_PATHS_LIST,
      }),
    [services]
  );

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

  const kathaService = mergedInquiry.kathaServices[0] ?? null;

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

  const resolvedInitial = useMemo(
    () =>
      parseInitialSelection({
        rawIntent: rawIntentParam,
        rawRitual: rawRitualParam,
        rawServiceTitle: matchedService?.title ?? null,
        rawServiceCategory: matchedService?.category ?? null,
        yagnas: mergedInquiry.yagnas,
        pujasPaths: mergedInquiry.pujasPaths,
        kathaServices: mergedInquiry.kathaServices,
      }),
    [
      rawIntentParam,
      rawRitualParam,
      matchedService,
      mergedInquiry.yagnas,
      mergedInquiry.pujasPaths,
      mergedInquiry.kathaServices,
    ]
  );

  const [category, setCategory] = useState<InquiryCategoryTab>(
    resolvedInitial.category
  );
  const [executionMode, setExecutionMode] = useState<ExecutionMode>(
    resolvedInitial.executionMode
  );

  const [form, setForm] = useState<InquiryFormState>({
    fullName: "",
    phoneWhatsApp: "",
    email: "",
    cityCountry: "",
    selectedRitualTitle: resolvedInitial.ritualTitle,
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

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setCategory(resolvedInitial.category);
      setExecutionMode(resolvedInitial.executionMode);
      setForm((prev) => ({
        ...prev,
        selectedRitualTitle: resolvedInitial.ritualTitle,
      }));
    });
    return () => window.cancelAnimationFrame(id);
  }, [
    resolvedInitial.category,
    resolvedInitial.executionMode,
    resolvedInitial.ritualTitle,
  ]);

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
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!submittedInquiry) return;
    recordSavedSacredReference({
      referenceId: submittedInquiry.inquiryReference,
      kind: "inquiry",
      title: submittedInquiry.serviceTitle || "Sacred Seva Inquiry",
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

  const handleCategoryChange = (nextCat: InquiryCategoryTab) => {
    setCategory(nextCat);
    if (nextCat === "yagna") {
      setForm((prev) => {
        const alreadyYagna = mergedInquiry.yagnas.some(
          (y) => y.title === prev.selectedRitualTitle
        );
        return {
          ...prev,
          selectedRitualTitle: alreadyYagna
            ? prev.selectedRitualTitle
            : mergedInquiry.yagnas[0]?.title || SACRED_YAGNAS_LIST[0].title,
        };
      });
    } else if (nextCat === "puja-path") {
      setForm((prev) => {
        const alreadyPuja = mergedInquiry.pujasPaths.some(
          (p) => p.title === prev.selectedRitualTitle
        );
        return {
          ...prev,
          selectedRitualTitle: alreadyPuja
            ? prev.selectedRitualTitle
            : mergedInquiry.pujasPaths[0]?.title ||
              SACRED_PUJAS_PATHS_LIST[0].title,
        };
      });
    } else if (nextCat === "katha") {
      setForm((prev) => ({
        ...prev,
        selectedRitualTitle:
          mergedInquiry.kathaServices[0]?.title ||
          SHREEMAD_BHAGWAT_KATHA_SPEC.title,
      }));
    }
  };

  const effectiveApiIntent: ServiceInquiryIntent =
    category === "katha"
      ? "katha"
      : category === "general"
        ? "general"
        : executionMode;

  const selectedRitualCatalogItem = useMemo(() => {
    if (category === "yagna") {
      return (
        mergedInquiry.yagnas.find(
          (item) => item.title === form.selectedRitualTitle
        ) ?? null
      );
    }
    if (category === "puja-path") {
      return (
        mergedInquiry.pujasPaths.find(
          (item) => item.title === form.selectedRitualTitle
        ) ?? null
      );
    }
    return null;
  }, [
    category,
    form.selectedRitualTitle,
    mergedInquiry.yagnas,
    mergedInquiry.pujasPaths,
  ]);

  const activeOfferingTitle =
    category === "katha"
      ? form.kathaFormat
      : category === "general"
        ? form.generalSubject.trim() || "General Inquiry"
        : form.selectedRitualTitle;

  const prefilledWhatsAppHref = useMemo(() => {
    const modeLabel =
      executionMode === "e-pooja"
        ? "Live NRI Video E-Pooja"
        : "On-Site India";

    const lines = [
      "Radhe Radhe! I would like to connect with Pujya Shree Raghu Dada's Seva Desk.",
      `Category: ${
        category === "yagna"
          ? "Sacred Yagna"
          : category === "puja-path"
            ? "Puja & Path"
            : category === "katha"
              ? "Shreemad Bhagwat Katha"
              : "General Inquiry"
      }`,
      `Selected Offering: ${activeOfferingTitle}`,
      category === "yagna" || category === "puja-path"
        ? `Mode: ${modeLabel}`
        : "",
      form.fullName.trim() ? `Name: ${form.fullName.trim()}` : "",
      form.cityCountry.trim() ? `Location: ${form.cityCountry.trim()}` : "",
      form.preferredDateOrMonth.trim()
        ? `Preferred Date/Month: ${form.preferredDateOrMonth.trim()}`
        : "",
      category === "yagna" || category === "puja-path"
        ? `Samagri: ${form.samagriPreference}`
        : "",
      form.familyGotraOrNotes.trim()
        ? `Gotra / Notes: ${form.familyGotraOrNotes.trim()}`
        : "",
      form.generalMessage.trim()
        ? `Message: ${form.generalMessage.trim()}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    return `${ACHARYA_PROFILE.whatsappUrl}?text=${encodeURIComponent(lines)}`;
  }, [
    activeOfferingTitle,
    category,
    executionMode,
    form.cityCountry,
    form.familyGotraOrNotes,
    form.fullName,
    form.generalMessage,
    form.preferredDateOrMonth,
    form.samagriPreference,
  ]);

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

    if (category === "general" && !form.generalMessage.trim()) {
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
      parts.length > 1 ? parts[parts.length - 1] : "India";

    let serviceId: string | undefined;
    let serviceTitle: string | undefined;
    let familyGotraOrNotes = "";

    if (category === "yagna" || category === "puja-path") {
      const matchedDbService = poojaServices.find((item) =>
        item.title
          .toLowerCase()
          .includes(form.selectedRitualTitle.toLowerCase())
      );
      serviceId =
        selectedRitualCatalogItem?.serviceId ??
        matchedService?.id ??
        matchedDbService?.id;
      const modeText =
        executionMode === "e-pooja"
          ? "Live NRI Video E-Pooja"
          : "On-Site India";
      serviceTitle = `${form.selectedRitualTitle} (${modeText})`;
      familyGotraOrNotes = [
        `Ritual: ${form.selectedRitualTitle}`,
        `Mode: ${modeText}`,
        `Samagri Preference: ${form.samagriPreference}`,
        form.familyGotraOrNotes.trim()
          ? `Gotra / Sankalp & Notes: ${form.familyGotraOrNotes.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");
    } else if (category === "katha") {
      serviceId = kathaService?.id;
      serviceTitle = `Shreemad Bhagwat Katha — ${form.kathaFormat}`;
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
          intent: effectiveApiIntent,
          serviceId,
          serviceTitle,
          fullName: form.fullName,
          email: form.email,
          phoneWhatsApp: form.phoneWhatsApp,
          country,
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
          country,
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
      const result = createServiceInquiry({
        intent: effectiveApiIntent,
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
          country,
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
    const whatsappConfirmText = encodeURIComponent(
      [
        "Radhe Radhe! I just submitted an inquiry on the website.",
        `Reference: ${submittedInquiry.inquiryReference}`,
        submittedInquiry.serviceTitle
          ? `Offering: ${submittedInquiry.serviceTitle}`
          : "",
        `Name: ${submittedInquiry.fullName}`,
        `Location: ${submittedInquiry.city}, ${submittedInquiry.country}`,
      ]
        .filter(Boolean)
        .join("\n")
    );
    const whatsappHref = `${ACHARYA_PROFILE.whatsappUrl}?text=${whatsappConfirmText}`;

    return (
      <section
        aria-live="polite"
        className="temple-card-ivory gold-shimmer-border rounded-3xl p-6 md:p-8"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C59B27]/65 bg-[#FAF6F0] text-[#9E3B24]"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path
                d="M4.5 10.5L8 14L15.5 6.5"
                stroke="#C59B27"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
              Radhe Radhe • Inquiry Logged
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#1E1B18] sm:text-3xl">
              Inquiry Received
            </h2>
          </div>
        </div>

        <div className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C59B27]/45 bg-[#FAF6F0] px-4 py-1.5">
          <span className="text-xs text-[#5C534A]">Reference ID:</span>
          <span className="font-mono text-sm font-semibold tracking-wider text-[#9E3B24]">
            {submittedInquiry.inquiryReference}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#5C534A]">
          Thank you,{" "}
          <strong className="font-semibold text-[#1E1B18]">
            {submittedInquiry.fullName}
          </strong>
          . Pujya Shree Raghu Dada&apos;s Seva Desk has received your request and
          typically responds within{" "}
          <strong className="text-[#1E1B18]">12–24 hours</strong> to confirm
          Muhurat, Samagri &amp; Dakshina.
        </p>

        <dl className="mt-6 divide-y divide-[#E2D6C5] rounded-2xl border border-[#C59B27]/35 bg-[#FAF6F0] p-4 text-sm">
          {submittedInquiry.serviceTitle ? (
            <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
              <dt className="text-[#5C534A]">Selected Offering</dt>
              <dd className="font-semibold text-[#1E1B18] sm:text-right">
                {submittedInquiry.serviceTitle}
              </dd>
            </div>
          ) : null}
          <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-[#5C534A]">Location</dt>
            <dd className="font-medium text-[#1E1B18] sm:text-right">
              {submittedInquiry.city}
              {submittedInquiry.country !== submittedInquiry.city
                ? `, ${submittedInquiry.country}`
                : ""}
            </dd>
          </div>
          {submittedInquiry.preferredDateOrMonth ? (
            <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
              <dt className="text-[#5C534A]">Preferred Dates</dt>
              <dd className="font-medium text-[#1E1B18] sm:text-right">
                {submittedInquiry.preferredDateOrMonth}
              </dd>
            </div>
          ) : null}
          <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-[#5C534A]">Contact</dt>
            <dd className="font-medium tabular-sacred text-[#1E1B18] sm:text-right">
              {submittedInquiry.phoneWhatsApp} • {submittedInquiry.email}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-col gap-2.5 rounded-xl border border-[#C59B27]/35 bg-[#F2E9DC] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
              Direct Status Link
            </p>
            <Link
              href={`/track?ref=${encodeURIComponent(
                submittedInquiry.inquiryReference
              )}`}
              className="mt-0.5 block truncate font-mono text-xs font-medium text-[#9E3B24] underline decoration-[#C59B27]/60 underline-offset-4 sm:text-sm"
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
                  if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
                  copyTimerRef.current = setTimeout(() => {
                    setCopiedTrackLink(false);
                  }, 2500);
                })
                .catch(() => {
                  setCopiedTrackLink(false);
                });
            }}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-4 py-1.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
          >
            {copiedTrackLink ? "Copied ✓" : "Copy Track Link"}
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#9E3B24] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#822E1A]"
          >
            <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
            <span>Continue on WhatsApp ↗</span>
          </a>

          <button
            type="button"
            onClick={resetForm}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-5 py-3 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#C59B27]"
          >
            Submit Another Inquiry
          </button>
        </div>
      </section>
    );
  }

  const inputBaseClass =
    "min-h-[48px] w-full rounded-xl border bg-[#FAF6F0] px-3.5 py-2.5 text-base text-[#1E1B18] placeholder:text-[#5C534A]/65 focus:border-[#9E3B24] focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="temple-card-ivory gold-shimmer-border rounded-3xl p-5 sm:p-6 md:p-8"
    >
      {/* Step 01: Category Selector */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-ceremonial-eyebrow text-xs font-bold text-[#9E3B24]">
            Step 01 • Choose Your Sacred Seva
          </p>
          <button
            type="button"
            onClick={() => handleCategoryChange("general")}
            aria-pressed={category === "general"}
            className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors ${
              category === "general"
                ? "border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0]"
                : "border-[#CEBFA8] bg-[#FAF6F0] text-[#5C534A] hover:border-[#C59B27] hover:text-[#1E1B18]"
            }`}
          >
            General Desk Question
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Choose ritual or Katha category"
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {VISUAL_CATEGORY_CARDS.filter(
            (card) => card.id !== "katha" || mergedInquiry.hasActiveKatha
          ).map((card) => {
            const isActive = category === card.id;
            const liveBadge =
              card.id === "yagna"
                ? `${mergedInquiry.yagnas.length} Yagnas`
                : card.id === "puja-path"
                  ? `${mergedInquiry.pujasPaths.length} Pujas & E-Pooja`
                  : kathaService?.pricingLabel || card.badge;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(card.id)}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  isActive
                    ? "border-[#9E3B24] bg-[#1A120E] text-[#FAF6F0] shadow-[var(--shadow-temple-dark)] ring-1 ring-[#C59B27]/60"
                    : "border-[#C59B27]/35 bg-[#FAF6F0]/90 text-[#1E1B18] hover:border-[#C59B27]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                      isActive
                        ? "border-[#F0D278]/60 bg-[#281712]"
                        : "border-[#C59B27]/40 bg-[#F2E9DC]"
                    }`}
                  >
                    {renderCategoryArtwork(card.id)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      isActive
                        ? "border border-[#F0D278]/60 bg-[#9E3B24] text-[#FAF6F0]"
                        : "border border-[#CEBFA8] bg-[#F2E9DC] text-[#9E3B24]"
                    }`}
                  >
                    {liveBadge}
                  </span>
                </div>

                <div className="mt-3">
                  <p
                    className={`font-display text-lg font-semibold leading-snug ${
                      isActive ? "text-[#FAF6F0]" : "text-[#1E1B18]"
                    }`}
                  >
                    {card.title}
                  </p>
                  <p
                    className={`mt-1 line-clamp-2 text-xs leading-snug ${
                      isActive ? "text-[#D8CBB8]" : "text-[#5C534A]"
                    }`}
                  >
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Visual Pre-Selected Quick-Select Ritual Chips & Execution Mode Toggle */}
        {(category === "yagna" || category === "puja-path") && (
          <div className="mt-5 space-y-4 rounded-2xl border border-[#C59B27]/40 bg-[#FAF6F0]/95 p-4 sm:p-5">
            {/* Active Pre-Selected Ritual Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D6C5] pb-3.5">
              <div className="flex items-center gap-3">
                {selectedRitualCatalogItem ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C59B27]/50 bg-[#F2E9DC] p-1">
                    <SacredRitualEmblem
                      iconKey={selectedRitualCatalogItem.iconKey}
                      className="h-full w-full"
                    />
                  </span>
                ) : null}
                <div>
                  <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
                    Pre-Selected{" "}
                    {category === "yagna" ? "Yagna" : "Puja / Path"}
                  </p>
                  <p className="font-display text-xl font-semibold text-[#1E1B18]">
                    {form.selectedRitualTitle}
                  </p>
                </div>
              </div>

              {/* Execution Mode Toggle */}
              <div
                role="radiogroup"
                aria-label="Execution mode"
                className="inline-flex items-center gap-1 rounded-full border border-[#C59B27]/45 bg-[#F2E9DC] p-0.5"
              >
                <SacredTabPill
                  layoutId="contact-execution-mode-pill"
                  role="button"
                  isActive={executionMode === "pooja"}
                  onClick={() => setExecutionMode("pooja")}
                  activeBgClassName="border border-[#9E3B24] bg-[#9E3B24] shadow-xs"
                  inactiveClassName="border border-transparent bg-transparent text-[#5C534A] hover:text-[#1E1B18]"
                  activeTextClassName="text-[#FAF6F0]"
                  className="min-h-[36px] px-3 text-xs font-semibold"
                >
                  On-Site India
                </SacredTabPill>
                <SacredTabPill
                  layoutId="contact-execution-mode-pill"
                  role="button"
                  isActive={executionMode === "e-pooja"}
                  onClick={() => setExecutionMode("e-pooja")}
                  activeBgClassName="border border-[#9E3B24] bg-[#9E3B24] shadow-xs"
                  inactiveClassName="border border-transparent bg-transparent text-[#5C534A] hover:text-[#1E1B18]"
                  activeTextClassName="text-[#FAF6F0]"
                  className="min-h-[36px] px-3 text-xs font-semibold"
                >
                  Live NRI Video E-Pooja
                </SacredTabPill>
              </div>
            </div>

            {/* Quick-Select Ritual Chips */}
            <div>
              <p className="mb-2 text-xs font-semibold text-[#5C534A]">
                {category === "yagna"
                  ? `Tap to switch Yagna (${mergedInquiry.yagnas.length} active options):`
                  : `Tap to switch Puja, Path or E-Pooja (${mergedInquiry.pujasPaths.length} active offerings):`}
              </p>
              <div className="flex flex-wrap gap-2">
                {(category === "yagna"
                  ? mergedInquiry.yagnas
                  : mergedInquiry.pujasPaths
                ).map((item) => {
                  const active = form.selectedRitualTitle === item.title;
                  const showVisaBadge = item.slug === "videsh-visa-puja";
                  const showEPoojaBadge =
                    !showVisaBadge && item.intent === "e-pooja";
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        updateField("selectedRitualTitle", item.title);
                        if (
                          item.slug === "videsh-visa-puja" ||
                          item.intent === "e-pooja"
                        ) {
                          setExecutionMode("e-pooja");
                        }
                      }}
                      aria-pressed={active}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "border-[#F0D278]/80 bg-[#9E3B24] text-[#FAF6F0] shadow-[var(--shadow-subtle)]"
                          : "border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                      }`}
                    >
                      <span>{item.title}</span>
                      {showVisaBadge || showEPoojaBadge ? (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                            active
                              ? "bg-[#FAF6F0] text-[#9E3B24]"
                              : "bg-[#F2E9DC] text-[#9E3B24]"
                          }`}
                        >
                          {showVisaBadge ? "NRI Sankalp" : "Live E-Pooja"}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Quick Katha Format Chips */}
        {category === "katha" && (
          <div className="mt-5 rounded-2xl border border-[#C59B27]/40 bg-[#FAF6F0]/95 p-4 sm:p-5">
            <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
              Pre-Selected •{" "}
              {kathaService?.title || "Shreemad Bhagwat Katha Format"}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {Array.from(
                new Set([
                  ...KATHA_FORMATS,
                  ...mergedInquiry.kathaServices
                    .slice(1)
                    .map((extra) => extra.title),
                ])
              ).map((fmt) => {
                const active = form.kathaFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => updateField("kathaFormat", fmt)}
                    aria-pressed={active}
                    className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#F0D278]/80 bg-[#9E3B24] text-[#FAF6F0]"
                        : "border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Devotee Contact Details (Strict 16px Mobile Inputs) */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E2D6C5] pt-6 sm:grid-cols-2">
        {savedBannerName ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#C59B27]/40 bg-[#F2E9DC] px-4 py-3 text-xs text-[#5C534A] sm:col-span-2">
            <span>
              Saved details for{" "}
              <strong className="font-semibold text-[#1E1B18]">
                {savedBannerName}
              </strong>{" "}
              pre-filled on this device.
            </span>
            <button
              type="button"
              onClick={handleClearSavedProfile}
              className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CEBFA8] bg-[#FAF6F0] px-3.5 text-xs font-semibold text-[#1E1B18] hover:border-[#9E3B24]"
            >
              Clear
            </button>
          </div>
        ) : null}

        <div className="sm:col-span-2">
          <label
            htmlFor="inq-fullName"
            className="block text-sm font-semibold text-[#1E1B18]"
          >
            Full Name <span className="text-[#9E3B24]">*</span>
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
              errors.fullName ? "border-[#9E3B24]" : "border-[#CEBFA8]"
            }`}
          />
          {errors.fullName ? (
            <p className="mt-1.5 text-xs font-medium text-[#9E3B24]">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="inq-phoneWhatsApp"
            className="block text-sm font-semibold text-[#1E1B18]"
          >
            WhatsApp / Phone <span className="text-[#9E3B24]">*</span>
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
              errors.phoneWhatsApp ? "border-[#9E3B24]" : "border-[#CEBFA8]"
            }`}
          />
          {errors.phoneWhatsApp ? (
            <p className="mt-1.5 text-xs font-medium text-[#9E3B24]">
              {errors.phoneWhatsApp}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="inq-email"
            className="block text-sm font-semibold text-[#1E1B18]"
          >
            Email Address <span className="text-[#9E3B24]">*</span>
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
              errors.email ? "border-[#9E3B24]" : "border-[#CEBFA8]"
            }`}
          />
          {errors.email ? (
            <p className="mt-1.5 text-xs font-medium text-[#9E3B24]">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="inq-cityCountry"
            className="block text-sm font-semibold text-[#1E1B18]"
          >
            City &amp; Country <span className="text-[#9E3B24]">*</span>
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
              errors.cityCountry ? "border-[#9E3B24]" : "border-[#CEBFA8]"
            }`}
          />
          {errors.cityCountry ? (
            <p className="mt-1.5 text-xs font-medium text-[#9E3B24]">
              {errors.cityCountry}
            </p>
          ) : null}
        </div>
      </div>

      {/* Category-Specific Details */}
      <div className="mt-6 space-y-4 border-t border-[#E2D6C5] pt-6">
        {category === "yagna" || category === "puja-path" ? (
          <>
            <div>
              <label
                htmlFor="inq-preferredDateOrMonth"
                className="block text-sm font-semibold text-[#1E1B18]"
              >
                Preferred Date / Tithi / Month
              </label>
              <input
                id="inq-preferredDateOrMonth"
                type="text"
                placeholder="E.g., December 23, Margashirsha Purnima, or January 2027"
                value={form.preferredDateOrMonth}
                onChange={(e) =>
                  updateField("preferredDateOrMonth", e.target.value)
                }
                className={`mt-1.5 ${inputBaseClass} border-[#CEBFA8]`}
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#1E1B18]">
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
                      className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        isSelected
                          ? "border-[#9E3B24] bg-[#9E3B24] text-[#FAF6F0]"
                          : "border-[#CEBFA8] bg-[#FAF6F0] text-[#1E1B18] hover:border-[#C59B27]"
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
                className="block text-sm font-semibold text-[#1E1B18]"
              >
                Family Gotra, Sankalp Names &amp; Notes
              </label>
              <textarea
                id="inq-familyGotraOrNotes"
                rows={3}
                placeholder="E.g., Kashyap Gotra, family member names for Sankalp, or visa destination..."
                value={form.familyGotraOrNotes}
                onChange={(e) =>
                  updateField("familyGotraOrNotes", e.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-[#CEBFA8] bg-[#FAF6F0] px-3.5 py-2.5 text-base text-[#1E1B18] placeholder:text-[#5C534A]/65 focus:border-[#9E3B24] focus:outline-none"
              />
            </div>
          </>
        ) : category === "katha" ? (
          <>
            <div>
              <label
                htmlFor="inq-kathaDate"
                className="block text-sm font-semibold text-[#1E1B18]"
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
                className={`mt-1.5 ${inputBaseClass} border-[#CEBFA8]`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inq-hostCommittee"
                  className="block text-sm font-semibold text-[#1E1B18]"
                >
                  Host / Committee Name
                </label>
                <input
                  id="inq-hostCommittee"
                  type="text"
                  placeholder="Family, Samaj or Mandir Trust"
                  value={form.hostCommitteeName}
                  onChange={(e) =>
                    updateField("hostCommitteeName", e.target.value)
                  }
                  className={`mt-1.5 ${inputBaseClass} border-[#CEBFA8]`}
                />
              </div>

              <div>
                <label
                  htmlFor="inq-gatheringSize"
                  className="block text-sm font-semibold text-[#1E1B18]"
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
                  className={`mt-1.5 ${inputBaseClass} border-[#CEBFA8]`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-kathaVenueMessage"
                className="block text-sm font-semibold text-[#1E1B18]"
              >
                Venue Details &amp; Notes
              </label>
              <textarea
                id="inq-kathaVenueMessage"
                rows={3}
                placeholder="Share venue type (temple, Samaj Bhavan, residence lawn) or travel notes..."
                value={form.kathaVenueMessage}
                onChange={(e) =>
                  updateField("kathaVenueMessage", e.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-[#CEBFA8] bg-[#FAF6F0] px-3.5 py-2.5 text-base text-[#1E1B18] placeholder:text-[#5C534A]/65 focus:border-[#9E3B24] focus:outline-none"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label
                htmlFor="inq-generalSubject"
                className="block text-sm font-semibold text-[#1E1B18]"
              >
                Subject
              </label>
              <input
                id="inq-generalSubject"
                type="text"
                placeholder="How can our desk help you?"
                value={form.generalSubject}
                onChange={(e) => updateField("generalSubject", e.target.value)}
                className={`mt-1.5 ${inputBaseClass} border-[#CEBFA8]`}
              />
            </div>

            <div>
              <label
                htmlFor="inq-generalMessage"
                className="block text-sm font-semibold text-[#1E1B18]"
              >
                Message <span className="text-[#9E3B24]">*</span>
              </label>
              <textarea
                id="inq-generalMessage"
                rows={4}
                required
                placeholder="Write your question for Pujya Shree Raghu Dada's Seva Desk..."
                value={form.generalMessage}
                onChange={(e) => updateField("generalMessage", e.target.value)}
                aria-invalid={Boolean(errors.generalMessage)}
                className={`mt-1.5 w-full rounded-xl border bg-[#FAF6F0] px-3.5 py-2.5 text-base text-[#1E1B18] placeholder:text-[#5C534A]/65 focus:border-[#9E3B24] focus:outline-none ${
                  errors.generalMessage ? "border-[#9E3B24]" : "border-[#CEBFA8]"
                }`}
              />
              {errors.generalMessage ? (
                <p className="mt-1.5 text-xs font-medium text-[#9E3B24]">
                  {errors.generalMessage}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>

      {/* Muhurat & Dakshina Policy Pill */}
      <div className="mt-6 rounded-xl border border-[#C59B27]/45 bg-[#F2E9DC]/75 p-4 text-xs leading-relaxed text-[#5C534A] sm:text-sm">
        <strong className="font-semibold text-[#1E1B18]">
          {inquiryPriceNote}.
        </strong>{" "}
        No online payment here — Muhurat, Samagri &amp; Dakshina are finalized
        personally on call.
      </div>

      {/* Save Profile Checkbox */}
      <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#C59B27]/35 bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#1E1B18]">
        <input
          type="checkbox"
          checked={rememberOnDevice}
          onChange={(event) => setRememberOnDevice(event.target.checked)}
          className="h-4 w-4 shrink-0 accent-[#9E3B24]"
        />
        <span>
          Remember my name, city &amp; WhatsApp on this device for future
          inquiries
        </span>
      </label>

      {submitError ? (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-[#9E3B24] bg-[#F2E9DC] px-4 py-3 text-xs font-medium text-[#9E3B24] sm:text-sm"
        >
          {submitError}
        </div>
      ) : null}

      {/* Dual Action Buttons: Submit to Supabase (/admin) + 1-Tap Pre-Filled WhatsApp */}
      <div className="mt-6 flex flex-col gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#F0D278]/70 bg-[#9E3B24] px-7 py-3 text-sm font-semibold text-[#FAF6F0] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[#822E1A] disabled:cursor-wait disabled:opacity-80"
        >
          <span>
            {isSubmitting
              ? "Submitting Request to Desk..."
              : "Submit Inquiry to Seva Desk"}
          </span>
          {!isSubmitting ? <span aria-hidden="true">→</span> : null}
        </button>

        <a
          href={prefilledWhatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#C59B27]/60 bg-[#1A120E] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:bg-[#281712]"
        >
          <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
          <span>Send Pre-Filled Inquiry on WhatsApp ↗</span>
        </a>
      </div>
    </form>
  );
}
