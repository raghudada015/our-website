export type MediaAssetAspect = "4/5" | "4/3" | "16/9" | "9/16";

export interface MediaAssetSpec {
  id: string;
  src: string;
  aspect: MediaAssetAspect;
  recommendedDimensions: string;
  alt: string;
  eyebrow: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
}

export const MEDIA_ASSETS = {
  heroPortrait: {
    id: "heroPortrait",
    src: "/images/raghudada-hero.jpg",
    aspect: "4/5",
    recommendedDimensions: "1200x1500",
    alt: "Portrait of Pujya Shree Raghu Dada, Youngster Bhagwatacharya and Vedic Astrologer",
    eyebrow: "Vedic Parampara • Jay Dwarkadhish",
    fallbackTitle: "Pujya Shree Raghu Dada",
    fallbackSubtitle:
      "Official Consultation, Pooja Vidhi & Shrimad Bhagwat Satsang Portal",
  },
  lineageKatha: {
    id: "lineageKatha",
    src: "/images/katha-lineage.jpg",
    aspect: "4/3",
    recommendedDimensions: "1200x900",
    alt: "Shrimad Bhagwat Vyaspeeth discourse honoring the Vedic lineage of Pujya Shree Harshad Dada",
    eyebrow: "Shrimad Bhagwat Vyaspeeth",
    fallbackTitle: "Bhagwat Parampara & Katha Lineage",
    fallbackSubtitle:
      "Katha Pravachan, Vedic Samskar & Devotional Satsang Tradition",
  },
  aboutPortrait: {
    id: "aboutPortrait",
    src: "/WhatsApp%20Image%202026-12-08%20at%208.11.28%20PM.jpeg",
    aspect: "4/5",
    recommendedDimensions: "1200x1500",
    alt: "Editorial portrait of Pujya Shree Raghu Dada in traditional Bhagwatacharya attire",
    eyebrow: "Radhe Radhe • Jay Dwarkadhish",
    fallbackTitle: "Youngster Bhagwatacharya",
    fallbackSubtitle:
      "Dedicated to Shrimad Bhagwat Katha, Vedic Jyotish & authentic ritual tradition",
  },
  galleryKathaStage: {
    id: "galleryKathaStage",
    src: "/images/katha-stage.jpg",
    aspect: "4/3",
    recommendedDimensions: "1200x900",
    alt: "Pujya Shree Raghu Dada delivering a Shrimad Bhagwat Katha discourse from the Vyaspeeth",
    eyebrow: "Vyaspeeth & Satsang",
    fallbackTitle: "Shrimad Bhagwat Katha",
    fallbackSubtitle: "Seven-day sacred discourses and devotional kirtan",
  },
  galleryVedicPooja: {
    id: "galleryVedicPooja",
    src: "/images/vedic-pooja.jpg",
    aspect: "4/3",
    recommendedDimensions: "1200x900",
    alt: "Authentic Vedic Pooja Sankalp and Havan altar preparation",
    eyebrow: "Sankalp & Ritual",
    fallbackTitle: "Vedic Pooja & Havan",
    fallbackSubtitle: "Traditional Sankalp, Griha Pravesh & Live NRI E-Poojas",
  },
  galleryOnlineGuidance: {
    id: "galleryOnlineGuidance",
    src: "/images/global-guidance-session.jpg",
    aspect: "4/3",
    recommendedDimensions: "1200x900",
    alt: "Sunlit Vedic Astrology and Vastu consultation desk with geometric Janam Kundli chart, brass diya, compass, antique globe, and laptop for 1-on-1 global sessions",
    eyebrow: "Jyotish & Vastu",
    fallbackTitle: "Global 1-on-1 Guidance",
    fallbackSubtitle: "Private Kundli & Vastu sessions across timezones",
  },
  mediaSpotlight: {
    id: "mediaSpotlight",
    src: "/images/katha-spotlight.jpg",
    aspect: "16/9",
    recommendedDimensions: "1600x900",
    alt: "Featured Shrimad Bhagwat Katha discourse by Pujya Shree Raghu Dada on YouTube",
    eyebrow: "Featured YouTube Katha",
    fallbackTitle: "Shrimad Bhagwat Saptah Highlight",
    fallbackSubtitle: "315+ Official Katha Discourses & Devotional Clips",
  },
} as const satisfies Record<string, MediaAssetSpec>;

export type MediaAssetKey = keyof typeof MEDIA_ASSETS;
