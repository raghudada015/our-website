import { resolvePricingAmount } from "@/lib/currency";
import { HOMEPAGE_STATIC_FAQS } from "@/lib/faqData";
import {
  ACHARYA_PROFILE,
  INITIAL_SACRED_MEDIA,
  SACRED_PUJAS_PATHS_LIST,
  SACRED_YAGNAS_LIST,
  SERVICES_SEED,
  SHREEMAD_BHAGWAT_KATHA_SPEC,
} from "@/lib/mockData";
import { siteConfig } from "@/lib/siteConfig";

const HOMEPAGE_FAQ_SCHEMA_ITEMS = [
  {
    question: "How NRI timezones & fees work",
    answer:
      "Janma Kundli, Marriage Compatibility (Kundli Milan), and Career & Muhurat consultations are ₹501 in India ($25 USD / £20 GBP overseas). Vastu Shastra consultations are ₹2,100 in India ($51 USD / £41 GBP overseas). All appointment slots are anchored in IST and automatically convert to your local timezone.",
  },
  ...HOMEPAGE_STATIC_FAQS.map(({ question, answer }) => ({ question, answer })),
];

export function StructuredData() {
  const fixedConsultations = SERVICES_SEED.filter(
    (s) => s.isActive && s.bookingMode === "fixed-slot" && s.pricing
  );

  const consultationCatalogItems = fixedConsultations.map((service) => {
    const inr = resolvePricingAmount(service.pricing, "INR");
    const usd = resolvePricingAmount(service.pricing, "USD");
    const gbp = resolvePricingAmount(service.pricing, "GBP");
    const serviceUrl = `${siteConfig.siteUrl}/book?service=${service.slug}`;

    return {
      "@type": "Offer",
      url: serviceUrl,
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.shortDescription,
        serviceType: service.category,
        url: `${siteConfig.siteUrl}/services/${service.slug}`,
      },
      priceSpecification: [
        ...(inr
          ? [
              {
                "@type": "UnitPriceSpecification",
                price: Math.round(inr.amountMinor / 100),
                priceCurrency: "INR",
                description: "India Consultation Fee (INR)",
              },
            ]
          : []),
        ...(usd
          ? [
              {
                "@type": "UnitPriceSpecification",
                price: Math.round(usd.amountMinor / 100),
                priceCurrency: "USD",
                description: "Overseas / NRI Consultation Fee (USD)",
              },
            ]
          : []),
        ...(gbp
          ? [
              {
                "@type": "UnitPriceSpecification",
                price: Math.round(gbp.amountMinor / 100),
                priceCurrency: "GBP",
                description: "United Kingdom Consultation Fee (GBP)",
              },
            ]
          : []),
      ],
    };
  });

  const yagnaCatalogItems = SACRED_YAGNAS_LIST.map((item) => ({
    "@type": "Offer",
    url: `${siteConfig.siteUrl}/contact?intent=pooja&ritual=${encodeURIComponent(
      item.title
    )}`,
    description:
      "Muhurat, Samagri & Dakshina finalized personally with the Seva Desk.",
    itemOffered: {
      "@type": "Service",
      name: item.title,
      description: `${item.subtitle} (${item.microTag})`,
      serviceType: "Vedic Yagna Vidhi",
    },
  }));

  const pujaCatalogItems = SACRED_PUJAS_PATHS_LIST.map((item) => ({
    "@type": "Offer",
    url: `${siteConfig.siteUrl}/contact?intent=pooja&ritual=${encodeURIComponent(
      item.title
    )}`,
    description:
      "On-site India or Live NRI Video Sankalp — Muhurat & Dakshina finalized with the Seva Desk.",
    itemOffered: {
      "@type": "Service",
      name: item.title,
      description: `${item.subtitle} (${item.microTag})`,
      serviceType: "Vedic Pooja & Sacred Path",
    },
  }));

  const kathaOffer = {
    "@type": "Offer",
    url: `${siteConfig.siteUrl}/contact?intent=katha`,
    description:
      "7-Day Shreemad Bhagwat Saptah, Ram / Shiv Katha, and overseas Satsang tours — dates & planning finalized with the Seva Desk.",
    itemOffered: {
      "@type": "Service",
      name: SHREEMAD_BHAGWAT_KATHA_SPEC.title,
      description: SHREEMAD_BHAGWAT_KATHA_SPEC.subtitle,
      serviceType: "Shrimad Bhagwat Katha",
      url: `${siteConfig.siteUrl}/katha`,
    },
  };

  const featuredVideos = INITIAL_SACRED_MEDIA.filter(
    (item) => item.isPublished && item.isFeatured && Boolean(item.youtubeVideoId)
  ).map((video) => ({
    "@type": "VideoObject",
    "@id": `${siteConfig.siteUrl}/media#${video.id}`,
    name: video.title,
    description: video.summary,
    thumbnailUrl: `https://i.ytimg.com/vi/${video.youtubeVideoId}/hqdefault.jpg`,
    uploadDate: "2026-12-01T00:00:00+05:30",
    contentUrl: video.externalUrl,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeVideoId}`,
    inLanguage: ["gu", "hi", "en"],
    publisher: {
      "@id": `${siteConfig.siteUrl}/#person`,
    },
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteConfig.siteUrl}/#person`,
        name: siteConfig.brandName,
        jobTitle: "Bhagwatacharya, International Vedic Astrologer & Vastu Consultant",
        description: siteConfig.tagline,
        url: siteConfig.siteUrl,
        homeLocation: {
          "@type": "Place",
          name: "Surat, Gujarat, India",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Surat",
          addressRegion: "Gujarat",
          addressCountry: "IN",
        },
        parent: {
          "@type": "Person",
          name: "Pujya Shree Harshad Dada",
        },
        knowsAbout: [
          "Vedic Astrology",
          "Janma Kundli & Vimshottari Mahadasha",
          "Marriage Compatibility / Kundli Milan",
          "Vastu Shastra Consultation",
          "Shrimad Bhagwat Katha",
          "Vedic Yagna & Havan Vidhi",
          "Live NRI E-Pooja & Videsh Visa Puja",
        ],
        knowsLanguage: ["English", "Gujarati", "Hindi"],
        sameAs: [...siteConfig.sameAs],
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteConfig.siteUrl}/#service`,
        name: siteConfig.brandName,
        description: siteConfig.defaultDescription,
        url: siteConfig.siteUrl,
        telephone: siteConfig.deskPhoneE164,
        priceRange:
          "₹501 - ₹2,100 / $25 - $51 / £20 - £41 (Consultations) | Custom Dakshina (Yagna/Pooja/Katha)",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Surat",
          addressRegion: "Gujarat",
          addressCountry: "IN",
        },
        founder: {
          "@id": `${siteConfig.siteUrl}/#person`,
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: ACHARYA_PROFILE.kathaContactE164,
          contactType: "customer support",
          areaServed: ["IN", "US", "GB", "CA", "AU", "AE", "ZA"],
          availableLanguage: ["English", "Gujarati", "Hindi"],
        },
        areaServed: [
          "India",
          "United States",
          "United Kingdom",
          "Canada",
          "Australia",
          "United Arab Emirates",
        ],
        serviceType: [
          "Complete Janma Kundli & Horoscope Consultation",
          "Vastu Shastra Consultation",
          "Marriage Compatibility / Kundli Milan",
          "Career, Business & Muhurat Consultation",
          "8 Sacred Yagnas (Grah Shanti, Vastu Shanti, Navchandi, Ganesh, Vishnu, Rudra, LaghuRudra, Satchandi)",
          "Vedic Pooja, Live NRI E-Pooja & Videsh Visa Puja",
          "Shreemad Bhagwat Katha",
        ],
        availableLanguage: ["English", "Gujarati", "Hindi"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Official Sacred Consultations, Yagnas, Pujas & Bhagwat Katha",
          itemListElement: [
            {
              "@type": "OfferCatalog",
              name: "Fixed-Slot Consultations (Online Video / Temple)",
              itemListElement: consultationCatalogItems,
            },
            {
              "@type": "OfferCatalog",
              name: "8 Sacred Yagnas (Custom Muhurat & Dakshina)",
              itemListElement: yagnaCatalogItems,
            },
            {
              "@type": "OfferCatalog",
              name: "9 Sacred Pujas, Paths & Events (India & Live NRI Sankalp)",
              itemListElement: pujaCatalogItems,
            },
            {
              "@type": "OfferCatalog",
              name: "Shreemad Bhagwat Katha",
              itemListElement: [kathaOffer],
            },
          ],
        },
        sameAs: [...siteConfig.sameAs],
      },
      {
        "@type": "FAQPage",
        "@id": `${siteConfig.siteUrl}/#faq`,
        mainEntity: HOMEPAGE_FAQ_SCHEMA_ITEMS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
      ...featuredVideos,
      {
        "@type": "WebSite",
        "@id": `${siteConfig.siteUrl}/#website`,
        url: siteConfig.siteUrl,
        name: siteConfig.brandName,
        description: siteConfig.defaultDescription,
        publisher: {
          "@id": `${siteConfig.siteUrl}/#person`,
        },
        inLanguage: "en",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

const ROUTE_BREADCRUMB_LABELS: Record<string, string> = {
  about: "About & Lineage",
  services: "Sacred Services & Fees",
  book: "Book Consultation",
  katha: "Shrimad Bhagwat Katha",
  media: "Sacred Videos & Media",
  contact: "Pooja & Katha Inquiry Desk",
  faq: "Devotee FAQ",
  track: "Track Booking & Reference ID",
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  "cancellation-policy": "Cancellation & Reschedule Policy",
};

function formatBreadcrumbSegment(segment: string): string {
  const known = ROUTE_BREADCRUMB_LABELS[segment];
  if (known) return known;
  return segment
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Emits Schema.org BreadcrumbList JSON-LD for all non-home public routes.
 */
export function BreadcrumbStructuredData({ pathname }: { pathname: string }) {
  const cleanPath = pathname.split("?")[0]?.replace(/\/+$/, "") ?? "";
  if (!cleanPath || cleanPath === "/") return null;

  const segments = cleanPath.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const itemListElement = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: siteConfig.siteUrl,
    },
    ...segments.map((segment, index) => {
      const pathAcc = `/${segments.slice(0, index + 1).join("/")}`;
      return {
        "@type": "ListItem",
        position: index + 2,
        name: formatBreadcrumbSegment(segment),
        item: `${siteConfig.siteUrl}${pathAcc}`,
      };
    }),
  ];

  const payload = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
