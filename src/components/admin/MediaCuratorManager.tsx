"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { SacredPosterThumb } from "@/components/media/SacredPosterThumb";
import { MEDIA_ASSETS } from "@/lib/mediaAssets";
import { extractYouTubeVideoId } from "@/lib/mediaHelpers";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import type {
  SacredMediaCategory,
  SacredMediaItem,
  SacredMediaPlatform,
} from "@/lib/types";
import { AdminMutationBanner } from "./AdminMutationBanner";

const PLATFORM_OPTIONS: ReadonlyArray<SacredMediaPlatform> = [
  "YouTube",
  "Instagram",
  "Facebook",
];

const CATEGORY_OPTIONS: ReadonlyArray<SacredMediaCategory> = [
  "Shrimad Bhagwat Katha",
  "Pooja & Yagya",
  "Astrology & Kundli",
  "Vastu Guidance",
  "Bhajan & Satsang",
  "Gau Seva",
  "NRI Videos",
];

interface MediaFormState {
  id: string | null;
  title: string;
  platform: SacredMediaPlatform;
  category: SacredMediaCategory;
  externalUrl: string;
  youtubeVideoId: string;
  durationLabel: string;
  publishedLabel: string;
  summary: string;
  isFeatured: boolean;
  isPublished: boolean;
}

function inferPlatformFromUrl(
  rawUrl: string,
  fallback: SacredMediaPlatform
): SacredMediaPlatform {
  const lower = rawUrl.trim().toLowerCase();
  if (!lower) return fallback;
  if (lower.includes("instagram.com") || lower.includes("instagr.am")) {
    return "Instagram";
  }
  if (lower.includes("facebook.com") || lower.includes("fb.watch")) {
    return "Facebook";
  }
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return "YouTube";
  }
  return fallback;
}

function createEmptyMediaForm(): MediaFormState {
  return {
    id: null,
    title: "",
    platform: "YouTube",
    category: "Pooja & Yagya",
    externalUrl: "",
    youtubeVideoId: "",
    durationLabel: "Short • YouTube",
    publishedLabel: "Margashirsha 2026",
    summary: "",
    isFeatured: false,
    isPublished: true,
  };
}

function inferPreviewAspect(url: string, durationLabel: string): "vertical" | "landscape" {
  const combined = `${url} ${durationLabel}`.toLowerCase();
  if (
    combined.includes("/shorts/") ||
    combined.includes("short") ||
    combined.includes("reel")
  ) {
    return "vertical";
  }
  return "landscape";
}

