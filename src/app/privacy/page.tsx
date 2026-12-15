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
  "Online UPI, card, and NetBanking payments for fixed-slot Astrology & Vastu consultations are processed securely by Razorpay — we never store card numbers or UPI PINs.",
] as const;

const SECTIONS: readonly LegalSection[] = [
  {
    id: "information-we-collect",
    heading: "1. Information We Collect",
    paragraphs: [
      "We collect only the details reasonably needed to prepare your Vedic consultation, coordinate your live or on-site Pooja Vidhi, or respond to a Shrimad Bhagwat Katha invitation on www.pujyashreeraghudada.com.",
    ],
    bullets: [
      "Contact & Timezone Details: Full name, email address, WhatsApp/mobile number, city, country, preferred language (English, Gujarati, or Hindi), and browser/selected timezone.",
      "Astrology & Kundli Intake: Date of birth, exact or approximate time of birth, birthplace, optional partner birth details for Kundli Milan, and your specific life questions.",
      "Vastu Shastra Details: Property type, directional orientation notes, and general layout questions shared before your session.",
      "Pooja, Yagna & Katha Inquiries: Family Gotra, Sankalp member names, preferred tithi or month, and event location notes submitted through /contact.",
    ],
  },
  {
    id: "confidentiality-and-use",
    heading: "2. Strict Spiritual & Client Confidentiality",
    paragraphs: [
      "Trust between a devotee and an Acharya is sacred. Birth charts, personal family concerns, marriage compatibility inquiries, and business or property plans reviewed by Pujya Shree Raghu Dada are used solely to deliver your requested guidance or ritual.",
      "We do not publish devotee testimonials or names without voluntary submission or explicit permission, and we never sell or disclose devotee information to third parties.",
    ],
  },
  {
    id: "payment-security",
    heading: "3. Payment Gateway Security (INR & USD via Razorpay)",
    paragraphs: [
      "Fixed-slot payments apply exclusively to Vedic Astrology and Vastu Shastra consultations booked through /book. All card numbers, CVV codes, bank credentials, and UPI PINs are processed directly by Razorpay (PCI-DSS compliant) for both domestic INR payments (UPI, cards, NetBanking) and international USD card payments.",
      "Our platform stores only booking references (RD-...), Razorpay order/payment IDs, receipt numbers, payment status, and currency totals required for consultation delivery, receipts, and rescheduling support.",
    ],
  },
  {
    id: "international-nri-care",
    heading: "4. International & NRI Devotee Data Care",
    paragraphs: [
      "Because our platform serves devotees across India alongside NRI families in the United States, United Kingdom, Canada, UAE, Australia, South Africa, and worldwide, contact details and session preferences are synchronized with India Standard Time (IST) solely for appointment scheduling, Google Meet room generation, and WhatsApp/email reminders.",
      "8 Sacred Yagnas, 9 Pujas & Sacred Paths (including Live NRI E-Pooja and Videsh Visa Puja), and Shrimad Bhagwat Katha inquiries do not process online card payments through the website; coordination happens directly with our official Seva Desk.",
    ],
  },
  {
    id: "data-retention-and-deletion",
    heading: "5. Access, Correction, Grievance & Deletion Requests",
    paragraphs: [
      "Devotees can look up their records or recover forgotten Reference IDs anytime on /track using Registered Email and WhatsApp verification.",
      "You may request updates or removal of your birth-chart and consultation notes at any time by emailing raghudada015@gmail.com or messaging our official Seva & Grievance Desk on +91 63555 80770 (Adajan, Surat, Gujarat, India). Minimal payment receipt metadata may be retained where required for statutory accounting records.",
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
