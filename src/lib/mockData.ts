/**
 * Mock & Seed Data Module
 * Platform: Pujya Shree Raghu Dada
 *
 * Provides authentic profile constants, the 8-service catalog, weekly
 * availability rules, blocked Katha date ranges, NRI & domestic testimonials,
 * sample clients, bookings, Katha inquiries, and payments.
 */

import type {
  AvailabilityRule,
  BlockedDateRange,
  Booking,
  Client,
  DateAvailabilityOverride,
  DevoteeReflection,
  KathaEvent,
  KathaInquiry,
  MediaItem,
  Payment,
  SacredMediaItem,
  SacredRitualCatalogItem,
  Service,
  ServiceInquiry,
  ShreemadBhagwatKathaSpec,
} from "./types";

// ---------------------------------------------------------------------------
// Profile & Social Constants
// ---------------------------------------------------------------------------

export interface AcharyaSocialLinks {
  instagram: string;
  instagramHandle: string;
  youtube: string;
  youtubeHandle: string;
  facebook: string;
  googleProfile: string;
}

export interface AcharyaProfile {
  name: string;
  title: string;
  lineage: string;
  salutation: string;
  mantra: string;
  kathaContactDisplay: string;
  kathaContactE164: string;
  whatsappUrl: string;
  baseLocation: string;
  anchorTimezone: string;
  socials: AcharyaSocialLinks;
}

export const ACHARYA_PROFILE: AcharyaProfile = {
  name: "Pujya Shree Raghu Dada",
  title: "International Astrologer & Vastu Consultant • Youngster Bhagwatacharya",
  lineage: "Son of Bhagwatacharya Pujya Shree Harshad Dada",
  salutation: "Radhe Radhe • Jay Dwarkadhish",
  mantra: "|| कृष्ण प्रेममयी राधा राधा प्रेममयो हरीः ||",
  kathaContactDisplay: "+91 63555 80770",
  kathaContactE164: "+916355580770",
  whatsappUrl: "https://wa.me/916355580770",
  baseLocation: "Surat, Gujarat, India (Serving Devotees Worldwide)",
  anchorTimezone: "Asia/Kolkata",
  socials: {
    instagram: "https://www.instagram.com/pujya_shree_raghudada",
    instagramHandle: "@pujya_shree_raghudada",
    youtube: "https://www.youtube.com/@raghudadaradheradhe",
    youtubeHandle: "@raghudadaradheradhe",
    facebook: "https://www.facebook.com/share/r/1BnHubSYBa/?mibextid=wwXIfr",
    googleProfile: "https://profile.google/@pujya_shree_raghudada",
  },
};

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  serviceLabel: string;
  rating: 5;
  quote: string;
}

export const TESTIMONIALS_SEED: Testimonial[] = [
  {
    id: "test-us-01",
    name: "Dr. Nirav Mehta",
    location: "Edison, New Jersey, USA",
    serviceLabel: "Kundli Consultation",
    rating: 5,
    quote:
      "Booking from New Jersey was effortless because open slots appeared in EST alongside IST. Pujya Shree Raghu Dada's Kundli analysis was calm, scripture-rooted, and genuinely practical — free of any fear-based claims.",
  },
  {
    id: "test-uk-02",
    name: "Roshni & Chirag Shah",
    location: "Harrow, London, UK",
    serviceLabel: "Live NRI E-Pooja",
    rating: 5,
    quote:
      "Living in London, we connected with his desk first to finalize our Muhurat and family Sankalp details. Joining live over video with our Gotra and Nakshatra recited in real time felt deeply sacred and peaceful.",
  },
  {
    id: "test-in-03",
    name: "Krunal & Bhakti Patel",
    location: "Ahmedabad, Gujarat, India",
    serviceLabel: "Griha Pravesh Vidhi",
    rating: 5,
    quote:
      "Radhe Radhe. From finalizing the Muhurat and Samagri checklist with the Seva Desk to the pure Vedic chanting on our Griha Pravesh morning, every detail was handled with warmth and reverence.",
  },
  {
    id: "test-ca-04",
    name: "Harshvardhan Joshi",
    location: "Brampton, Toronto, Canada",
    serviceLabel: "Kundli Milan & Muhurat",
    rating: 5,
    quote:
      "Pujya Shree Raghu Dada took unhurried time to explain Ashtakoot Milan and auspicious Vivah Muhurat windows in Canada time. Families on both sides felt complete clarity and confidence.",
  },
  {
    id: "test-ae-05",
    name: "Sandeep & Meera Trivedi",
    location: "Jumeirah, Dubai, UAE",
    serviceLabel: "Vastu Shastra",
    rating: 5,
    quote:
      "We booked a 60-minute online Vastu floor-plan review before moving into our Dubai home. His non-demolition directional guidance was thoughtful, balanced, and easy to apply immediately.",
  },
  {
    id: "test-in-06",
    name: "Maheshbhai & Parul Desai",
    location: "Mumbai, Maharashtra, India",
    serviceLabel: "Shrimad Bhagwat Katha",
    rating: 5,
    quote:
      "Hosting a 7-day Bhagwat Saptah with Pujya Shree Raghu Dada brought three generations of our family together. His youthful clarity and heartfelt devotion to Radhe-Krishna touched every listener in the mandap.",
  },
];

// ---------------------------------------------------------------------------
// 1. Services Catalog (5 Fixed-Slot + 4 Connect-to-Finalize = 9 Services)
//    Flagship Hero #1: Complete Janma Kundli / Horoscope (₹501 / $25)
//    Flagship Hero #2: Vastu Shastra Consultation (₹2,100 / $51)
//    Secondary Fixed Consultations: Kundli Milan, Palmistry, Career & Muhurat (₹501 / $25)
// ---------------------------------------------------------------------------