export function MediaCuratorManager() {
  const {
    mediaItems,
    upsertMediaItem,
    deleteMediaItem,
    syncOfficialMediaLibrary,
  } = useAppStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formState, setFormState] = useState<MediaFormState>(() =>
    createEmptyMediaForm()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncingLibrary, setIsSyncingLibrary] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const sortedItems = useMemo(() => {
    return [...mediaItems].sort((a, b) => {
      if (a.isPublished !== b.isPublished) {
        return Number(b.isPublished) - Number(a.isPublished);
      }
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [mediaItems]);

  const stats = useMemo(() => {
    const published = mediaItems.filter((m) => m.isPublished).length;
    const playable = mediaItems.filter(
      (m) => m.isPublished && Boolean(m.youtubeVideoId || extractYouTubeVideoId(m.externalUrl))
    ).length;
    const featured = mediaItems.find((m) => m.isPublished && m.isFeatured);
    return {
      total: mediaItems.length,
      published,
      playable,
      spotlightTitle: featured?.title ?? "None selected",
    };
  }, [mediaItems]);

  const handleToggleAdd = () => {
    setFormError(null);
    setFeedbackMsg(null);
    if (isFormOpen && formState.id === null) {
      setIsFormOpen(false);
      return;
    }
    setFormState(createEmptyMediaForm());
    setIsFormOpen(true);
  };

  const handleEdit = (item: SacredMediaItem) => {
    setFormError(null);
    setFeedbackMsg(null);
    setFormState({
      id: item.id,
      title: item.title,
      platform: item.platform,
      category: item.category,
      externalUrl: item.externalUrl,
      youtubeVideoId:
        item.youtubeVideoId ?? extractYouTubeVideoId(item.externalUrl),
      durationLabel: item.durationLabel,
      publishedLabel: item.publishedLabel,
      summary: item.summary,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
    });
    setIsFormOpen(true);
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 40);
    }
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setFormError(null);
    setFormState(createEmptyMediaForm());
  };

  const handleUrlChange = (nextUrl: string) => {
    const inferredPlatform = inferPlatformFromUrl(nextUrl, formState.platform);
    const detectedId =
      inferredPlatform === "YouTube" ? extractYouTubeVideoId(nextUrl) : "";
    setFormState((prev) => ({
      ...prev,
      platform: inferredPlatform,
      externalUrl: nextUrl,
      youtubeVideoId: detectedId,
    }));
  };

  const handleToggleFeatured = async (item: SacredMediaItem) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyItemId(item.id);

    if (!item.isFeatured) {
      const otherFeatured = mediaItems.filter(
        (m) => m.id !== item.id && m.isFeatured
      );
      for (const prevFeatured of otherFeatured) {
        await upsertMediaItem({
          ...prevFeatured,
          isFeatured: false,
        });
      }
    }

    const result = await upsertMediaItem({
      ...item,
      isFeatured: !item.isFeatured,
      isPublished: !item.isFeatured ? true : item.isPublished,
    });
    setBusyItemId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to update spotlight flag for "${item.title}".`
      );
      return;
    }
    setFeedbackMsg(
      !item.isFeatured
        ? `"${item.title}" is now the Featured Spotlight across Home & /media.`
        : `Removed featured spotlight badge from "${item.title}".`
    );
  };

  const handleTogglePublished = async (item: SacredMediaItem) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyItemId(item.id);
    const result = await upsertMediaItem({
      ...item,
      isPublished: !item.isPublished,
    });
    setBusyItemId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to update visibility for "${item.title}".`
      );
      return;
    }
    setFeedbackMsg(
      !item.isPublished
        ? `Published "${item.title}" to Home & /media.`
        : `Hidden "${item.title}" from public pages.`
    );
  };

  const handleDelete = async (item: SacredMediaItem) => {
    setActionError(null);
    setFeedbackMsg(null);
    setBusyItemId(item.id);
    const result = await deleteMediaItem(item.id);
    setBusyItemId(null);
    if (!result.ok) {
      setActionError(
        result.error ?? `Unable to delete "${item.title}" from Supabase.`
      );
      return;
    }
    if (formState.id === item.id) {
      setIsFormOpen(false);
      setFormState(createEmptyMediaForm());
    }
    setFeedbackMsg(`Removed "${item.title}" from media archive.`);
  };

  const hasLegacyPlaceholderLinks = useMemo(() => {
    const legacyIds = new Set([
      "sm-bhagwat-govardhan",
      "sm-kundli-dasha-awareness",
      "sm-vastu-home-temple",
      "sm-bhajan-radhe-naam",
      "sm-bhagwat-youth-dharma",
      "sm-astrology-muhurat-clarity",
    ]);
    return (
      mediaItems.some((m) => legacyIds.has(m.id)) ||
      (mediaItems.length > 0 && stats.playable === 0)
    );
  }, [mediaItems, stats.playable]);

  const handleSyncOfficialLibrary = async () => {
    if (isSyncingLibrary) return;
    setActionError(null);
    setFeedbackMsg(null);
    setIsSyncingLibrary(true);
    const result = await syncOfficialMediaLibrary();
    setIsSyncingLibrary(false);
    if (!result.ok) {
      setActionError(
        result.error ??
          "Failed to sync official YouTube videos to this database."
      );
      return;
    }
    setIsFormOpen(false);
    setFormState(createEmptyMediaForm());
    setFeedbackMsg(
      "Synced official YouTube video library cleanly to this database. Live Homepage & /media now show playable videos."
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setActionError(null);
    setFeedbackMsg(null);

    const title = formState.title.trim();
    const externalUrl = formState.externalUrl.trim();
    const durationLabel = formState.durationLabel.trim();
    const publishedLabel = formState.publishedLabel.trim();
    const summary = formState.summary.trim();
    const cleanedVideoId =
      formState.platform === "YouTube"
        ? formState.youtubeVideoId.trim() || extractYouTubeVideoId(externalUrl)
        : "";

    if (
      !title ||
      !externalUrl ||
      !durationLabel ||
      !publishedLabel ||
      !summary
    ) {
      setFormError(
        "Please fill in title, video link URL, duration label, published label, and summary."
      );
      return;
    }

    const nextItem: SacredMediaItem = {
      id: formState.id ?? `sm-${Date.now().toString(36)}`,
      title,
      platform: formState.platform,
      category: formState.category,
      externalUrl,
      youtubeVideoId: /^[A-Za-z0-9_-]{11}$/.test(cleanedVideoId)
        ? cleanedVideoId
        : undefined,
      durationLabel,
      publishedLabel,
      summary,
      isFeatured: formState.isFeatured,
      isPublished: formState.isPublished,
    };

    setIsSaving(true);
    const result = await upsertMediaItem(nextItem);
    setIsSaving(false);
    if (!result.ok) {
      setFormError(
        result.error ?? "Unable to save media entry to Supabase. Please retry."
      );
      return;
    }

    setIsFormOpen(false);
    setFormState(createEmptyMediaForm());
    setFeedbackMsg(
      formState.id
        ? `Updated "${nextItem.title}" across Home & /media.`
        : `Added "${nextItem.title}" to Sacred Media.`
    );
  };

  const previewVideoId =
    formState.platform === "YouTube" &&
    /^[A-Za-z0-9_-]{11}$/.test(formState.youtubeVideoId.trim())
      ? formState.youtubeVideoId.trim()
      : extractYouTubeVideoId(formState.externalUrl);

  return (
    <section
      aria-labelledby="media-curator-heading"
      className="space-y-5 border border-border-subtle bg-[#FAF6F0] p-4 sm:p-5 md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-marigold">
            HOME &amp; /MEDIA VIDEO CURATOR
          </p>
          <h1
            id="media-curator-heading"
            className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            Sacred Media &amp; Video Links
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-umber sm:text-sm">
            Edit, swap, or feature YouTube Shorts, full Kathas, and Instagram
            Reels. Changes publish immediately to the Homepage and{" "}
            <span className="font-mono text-xs text-ink">/media</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleSyncOfficialLibrary()}
            disabled={isSyncingLibrary || isSaving}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center border border-marigold bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-kumkum hover:text-kumkum disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSyncingLibrary ? "Syncing Videos..." : "Sync Official Videos"}
          </button>

          <button
            type="button"
            onClick={handleToggleAdd}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
          >
            {isFormOpen && formState.id === null
              ? "Close Form"
              : "+ Add Video Link"}
          </button>
        </div>
      </div>

      {hasLegacyPlaceholderLinks ? (
        <div
          role="status"
          className="flex flex-col gap-3 border border-marigold/60 bg-marigold/10 p-3.5 text-xs text-ink sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="leading-relaxed">
            <strong className="font-semibold text-kumkum">
              Legacy Placeholder Videos Detected:
            </strong>{" "}
            This live database currently holds older channel links without
            playable YouTube IDs. Click{" "}
            <strong>Sync Official Videos</strong> to replace them with the
            official playable YouTube library immediately.
          </p>
          <button
            type="button"
            onClick={() => void handleSyncOfficialLibrary()}
            disabled={isSyncingLibrary}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center border border-kumkum bg-kumkum px-4 py-1.5 text-xs font-semibold text-ivory hover:bg-[#611515] disabled:opacity-60"
          >
            {isSyncingLibrary ? "Syncing..." : "Sync Now"}
          </button>
        </div>
      ) : null}

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-border-subtle bg-parchment/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
            Total Curated
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {stats.total}
          </p>
        </div>
        <div className="border border-border-subtle bg-parchment/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
            Live Public
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#1B4332]">
            {stats.published}
          </p>
        </div>
        <div className="border border-border-subtle bg-parchment/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
            Inline YouTube Players
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-kumkum">
            {stats.playable}
          </p>
        </div>
        <div className="border border-border-subtle bg-parchment/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-umber">
            Home Spotlight
          </p>
          <p className="mt-1 line-clamp-1 text-xs font-semibold text-ink">
            {stats.spotlightTitle}
          </p>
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
          ref={formRef}
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 border border-border-subtle bg-parchment/75 p-4 md:p-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <h2 className="font-display text-lg font-semibold text-ink">
              {formState.id ? "Edit Video Link & Details" : "New Sacred Video Entry"}
            </h2>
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
            <div className="md:col-span-2">
              <label
                htmlFor="media-title"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Video / Reel Title *
              </label>
              <input
                id="media-title"
                type="text"
                required
                value={formState.title}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Ambaji Dham Maha Pooja & Sacred Vedic Mantra"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="media-platform"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Platform *
              </label>
              <select
                id="media-platform"
                value={formState.platform}
                onChange={(e) => {
                  const nextPlatform = e.target.value as SacredMediaPlatform;
                  setFormState((prev) => ({
                    ...prev,
                    platform: nextPlatform,
                    youtubeVideoId:
                      nextPlatform === "YouTube" ? prev.youtubeVideoId : "",
                    externalUrl:
                      prev.externalUrl === ACHARYA_PROFILE.socials.youtube ||
                      prev.externalUrl === ACHARYA_PROFILE.socials.instagram ||
                      prev.externalUrl === ACHARYA_PROFILE.socials.facebook
                        ? nextPlatform === "YouTube"
                          ? ACHARYA_PROFILE.socials.youtube
                          : nextPlatform === "Instagram"
                            ? ACHARYA_PROFILE.socials.instagram
                            : ACHARYA_PROFILE.socials.facebook
                        : prev.externalUrl,
                  }));
                }}
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              >
                {PLATFORM_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="media-category"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Topic Category *
              </label>
              <select
                id="media-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    category: e.target.value as SacredMediaCategory,
                  }))
                }
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="media-url"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Video Link URL (YouTube / Shorts / Instagram) *
              </label>
              <input
                id="media-url"
                type="url"
                required
                value={formState.externalUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://youtube.com/shorts/... or https://www.youtube.com/watch?v=..."
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="media-yt-id"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                YouTube Video ID (11-char, Auto-extracted)
              </label>
              <input
                id="media-yt-id"
                type="text"
                maxLength={11}
                value={formState.youtubeVideoId}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    youtubeVideoId: e.target.value,
                  }))
                }
                placeholder="Auto-filled from YouTube URL"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 font-mono text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            {previewVideoId ? (
              <div className="flex items-center gap-3.5 border border-border-subtle bg-[#FAF6F0] p-3 md:col-span-2">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-[#1A120E]">
                  <SacredPosterThumb
                    key={previewVideoId}
                    youtubeVideoId={previewVideoId}
                    aspect={inferPreviewAspect(
                      formState.externalUrl,
                      formState.durationLabel
                    )}
                    alt="Thumbnail preview"
                    fallbackSrc={MEDIA_ASSETS.galleryVedicPooja.src}
                    sizes="96px"
                    className="object-cover object-center"
                  />
                </div>
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-[#1B4332]">
                    Live YouTube Preview Detected ({previewVideoId})
                  </p>
                  <p className="mt-0.5 truncate text-umber">
                    Plays inline in the Theater Modal across Home &amp; /media.
                  </p>
                </div>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="media-duration"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Duration / Format Label *
              </label>
              <input
                id="media-duration"
                type="text"
                required
                value={formState.durationLabel}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    durationLabel: e.target.value,
                  }))
                }
                placeholder="e.g., Featured Pooja • Short or Full Katha • 45m"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="media-published-label"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Published Label *
              </label>
              <input
                id="media-published-label"
                type="text"
                required
                value={formState.publishedLabel}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    publishedLabel: e.target.value,
                  }))
                }
                placeholder="e.g., Margashirsha 2026"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="media-summary"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Editorial Summary *
              </label>
              <textarea
                id="media-summary"
                rows={3}
                required
                value={formState.summary}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="Concise 1–2 sentence description for devotees..."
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
                <span>Published on Home &amp; /media</span>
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
                <span>Featured Spotlight First</span>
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
                    ? "Save Video Link"
                    : "Publish Video"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {sortedItems.length === 0 ? (
        <div className="border border-dashed border-border-subtle bg-parchment/50 p-6 text-center text-sm text-umber">
          No sacred media entries curated yet. Click{" "}
          <span className="font-semibold text-ink">+ Add Video Link</span> above
          to publish discourses.
        </div>
      ) : (
        <ul className="space-y-3">
          {sortedItems.map((item) => {
            const resolvedYtId =
              item.youtubeVideoId ?? extractYouTubeVideoId(item.externalUrl);
            const itemAspect = inferPreviewAspect(
              item.externalUrl,
              item.durationLabel
            );

            return (
              <li
                key={item.id}
                className="flex flex-col gap-4 border border-border-subtle bg-parchment/55 p-4 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start">
                  {/* Thumbnail Preview */}
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden border border-border-subtle bg-[#1A120E] sm:h-20 sm:w-28 sm:aspect-auto">
                    <SacredPosterThumb
                      key={resolvedYtId || item.id}
                      youtubeVideoId={resolvedYtId || undefined}
                      aspect={itemAspect}
                      alt={item.title}
                      fallbackSrc={MEDIA_ASSETS.galleryVedicPooja.src}
                      sizes="112px"
                      className="object-cover object-center"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                        {item.platform}
                      </span>
                      <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-ink">
                        {item.category}
                      </span>
                      {item.isFeatured ? (
                        <span className="border border-marigold/55 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5012]">
                          Featured Spotlight
                        </span>
                      ) : null}
                      <span
                        className={`border px-2.5 py-0.5 text-[11px] font-medium ${
                          item.isPublished
                            ? "border-[#2D6A4F]/30 bg-[#2D6A4F]/10 text-[#1B4332]"
                            : "border-border-subtle bg-[#FAF6F0] text-umber"
                        }`}
                      >
                        {item.isPublished ? "Published" : "Hidden Draft"}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-ink">
                      {item.title}
                    </h3>

                    <p className="text-xs leading-relaxed text-umber sm:text-sm">
                      {item.summary}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-umber">
                      <span>
                        {item.durationLabel} • {item.publishedLabel}
                      </span>
                      {resolvedYtId ? (
                        <span className="font-mono text-[11px] text-ink">
                          YT: {resolvedYtId}
                        </span>
                      ) : null}
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all font-mono text-[11px] text-kumkum underline decoration-marigold/50 underline-offset-2 hover:text-[#611515]"
                      >
                        {item.externalUrl}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleFeatured(item)}
                    disabled={busyItemId === item.id}
                    className={`inline-flex min-h-[44px] items-center justify-center border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      item.isFeatured
                        ? "border-[#C88A2B] bg-[#F3ECE1] text-[#7A5012] hover:border-kumkum"
                        : "border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                    }`}
                  >
                    {busyItemId === item.id
                      ? "Saving..."
                      : item.isFeatured
                        ? "Featured ★"
                        : "Feature"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    disabled={busyItemId === item.id}
                    className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-50"
                  >
                    Edit Link
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublished(item)}
                    disabled={busyItemId === item.id}
                    className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold disabled:opacity-50"
                  >
                    {busyItemId === item.id
                      ? "Saving..."
                      : item.isPublished
                        ? "Hide"
                        : "Publish"}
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
            );
          })}
        </ul>
      )}
    </section>
  );
}
