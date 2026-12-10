import type { Service } from "./types";

export interface ServiceEditorialStep {
  step: string;
  title: string;
  detail: string;
}

export interface ServiceEditorialDetails {
  sanskritEyebrow: string;
  whatIsCovered: string[];
  howItWorks: ServiceEditorialStep[];
  devoteeNote: string;
}

const SLUG_EDITORIAL_MAP: Record<
  string,
  Pick<ServiceEditorialDetails, "sanskritEyebrow" | "whatIsCovered">
> = {
  "complete-janma-kundli-life-guidance": {
    sanskritEyebrow: "JYOTISHA MARGADARSHAN",
    whatIsCovered: [
      "Detailed reading of Lagna, Chandra Kundli, and Navamsha (D-9) planetary placements",
      "Mahadasha, Antardasha, and Gochar transit timing across the next 2–3 years",
      "Clarity on family harmony, spiritual direction, education, and personal milestones",
      "Balanced, Sattvik mantra and seva remedies free from fear or superstition",
    ],
  },
  "career-business-financial-muhurat": {
    sanskritEyebrow: "KARMA & SHUBH MUHURAT",
    whatIsCovered: [
      "Dashamsha (D-10) chart and Dhana Yoga analysis for career and business stability",
      "Auspicious Shubh Muhurat selection tailored to your city and local timezone",
      "Timing alignment for role transitions, new ventures, and commercial openings",
      "Grounded, practical Sattvik guidance to navigate professional crossroads calmly",
    ],
  },
  "marriage-compatibility-kundli-milan-vivah-muhurat": {
    sanskritEyebrow: "VIVAH SANSKAR & MILAN",
    whatIsCovered: [
      "Comprehensive Ashtakoot Guna Milan paired with deep Navamsha harmony review",
      "Balanced Vedic evaluation of Manglik, Nadi, and Bhakoot considerations",
      "Auspicious Sagai and Vivah Muhurat windows verified for India or overseas venues",
      "Respectful guidance supporting clarity and confidence for both families",
    ],
  },
  "home-commercial-vastu-shastra-consultation": {
    sanskritEyebrow: "VASTU SHASTRA",
    whatIsCovered: [
      "Compass-aligned floor plan evaluation for residences, apartments, and commercial spaces",
      "Entrance orientation, kitchen, Brahmasthan, and Puja room directional balance",
      "Non-demolition, practical Vastu remedies suitable for modern and NRI homes",
      "Pre-purchase or renovation alignment guidance before moving in or remodeling",
    ],
  },
  "palmistry-hastrekha-consultation": {
    sanskritEyebrow: "HASTREKHA & SAMUDRIKA SHASTRA",
    whatIsCovered: [
      "Detailed reading of Life, Head, Heart, and Fate (Bhagya) lines on both palms",
      "Evaluation of Guru, Shani, Surya, Budha, and Shukra mounts for career and harmony",
      "Auspicious markings, marriage line insights, and key turning-point timelines",
      "Ideal when exact birth time is unknown; includes clear palm-photo review guidance",
    ],
  },
  "live-nri-epooja-sankalp-vidhi": {
    sanskritEyebrow: "LIVE VAIDIK SANKALP",
    whatIsCovered: [
      "Personalized Gotra, Nakshatra, Rashi, and family-member Sankalpam recitation",
      "Ganesh Pujan, Kalash Sthapana, and deity Anushthan performed in India at the Muhurat",
      "Complete Samagri arranged reverently by Pujya Shree Raghu Dada's Seva Desk",
      "Interactive live video participation for families across USA, UK, Canada, UAE & Australia",
    ],
  },
  "griha-pravesh-vastu-shanti": {
    sanskritEyebrow: "VAIDIK ANUSHTHAN",
    whatIsCovered: [
      "Shubh Muhurat verification aligned with Panchang, Lagna, and your family's schedule",
      "Dwar Pujan, Kalash Sthapana, Vastu Mandal, and Navgraha Shanti Havan Vidhi",
      "Clear Samagri guidance—arranged either by the desk or from an itemized family list",
      "Available on-site in India or via guided Live NRI E-Pooja Sankalp participation",
    ],
  },
  "shrimad-satyanarayan-katha-havan": {
    sanskritEyebrow: "VAIDIK ANUSHTHAN",
    whatIsCovered: [
      "Authentic Shodashopachar Pujan and Panchamrit Abhishek with family Sankalpam",
      "Five-chapter Shri Satyanarayan Vrat Katha narrated clearly in Gujarati, Hindi, or English",
      "Vedic Havan, Purnahuti, and devotional family Aarti in a serene atmosphere",
      "Flexible coordination for Purnima, house milestones, and family anniversaries",
    ],
  },
  "shrimad-bhagwat-katha-satsang-invitation": {
    sanskritEyebrow: "SHRIMAD BHAGWAT KATHA",
    whatIsCovered: [
      "7-day Shrimad Bhagwat Saptah, Shiv Mahapuran, or thematic Ram Katha discourses",
      "Devotional narration rooted in the sacred parampara of Pujya Shree Harshad Dada",
      "Guidance on Pothi Yatra, Vyaspeeth, daily Aarti, and Sangeet/Mandap scheduling",
      "Direct calendar coordination for family celebrations and Samaj communities worldwide",
    ],
  },
};