export const SERVICES_SEED: Service[] = [
  {
    id: "srv-kundli-life",
    slug: "complete-janma-kundli-life-guidance",
    title: "Complete Janma Kundli / Horoscope",
    sanskritSubtitle: "सम्पूर्ण जन्म कुण्डली एवं जीवन मार्गदर्शन",
    kind: "consultation",
    bookingMode: "fixed-slot",
    category: "vedic_astrology",
    shortDescription:
      "Flagship 1-on-1 birth-chart analysis covering planetary Dashas, life purpose, family harmony, and balanced Sattvik remedies.",
    fullDescription:
      "A comprehensive one-on-one Vedic astrology consultation examining your Lagna, Navamsha, current Mahadasha/Antardasha, and planetary transits. Guidance is rooted in classical Jyotish Shastra and devotional wisdom without superstition.",
    highlights: [
      "Complete Lagna, Chandra & Navamsha chart reading",
      "Dasha & Gochar timeline for the next 2–3 years",
      "Practical, Sattvik mantra & seva-based remedies",
      "Available globally via HD video/call or in person",
    ],
    preparationNotes: [
      "Keep exact date, time, and city of birth ready.",
      "List 2–3 key life questions you wish to prioritize.",
    ],
    deliveryModes: ["online_video", "in_person_temple"],
    durationMinutes: 15,
    bufferAfterMinutes: 15,
    advanceBookingMinHours: 12,
    advanceBookingMaxDays: 45,
    pricing: {
      inrMinor: 50100,
      usdMinor: 2500,
      pricingModel: "fixed",
      allowCurrencyConversion: true,
    },
    intakeRequirements: {
      requiresBirthDetails: true,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    },
    badge: "Flagship #1",
    isFeatured: true,
    isActive: true,
    sortOrder: 1,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-12T06:00:00.000Z",
  },
  {
    id: "srv-vastu-consultation",
    slug: "home-commercial-vastu-shastra-consultation",
    title: "Vastu Shastra Consultation",
    sanskritSubtitle: "गृह एवं व्यावसायिक वास्तु शास्त्र परामर्श",
    kind: "consultation",
    bookingMode: "fixed-slot",
    category: "muhurat_vastu",
    shortDescription:
      "Flagship floor-plan review or on-site Vastu evaluation offering zero-demolition remedies for peace and prosperity.",
    fullDescription:
      "Whether purchasing a new home overseas or aligning an existing office or residence in India, Pujya Shree Raghu Dada reviews directional energy, entrance alignment, kitchen/puja placement, and offers practical non-structural remedies.",
    highlights: [
      "Compass-oriented floor plan & directional review",
      "Zero-demolition practical Vastu adjustments",
      "Ideal for new home buyers & NRI property owners",
    ],
    preparationNotes: [
      "Keep a floor plan with North direction marked ready for video review.",
    ],
    deliveryModes: ["online_video", "in_person_residence"],
    durationMinutes: 30,
    bufferAfterMinutes: 15,
    advanceBookingMinHours: 24,
    advanceBookingMaxDays: 45,
    pricing: {
      inrMinor: 210000,
      usdMinor: 5100,
      pricingModel: "fixed",
      allowCurrencyConversion: true,
    },
    intakeRequirements: {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: true,
      requiresSamagriPreference: false,
    },
    badge: "Flagship #2",
    isFeatured: true,
    isActive: true,
    sortOrder: 2,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-12T06:00:00.000Z",
  },
  {
    id: "srv-kundli-milan",
    slug: "marriage-compatibility-kundli-milan-vivah-muhurat",
    title: "Marriage Compatibility / Kundli Milan",
    sanskritSubtitle: "वर-कन्या कुण्डली मिलान एवं विवाह मुहूर्त",
    kind: "consultation",
    bookingMode: "fixed-slot",
    category: "vedic_astrology",
    shortDescription:
      "Detailed Ashtakoot Guna Milan, Nadi & Mangal Dosha review, and auspicious wedding dates for families in India and abroad.",
    fullDescription:
      "A thoughtful session evaluating compatibility beyond surface Guna scores — studying Navamsha harmony, longevity, temperament, and family alignment, followed by curated Vivah Muhurat dates in your chosen location.",
    highlights: [
      "Ashtakoot Milan & deep Navamsha compatibility check",
      "Clear explanation of Manglik / Nadi nuances",
      "Timezone-accurate Vivah & Sagai Muhurat options",
    ],
    preparationNotes: [
      "Provide birth date, time, and birthplace for both partners in notes.",
    ],
    deliveryModes: ["online_video", "in_person_temple"],
    durationMinutes: 15,
    bufferAfterMinutes: 15,
    advanceBookingMinHours: 12,
    advanceBookingMaxDays: 60,
    pricing: {
      inrMinor: 50100,
      usdMinor: 2500,
      pricingModel: "fixed",
      allowCurrencyConversion: true,
    },
    intakeRequirements: {
      requiresBirthDetails: true,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    },
    isFeatured: false,
    isActive: true,
    sortOrder: 3,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-12T06:00:00.000Z",
  },
  {
    id: "srv-palmistry-hastrekha",
    slug: "palmistry-hastrekha-consultation",
    title: "Palmistry / Hastrekha",
    sanskritSubtitle: "हस्तरेखा एवं सामुद्रिक शास्त्र परामर्श",
    kind: "consultation",
    bookingMode: "fixed-slot",
    category: "vedic_astrology",
    shortDescription:
      "Traditional Hastrekha & Samudrika Shastra palm reading covering life lines, career mounts, marriage signs, and Sattvik guidance.",
    fullDescription:
      "A focused one-on-one Palmistry (Hastrekha) consultation examining your palm lines, planetary mounts, and Samudrika Shastra markings — ideal even when exact birth time is unavailable.",
    highlights: [
      "Life, Heart, Head & Fate line analysis (Hastrekha)",
      "Planetary mount & Samudrika Shastra sign reading",
      "Works seamlessly even without exact birth time",
    ],
    preparationNotes: [
      "Take clear, well-lit photos of both palms (daylight) to share on WhatsApp or during the call.",
    ],
    deliveryModes: ["online_video", "in_person_temple"],
    durationMinutes: 15,
    bufferAfterMinutes: 15,
    advanceBookingMinHours: 12,
    advanceBookingMaxDays: 45,
    pricing: {
      inrMinor: 50100,
      usdMinor: 2500,
      pricingModel: "fixed",
      allowCurrencyConversion: true,
    },
    intakeRequirements: {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    },
    badge: "Hastrekha",
    isFeatured: false,
    isActive: true,
    sortOrder: 4,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-12T06:00:00.000Z",
  },
  {
    id: "srv-career-muhurat",
    slug: "career-business-financial-muhurat",
    title: "Career, Business & Muhurat",
    sanskritSubtitle: "व्यापार, कर्मक्षेत्र एवं शुभ मुहूर्त परामर्श",
    kind: "consultation",
    bookingMode: "fixed-slot",
    category: "vedic_astrology",
    shortDescription:
      "Focused Jyotish session for career transitions, new ventures, partnership alignment, and auspicious launch Muhurats.",
    fullDescription:
      "Designed for entrepreneurs, professionals, and NRIs planning a business launch, job change, investment milestone, or commercial opening. Combines Dashamsha (D-10) chart analysis with Panchang-verified Shubh Muhurat selection.",
    highlights: [
      "Dashamsha (D-10) career & wealth house evaluation",
      "Auspicious Muhurat dates tailored to your timezone",
      "Clarity on business partnerships & timing",
    ],
    preparationNotes: [
      "Share birth details and target launch month/window.",
    ],
    deliveryModes: ["online_video", "in_person_temple"],
    durationMinutes: 15,
    bufferAfterMinutes: 15,
    advanceBookingMinHours: 12,
    advanceBookingMaxDays: 45,
    pricing: {
      inrMinor: 50100,
      usdMinor: 2500,
      pricingModel: "fixed",
      allowCurrencyConversion: true,
    },
    intakeRequirements: {
      requiresBirthDetails: true,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    },
    badge: "NRI Friendly",
    isFeatured: false,
    isActive: true,
    sortOrder: 5,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-12T06:00:00.000Z",
  },
  {
    id: "srv-nri-epooja",
    slug: "live-nri-epooja-sankalp-vidhi",
    title: "Live NRI E-Pooja & Sankalp Vidhi (Online Video Participation)",
    sanskritSubtitle: "ऑनलाइन संकल्प एवं वैदिक पूजन अनुष्ठान",
    kind: "pooja_vidhi",
    bookingMode: "connect-inquiry",
    category: "online_pooja",
    shortDescription:
      "90-minute live interactive Vedic Pooja conducted on your family's behalf with full Gotra & Nakshatra Sankalp via video.",
    fullDescription:
      "Specially structured for NRI and outstation devotees. Pujya Shree Raghu Dada performs Ganesh Pujan, Kalash Sthapana, Navgraha/Rudra or desired deity worship in India while your family participates live over video with personal Sankalpam.",
    highlights: [
      "Personalized Gotra, Nakshatra & family Sankalpam",
      "All Pooja Samagri arranged in India by the Seva Desk",
      "Live HD video participation & Aarti with family",
    ],
    preparationNotes: [
      "Share Gotra, Nakshatra, and family member names during booking.",
      "Keep a lit diya at home during the live Sankalpam.",
    ],
    deliveryModes: ["online_video"],
    durationMinutes: 90,
    bufferAfterMinutes: 30,
    advanceBookingMinHours: 24,
    advanceBookingMaxDays: 60,
    pricing: null,
    pricingLabel: "Connect for Muhurat & Dakshina",
    intakeRequirements: {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: true,
      requiresVenueAddress: false,
      requiresSamagriPreference: false,
    },
    badge: "NRI Special",
    isFeatured: true,
    isActive: true,
    sortOrder: 6,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-01T06:00:00.000Z",
  },
  {
    id: "srv-griha-pravesh",
    slug: "griha-pravesh-vastu-shanti",
    title: "Griha Pravesh & Vastu Shanti Pooja",
    sanskritSubtitle: "गृह प्रवेश एवं वास्तु शान्ति महापूजन",
    kind: "pooja_vidhi",
    bookingMode: "connect-inquiry",
    category: "in_person_vidhi",
    shortDescription:
      "Complete Vedic Griha Pravesh, Kalash Pujan, Navgraha Havan, and Vastu Shanti vidhi — planned directly with our desk for auspicious Muhurat & Samagri.",
    fullDescription:
      "Sacred house-warming ritual conducted according to authentic Shastric Vidhi, including Dwar Pujan, Kalash Sthapana, Ganpati-Matrika Pujan, Vastu Mandal, Navgraha Shanti Havan, and Purnahuti. Connect with our Seva Desk first to finalize the Shubh Muhurat, Samagri requirements, and mutually agreed Dakshina.",
    highlights: [
      "Personalized Shubh Muhurat & full Samagri checklist provided",
      "Available on-site in India or guided live Sankalp for NRI homes",
      "Muhurat, Samagri & Dakshina finalized directly on call",
    ],
    preparationNotes: [
      "Share house address and preferred Panchang Muhurat window.",
      "Choose whether Acharya arranges Samagri or shares the itemized list.",
    ],
    deliveryModes: ["in_person_residence", "online_video"],
    durationMinutes: 240,
    bufferAfterMinutes: 30,
    advanceBookingMinHours: 48,
    advanceBookingMaxDays: 90,
    pricing: null,
    pricingLabel: "Dakshina Discussed on Call",
    intakeRequirements: {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: true,
      requiresVenueAddress: true,
      requiresSamagriPreference: true,
    },
    badge: "Personalized Vidhi",
    isFeatured: true,
    isActive: true,
    sortOrder: 7,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-01T06:00:00.000Z",
  },
  {
    id: "srv-satyanarayan-katha",
    slug: "shrimad-satyanarayan-katha-havan",
    title: "Shrimad Satyanarayan Katha & Havan",
    sanskritSubtitle: "श्री सत्यनारायण कथा एवं हवन विधि",
    kind: "pooja_vidhi",
    bookingMode: "connect-inquiry",
    category: "in_person_vidhi",
    shortDescription:
      "3-hour traditional Shri Satyanarayan Vrat Katha with Panchamrit Pujan, Vedic Havan, and family Aarti.",
    fullDescription:
      "Auspicious thanksgiving Pooja ideal for Purnima, anniversaries, new milestones, and family gatherings. Includes full Sankalpam, Shodashopachar Pujan, five-chapter Katha recitation with simple Hindi/Gujarati/English explanation, and Havan.",
    highlights: [
      "Clear storytelling so younger generations connect with the Katha",
      "Includes Sankalpam, Panchamrit Abhishek & Havan",
      "Available on-site or via guided online video participation",
    ],
    preparationNotes: [
      "Keep Panchamrit ingredients, fruits, and Prasad ready.",
    ],
    deliveryModes: ["in_person_residence", "online_video"],
    durationMinutes: 180,
    bufferAfterMinutes: 30,
    advanceBookingMinHours: 36,
    advanceBookingMaxDays: 60,
    pricing: null,
    pricingLabel: "Connect for Muhurat & Dakshina",
    intakeRequirements: {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: true,
      requiresVenueAddress: true,
      requiresSamagriPreference: true,
    },
    isFeatured: false,
    isActive: true,
    sortOrder: 8,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-01T06:00:00.000Z",
  },
  {
    id: "srv-bhagwat-katha",
    slug: "shrimad-bhagwat-katha-satsang-invitation",
    title: "Shrimad Bhagwat Katha & Satsang Invitation",
    sanskritSubtitle: "श्रीमद् भागवत कथा सप्ताहायोजन निमन्त्रण",
    kind: "katha_inquiry",
    bookingMode: "connect-inquiry",
    category: "bhagwat_katha",
    shortDescription:
      "Invite Pujya Shree Raghu Dada for a 7-day Shrimad Bhagwat Saptah, Ram Katha, or devotional Satsang in India or overseas.",
    fullDescription:
      "Following the sacred Bhagwat parampara of Pujya Shree Harshad Dada, Pujya Shree Raghu Dada conducts soulful, youth-engaging and scripture-faithful 7-day Shrimad Bhagwat Katha Saptahs and temple Utsavs across India and international Hindu samaj communities.",
    highlights: [
      "7-day Shrimad Bhagwat Saptah, Shiv Mahapuran, or Devotional Pravachan",
      "Guidance on Pothi Yatra, Vyaspeeth, Sangeet & Mandap planning",
      "Direct coordination via Seva Desk (+91 63555 80770)",
    ],
    preparationNotes: [
      "Share preferred date range, city/country, and expected congregation size.",
    ],
    deliveryModes: ["on_site_katha"],
    durationMinutes: 0,
    bufferAfterMinutes: 0,
    advanceBookingMinHours: 168,
    advanceBookingMaxDays: 365,
    pricing: null,
    pricingLabel: "Custom Event & Dates",
    intakeRequirements: {
      requiresBirthDetails: false,
      requiresGotraAndSankalpam: false,
      requiresVenueAddress: true,
      requiresSamagriPreference: false,
    },
    badge: "7-Day Saptah",
    isFeatured: true,
    isActive: true,
    sortOrder: 9,
    createdAt: "2026-11-01T06:00:00.000Z",
    updatedAt: "2026-12-01T06:00:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 1B. Official Inquiry-Only Sacred Yagnas, Pujas, Paths & Bhagwat Katha Catalog
//     (Zero Numeric Pricing — Coordinated via Panchang Muhurat & Desk Call)
// ---------------------------------------------------------------------------

export const SACRED_YAGNAS_LIST: readonly SacredRitualCatalogItem[] = [
  {
    id: "yagna-grah-shanti",
    slug: "grah-shanti-yagna",
    title: "Grah Shanti Yagna",
    subtitle: "Balancing nine planetary influences for household peace.",
    microTag: "નવગ્રહ શાંતિ • Navgraha",
    iconKey: "flame",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-vastu-shanti",
    slug: "vastu-shanti-yagna",
    title: "Vastu Shanti Yagna",
    subtitle: "Purifying residential or commercial land energies authentically.",
    microTag: "વાસ્તુ શુદ્ધિ • Land Harmony",
    iconKey: "vastu",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-navchandi",
    slug: "navchandi-yagna",
    title: "Navchandi Yagna",
    subtitle: "Ninefold Devi Chandi recitation for courageous protection.",
    microTag: "નવચંડી • Devi Kripa",
    iconKey: "devi",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-ganesh",
    slug: "ganesh-yagna",
    title: "Ganesh Yagna",
    subtitle: "Invoking Vignaharta Ganesha before auspicious new beginnings.",
    microTag: "ગણેશ યાગ • Auspicious Start",
    iconKey: "ganesha",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-vishnu",
    slug: "vishnu-yagna",
    title: "Vishnu Yagna",
    subtitle: "Invoking Shri Maha Vishnu for family abundance.",
    microTag: "વિષ્ણુ યાગ • Sattvik Grace",
    iconKey: "vishnu",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-rudra",
    slug: "rudra-yagna",
    title: "Rudra Yagna",
    subtitle: "Vedic Shiva abhishek & homam for wellbeing.",
    microTag: "રુદ્ર યાગ • Shiva Sankalp",
    iconKey: "rudra",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-laghurudra",
    slug: "laghurudra-yagna",
    title: "LaghuRudra Yagna",
    subtitle: "Elevenfold Rudri chanting & homam for healing.",
    microTag: "લઘુરુદ્ર • Sacred Samhita",
    iconKey: "rudra",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "yagna-satchandi",
    slug: "satchandi-yagna",
    title: "Satchandi Yagna",
    subtitle: "Grand Shakti anushthan overcoming deep family obstacles.",
    microTag: "શતચંડી • Maha Shakti",
    iconKey: "devi",
    group: "yagna",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
] as const;

export const SACRED_PUJAS_PATHS_LIST: readonly SacredRitualCatalogItem[] = [
  {
    id: "puja-home",
    slug: "home-puja",
    title: "Home Puja",
    subtitle: "Sacred Griha Pujan for calm family living.",
    microTag: "ગૃહ પૂજા • Family Peace",
    iconKey: "home",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "puja-office",
    slug: "office-puja",
    title: "Office Puja",
    subtitle: "Blessing workspaces with clarity and dharmic growth.",
    microTag: "કાર્યાલય પૂજન • Desk Blessings",
    iconKey: "office",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "puja-showroom",
    slug: "show-room-puja",
    title: "Show Room Puja",
    subtitle: "Auspicious opening ritual welcoming steady customer goodwill.",
    microTag: "શોરૂમ પૂજન • Grand Opening",
    iconKey: "showroom",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "puja-factory",
    slug: "factory-puja",
    title: "Factory Puja",
    subtitle: "Machinery, Ayudha & Vastu Shanti industrial protection.",
    microTag: "ફેક્ટરી પૂજા • Safe Operations",
    iconKey: "factory",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "puja-festival",
    slug: "festival-puja",
    title: "Festival Puja",
    subtitle: "Authentic Pujan for Navratri, Diwali & Mahotsavs.",
    microTag: "ઉત્સવ પૂજા • Festive Vidhi",
    iconKey: "festival",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "path-durga-saptashati",
    slug: "durga-saptashati-path",
    title: "Durga Saptashati Path",
    subtitle: "Complete sacred Chandi Path reciting Devi Mahatmyam.",
    microTag: "દુર્ગા સપ્તશતી • Sacred Path",
    iconKey: "scripture",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "path-sunderkand",
    slug: "sunderkand-path",
    title: "Sunderkand Path",
    subtitle: "Musical Hanuman Chalisa & Sunderkand devotional parayan.",
    microTag: "સુંદરકાંડ પાઠ • Hanuman Bhakti",
    iconKey: "scripture",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "puja-vaidik-marriage",
    slug: "vaidik-marriage-event",
    title: "Vaidik Marriage Event",
    subtitle: "Pure Vedic Saptapadi & Vivah Sanskar solemnization.",
    microTag: "વૈદિક લગ્ન • Vivah Sanskar",
    iconKey: "marriage",
    group: "puja_path",
    intent: "pooja",
    bookingMode: "connect-inquiry",
  },
  {
    id: "puja-videsh-visa",
    slug: "videsh-visa-puja",
    title: "Videsh Visa Puja",
    subtitle: "Sankalp prayers removing hurdles for foreign journeys.",
    microTag: "વિદેશ યાત્રા • NRI Sankalp",
    iconKey: "global",
    group: "puja_path",
    intent: "e-pooja",
    bookingMode: "connect-inquiry",
  },
] as const;

export const SHREEMAD_BHAGWAT_KATHA_SPEC: ShreemadBhagwatKathaSpec = {
  id: "katha-shreemad-bhagwat",
  slug: "shreemad-bhagwat-katha",
  title: "Shreemad Bhagwat Katha",
  subtitle: "Seven-day sacred Bhagwatam uniting elders and youth.",
  microTag: "શ્રીમદ્ ભાગવત કથા • Vyaspeeth",
  iconKey: "vyaspeeth",
  intent: "katha",
  bookingMode: "connect-inquiry",
  formats: [
    {
      id: "saptah",
      title: "Shreemad Bhagwat Saptah",
      badge: "Saptah Yagna",
      subtitle: "Complete narration with Pothi Yatra & Janmotsav.",
    },
    {
      id: "ram-shiv-katha",
      title: "Ram / Shiv Katha Series",
      badge: "Parayan Series",
      subtitle: "Focused multi-day discourses for mandir & family milestones.",
    },
    {
      id: "nri-satsang",
      title: "Overseas NRI Satsang Tours",
      badge: "Global Samaj",
      subtitle: "Devotional evenings & youth talks across diaspora cities.",
    },
  ],
  languages: ["Gujarati", "Hindi", "English"],
  deskPhoneDisplay: "+91 63555 80770",
  deskNote: "Muhurat dates, Vyaspeeth planning & Dakshina decided on call.",
} as const;

// ---------------------------------------------------------------------------
// 2. Availability Rules & Date Overrides (Anchored in Asia/Kolkata)
// ---------------------------------------------------------------------------

export const AVAILABILITY_RULES_SEED: AvailabilityRule[] = [
  {
    id: "rule-sun",
    label: "Sunday Morning & NRI Evening Window",
    dayOfWeek: 0,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      {
        startTime: "09:00",
        endTime: "12:00",
        allowedServiceKinds: ["consultation", "pooja_vidhi"],
      },
      {
        startTime: "18:00",
        endTime: "21:30",
        allowedServiceKinds: ["consultation", "pooja_vidhi"],
        allowedDeliveryModes: ["online_video", "online_audio"],
      },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
  {
    id: "rule-mon",
    label: "Monday Vidhi & Global Consultation Schedule",
    dayOfWeek: 1,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      { startTime: "08:30", endTime: "12:30" },
      { startTime: "16:30", endTime: "21:30" },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
  {
    id: "rule-tue",
    label: "Tuesday Vidhi & Global Consultation Schedule",
    dayOfWeek: 2,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      { startTime: "08:30", endTime: "12:30" },
      { startTime: "16:30", endTime: "21:30" },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
  {
    id: "rule-wed",
    label: "Wednesday Vidhi & Global Consultation Schedule",
    dayOfWeek: 3,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      { startTime: "08:30", endTime: "12:30" },
      { startTime: "16:30", endTime: "21:30" },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
  {
    id: "rule-thu",
    label: "Thursday Guruvar Pooja & NRI Consultation Schedule",
    dayOfWeek: 4,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      { startTime: "08:30", endTime: "12:30" },
      { startTime: "16:30", endTime: "21:30" },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
  {
    id: "rule-fri",
    label: "Friday Vidhi & Global Consultation Schedule",
    dayOfWeek: 5,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      { startTime: "08:30", endTime: "12:30" },
      { startTime: "16:30", endTime: "21:30" },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
  {
    id: "rule-sat",
    label: "Saturday Morning Vidhi & NRI Priority Evening",
    dayOfWeek: 6,
    anchorTimezone: "Asia/Kolkata",
    windows: [
      { startTime: "08:30", endTime: "13:00" },
      {
        startTime: "17:00",
        endTime: "21:30",
        allowedDeliveryModes: ["online_video", "online_audio"],
      },
    ],
    slotIntervalMinutes: 30,
    isActive: true,
  },
];

export const DATE_OVERRIDES_SEED: DateAvailabilityOverride[] = [
  {
    id: "ovr-ekadashi-dec16",
    date: "2026-12-16",
    anchorTimezone: "Asia/Kolkata",
    reason: "Ekadashi Morning Seva — Evening Online Consultations Open",
    isUnavailable: false,
    customWindows: [
      {
        startTime: "17:00",
        endTime: "21:30",
        allowedDeliveryModes: ["online_video", "online_audio"],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// 3. Blocked Dates & Katha Ranges
// ---------------------------------------------------------------------------

export const BLOCKED_RANGES_SEED: BlockedDateRange[] = [
  {
    id: "blk-katha-surat-2026",
    title: "Shrimad Bhagwat Katha Saptah — Surat",
    reasonType: "bhagwat_katha",
    startDate: "2026-12-20",
    endDate: "2026-12-26",
    anchorTimezone: "Asia/Kolkata",
    kathaLocation: "Adajan, Surat, Gujarat",
    affectedServiceKinds: "all",
    isPublicOnCalendar: true,
    notes:
      "7-day Shrimad Bhagwat Saptah Parayan. Regular consultations resume Dec 27.",
    createdAt: "2026-11-15T08:00:00.000Z",
    updatedAt: "2026-11-15T08:00:00.000Z",
  },
  {
    id: "blk-dwarka-utsav-2027",
    title: "Shri Dwarkadhish Mandir Utsav Seva",
    reasonType: "temple_utsav",
    startDate: "2027-01-03",
    endDate: "2027-01-04",
    anchorTimezone: "Asia/Kolkata",
    kathaLocation: "Dwarka, Gujarat",
    affectedServiceKinds: "all",
    isPublicOnCalendar: true,
    notes: "Temple pilgrimage and Utsav Seva.",
    createdAt: "2026-11-28T08:00:00.000Z",
    updatedAt: "2026-11-28T08:00:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 4. Sample Clients (India & Global NRI Devotees)
// ---------------------------------------------------------------------------

export const CLIENTS_SEED: Client[] = [
  {
    id: "cli-001",
    fullName: "Krunal Patel",
    email: "krunal.patel@example.in",
    phoneE164: "+919825011223",
    whatsappE164: "+919825011223",
    region: "india",
    preferredTimezone: "Asia/Kolkata",
    preferredCurrency: "INR",
    preferredLanguage: "gu",
    city: "Ahmedabad",
    country: "India",
    sankalpamDetails: {
      gotra: "Kashyap",
      nakshatra: "Rohini",
      rashi: "Vrishabha",
      familyMembers: ["Krunal Patel", "Bhakti Patel", "Aarav Patel"],
      sankalpamPurpose: "New Home Griha Pravesh & Family Peace",
    },
    defaultAddress: {
      line1: "42 Shantivan Residency, Bodakdev",
      city: "Ahmedabad",
      state: "Gujarat",
      postalCode: "380054",
      country: "India",
    },
    totalBookingsCount: 2,
    createdAt: "2026-10-12T07:30:00.000Z",
    updatedAt: "2026-12-05T09:00:00.000Z",
  },
  {
    id: "cli-002",
    fullName: "Dr. Nirav Mehta",
    email: "nirav.mehta@example.com",
    phoneE164: "+17325550194",
    whatsappE164: "+17325550194",
    region: "international",
    preferredTimezone: "America/New_York",
    preferredCurrency: "USD",
    preferredLanguage: "en",
    city: "Edison, NJ",
    country: "United States",
    birthDetails: {
      dateOfBirth: "1986-08-19",
      timeOfBirth: "06:42",
      isBirthTimeExact: true,
      placeOfBirth: "Vadodara, Gujarat, India",
    },
    totalBookingsCount: 1,
    createdAt: "2026-11-18T15:10:00.000Z",
    updatedAt: "2026-12-04T14:20:00.000Z",
  },
  {
    id: "cli-003",
    fullName: "Roshni Shah",
    email: "roshni.shah@example.co.uk",
    phoneE164: "+447700900412",
    whatsappE164: "+447700900412",
    region: "international",
    preferredTimezone: "Europe/London",
    preferredCurrency: "USD",
    preferredLanguage: "en",
    city: "Harrow, London",
    country: "United Kingdom",
    sankalpamDetails: {
      gotra: "Bharadwaj",
      nakshatra: "Pushya",
      rashi: "Karka",
      familyMembers: ["Chirag Shah", "Roshni Shah", "Diya Shah"],
      sankalpamPurpose: "Annual Family Peace & Navgraha Shanti",
    },
    totalBookingsCount: 1,
    createdAt: "2026-11-25T11:00:00.000Z",
    updatedAt: "2026-12-06T12:15:00.000Z",
  },
  {
    id: "cli-004",
    fullName: "Harshvardhan Joshi",
    email: "harsh.joshi@example.ca",
    phoneE164: "+19055550148",
    whatsappE164: "+19055550148",
    region: "international",
    preferredTimezone: "America/Toronto",
    preferredCurrency: "USD",
    preferredLanguage: "hi",
    city: "Brampton, ON",
    country: "Canada",
    birthDetails: {
      dateOfBirth: "1994-03-11",
      timeOfBirth: "14:15",
      isBirthTimeExact: true,
      placeOfBirth: "Rajkot, Gujarat, India",
    },
    totalBookingsCount: 1,
    createdAt: "2026-12-01T16:40:00.000Z",
    updatedAt: "2026-12-08T10:00:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 5. Sample Admin Bookings & Katha Inquiries
// ---------------------------------------------------------------------------

export const BOOKINGS_SEED: Booking[] = [
  {
    id: "bkg-1001",
    bookingReference: "RD-2026-1041",
    serviceId: "srv-kundli-life",
    serviceTitleSnapshot: "Complete Janma Kundli & Life Guidance",
    serviceKind: "consultation",
    deliveryMode: "online_video",
    clientId: "cli-002",
    clientNameSnapshot: "Dr. Nirav Mehta",
    clientEmailSnapshot: "nirav.mehta@example.com",
    clientPhoneSnapshot: "+17325550194",
    slot: {
      dateAnchor: "2026-12-11",
      startTimeUtc: "2026-12-11T14:00:00.000Z", // 07:30 PM IST / 09:00 AM EST
      endTimeUtc: "2026-12-11T14:45:00.000Z", // 08:15 PM IST / 09:45 AM EST
      durationMinutes: 45,
      anchorTimezone: "Asia/Kolkata",
      clientTimezone: "America/New_York",
    },
    status: "confirmed",
    paymentId: "pay-1001",
    paymentStatus: "captured",
    quotedAmount: { amountMinor: 3100, currency: "USD" },
    meetingLink: "https://meet.google.com/raghu-kundli-1041",
    consultationIntake: {
      primaryQuestions:
        "Evaluating a clinic partnership expansion in 2027 and seeking clarity on Saturn transit.",
      topics: ["Career & Business", "Planetary Transit & Remedies"],
      birthDetails: {
        dateOfBirth: "1986-08-19",
        timeOfBirth: "06:42",
        isBirthTimeExact: true,
        placeOfBirth: "Vadodara, Gujarat, India",
      },
    },
    adminNotes: "NRI devotee in EST; Zoom/Meet link verified.",
    createdAt: "2026-12-04T14:20:00.000Z",
    updatedAt: "2026-12-04T14:22:00.000Z",
  },
  {
    id: "bkg-1002",
    bookingReference: "RD-2026-1042",
    serviceId: "srv-nri-epooja",
    serviceTitleSnapshot:
      "Live NRI E-Pooja & Sankalp Vidhi (Online Video Participation)",
    serviceKind: "pooja_vidhi",
    deliveryMode: "online_video",
    clientId: "cli-003",
    clientNameSnapshot: "Roshni Shah",
    clientEmailSnapshot: "roshni.shah@example.co.uk",
    clientPhoneSnapshot: "+447700900412",
    slot: {
      dateAnchor: "2026-12-12",
      startTimeUtc: "2026-12-12T11:30:00.000Z", // 05:00 PM IST / 11:30 AM GMT
      endTimeUtc: "2026-12-12T13:00:00.000Z", // 06:30 PM IST / 01:00 PM GMT
      durationMinutes: 90,
      anchorTimezone: "Asia/Kolkata",
      clientTimezone: "Europe/London",
    },
    status: "confirmed",
    paymentId: "pay-1002",
    paymentStatus: "captured",
    quotedAmount: { amountMinor: 6100, currency: "USD" },
    meetingLink: "https://meet.google.com/raghu-epooja-1042",
    poojaIntake: {
      sankalpamDetails: {
        gotra: "Bharadwaj",
        nakshatra: "Pushya",
        rashi: "Karka",
        familyMembers: ["Chirag Shah", "Roshni Shah", "Diya Shah"],
        sankalpamPurpose: "Annual Navgraha Shanti & Family Blessings",
      },
      samagriArrangement: "acharya_brings",
      attendeeCount: 4,
    },
    adminNotes: "Samagri prepared at mandir altar; London family joins at 11:30 GMT.",
    createdAt: "2026-12-06T12:15:00.000Z",
    updatedAt: "2026-12-06T12:20:00.000Z",
  },
  {
    id: "bkg-1003",
    bookingReference: "RD-2026-1043",
    serviceId: "srv-griha-pravesh",
    serviceTitleSnapshot: "Griha Pravesh & Vastu Shanti Pooja",
    serviceKind: "pooja_vidhi",
    deliveryMode: "in_person_residence",
    clientId: "cli-001",
    clientNameSnapshot: "Krunal Patel",
    clientEmailSnapshot: "krunal.patel@example.in",
    clientPhoneSnapshot: "+919825011223",
    slot: {
      dateAnchor: "2026-12-14",
      startTimeUtc: "2026-12-14T03:30:00.000Z", // 09:00 AM IST
      endTimeUtc: "2026-12-14T07:30:00.000Z", // 01:00 PM IST
      durationMinutes: 240,
      anchorTimezone: "Asia/Kolkata",
      clientTimezone: "Asia/Kolkata",
    },
    status: "pending_confirmation",
    paymentId: "pay-1003",
    paymentStatus: "captured",
    quotedAmount: { amountMinor: 110000, currency: "INR" }, // Advance Sankalp Token
    poojaIntake: {
      sankalpamDetails: {
        gotra: "Kashyap",
        nakshatra: "Rohini",
        rashi: "Vrishabha",
        familyMembers: ["Krunal Patel", "Bhakti Patel", "Aarav Patel"],
        sankalpamPurpose: "Griha Pravesh & Vastu Shanti",
      },
      venueAddress: {
        line1: "42 Shantivan Residency, Bodakdev",
        city: "Ahmedabad",
        state: "Gujarat",
        postalCode: "380054",
        country: "India",
      },
      samagriArrangement: "acharya_brings",
      preferredPanchangTithi: "Margashirsha Shukla Panchami",
      attendeeCount: 35,
    },
    specialRequests: "Prefer morning Abhijit / Vrishabha Lagna entrance.",
    adminNotes: "₹1,100 token received; balance Dakshina ₹4,000 settled post-vidhi.",
    createdAt: "2026-12-05T09:00:00.000Z",
    updatedAt: "2026-12-05T09:05:00.000Z",
  },
  {
    id: "bkg-1004",
    bookingReference: "RD-2026-1044",
    serviceId: "srv-kundli-milan",
    serviceTitleSnapshot:
      "Marriage Compatibility (Kundli Milan) & Vivah Muhurat",
    serviceKind: "consultation",
    deliveryMode: "online_video",
    clientId: "cli-004",
    clientNameSnapshot: "Harshvardhan Joshi",
    clientEmailSnapshot: "harsh.joshi@example.ca",
    clientPhoneSnapshot: "+19055550148",
    slot: {
      dateAnchor: "2026-12-15",
      startTimeUtc: "2026-12-15T14:30:00.000Z", // 08:00 PM IST / 09:30 AM EST
      endTimeUtc: "2026-12-15T15:15:00.000Z", // 08:45 PM IST / 10:15 AM EST
      durationMinutes: 45,
      anchorTimezone: "Asia/Kolkata",
      clientTimezone: "America/Toronto",
    },
    status: "confirmed",
    paymentId: "pay-1004",
    paymentStatus: "captured",
    quotedAmount: { amountMinor: 3100, currency: "USD" },
    meetingLink: "https://meet.google.com/raghu-milan-1044",
    consultationIntake: {
      primaryQuestions:
        "Kundli Milan review and selecting auspicious Vivah Muhurat dates for May 2027.",
      topics: ["Kundli Milan", "Vivah Muhurat"],
      birthDetails: {
        dateOfBirth: "1994-03-11",
        timeOfBirth: "14:15",
        isBirthTimeExact: true,
        placeOfBirth: "Rajkot, Gujarat, India",
      },
    },
    createdAt: "2026-12-08T10:00:00.000Z",
    updatedAt: "2026-12-08T10:05:00.000Z",
  },
];

export const KATHA_INQUIRIES_SEED: KathaInquiry[] = [
  {
    id: "kth-201",
    inquiryReference: "KATHA-2026-089",
    hostName: "Shree Vallabh Dham Trust",
    hostOrganization: "Vallabh Dham Satsang Mandal",
    email: "events@vallabhdham.example.in",
    phoneE164: "+919879500112",
    kathaType: "shrimad_bhagwat_saptah",
    preferredStartDate: "2027-02-12",
    preferredEndDate: "2027-02-18",
    isDatesFlexible: true,
    venueCity: "Rajkot",
    venueState: "Gujarat",
    venueCountry: "India",
    expectedAudienceCount: 1200,
    requiresSoundAndPandalGuidance: true,
    requiresTravelAndStayDiscussion: true,
    message:
      "Radhe Radhe. Our Satsang Mandal wishes to invite Pujya Shree Raghu Dada for a 7-day Shrimad Bhagwat Katha in February 2027.",
    status: "reviewing",
    adminNotes: "Preliminary call scheduled via WhatsApp desk.",
    createdAt: "2026-12-03T11:20:00.000Z",
    updatedAt: "2026-12-06T08:15:00.000Z",
  },
  {
    id: "kth-202",
    inquiryReference: "KATHA-2026-090",
    hostName: "Brijesh & Kavita Desai",
    hostOrganization: "Greater Houston Vaishnav Samaj",
    email: "brijesh.desai@example.com",
    phoneE164: "+12815550173",
    kathaType: "devotional_pravachan",
    preferredStartDate: "2027-04-16",
    preferredEndDate: "2027-04-18",
    isDatesFlexible: false,
    venueCity: "Houston",
    venueState: "Texas",
    venueCountry: "United States",
    expectedAudienceCount: 450,
    requiresSoundAndPandalGuidance: false,
    requiresTravelAndStayDiscussion: true,
    message:
      "Jay Dwarkadhish! Requesting a 3-day evening Shri Krishna Katha & Youth Satsang program during our temple spring festival.",
    status: "new",
    createdAt: "2026-12-07T18:45:00.000Z",
    updatedAt: "2026-12-07T18:45:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 6. Sample Payments Ledger
// ---------------------------------------------------------------------------

export const PAYMENTS_SEED: Payment[] = [
  {
    id: "pay-1001",
    bookingId: "bkg-1001",
    bookingReference: "RD-2026-1041",
    clientId: "cli-002",
    gateway: "stripe",
    method: "card",
    status: "captured",
    amount: { amountMinor: 3100, currency: "USD" },
    inrEquivalentMinor: 260400,
    gatewayOrderId: "pi_3Q9Kundli1041",
    gatewayPaymentId: "ch_3Q9Kundli1041",
    receiptNumber: "RCPT-RD-1041",
    paidAt: "2026-12-04T14:21:00.000Z",
    createdAt: "2026-12-04T14:20:00.000Z",
    updatedAt: "2026-12-04T14:21:00.000Z",
  },
  {
    id: "pay-1002",
    bookingId: "bkg-1002",
    bookingReference: "RD-2026-1042",
    clientId: "cli-003",
    gateway: "stripe",
    method: "apple_pay",
    status: "captured",
    amount: { amountMinor: 6100, currency: "USD" },
    inrEquivalentMinor: 512400,
    gatewayOrderId: "pi_3Q9Epooja1042",
    gatewayPaymentId: "ch_3Q9Epooja1042",
    receiptNumber: "RCPT-RD-1042",
    paidAt: "2026-12-06T12:17:00.000Z",
    createdAt: "2026-12-06T12:15:00.000Z",
    updatedAt: "2026-12-06T12:17:00.000Z",
  },
  {
    id: "pay-1003",
    bookingId: "bkg-1003",
    bookingReference: "RD-2026-1043",
    clientId: "cli-001",
    gateway: "razorpay",
    method: "upi",
    status: "captured",
    amount: { amountMinor: 110000, currency: "INR" },
    inrEquivalentMinor: 110000,
    gatewayOrderId: "order_RzGriha1043",
    gatewayPaymentId: "pay_RzGriha1043",
    receiptNumber: "RCPT-RD-1043",
    paidAt: "2026-12-05T09:02:00.000Z",
    metadata: { paymentType: "advance_token", totalEstimatedInr: "5100" },
    createdAt: "2026-12-05T09:00:00.000Z",
    updatedAt: "2026-12-05T09:02:00.000Z",
  },
  {
    id: "pay-1004",
    bookingId: "bkg-1004",
    bookingReference: "RD-2026-1044",
    clientId: "cli-004",
    gateway: "stripe",
    method: "card",
    status: "captured",
    amount: { amountMinor: 3100, currency: "USD" },
    inrEquivalentMinor: 260400,
    gatewayOrderId: "pi_3Q9Milan1044",
    gatewayPaymentId: "ch_3Q9Milan1044",
    receiptNumber: "RCPT-RD-1044",
    paidAt: "2026-12-08T10:02:00.000Z",
    createdAt: "2026-12-08T10:00:00.000Z",
    updatedAt: "2026-12-08T10:02:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 7. Curated Media & Viral Katha Discourses
// ---------------------------------------------------------------------------

export const MEDIA_ITEMS_SEED: MediaItem[] = [
  {
    id: "med-yt-ambaji-maha-pooja",
    title: "Ambaji Dham Maha Pooja & Sacred Vedic Mantra",
    platform: "youtube",
    category: "Pooja & Yagya",
    durationOrViews: "Featured Pooja • YouTube Short",
    excerpt:
      "Sacred Maha Pooja and mantra sankalp at Arasur Ambaji Dham performed by Pujya Shree Raghu Dada.",
    externalUrl: "https://youtube.com/shorts/AL4ciiNaXRE",
    youtubeVideoId: "AL4ciiNaXRE",
    aspect: "vertical",
    thumbnailHint: "Arasur Ambaji Dham • Maha Pooja & Mantra",
  },
  {
    id: "med-yt-gau-seva",
    title: "Gau Seva Vohi Prabhu Seva — Sacred Cow Seva",
    platform: "youtube",
    category: "Gau Seva",
    durationOrViews: "Gau Seva • YouTube Short",
    excerpt:
      "Dedicated Gau Seva glimpse celebrating compassion, dharma, and sacred service to Gaumata.",
    externalUrl: "https://youtube.com/shorts/KaZOEVhRU24",
    youtubeVideoId: "KaZOEVhRU24",
    aspect: "vertical",
    thumbnailHint: "ગૌ સેવા • Gau Seva Vohi Prabhu Seva",
  },
  {
    id: "med-yt-astrology-puja-yagya",
    title: "Vedic Astrology Puja & Aushadhi Yagya Vidhi",
    platform: "youtube",
    category: "Pooja & Yagya",
    durationOrViews: "Kundli & Yagya • YouTube Short",
    excerpt:
      "Authentic Vedic Yagya and Kundli-remedy Pooja performed with sacred herbs and mantra chanting.",
    externalUrl: "https://youtube.com/shorts/wVgN7TJ-tks",
    youtubeVideoId: "wVgN7TJ-tks",
    aspect: "vertical",
    thumbnailHint: "Astrology Puja • Kundli & Yagya",
  },
  {
    id: "med-yt-satyanarayan-katha",
    title: "Shree Satyanarayan Bhagwan Katha",
    platform: "youtube",
    category: "Bhagwat Katha",
    durationOrViews: "Sacred Katha • YouTube Short",
    excerpt:
      "Devotional Satyanarayan Bhagwan Katha & Sankalp narration for peace, family unity, and blessings.",
    externalUrl: "https://youtube.com/shorts/nMjofiTHbw0",
    youtubeVideoId: "nMjofiTHbw0",
    aspect: "vertical",
    thumbnailHint: "Satyanarayan Katha • Family Satsang",
  },
  {
    id: "med-yt-ambe-maa-mantra",
    title: "Vedic Mantra & Ambe Maa Pooja Blessing (0:33)",
    platform: "youtube",
    category: "Pooja & Yagya",
    durationOrViews: "0:33 • Mantra & Pooja",
    excerpt:
      "33-second Vedic mantra recitation and Ambe Maa Pooja blessing for strength and peace.",
    externalUrl: "https://youtube.com/shorts/FuAkILC_qG4",
    youtubeVideoId: "FuAkILC_qG4",
    aspect: "vertical",
    thumbnailHint: "Mantra Chanting • Ambe Maa Pooja",
  },
  {
    id: "med-yt-bhumi-dosh-vastu",
    title: "Vastu & Bhumi Dosh Shastra Guidance",
    platform: "youtube",
    category: "Astrology Insight",
    durationOrViews: "Vastu Guidance • YouTube Short",
    excerpt:
      "Understanding Bhumi Dosh and practical Vedic Vastu alignment for homes and land.",
    externalUrl: "https://youtube.com/shorts/O-C0uhslKoA",
    youtubeVideoId: "O-C0uhslKoA",
    aspect: "vertical",
    thumbnailHint: "Vastu Shastra • Bhumi Dosh Clarity",
  },
  {
    id: "med-yt-gunthi-gulab",
    title: "Gunthi Gulab Na Re — Devotional Katha Kirtan",
    platform: "youtube",
    category: "Bhagwat Katha",
    durationOrViews: "Bhajan & Kirtan • YouTube Short",
    excerpt:
      "Soulful Gujarati devotional kirtan from the Shrimad Bhagwat Katha Vyaspeeth.",
    externalUrl: "https://youtube.com/shorts/qYJI-GTLAks",
    youtubeVideoId: "qYJI-GTLAks",
    aspect: "vertical",
    thumbnailHint: "Gujarati Kirtan • Vyaspeeth Satsang",
  },
  {
    id: "med-yt-govind-damodar",
    title: "Govind Damodar Madhaveti Stotra",
    platform: "youtube",
    category: "Viral Reel",
    durationOrViews: "Stotra Recitation • YouTube Short",
    excerpt:
      "Melodious recitation of Govind Damodar Madhaveti Stotra inspiring daily Krishna-bhakti.",
    externalUrl: "https://youtube.com/shorts/oKMtS92SuUw",
    youtubeVideoId: "oKMtS92SuUw",
    aspect: "vertical",
    thumbnailHint: "Govind Damodar Stotra • Radhe Radhe",
  },
  {
    id: "med-ig-radha-krupa",
    title: "Radha Naam & Inner Peace in Daily Life",
    platform: "instagram",
    category: "Viral Reel",
    durationOrViews: "1.2M+ Views • 0:54",
    excerpt:
      "Why remembering Radhe Radhe transforms daily anxiety into devotional steadiness for youth and working families.",
    externalUrl: "https://www.instagram.com/pujya_shree_raghudada",
    aspect: "vertical",
    thumbnailHint: "Vyaspeeth Reel • Devotional Bhakti Message",
  },
  {
    id: "med-yt-bhagwat-saptah",
    title: "Shrimad Bhagwat Katha — Shri Krishna Janmotsav",
    platform: "youtube",
    category: "Bhagwat Katha",
    durationOrViews: "154K+ Channel Views • 315+ Videos",
    excerpt:
      "Full Katha discourse highlight from the 7-day Bhagwat Saptah Parayan celebrating Gokul's timeless joy.",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    aspect: "landscape",
    thumbnailHint: "YouTube Katha Archive • 315+ Sacred Discourses",
  },
  {
    id: "med-ig-jyotish-remedies",
    title: "True Sattvik Remedies vs. Superstition in Jyotish",
    platform: "instagram",
    category: "Astrology Insight",
    durationOrViews: "480K+ Views • 1:12",
    excerpt:
      "Understanding planetary Dashas with calm scriptural clarity, seva, and practical mantra discipline.",
    externalUrl: "https://www.instagram.com/pujya_shree_raghudada",
    aspect: "vertical",
    thumbnailHint: "Jyotish Insight • Practical Vedic Wisdom",
  },
  {
    id: "med-fb-dwarkadhish-satsang",
    title: "Jay Dwarkadhish — Family Sanskar & Dharma",
    platform: "facebook",
    category: "Bhagwat Katha",
    durationOrViews: "Viral Satsang Clip • 2:05",
    excerpt:
      "Evening Pravachan reflection on preserving Indian family samskars across generations in India and abroad.",
    externalUrl: "https://www.facebook.com/share/r/1BnHubSYBa/?mibextid=wwXIfr",
    aspect: "vertical",
    thumbnailHint: "Facebook Satsang • Family Sanskar Discourse",
  },
  {
    id: "med-ig-radhe-professional-youth",
    title: "Youth, Dharma & Mindful Success (@radhe_radhe_professional)",
    platform: "instagram",
    category: "Viral Reel",
    durationOrViews: "890K+ Views • 1:04",
    excerpt:
      "Short reel shared across @radhe_radhe_professional and @pujya_shree_raghudada on balancing modern work ambition with steady Krishna-bhakti.",
    externalUrl: "https://www.instagram.com/pujya_shree_raghudada",
    aspect: "vertical",
    thumbnailHint: "@radhe_radhe_professional • Youth Inspiration",
  },
  {
    id: "med-yt-govardhan-leela",
    title: "Shrimad Bhagwat Katha — Govardhan Puja & Humility",
    platform: "youtube",
    category: "Bhagwat Katha",
    durationOrViews: "42K+ Views • 38:20",
    excerpt:
      "Full Saptah discourse exploring Shri Krishna's Govardhan Leela and the timeless Vedic meaning of gratitude toward nature.",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    aspect: "landscape",
    thumbnailHint: "YouTube Full Pravachan • Bhagwat Saptah",
  },
  {
    id: "med-yt-vastu-direction",
    title: "Practical Home Vastu & Morning Prayer Alignment",
    platform: "youtube",
    category: "Astrology Insight",
    durationOrViews: "28K+ Views • 11:45",
    excerpt:
      "Simple non-demolition Vastu principles for apartment homes and NRI residences focusing on natural light and Ishanya purity.",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    aspect: "landscape",
    thumbnailHint: "Vastu & Jyotish • Home Harmony Guide",
  },
  {
    id: "med-fb-shubh-muhurat",
    title: "Understanding Shubh Muhurat & Ekadashi Sankalp",
    platform: "facebook",
    category: "Astrology Insight",
    durationOrViews: "Viral Guidance Clip • 1:48",
    excerpt:
      "Why Panchang Muhurat aligns human effort with supportive planetary rhythms without unnecessary fear or confusion.",
    externalUrl: "https://www.facebook.com/share/r/1BnHubSYBa/?mibextid=wwXIfr",
    aspect: "vertical",
    thumbnailHint: "Facebook Guidance • Panchang & Muhurat",
  },
  {
    id: "med-yt-bhagwat-uddhav",
    title: "Shrimad Bhagwat — Uddhav Samvad & Pure Bhakti",
    platform: "youtube",
    category: "Bhagwat Katha",
    durationOrViews: "64K+ Views • 44:10",
    excerpt:
      "Evening Katha reflection on Uddhavji's visit to Vrindavan and the quiet strength of selfless devotion.",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    aspect: "landscape",
    thumbnailHint: "YouTube Discourse • Dasham Skandha",
  },
];

// ---------------------------------------------------------------------------
// 8. Unified Service Inquiries Seed (Pooja, Live E-Pooja, Katha & General)
// ---------------------------------------------------------------------------

export const SERVICE_INQUIRIES_SEED: ServiceInquiry[] = [
  {
    id: "inq-301",
    inquiryReference: "INQ-2026-301",
    intent: "e-pooja",
    serviceId: "srv-nri-epooja",
    serviceTitle:
      "Live NRI E-Pooja & Sankalp Vidhi (Online Video Participation)",
    fullName: "Neha & Vikram Parekh",
    email: "neha.parekh@example.com",
    phoneWhatsApp: "+17325550188",
    country: "United States",
    city: "Edison, New Jersey",
    preferredDateOrMonth: "2026-12-18 (Margashirsha Ashtami / Morning EST)",
    familyGotraOrNotes:
      "Gotra: Garg. Family members: Vikram, Neha, Kavya & Aarush Parekh. Seeking Live NRI E-Pooja for new venture blessings.",
    status: "new",
    createdAt: "2026-12-08T15:30:00.000Z",
    updatedAt: "2026-12-08T15:30:00.000Z",
  },
  {
    id: "inq-302",
    inquiryReference: "INQ-2026-302",
    intent: "pooja",
    serviceId: "srv-griha-pravesh",
    serviceTitle: "Griha Pravesh & Vastu Shanti Pooja",
    fullName: "Prashantbhai Desai",
    email: "prashant.desai@example.in",
    phoneWhatsApp: "+919825144556",
    country: "India",
    city: "Surat, Gujarat",
    preferredDateOrMonth: "Late January 2027 (Uttarayana Shubh Muhurat)",
    familyGotraOrNotes:
      "Gotra: Vashistha. New 4BHK residence in Vesu, Surat. Would like Acharya desk to advise on Muhurat and arrange full Samagri.",
    status: "contacted",
    adminNotes: "Shared January Uttarayana Muhurat dates on WhatsApp.",
    createdAt: "2026-12-06T09:15:00.000Z",
    updatedAt: "2026-12-07T11:00:00.000Z",
  },
  {
    id: "inq-303",
    inquiryReference: "INQ-2026-303",
    intent: "katha",
    serviceId: "srv-bhagwat-katha",
    serviceTitle: "Shrimad Bhagwat Katha & Satsang Invitation",
    fullName: "Shri Dwarkadhish Satsang Samiti (UK)",
    email: "committee@dwarkadhishuk.example.co.uk",
    phoneWhatsApp: "+447700900834",
    country: "United Kingdom",
    city: "Harrow, London",
    preferredDateOrMonth: "July 2027 (7-Day Saptah)",
    familyGotraOrNotes:
      "Community invitation for a 7-Day Shrimad Bhagwat Katha Saptah (~600 devotees daily). Seeking available July 2027 dates and travel planning call.",
    status: "new",
    createdAt: "2026-12-08T19:10:00.000Z",
    updatedAt: "2026-12-08T19:10:00.000Z",
  },
  {
    id: "inq-304",
    inquiryReference: "INQ-2026-304",
    intent: "pooja",
    serviceId: "srv-satyanarayan-katha",
    serviceTitle: "Shrimad Satyanarayan Katha & Havan",
    fullName: "Riddhi & Kunal Shah",
    email: "kunal.shah@example.in",
    phoneWhatsApp: "+919898022334",
    country: "India",
    city: "Ahmedabad, Gujarat",
    preferredDateOrMonth: "2026-12-23 (Purnima Evening)",
    familyGotraOrNotes:
      "Gotra: Bharadwaj. Parents' 25th wedding anniversary thanksgiving Satyanarayan Katha at Satellite, Ahmedabad.",
    status: "finalized",
    adminNotes:
      "Muhurat confirmed on call; Samagri checklist emailed to family.",
    createdAt: "2026-12-04T08:00:00.000Z",
    updatedAt: "2026-12-07T14:30:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 9. Public Katha & Sacred Utsav Announcements Seed
// ---------------------------------------------------------------------------

export const INITIAL_KATHA_EVENTS: KathaEvent[] = [
  {
    id: "katha-surat-2026",
    title: "Shrimad Bhagwat Saptah Gyan Yagna",
    occasionType: "Shrimad Bhagwat Katha",
    city: "Surat",
    stateOrCountry: "Gujarat, India",
    venueName: "Shri Dwarkadhish Dham Sanskar Bhavan, Adajan",
    startDateISO: "2026-12-20",
    endDateISO: "2026-12-26",
    dailyTimingIST: "3:00 PM – 6:30 PM IST",
    language: "Gujarati & Hindi",
    hostCommittee: "Shree Radhe Krishna Parivar & Adajan Satsang Samiti",
    youtubeLiveUrl: "https://www.youtube.com/@raghudadaradheradhe",
    status: "upcoming",
    isPublished: true,
  },
  {
    id: "katha-jamnagar-2027",
    title: "Shri Krishna Janmotsav & Bhagwat Katha Parayan",
    occasionType: "Sacred Mahotsav",
    city: "Jamnagar",
    stateOrCountry: "Gujarat, India",
    venueName: "Bhanushali Samaj Sanskrutik Kendra",
    startDateISO: "2027-01-18",
    endDateISO: "2027-01-24",
    dailyTimingIST: "3:30 PM – 6:45 PM IST",
    language: "Gujarati",
    hostCommittee: "Jamnagar Bhagwat Prem Mandal",
    youtubeLiveUrl: "https://www.youtube.com/@raghudadaradheradhe",
    status: "upcoming",
    isPublished: true,
  },
  {
    id: "katha-rajkot-2026",
    title: "Shrimad Bhagwat Saptah — Kartik Purnima Mahotsav",
    occasionType: "Shrimad Bhagwat Katha",
    city: "Rajkot",
    stateOrCountry: "Gujarat, India",
    venueName: "Shri Ranchhoddasji Bapu Ashram Ground",
    startDateISO: "2026-11-18",
    endDateISO: "2026-11-24",
    dailyTimingIST: "3:00 PM – 6:30 PM IST",
    language: "Gujarati & Hindi",
    hostCommittee: "Saurashtra Bhakti Satsang Parivar",
    youtubeLiveUrl: "https://www.youtube.com/@raghudadaradheradhe",
    status: "completed",
    isPublished: true,
  },
];

// ---------------------------------------------------------------------------
// 10. Devotee Reflections & Blessings Seed
// ---------------------------------------------------------------------------

export const INITIAL_DEVOTEE_REFLECTIONS: DevoteeReflection[] = [
  {
    id: "ref-nj-epooja",
    devoteeName: "Chirag & Neha Patel",
    city: "Edison, NJ",
    country: "United States",
    region: "Global / NRI",
    offeringCategory: "Live NRI E-Pooja",
    rating: 5,
    quote:
      "Joining our family Griha Shanti Sankalp live from New Jersey felt deeply serene and unhurried. Pujya Shree Raghu Dada recited every family member's Gotra and Nakshatra with warmth and explained each Vedic mantra for our children in clear English.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "ref-ahd-kundli",
    devoteeName: "Meera & Krunal Shah",
    city: "Ahmedabad",
    country: "India",
    region: "India",
    offeringCategory: "Astrology & Kundli",
    rating: 5,
    quote:
      "We appreciated the calm, transparent conversation around my son's Janma Kundli and Vivah Muhurat. Rather than creating fear, Dada offered practical remedies rooted in daily prayer and disciplined timing.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "ref-london-katha",
    devoteeName: "Harishbhai & Kokila Mehta",
    city: "Harrow, London",
    country: "United Kingdom",
    region: "Global / NRI",
    offeringCategory: "Shrimad Bhagwat Katha",
    rating: 5,
    quote:
      "Hosting our community's seven-day Shrimad Bhagwat Katha with Pujya Shree Raghu Dada brought three generations together every evening. Youth and elders alike connected with his devotional narration and gentle humility.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "ref-mumbai-vastu",
    devoteeName: "Rohan & Priya Deshmukh",
    city: "Mumbai",
    country: "India",
    region: "India",
    offeringCategory: "Vastu Shastra",
    rating: 5,
    quote:
      "Dada reviewed our new apartment floor plan over video consultation and gave clear Vastu alignment guidance without suggesting unnecessary structural changes. The fixed IST slot started right on time and answered every question.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "ref-dubai-astrology",
    devoteeName: "Siddharth & Anjali Joshi",
    city: "Dubai",
    country: "United Arab Emirates",
    region: "Global / NRI",
    offeringCategory: "Astrology & Kundli",
    rating: 5,
    quote:
      "Having the booking calendar automatically convert IST slots into Gulf Standard Time made scheduling effortless. The Career & Business Muhurat session brought tremendous clarity ahead of our new venture.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "ref-surat-pooja",
    devoteeName: "Prashant & Nita Desai",
    city: "Surat",
    country: "India",
    region: "India",
    offeringCategory: "Shrimad Bhagwat Katha",
    rating: 5,
    quote:
      "From advising the auspicious Uttarayana Muhurat to guiding the Samagri list ahead of time, Dada's desk coordinated our family Satsang with great care and reverence.",
    isFeatured: false,
    isPublished: true,
  },
];

// ---------------------------------------------------------------------------
// 11. Curated Sacred Media Library Seed
// ---------------------------------------------------------------------------

export const INITIAL_SACRED_MEDIA: SacredMediaItem[] = [
  {
    id: "sm-ambaji-maha-pooja",
    title: "Arasur Ambaji Dham — Maha Pooja & Vedic Mantra",
    platform: "YouTube",
    category: "Pooja & Yagya",
    externalUrl: "https://youtube.com/shorts/AL4ciiNaXRE",
    youtubeVideoId: "AL4ciiNaXRE",
    durationLabel: "Featured Pooja • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Featured Maha Pooja and sacred mantra Sankalp performed at Arasur Ambaji Dham by Pujya Shree Raghu Dada.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-gau-seva-prabhu-seva",
    title: "Gau Seva Vohi Prabhu Seva — Sacred Cow Seva",
    platform: "YouTube",
    category: "Gau Seva",
    externalUrl: "https://youtube.com/shorts/KaZOEVhRU24",
    youtubeVideoId: "KaZOEVhRU24",
    durationLabel: "Gau Seva • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Dedicated Gau Seva offering celebrating selfless service to Gaumata as direct devotion to the Divine.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-astrology-puja-yagya",
    title: "Astrology Puja & Aushadhi Yagya Vidhi",
    platform: "YouTube",
    category: "Pooja & Yagya",
    externalUrl: "https://youtube.com/shorts/wVgN7TJ-tks",
    youtubeVideoId: "wVgN7TJ-tks",
    durationLabel: "Yagya & Kundli • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Authentic Vedic Yagya and Kundli-aligned Pooja rituals performed with sacred herbs and mantra.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-satyanarayan-katha",
    title: "Shree Satyanarayan Bhagwan Katha",
    platform: "YouTube",
    category: "Shrimad Bhagwat Katha",
    externalUrl: "https://youtube.com/shorts/nMjofiTHbw0",
    youtubeVideoId: "nMjofiTHbw0",
    durationLabel: "Katha Discourse • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Traditional Satyanarayan Bhagwan Katha & family Sankalp guidance for harmony and auspiciousness.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-ambe-maa-mantra-33s",
    title: "Vedic Mantra & Ambe Maa Pooja Blessing (33s)",
    platform: "YouTube",
    category: "Pooja & Yagya",
    externalUrl: "https://youtube.com/shorts/FuAkILC_qG4",
    youtubeVideoId: "FuAkILC_qG4",
    durationLabel: "Mantra Pooja • 33s",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Focused 33-second Vedic mantra chanting and Ambe Maa blessing during live Pooja Vidhi.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-vastu-bhumi-dosh",
    title: "Vastu Shastra & Bhumi Dosh Awareness",
    platform: "YouTube",
    category: "Vastu Guidance",
    externalUrl: "https://youtube.com/shorts/O-C0uhslKoA",
    youtubeVideoId: "O-C0uhslKoA",
    durationLabel: "Vastu Guidance • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Clear Vedic explanation of Bhumi Dosh and home/land Vastu remedies without superstition.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "sm-bhajan-gunthi-gulab",
    title: "Gunthi Gulab Na Re — Vyaspeeth Kirtan",
    platform: "YouTube",
    category: "Bhajan & Satsang",
    externalUrl: "https://youtube.com/shorts/qYJI-GTLAks",
    youtubeVideoId: "qYJI-GTLAks",
    durationLabel: "Kirtan • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Heartfelt Gujarati devotional bhajan from the Shrimad Bhagwat Katha Vyaspeeth.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "sm-bhajan-govind-damodar",
    title: "Govind Damodar Madhaveti Stotra",
    platform: "YouTube",
    category: "Bhajan & Satsang",
    externalUrl: "https://youtube.com/shorts/oKMtS92SuUw",
    youtubeVideoId: "oKMtS92SuUw",
    durationLabel: "Stotra • Short",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Sacred recitation of the Govind Damodar Madhaveti Stotra for daily devotional peace.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "sm-bhagwat-govardhan",
    title: "Shrimad Bhagwat Saptah — Govardhan Puja & Humility in Bhakti",
    platform: "YouTube",
    category: "Shrimad Bhagwat Katha",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    durationLabel: "Full Katha • 2h 10m",
    publishedLabel: "Margashirsha 2026",
    summary:
      "Evening Saptah prasang exploring Shri Krishna's Govardhan Leela as a timeless call to fearless faith, family harmony, and gratitude.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-kundli-dasha-awareness",
    title: "Understanding Mahadasha & Sade Sati Without Fear",
    platform: "Instagram",
    category: "Astrology & Kundli",
    externalUrl: "https://www.instagram.com/pujya_shree_raghudada",
    durationLabel: "Short Discourse • 1m",
    publishedLabel: "Margashirsha 2026",
    summary:
      "A clear reminder for youth and families that planetary transits invite steady prayer and disciplined action—not fear or superstition.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-vastu-home-temple",
    title: "Sacred Home Mandir & Ishan Corner Alignment for Modern Homes",
    platform: "YouTube",
    category: "Vastu Guidance",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    durationLabel: "Guidance Session • 18m",
    publishedLabel: "Kartik 2026",
    summary:
      "Practical Vastu principles for apartment homeowners in India and overseas families setting up a calm daily prayer space.",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "sm-bhajan-radhe-naam",
    title: "Radhe Naam Sankirtan — Evening Vrindavan Satsang",
    platform: "YouTube",
    category: "Bhajan & Satsang",
    externalUrl: "https://www.youtube.com/@raghudadaradheradhe",
    durationLabel: "Kirtan Session • 26m",
    publishedLabel: "Kartik 2026",
    summary:
      "Devotional community kirtan and meditative Radhe-Krishna chanting recorded during a family Bhagwat Katha evening.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "sm-bhagwat-youth-dharma",
    title: "Why Today's Youth Still Turn to Shrimad Bhagwat Geeta & Katha",
    platform: "Instagram",
    category: "Shrimad Bhagwat Katha",
    externalUrl: "https://www.instagram.com/pujya_shree_raghudada",
    durationLabel: "Viral Reel • 58s",
    publishedLabel: "Ashwin 2026",
    summary:
      "Short highlight reflecting on career pressure, inner steadiness, and how sacred Katha speaks directly to modern Indian and NRI households.",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "sm-astrology-muhurat-clarity",
    title: "Choosing an Auspicious Griha Pravesh & Vivah Muhurat",
    platform: "Instagram",
    category: "Astrology & Kundli",
    externalUrl: "https://www.instagram.com/pujya_shree_raghudada",
    durationLabel: "Short Insight • 1m",
    publishedLabel: "Ashwin 2026",
    summary:
      "Explains how Panchang Tithi, Nakshatra, and family convenience come together when selecting sacred milestones across timezones.",
    isFeatured: false,
    isPublished: true,
  },
];
