import type {
  KathaEvent,
  MediaCategory,
  MediaItem,
  MediaPlatform,
  SacredMediaCategory,
  SacredMediaItem,
  SacredMediaPlatform,
} from "./types";

export interface LiveMediaDisplayItem extends MediaItem {
  sacredCategory: SacredMediaCategory;
  publishedLabel: string;
  isFeatured: boolean;
}

/**
 * Legacy seed placeholder IDs with no playable YouTube videos that older
 * deployments stored in Supabase before the curated 9-video YouTube library.
 */
export const OBSOLETE_PLACEHOLDER_MEDIA_IDS = [
  "sm-bhagwat-govardhan",
  "sm-kundli-dasha-awareness",
  "sm-vastu-home-temple",
  "sm-bhajan-radhe-naam",
  "sm-bhagwat-youth-dharma",
  "sm-astrology-muhurat-clarity",
] as const;

export const OBSOLETE_PLACEHOLDER_MEDIA_ID_SET: ReadonlySet<string> = new Set(
  OBSOLETE_PLACEHOLDER_MEDIA_IDS
);

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts an 11-character YouTube video ID from standard watch, youtu.be,
 * shorts, live, embed, mobile (m.youtube.com), or youtube-nocookie URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host === "youtu.be" || host.endsWith(".youtu.be")) {
      const candidate =
        parsed.pathname.replace(/^\/+/, "").split("/")[0] ?? "";
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : "";
    }

    if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
      const vParam = parsed.searchParams.get("v") ?? "";
      if (YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      const markerIndex = parts.findIndex(
        (seg) =>
          seg === "shorts" ||
          seg === "live" ||
          seg === "embed" ||
          seg === "v"
      );
      if (markerIndex !== -1 && parts[markerIndex + 1]) {
        const candidate = parts[markerIndex + 1];
        return YOUTUBE_ID_REGEX.test(candidate) ? candidate : "";
      }
    }
  } catch {
    return "";
  }

  return "";
}

/**
 * Ordered thumbnail fallback URLs matched to video aspect ratio:
 * - landscape (16:9) tries true 16:9 assets (`maxresdefault`, `mqdefault`) first to prevent black bars.
 * - vertical Shorts try crisp portrait/high-res frames (`sddefault`, `hqdefault`).
 */
