export type FaqCategory = "astrology" | "vastu" | "pooja" | "katha";

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  prepTip?: string;
}

export const FAQ_CATEGORY_LABELS: Record<FaqCategory, string> = {
  astrology: "Astrology & Kundli",
  vastu: "Vastu Shastra",
  pooja: "Pooja & Live E-Pooja",
  katha: "Shrimad Bhagwat Katha",
};

export const FAQ_ITEMS: ReadonlyArray<FaqItem> = [
  {
    id: "astro-birth-details",
    category: "astrology",
    question:
      "What details are needed for a Janma Kundli consultation, and what if my exact birth time is approximate or unknown?",
    answer:
      "For an accurate Janma Kundli reading, we request your Date of Birth, exact Time of Birth (with AM/PM), and Place of Birth (city, state, and country). If your exact birth time is unavailable or approximate, simply check the 'Exact birth time is unknown / approximate' box in Step 3 of /book — Pujya Shree Raghu Dada uses Chandra Kundli, Prashna insights, and life-event calibration to guide you with clarity.",
    prepTip:
      "Write down 2–3 prioritized questions and approximate years of major life milestones (education, marriage, or career moves) beforehand if your birth time is uncertain.",
  },
  {
    id: "astro-nri-currency-timezone",
    category: "astrology",
    question:
      "How do INR and USD pricing and automatic timezone conversion work for NRI devotees in the USA, UK, Canada, UAE, or Australia?",
    answer:
      "All fixed-slot Astrology and Vastu schedules are anchored to Pujya Shree Raghu Dada's daily availability in India Standard Time (IST) and automatically converted into your browser's local timezone on /book. International visitors see fees in USD ($) while Indian residents see fees in INR (₹), and you can manually switch currency or timezone anytime without losing your place.",
    prepTip:
      "Look for the IST reference line shown right beneath your local time on Step 2 and in your confirmation email — your downloadable .ics calendar invite also locks exact UTC times so daylight saving shifts never cause confusion.",
  },
  {
    id: "astro-topics-single-session",
    category: "astrology",
    question:
      "Can I ask about marriage compatibility (Kundli Milan), career, health, or Muhurat in a single session?",
    answer:
      "Yes. During a focused 15-minute Complete Janma Kundli or Kundli Milan consultation, you may cover interconnected family, career, and timing questions. For dedicated two-chart marriage compatibility + Vivah Muhurat selection, choosing the Kundli Milan option ensures partner birth details are collected cleanly during intake.",
    prepTip:
      "Prioritize your top 3 questions in the intake notes so Pujya Shree Raghu Dada can allocate unhurried focus to what matters most right now.",
  },
  {
    id: "astro-reschedule-policy",
    category: "astrology",
    question:
      "How do I reschedule a booked Astrology or Vastu slot if something urgent arises?",
    answer:
      "Confirmed fixed-slot Astrology and Vastu appointments can be rescheduled free of charge with at least 12 hours' prior notice. Simply message our official WhatsApp Desk (+91 63555 80770) with your Booking Reference (e.g., RD-2026-XXXX) and preferred new dates, and our desk will move your reservation.",
    prepTip:
      "Keep your Booking Reference code handy from your confirmation email or .ics calendar event for fastest rescheduling assistance.",
  },
  {
    id: "vastu-floorplan-prep",
    category: "vastu",
    question:
      "How should I prepare my home, apartment, or office floor plan before an online Vastu consultation?",
    answer:
      "A simple architectural layout, builder brochure PDF, or hand-drawn sketch showing room positions (main entrance, kitchen, bedrooms, pooja room, and bathrooms) is completely sufficient. Note the compass facing direction (where North lies using a reliable phone compass) and your main entrance orientation.",
    prepTip:
      "Stand inside your home facing outward from the main entrance with a compass app to verify the exact entry direction before your video call.",
  },
  {
    id: "vastu-rented-non-demolition",
    category: "vastu",
    question:
      "Does Pujya Shree Raghu Dada recommend practical non-demolition Vastu remedies for rented homes or overseas apartments?",
    answer:
      "Yes. Almost all modern apartments, leased commercial spaces, and NRI residences cannot undergo structural demolition. Pujya Shree Raghu Dada focuses strictly on thoughtful, zero-demolition Vastu adjustments — spatial balance, directional placement, lighting, color harmony, and Sattvik spiritual alignment.",
  },
  {
    id: "vastu-inperson-vs-video",
    category: "vastu",
    question:
      "When is an in-person Vastu visit recommended vs. a live video walkthrough?",
    answer:
      "Live video walkthroughs with a marked floor plan work smoothly for existing homes, NRI properties worldwide, and pre-purchase flat evaluations. In-person site visits are mainly helpful for large independent plots, factories, or multi-floor construction projects in India (coordinated directly with our desk after booking).",
  },
  {
    id: "pooja-why-no-fixed-price",
    category: "pooja",
    question:
      "Why do Pooja and Live NRI E-Pooja not display fixed prices on the website?",
    answer:
      "In authentic Vedic tradition, rituals are not packaged as rigid online tiers. Dakshina and arrangements depend on the specific Vidhi (e.g., Griha Pravesh, Vastu Shanti, Navgraha Shanti, or Satyanarayan Katha), auspicious Muhurat window, duration, whether Samagri is arranged by our desk or your family, and on-site vs. live video coordination. Families connect first on /contact or WhatsApp (+91 63555 80770) to finalize everything transparently.",
  },
  {
    id: "pooja-live-nri-epooja",
    category: "pooja",
    question:
      "How does a Live NRI E-Pooja work when our family lives abroad and the ceremony is performed in India?",
    answer:
      "Once your Muhurat and Sankalp details are finalized with our Seva Desk, Pujya Shree Raghu Dada prepares the Kalash, altar, and pure Samagri in India. At your confirmed time, your family joins live over Google Meet or WhatsApp Video from the USA, UK, Canada, UAE, Australia, or elsewhere as your Gotra, Nakshatra, and family names are recited in the Vedic Sankalpam.",
    prepTip:
      "Keep a small lit ghee diya, fresh flowers, and a quiet corner ready at home during the live video Sankalp and concluding Aarti.",
  },
  {
    id: "pooja-muhurat-samagri",
    category: "pooja",
    question:
      "How are auspicious Muhurat, Gotra Sankalp, and Pooja Samagri arranged?",
    answer:
      "After you submit your Pooja inquiry on /contact, Pujya Shree Raghu Dada reviews Panchang Tithi, Nakshatra, and family convenience to propose auspicious Muhurat windows. Our desk then shares an itemized Samagri checklist — or arranges the Samagri directly in India for Live E-Poojas and local ceremonies.",
  },
  {
    id: "pooja-family-checklist",
    category: "pooja",
    question:
      "Which family details should we keep ready before connecting with the Seva Desk for a Griha Pravesh or Satyanarayan Pooja?",
    answer:
      "Keeping the primary hosts' full names, family Gotra (if known), tentative month or Tithi preference, city/venue details, and whether you need desk-arranged Samagri makes the initial planning call quick and effortless.",
  },
  {
    id: "katha-lead-time",
    category: "katha",
    question:
      "How far in advance should a family, temple trust, or community committee inquire for a 7-day Shrimad Bhagwat Katha?",
    answer:
      "Because 7-day Shrimad Bhagwat Saptahs require dedicated multi-day travel and Vyaspeeth preparation, we recommend connecting 2 to 6 months ahead for India venues and 4 to 9 months ahead for international diaspora tours (USA, UK, Canada, Europe, or Africa).",
    prepTip:
      "Even if exact venue dates are not finalized yet, reaching out with your target Hindu month or school-holiday window lets our desk check calendar availability early.",
  },
  {
    id: "katha-invitation-details",
    category: "katha",
    question:
      "What details help the desk evaluate a Katha invitation (city/country, preferred Hindu month or dates, venue scale, and language)?",
    answer:
      "Sharing your host family or Samaj organization name, city and country, preferred format (7-day Shrimad Bhagwat Saptah, 3–5 day Katha, or Satsang evening), approximate gathering size, and preferred language (Gujarati, Hindi, or English) helps Pujya Shree Raghu Dada's Katha Desk prepare meaningfully before our coordination call.",
  },
] as const;

