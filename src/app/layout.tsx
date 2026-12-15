import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { AppStoreProvider } from "@/components/layout/AppStoreProvider";
import { PreferencesProvider } from "@/components/layout/PreferencesProvider";
import { PublicShell } from "@/components/layout/PublicShell";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-jakarta",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default:
      "Pujya Shree Raghu Dada | Vedic Astrology, Vastu, Pooja & Bhagwat Katha",
    template: "%s | Pujya Shree Raghu Dada",
  },
  description: siteConfig.defaultDescription,
  keywords: [
    "Pujya Shree Raghu Dada",
    "Pujya Shree Harshad Dada",
    "Bhagwatacharya",
    "Shrimad Bhagwat Katha",
    "Vedic Astrology Consultation",
    "Janma Kundli Reading",
    "Kundli Milan",
    "Vastu Shastra Consultation",
    "Live NRI E-Pooja",
    "Videsh Visa Puja",
    "Grah Shanti Yagna",
    "Vastu Shanti Yagna",
    "Sunderkand Path",
    "Durga Saptashati Path",
    "Surat Gujarat Vedic Astrologer",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.brandName,
    title:
      "Pujya Shree Raghu Dada | Vedic Astrology, Vastu, Pooja & Bhagwat Katha",
    description: siteConfig.defaultDescription,
    url: siteConfig.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Pujya Shree Raghu Dada | Vedic Astrology, Vastu, Pooja & Bhagwat Katha",
    description: siteConfig.defaultDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} ${cinzel.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="preconnect" href="https://s.ytimg.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://i.ytimg.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.youtube.com" />
        <link rel="dns-prefetch" href="https://s.ytimg.com" />
      </head>
      <body className="min-h-full flex flex-col bg-ivory text-ink font-sans">
        <PreferencesProvider>
          <AppStoreProvider>
            <PublicShell>{children}</PublicShell>
          </AppStoreProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