export function buildYouTubeThumbnailCandidates(
  videoId: string,
  aspect: "vertical" | "landscape"
): string[] {
  if (!YOUTUBE_ID_REGEX.test(videoId)) {
    return [];
  }
  if (aspect === "landscape") {
    return [
      `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    ];
  }
  return [
    `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  ];
}

/**
 * Fast, mobile-compatible YouTube embed URL using `www.youtube.com` (leveraging
 * warm H2/H3 & cached player scripts) with inline playback (`playsinline=1`)
 * and JS `postMessage` API (`enablejsapi=1`) for instant start & autoplay recovery.
 */
export function buildYouTubeEmbedUrl(
  videoId: string,
  clientOrigin?: string
): string {
  const params = new URLSearchParams({
    autoplay: "1",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    enablejsapi: "1",
  });
  if (clientOrigin) {
    params.set("origin", clientOrigin);
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

let didWarmYouTubeConnections = false;

/**
 * Idempotently opens early preconnect + dns-prefetch sockets to YouTube & ytimg
 * CDNs on hover/touch/focus so the player starts immediately on tap.
 */
export function warmYouTubePlaybackConnections(): void {
  if (didWarmYouTubeConnections || typeof document === "undefined") {
    return;
  }
  didWarmYouTubeConnections = true;

  const origins = [
    "https://www.youtube.com",
    "https://s.ytimg.com",
    "https://i.ytimg.com",
    "https://www.youtube-nocookie.com",
  ];

  for (const href of origins) {
    if (!document.head.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = href;
      if (href !== "https://www.youtube.com") {
        link.crossOrigin = "anonymous";
      }
      document.head.appendChild(link);
    }
  }
}

/**
 * Formats a concise readable Katha date span from ISO YYYY-MM-DD bounds.
 */
export function formatKathaDateSpan(
  startISO: string,
  endISO: string
): string {
  const formatSingle = (iso: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return iso;
    const year = match[1];
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    const monthName = MONTH_ABBR[monthIndex] ?? match[2];
    return `${day} ${monthName} ${year}`;
  };
  if (!endISO || startISO === endISO) {
    return formatSingle(startISO);
  }
  return `${formatSingle(startISO)} – ${formatSingle(endISO)}`;
}

/**
 * Picks active published upcoming/live Katha events sorted live-now first, then chronologically.
 */
export function getPublicActiveKathaEvents(
  kathaEvents: readonly KathaEvent[]
): KathaEvent[] {
  return kathaEvents
    .filter(
      (event) =>
        event.isPublished &&
        (event.status === "live-now" || event.status === "upcoming")
    )
    .sort((a, b) => {
      if (a.status === "live-now" && b.status !== "live-now") return -1;
      if (b.status === "live-now" && a.status !== "live-now") return 1;
      return a.startDateISO.localeCompare(b.startDateISO);
    });
}

function inferAspectFromSacredMedia(
  item: SacredMediaItem
): "vertical" | "landscape" {
  const url = item.externalUrl.toLowerCase();
  const duration = item.durationLabel.toLowerCase();
  if (
    url.includes("/shorts/") ||
    url.includes("/reel/") ||
    duration.includes("short") ||
    duration.includes("reel") ||
    item.platform === "Instagram" ||
    item.platform === "Facebook" ||
    /\b\d+s\b/.test(duration)
  ) {
    return "vertical";
  }
  return "landscape";
}

function mapSacredPlatformToMediaPlatform(
  platform: SacredMediaPlatform
): MediaPlatform {
  if (platform === "Instagram") return "instagram";
  if (platform === "Facebook") return "facebook";
  return "youtube";
}

function mapSacredCategoryToPosterCategory(
  category: SacredMediaCategory
): MediaCategory {
  switch (category) {
    case "Pooja & Yagya":
      return "Pooja & Yagya";
    case "Gau Seva":
      return "Gau Seva";
    case "Shrimad Bhagwat Katha":
    case "Bhajan & Satsang":
      return "Bhagwat Katha";
    case "Astrology & Kundli":
    case "Vastu Guidance":
      return "Astrology Insight";
    case "NRI Videos":
      return "NRI Videos";
  }
}

export function mapSacredMediaToDisplayItem(
  item: SacredMediaItem
): LiveMediaDisplayItem {
  const resolvedVideoId =
    item.youtubeVideoId && YOUTUBE_ID_REGEX.test(item.youtubeVideoId)
      ? item.youtubeVideoId
      : extractYouTubeVideoId(item.externalUrl) || undefined;

  return {
    id: item.id,
    title: item.title,
    platform: mapSacredPlatformToMediaPlatform(item.platform),
    category: mapSacredCategoryToPosterCategory(item.category),
    sacredCategory: item.category,
    durationOrViews: item.durationLabel,
    publishedLabel: item.publishedLabel,
    excerpt: item.summary,
    externalUrl: item.externalUrl,
    youtubeVideoId: resolvedVideoId,
    aspect: inferAspectFromSacredMedia(item),
    thumbnailHint: `${item.category} • ${item.publishedLabel}`,
    isFeatured: item.isFeatured,
  };
}

/**
 * Returns published media items sorted with featured items first, then
 * directly playable YouTube videos ahead of external channel links.
 */
export function getPublishedDisplayMedia(
  mediaItems: readonly SacredMediaItem[]
): LiveMediaDisplayItem[] {
  return mediaItems
    .filter((item) => item.isPublished)
    .map(mapSacredMediaToDisplayItem)
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) {
        return Number(b.isFeatured) - Number(a.isFeatured);
      }
      const aPlayable = Boolean(a.youtubeVideoId);
      const bPlayable = Boolean(b.youtubeVideoId);
      if (aPlayable !== bPlayable) {
        return Number(bPlayable) - Number(aPlayable);
      }
      return 0;
    });
}

/**
 * Picks the top featured published YouTube video for the Spotlight theater card.
 */
export function pickSpotlightMediaItem(
  displayItems: readonly LiveMediaDisplayItem[]
): LiveMediaDisplayItem | null {
  return (
    displayItems.find(
      (item) => item.isFeatured && Boolean(item.youtubeVideoId)
    ) ??
    displayItems.find((item) => Boolean(item.youtubeVideoId)) ??
    displayItems.find((item) => item.isFeatured) ??
    displayItems[0] ??
    null
  );
}
