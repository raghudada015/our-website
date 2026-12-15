import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSection,
} from "@/components/layout/LegalPageShell";

export const metadata: Metadata = {
  title: {
    absolute:
      "Cancellation, Refund & Rescheduling Policy | Pujya Shree Raghu Dada",
  },
  description:
    "Clear 12-hour rescheduling and 24-hour refund guidelines for fixed-slot Astrology & Vastu consultations, plus personalized coordination terms for Pooja and Bhagwat Katha.",
};

const SUMMARY_POINTS = [
  "Free rescheduling for fixed-slot Astrology & Vastu consultations with at least 12 hours' prior notice via /track or +91 63555 80770.",
  "Full 100% refund when a fixed-slot Astrology or Vastu booking is cancelled at least 24 hours before the confirmed IST slot.",
  "Approved refunds are initiated within 24–48 hours and settle within 5–7 business days to your original payment method via Razorpay.",
] as const;

const SECTIONS: readonly LegalSection[] = [
  {
    id: "fixed-slot-rescheduling",
    heading: "1. Rescheduling (Astrology & Vastu Fixed Slots)",
    paragraphs: [
      "We understand that travel, work, or family emergencies arise across timezones. Confirmed Astrology and Vastu consultations may be rescheduled at no extra charge provided you notify Pujya Shree Raghu Dada's desk at least 12 hours before your scheduled IST slot.",
      "You can submit a self-service time-change request directly on /track using your Booking Reference (RD-...) — or recover a forgotten Reference ID via Email + WhatsApp — or message our official WhatsApp Desk (+91 63555 80770) and raghudada015@gmail.com.",
    ],
  },
  {
    id: "cancellations-and-refunds",
    heading: "2. Cancellations & Refunds (Astrology & Vastu)",
    paragraphs: [
      "Because fixed-slot appointments reserve dedicated preparation and consultation time exclusively for you, the following clear refund schedule applies:",
    ],
    bullets: [
      "24+ Hours Prior Notice: Eligible for a 100% full refund to your original payment method (UPI, domestic card, NetBanking, or international card) or an immediate complimentary reschedule.",
      "12 to 24 Hours Prior Notice: Eligible for free rescheduling to an upcoming open slot; refunds requested within 24 hours may be issued or converted to session credit at desk discretion.",
      "Under 12 Hours or Missed Appointment (No-Show): When a devotee cancels less than 12 hours before the session or does not join within 15 minutes of the confirmed start time, the reserved slot fee is generally non-refundable, though one goodwill reschedule may be offered in genuine emergencies.",
      "Refund Settlement Timeline: Approved refunds are initiated within 24–48 hours and typically reflect in your original INR or USD account within 5–7 business days via Razorpay, depending on your bank or card issuer.",
    ],
  },
  {
    id: "desk-initiated-changes",
    heading: "3. Desk-Initiated Rescheduling or Unavoidable Changes",
    paragraphs: [
      "On rare occasions, urgent temple observances or Shrimad Bhagwat Katha travel shifts may require adjusting a scheduled consultation time. If Pujya Shree Raghu Dada's desk must reschedule an appointment, you will be notified promptly and offered your choice of priority rebooking or an immediate 100% refund.",
    ],
  },
  {
    id: "pooja-and-katha-policy",
    heading: "4. Pooja, Yagna, Live NRI E-Pooja & Shrimad Bhagwat Katha",
    paragraphs: [
      "All 8 Sacred Yagnas, 9 Pujas & Paths (including Videsh Visa Puja & Live NRI E-Pooja), and Shrimad Bhagwat Katha invitations are coordinated personally through direct inquiry on /contact rather than fixed online checkout. Once a Muhurat, Samagri requirement, travel plan, or Dakshina arrangement is mutually agreed upon with the desk, any date adjustments or cancellation terms are handled transparently in direct coordination with your family or host committee.",
    ],
  },
];

export default function CancellationPolicyPage() {
  return (
    <LegalPageShell
      activeHref="/cancellation-policy"
      title="Cancellation, Refund & Rescheduling Policy"
      lastUpdated="December 2026"
      summaryTitle="Clear & Fair Scheduling Guidelines"
      summaryPoints={SUMMARY_POINTS}
      sections={SECTIONS}
    />
  );
}