export const HOMEPAGE_STATIC_FAQS: ReadonlyArray<{
  id: string;
  question: string;
  answer: string;
}> = [
  {
    id: "faq-custom-muhurat",
    question: "Why Yagnas, Pujas & Katha have custom Muhurat & Dakshina",
    answer:
      "Every family ritual depends on Panchang Muhurat, Gotra Sankalp, and Samagri scope. Our Seva Desk confirms auspicious dates and Dakshina personally before finalizing.",
  },
  {
    id: "faq-prep-details",
    question: "What details to keep ready before booking",
    answer:
      "Keep birth date, time, and city ready for Kundli, Milan, or Career sessions; keep compass-marked floor plans ready for Vastu.",
  },
  {
    id: "faq-visa-epooja",
    question: "How Videsh Visa Puja & Live E-Pooja work",
    answer:
      "Dada prepares all Samagri and Kalash offerings at our Indian altar on your Muhurat. Families join live on HD video for Sankalp, Mantra, and Aarti.",
  },
  {
    id: "faq-languages-modes",
    question: "What languages & video room setup are used",
    answer:
      "Sessions run in Gujarati, Hindi, or English via auto-generated Google Meet links worldwide or in-person in Surat, Gujarat.",
  },
  {
    id: "faq-reschedule",
    question: "How rescheduling & Reference ID recovery work",
    answer:
      "Reschedule any slot up to 12 hours prior on /track, or recover forgotten RD-... codes on any device using your Registered Email + WhatsApp number.",
  },
];