function getCategoryFallback(
  service: Service
): Pick<ServiceEditorialDetails, "sanskritEyebrow" | "whatIsCovered"> {
  switch (service.category) {
    case "muhurat_vastu":
      return {
        sanskritEyebrow: "VASTU SHASTRA",
        whatIsCovered: [
          "Compass-oriented directional review of your residential or commercial layout",
          "Practical non-demolition adjustments aligned with classical Vastu principles",
          "Guidance on Puja room, main entrance, kitchen, and workspace placement",
          "Tailored recommendations for homes in India as well as overseas properties",
        ],
      };
    case "online_pooja":
    case "in_person_vidhi":
      return {
        sanskritEyebrow: "VAIDIK ANUSHTHAN",
        whatIsCovered: [
          "Personalized Gotra, Nakshatra, and family Sankalpam recitation",
          "Auspicious Muhurat verification coordinated directly with Pujya Shree Raghu Dada's desk",
          "Clear Samagri preparation checklist or full desk-arranged ritual setup",
          "Authentic Vedic chanting conducted with warmth and clear explanation for all generations",
        ],
      };
    case "bhagwat_katha":
      return {
        sanskritEyebrow: "SHRIMAD BHAGWAT KATHA",
        whatIsCovered: [
          "Sacred Saptah Katha or spiritual Pravachan series for families and communities",
          "Youth-connecting devotional wisdom inspired by Shri Krishna and Radha Bhakti",
          "Personal coordination of travel dates, daily schedule, and Vyaspeeth arrangements",
          "Dedicated support for temple committees and global Indian diaspora hosts",
        ],
      };
    case "vedic_astrology":
    default:
      return {
        sanskritEyebrow: "JYOTISHA MARGADARSHAN",
        whatIsCovered: [
          "Classical Vedic birth-chart (Lagna & Navamsha) and planetary Dasha examination",
          "Focused discussion on life crossroads, relationships, career, and timing",
          "Calm, scripture-rooted insights free from superstition or fear-driven claims",
          "Simple, Sattvik spiritual practices tailored to your daily family routine",
        ],
      };
  }
}

export function getServiceEditorialDetails(
  service: Service
): ServiceEditorialDetails {
  const mapped =
    SLUG_EDITORIAL_MAP[service.slug] ?? getCategoryFallback(service);

  const isFixedSlot = service.bookingMode === "fixed-slot";

  const howItWorks: ServiceEditorialStep[] = isFixedSlot
    ? [
        {
          step: "01",
          title: "Choose Consultation Mode & Open IST Slot",
          detail:
            "Select Online Video or In-Person and pick a convenient time—automatically shown in both your local timezone and IST.",
        },
        {
          step: "02",
          title: "Share Birth or Floor-Plan Details",
          detail:
            "Provide your birth date, time, birthplace, or Vastu floor plan notes along with your main questions so preparation begins ahead of time.",
        },
        {
          step: "03",
          title: "Complete Payment & Join Your 1-on-1 Session",
          detail:
            "Receive an instant booking reference, calendar invite, and your private consultation details directly via Email & WhatsApp.",
        },
      ]
    : [
        {
          step: "01",
          title: "Share Your Family Intent & Preferred Window",
          detail:
            "Submit a brief inquiry with your ceremony or Katha occasion, city/country, and preferred month or Tithi window.",
        },
        {
          step: "02",
          title: "Connect Directly for Muhurat & Samagri",
          detail:
            "Pujya Shree Raghu Dada's desk connects personally via call or WhatsApp to finalize the Shubh Muhurat, Vidhi scope, Samagri, and Dakshina.",
        },
        {
          step: "03",
          title: "Receive Final Schedule & Sacred Guidance",
          detail:
            "Once finalized, your family receives the confirmed Muhurat, Sankalp preparation checklist, and live video or on-site coordination details.",
        },
      ];

  const devoteeNote =
    "All consultations and family details remain strictly confidential. Guidance is available fluently in Gujarati, Hindi, and English, with full timezone clarity for devotees across India, the USA, UK, Canada, UAE, and Australia.";

  return {
    sanskritEyebrow: mapped.sanskritEyebrow,
    whatIsCovered:
      mapped.whatIsCovered.length >= 4
        ? mapped.whatIsCovered.slice(0, 4)
        : service.highlights.slice(0, 4),
    howItWorks,
    devoteeNote,
  };
}
