import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSection,
} from "@/components/layout/LegalPageShell";

export const metadata: Metadata = {
  title: {
    absolute: "Privacy Policy | Pujya Shree Raghu Dada",
  },
  description:
    "How Pujya Shree Raghu Dada's consultation, Pooja inquiry, and Katha platform protects devotee privacy, birth chart confidentiality, and NRI payment data.",
};

const SUMMARY_POINTS = [
  "Your Janma Kundli birth details, family Gotra, property plans, and personal questions are held in strict spiritual confidentiality.",
  "We never sell, rent, or share devotee records with third-party marketers or external astrology aggregators.",
  "Online card and UPI payments for fixed-slot Astrology & Vastu consultations are processed directly by PCI-compliant gateways (Razorpay / Stripe) — we do not store card numbers.",
] as const;

const SECTIONS: readonly LegalSection[] = [
  {
    id: "information-we-collect",
    heading: "1. Information We Collect",
    paragraphs: [
      "We collect only the details reasonably needed to prepare your Vedic consultation, coordinate your live or on-site Pooja Vidhi, or respond to a Shrimad Bhagwat Katha invitation.",
    ],
    bullets: [
      "Contact & Timezone Details: Full name, email address, WhatsApp/mobile number, city, country, preferred language (English, Gujarati, or Hindi), and browser/selected timezone.",
      "Astrology & Kundli Intake: Date of birth, exact or approximate time of birth, birthplace, optional partner birth details for Kundli Milan, and your specific life questions.",
      "Vastu Shastra Details: Property type, directional orientation notes, and general layout questions shared before your session.",
      "Pooja, Live E-Pooja & Katha Inquiries: Family Gotra, Sankalp member names, preferred tithi or month, and event location notes submitted through our inquiry desk.",
    ],
  },
  {
    id: "confidentiality-and-use",
    heading: "2. Strict Spiritual & Client Confidentiality",
    paragraphs: [
      "Trust between a devotee and an Acharya is sacred. Birth charts, personal family concerns, marriage compatibility inquiries, and business or property plans reviewed by Pujya Shree Raghu Dada are used solely to deliver your requested guidance or ritual.",
      "We do not publish testimonials, chart details, or family names without explicit permission, and we never sell or disclose devotee information to third parties.",
    ],
  },
  {
    id: "payment-security",
    heading: "3. Payment Processor Security (INR & USD)",
    paragraphs: [
      "Fixed-slot payments apply exclusively to Astrology and Vastu Shastra consultations booked through /book. Card numbers, CVV codes, bank credentials, and UPI PINs are handled directly by regulated payment partners (Razorpay for INR / UPI / domestic cards and Stripe or international gateways for USD).",
      "Our platform stores only transaction references, receipt numbers, payment status, and currency totals required for accounting and rescheduling support.",
    ],
  },
  {
    id: "international-nri-care",
    heading: "4. International & NRI Devotee Data Care",
    paragraphs: [
      "Because our platform serves devotees in India alongside NRIs in the United States, United Kingdom, Canada, UAE, Australia, and worldwide, contact details and session preferences are synchronized with India Standard Time (IST) solely for appointment scheduling and WhatsApp/email reminders.",
      "Pooja, Live NRI E-Pooja, and Bhagwat Katha inquiries do not process online card payments through the website; coordination happens directly with our official desk.",
    ],
  },
  {
    id: "data-retention-and-deletion",
    heading: "5. Access, Correction & Deletion Requests",
    paragraphs: [
      "You may request an update to your contact details or ask for removal of your birth-chart and consultation notes at any time by writing or messaging our official Seva Desk at +91 63555 80770. Minimal payment receipt metadata may be retained where required for statutory financial records.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      activeHref="/privacy"
      title="Privacy Policy"
      lastUpdated="December 2026"
      summaryTitle="Our Commitment to Devotee Privacy"
      summaryPoints={SUMMARY_POINTS}
      sections={SECTIONS}
    />
  );
}
