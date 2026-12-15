const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.pujyashreeraghudada.com";

export const siteConfig = {
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  brandName: "Pujya Shree Raghu Dada",
  tagline: "Youngster Bhagwatacharya, Vedic Astrologer & Ritual Guide",
  lineage: "Son of Bhagwatacharya Pujya Shree Harshad Dada",
  deskPhoneDisplay: "+91 63555 80770",
  deskPhoneE164: "+916355580770",
  supportEmail: "raghudada015@gmail.com",
  calendarEmail: "raghudada015@gmail.com",
  locationDisplay: "Adajan, Surat, Gujarat, India",
  sameAs: [
    "https://www.instagram.com/pujya_shree_raghudada",
    "https://www.youtube.com/@raghudadaradheradhe",
    "https://www.facebook.com/share/r/1BnHubSYBa/?mibextid=wwXIfr",
    "https://profile.google/@pujya_shree_raghudada",
  ] as const,
  defaultDescription:
    "Official devotional and consultation platform of Pujya Shree Raghu Dada, son of Bhagwatacharya Pujya Shree Harshad Dada. Book fixed-slot Vedic Astrology and Vastu consultations online (India & Worldwide/NRI), or connect directly for personalized Pooja, Live E-Pooja, and Shrimad Bhagwat Katha inquiries.",
} as const;
