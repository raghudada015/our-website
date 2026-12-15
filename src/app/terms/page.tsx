import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSection,
} from "@/components/layout/LegalPageShell";

export const metadata: Metadata = {
  title: {
    absolute: "Terms of Service | Pujya Shree Raghu Dada",
  },
  description:
    "Terms governing fixed-slot Vedic Astrology and Vastu consultations, personalized Pooja & Live E-Pooja inquiries, and Shrimad Bhagwat Katha requests.",
};

const SUMMARY_POINTS = [
  "Astrology & Vastu consultations are booked as transparent fixed-duration, fixed-fee appointments in INR or USD/GBP via /book.",
  "All 8 Sacred Yagnas, 9 Pujas & Sacred Paths, and Shrimad Bhagwat Katha offerings have no fixed online prices; Muhurat, Samagri, and Dakshina are finalized directly with our Seva Desk.",
  "Vedic astrology, Vastu, and ritual guidance are traditional spiritual services and do not substitute for licensed medical, legal, psychological, or financial advice.",
] as const;

const SECTIONS: readonly LegalSection[] = [
  {
    id: "scope-of-services",
    heading: "1. Two Clear Tracks of Sacred Offerings",
    paragraphs: [
      "www.pujyashreeraghudada.com is operated by Pujya Shree Raghu Dada's official Seva & Consultation Desk (Adajan, Surat, Gujarat, India) and provides two distinct ways to engage:",
    ],
    bullets: [
      "Track 1 — Fixed-Slot Consultations (Astrology & Vastu): Complete Janma Kundli / Horoscope (₹501 / $25), Marriage Compatibility / Kundli Milan (₹501 / $25), Career, Business & Muhurat (₹501 / $25), and Vastu Shastra Consultation (₹2,100 / $51) are booked for a fixed IST time window (shown automatically in your local timezone) at the published fee.",
      "Track 2 — Personalized Inquiry Offerings (Yagnas, Pujas & Shreemad Bhagwat Katha): All 8 Sacred Yagnas, 9 Pujas & Paths (including Videsh Visa Puja & Live NRI E-Pooja), and Shreemad Bhagwat Katha invitations are never priced generically online. Families connect via /contact or WhatsApp (+91 63555 80770) to finalize auspicious Muhurat, Vidhi scope, Samagri arrangements, and mutually decided Dakshina.",
    ],
  },
  {
    id: "devotee-responsibilities",
    heading: "2. Accuracy of Information & Respectful Conduct",
    paragraphs: [
      "For Kundli readings, accurate birth date, time (or clear indication when approximate), and birthplace significantly influence planetary calculations. For Vastu sessions, clear directional notes and floor plans help ensure practical non-demolition recommendations.",
      "All online video, audio, and in-person interactions are expected to remain courteous and respectful of Vedic tradition. Pujya Shree Raghu Dada's desk reserves the right to decline or terminate any session involving abusive or unlawful conduct.",
    ],
  },
  {
    id: "spiritual-guidance-disclaimer",
    heading: "3. Nature of Vedic Astrology & Vastu Guidance",
    paragraphs: [
      "Astrological readings, Muhurat selections, Vastu adjustments, and Sattvik spiritual remedies are offered in good faith based on classical Jyotish and Shastra parampara. They serve as reflective, traditional guidance and personal spiritual support.",
      "Nothing shared on this website or during a consultation constitutes licensed medical diagnosis, psychiatric care, legal counsel, or regulated financial/investment advice. Always consult qualified professionals for medical, legal, or urgent personal matters.",
    ],
  },
  {
    id: "media-and-intellectual-property",
    heading: "4. Katha Media & Intellectual Property",
    paragraphs: [
      "All Shrimad Bhagwat Katha discourses, devotional reels, original text, and consultation materials featured across www.pujyashreeraghudada.com and official linked channels (@pujya_shree_raghudada, @raghudadaradheradhe) belong to Pujya Shree Raghu Dada's spiritual platform. Devotees are welcome to share official links respectfully; commercial redistribution or impersonation is strictly prohibited.",
    ],
  },
  {
    id: "governing-coordination",
    heading: "5. Schedule Authority, Governing Law & Contact",
    paragraphs: [
      "All appointment times are anchored to India Standard Time (IST / Asia/Kolkata) and converted automatically for overseas visitors. These Terms of Service are governed by the laws of India, with exclusive jurisdiction in the courts of Surat, Gujarat, India.",
      "For service queries or written notices, reach our Seva Desk at raghudada015@gmail.com or +91 63555 80770 (Adajan, Surat, Gujarat, India).",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      activeHref="/terms"
      title="Terms of Service"
      lastUpdated="December 2026"
      summaryTitle="Key Terms at a Glance"
      summaryPoints={SUMMARY_POINTS}
      sections={SECTIONS}
    />
  );
}
