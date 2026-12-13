import type {
  KathaEvent,
  MediaCategory,
  MediaItem,
  SacredMediaCategory,
  SacredMediaItem,
} from "./types";

export interface LiveMediaDisplayItem extends MediaItem {
  sacredCategory: SacredMediaCategory;
  publishedLabel: string;
  isFeatured: boolean;
}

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
    duration.includes("short") ||
    duration.includes("reel") ||
    item.platform === "Instagram" ||
    /\b\d+s\b/.test(duration)
  ) {
    return "vertical";
  }
  return "landscape";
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
  }
}

export function mapSacredMediaToDisplayItem(
  item: SacredMediaItem
): LiveMediaDisplayItem {
  return {
    id: item.id,
    title: item.title,
    platform: item.platform === "Instagram" ? "instagram" : "youtube",
    category: mapSacredCategoryToPosterCategory(item.category),
    sacredCategory: item.category,
    durationOrViews: item.durationLabel,
    publishedLabel: item.publishedLabel,
    excerpt: item.summary,
    externalUrl: item.externalUrl,
    youtubeVideoId: item.youtubeVideoId,
    aspect: inferAspectFromSacredMedia(item),
    thumbnailHint: `${item.category} • ${item.publishedLabel}`,
    isFeatured: item.isFeatured,
  };
}

/**
 * Returns published media items from Supabase / AppStore sorted featured-first.
 */
export function getPublishedDisplayMedia(
  mediaItems: readonly SacredMediaItem[]
): LiveMediaDisplayItem[] {
  return mediaItems
    .filter((item) => item.isPublished)
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .map(mapSacredMediaToDisplayItem);
}

/**
 * Picks the top featured published YouTube video for the Spotlight theater card.
 */
export function pickSpotlightMediaItem(
  displayItems: readonly LiveMediaDisplayItem[]
): LiveMediaDisplayItem | null {
  return (
    displayItems.find((item) => item.isFeatured && Boolean(item.youtubeVideoId)) ??
    displayItems.find((item) => Boolean(item.youtubeVideoId)) ??
    displayItems.find((item) => item.isFeatured) ??
    displayItems[0] ??
    null
  );
}
