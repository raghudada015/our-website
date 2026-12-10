import { redirect } from "next/navigation";

export default function KathaPage() {
  redirect("/contact?intent=katha");
}

/*
// Public /katha Schedule temporarily commented out for later activation.
import type { Metadata } from "next";
import { KathaHubClient } from "@/components/katha/KathaHubClient";
import { siteConfig } from "@/lib/siteConfig";

const KATHA_URL = `${siteConfig.siteUrl}/katha`;

export const metadata: Metadata = {
  title: {
    absolute:
      "Shrimad Bhagwat Katha & Vyaspeeth Yatra | Pujya Shree Raghu Dada",
  },
  description:
    "Explore live and upcoming Shrimad Bhagwat Katha, Shri Ram Katha, and Sacred Utsav Yatras by Pujya Shree Raghu Dada, or invite the Vyaspeeth desk to coordinate a Katha for your family or Samaj community.",
  alternates: {
    canonical: KATHA_URL,
  },
  openGraph: {
    title: "Shrimad Bhagwat Katha & Vyaspeeth Yatra | Pujya Shree Raghu Dada",
    description:
      "Invite Pujya Shree Raghu Dada for a 7-day Shrimad Bhagwat Saptah, Shri Ram Katha, or devotional Satsang in India or overseas.",
    url: KATHA_URL,
    type: "website",
    siteName: siteConfig.brandName,
  },
  twitter: {
    card: "summary_large_image",
    title: "Shrimad Bhagwat Katha & Vyaspeeth Yatra | Pujya Shree Raghu Dada",
    description:
      "Live Vyaspeeth schedule and Katha invitation desk for Shrimad Bhagwat Katha and Sacred Utsavs.",
  },
};

export default function KathaPage() {
  const kathaSeriesJsonLd = {
    "@context": "https://schema.org",
    "@type": "EventSeries",
    name: "Shrimad Bhagwat Katha & Sacred Utsav Yatra — Pujya Shree Raghu Dada",
    description:
      "Multi-day Shrimad Bhagwat Saptah, Shri Ram Katha, and devotional Satsang discourses conducted by Pujya Shree Raghu Dada across India and global Indian communities.",
    url: KATHA_URL,
    organizer: {
      "@type": "Person",
      name: siteConfig.brandName,
      url: siteConfig.siteUrl,
      telephone: siteConfig.deskPhoneE164,
    },
    isAccessibleForFree: true,
    eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
    location: [
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Canada" },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(kathaSeriesJsonLd),
        }}
      />
      <KathaHubClient />
    </>
  );
}
*/
