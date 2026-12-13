"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { AdminMutationBanner } from "./AdminMutationBanner";
import type {
  SacredMediaCategory,
  SacredMediaItem,
  SacredMediaPlatform,
} from "@/lib/types";

const PLATFORM_OPTIONS: ReadonlyArray<SacredMediaPlatform> = [
  "YouTube",
  "Instagram",
];

const CATEGORY_OPTIONS: ReadonlyArray<SacredMediaCategory> = [
  "Shrimad Bhagwat Katha",
  "Pooja & Yagya",
  "Astrology & Kundli",
  "Vastu Guidance",
  "Bhajan & Satsang",
  "Gau Seva",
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

export function extractYouTubeVideoId(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host.includes("youtu.be")) {
      const candidate = parsed.pathname.replace(/^\/+/, "").split("/")[0] ?? "";
      return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : "";
    }

    if (host.includes("youtube.com")) {
      const vParam = parsed.searchParams.get("v") ?? "";
      if (/^[A-Za-z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      const markerIndex = parts.findIndex(
        (seg) => seg === "shorts" || seg === "live" || seg === "embed"
      );
      if (markerIndex !== -1 && parts[markerIndex + 1]) {
        const candidate = parts[markerIndex + 1];
        return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : "";
      }
    }
  } catch {
    return "";
  }

  return "";
}

function createEmptyMediaForm(): MediaFormState {
  return {
    id: null,
    title: "",
    platform: "YouTube",
    category: "Shrimad Bhagwat Katha",
    externalUrl: ACHARYA_PROFILE.socials.youtube,
    youtubeVideoId: "",
    durationLabel: "Discourse • 45m",
    publishedLabel: "Margashirsha 2026",
    summary: "",
    isFeatured: false,
    isPublished: true,
  };
}

export function MediaCuratorManager() {
  const { mediaItems, upsertMediaItem, deleteMediaItem } = useAppStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formState, setFormState] = useState<MediaFormState>(() =>
    createEmptyMediaForm()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  const sortedItems = useMemo(() => {
    return [...mediaItems].sort((a, b) => {
      if (a.isPublished !== b.isPublished) {
        return Number(b.isPublished) - Number(a.isPublished);
      }
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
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
      youtubeVideoId: item.youtubeVideoId ?? "",
      durationLabel: item.durationLabel,
      publishedLabel: item.publishedLabel,
      summary: item.summary,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
    });
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setFormError(null);
    setFormState(createEmptyMediaForm());
  };

  const handleUrlChange = (nextUrl: string) => {
    const detectedId = extractYouTubeVideoId(nextUrl);
    setFormState((prev) => ({
      ...prev,
      externalUrl: nextUrl,
      youtubeVideoId: detectedId || prev.youtubeVideoId,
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
        ? `Published "${item.title}" to /media.`
        : `Hidden "${item.title}" from /media.`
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
      formState.youtubeVideoId.trim() || extractYouTubeVideoId(externalUrl);

    if (
      !title ||
      !externalUrl ||
      !durationLabel ||
      !publishedLabel ||
      !summary
    ) {
      setFormError(
        "Please fill in title, external link, duration label, published label, and summary."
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
        ? `Updated "${nextItem.title}".`
        : `Added "${nextItem.title}" to Sacred Media Archive.`
    );
  };

  return (
    <section
      aria-labelledby="media-curator-heading"
      className="bg-[#FAF6F0] border border-border-subtle p-5 md:p-6 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-marigold">
            CURATED DISCOURSES • /MEDIA
          </p>
          <h2
            id="media-curator-heading"
            className="mt-1 font-display text-xl font-semibold text-ink"
          >
            Sacred Media Curator (YouTube &amp; Instagram)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-umber">
            Add YouTube Bhagwat Kathas and Instagram Reels curated on /media.
            Standard YouTube URLs auto-extract thumbnail video IDs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAdd}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
        >
          {isFormOpen && formState.id === null
            ? "Close Form"
            : "+ Add Media Item"}
        </button>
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
              {formState.id ? "Edit Media Entry" : "New Sacred Media Entry"}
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
            <div className="md:col-span-2">
              <label
                htmlFor="media-title"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Discourse / Reel Title *
              </label>
              <input
                id="media-title"
                type="text"
                required
                value={formState.title}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Shrimad Bhagwat Saptah — Govardhan Puja & Humility"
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
                    externalUrl:
                      prev.externalUrl === ACHARYA_PROFILE.socials.youtube ||
                      prev.externalUrl === ACHARYA_PROFILE.socials.instagram
                        ? nextPlatform === "YouTube"
                          ? ACHARYA_PROFILE.socials.youtube
                          : ACHARYA_PROFILE.socials.instagram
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
                Official YouTube / Instagram URL *
              </label>
              <input
                id="media-url"
                type="url"
                required
                value={formState.externalUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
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
                placeholder="Optional 11-char video ID"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 font-mono text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="media-duration"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-umber"
              >
                Duration Label *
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
                placeholder="e.g., Full Katha • 2h 10m"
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
                <span>Published on /media</span>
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
                    : "Publish Media"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {sortedItems.length === 0 ? (
        <div className="border border-dashed border-border-subtle bg-parchment/50 p-6 text-center text-sm text-umber">
          No sacred media entries curated yet. Click{" "}
          <span className="font-semibold text-ink">+ Add Media Item</span> above
          to publish discourses.
        </div>
      ) : (
        <ul className="space-y-3">
          {sortedItems.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-4 border border-border-subtle bg-parchment/55 p-4 lg:flex-row lg:items-start lg:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                    {item.platform}
                  </span>
                  <span className="border border-border-subtle bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-medium text-ink">
                    {item.category}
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

                <p className="text-xs text-umber">
                  {item.durationLabel} • {item.publishedLabel}
                  {item.youtubeVideoId
                    ? ` • YT ID: ${item.youtubeVideoId}`
                    : ""}
                </p>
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
                  Edit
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
                      ? "Unpublish"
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
          ))}
        </ul>
      )}
    </section>
  );
}
