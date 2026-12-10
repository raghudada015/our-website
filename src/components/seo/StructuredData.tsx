import { siteConfig } from "@/lib/siteConfig";

export function StructuredData() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteConfig.siteUrl}/#person`,
        name: siteConfig.brandName,
        jobTitle: "Bhagwatacharya & Vedic Astrologer",
        description: siteConfig.tagline,
        url: siteConfig.siteUrl,
        parent: {
          "@type": "Person",
          name: "Pujya Shree Harshad Dada",
        },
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
        founder: {
          "@id": `${siteConfig.siteUrl}/#person`,
        },
        areaServed: [
          "India",
          "United States",
          "United Kingdom",
          "Canada",
          "United Arab Emirates",
          "Australia",
        ],
        serviceType: [
          "Vedic Astrology Consultation",
          "Vastu Shastra Consultation",
          "Vedic Pooja & Live NRI E-Pooja",
          "Shrimad Bhagwat Katha",
        ],
        availableLanguage: ["English", "Gujarati", "Hindi"],
        sameAs: [...siteConfig.sameAs],
      },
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
