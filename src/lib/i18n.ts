/**
 * Trilingual Devotional Dictionary (English | Gujarati | Hindi)
 * Platform: Pujya Shree Raghu Dada
 */

export type DevotionalLocale = "en" | "gu" | "hi";

/**
 * Toggle to re-enable multi-language switcher (EN / ગુજરાતી / हिन्दी)
 * in Navbar and localStorage when ready for multilingual launch.
 */
export const ENABLE_MULTI_LANGUAGE_SWITCHER = false;

export interface LocaleOption {
  code: DevotionalLocale;
  label: string;
  nativeName: string;
}

export const LOCALE_OPTIONS: ReadonlyArray<LocaleOption> = [
  { code: "en", label: "EN", nativeName: "English" },
  { code: "gu", label: "ગુજરાતી", nativeName: "ગુજરાતી" },
  { code: "hi", label: "हिन्दी", nativeName: "हिन्दी" },
];

export interface SacredCopyBundle {
  sacredGreeting: string;
  nav: {
    home: string;
    about: string;
    services: string;
    katha: string;
    media: string;
    contact: string;
    bookCta: string;
    trackLink: string;
    faqLink: string;
  };
  hero: {
    eyebrow: string;
    honorificName: string;
    title: string;
    subtitle: string;
    lineageNote: string;
    primaryCta: string;
    secondaryCta: string;
  };
  dualTrack: {
    track1Badge: string;
    track1Title: string;
    track1Description: string;
    track2Badge: string;
    track2Title: string;
    track2Description: string;
  };
  footer: {
    motto: string;
    deskHoursNote: string;
    quickLinksHeading: string;
    sacredServicesHeading: string;
    astrologyTrackLabel: string;
    poojaTrackLabel: string;
    kathaTrackLabel: string;
    kathaHostCtaLabel: string;
  };
  servicesPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    track1Heading: string;
    track2Heading: string;
    inquiryPriceNote: string;
  };
  bookPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: readonly [string, string, string, string];
  };
  contactPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  trackPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
}

export const SACRED_COPY: Record<DevotionalLocale, SacredCopyBundle> = {
  en: {
    sacredGreeting: "Radhe Radhe • Jay Dwarkadhish",
    nav: {
      home: "Home",
      about: "About",
      services: "Services",
      katha: "Bhagwat Katha",
      media: "Media & Katha",
      contact: "Contact",
      bookCta: "Book Consultation",
      trackLink: "Track Booking / Inquiry",
      faqLink: "Preparation & FAQs",
    },
    hero: {
      eyebrow: "Youngster Bhagwatacharya • Vedic Astrologer",
      honorificName: "Pujya Shree Raghu Dada",
      title:
        "Vedic Astrology, Sacred Vidhi & Shrimad Bhagwat Wisdom for Global Families",
      subtitle:
        "Book 1-on-1 Kundli consultations, Vastu guidance, and authentic Vedic Poojas online worldwide or in person with calm, scripture-grounded clarity.",
      lineageNote: "Son of Bhagwatacharya Pujya Shree Harshad Dada",
      primaryCta: "Book Astrology / Vastu Slot",
      secondaryCta: "Inquire for Pooja / Katha",
    },
    dualTrack: {
      track1Badge: "Track 01 • Fixed-Slot Online & In-Person",
      track1Title: "Vedic Astrology & Vastu Consultations",
      track1Description:
        "Transparent INR & USD consultation fees with automatic timezone conversion and instant slot booking.",
      track2Badge: "Track 02 • Personalized Seva Coordination",
      track2Title: "Pooja, Live NRI E-Pooja & Shrimad Bhagwat Katha",
      track2Description:
        "Connect directly with our desk to decide auspicious Muhurat, Samagri, and arrangements — zero fixed online rates.",
    },
    footer: {
      motto:
        "Serving devotees across India and the global NRI community with scripture-grounded Vedic astrology consultations, sacred Pooja & Vidhi guidance, and Shrimad Bhagwat Katha.",
      deskHoursNote:
        "Seva Desk open daily 9:00 AM – 8:00 PM IST for Muhurat, Pooja, and Shrimad Bhagwat Katha coordination.",
      quickLinksHeading: "Quick Links",
      sacredServicesHeading: "Sacred Offerings",
      astrologyTrackLabel: "Astrology & Vastu (Fixed Slot)",
      poojaTrackLabel: "Pooja & Live NRI E-Pooja",
      kathaTrackLabel: "Shrimad Bhagwat Katha",
      kathaHostCtaLabel: "Inquire to Host Katha",
    },
    servicesPage: {
      eyebrow: "SACRED OFFERINGS • JYOTISHA, VASTU & ANUSHTHAN",
      title: "Sacred Guidance & Ceremonial Offerings",
      subtitle:
        "Reserve fixed-slot Vedic Astrology and Vastu consultations online in INR or USD, or connect directly with Pujya Shree Raghu Dada's desk to arrange Pooja, Live NRI E-Pooja, and Shrimad Bhagwat Katha.",
      track1Heading:
        "Track 1 • Astrology & Vastu Consultations (Fixed Slot & Fixed Fee)",
      track2Heading:
        "Track 2 • Pooja, Live NRI E-Pooja & Shrimad Bhagwat Katha (Connect to Inquire)",
      inquiryPriceNote: "Muhurat, Samagri & Dakshina Finalized via Desk",
    },
    bookPage: {
      eyebrow: "FIXED-SLOT GUIDANCE • IST & LOCAL TIME",
      title: "Book Astrology or Vastu Consultation",
      subtitle:
        "Open consultation slots convert automatically from IST into your local timezone for calm, confidential 1-on-1 guidance online or in person.",
      steps: [
        "Select Guidance",
        "Date & Time",
        "Devotee Details",
        "Confirm & Pay",
      ],
    },
    contactPage: {
      eyebrow: "SACRED INQUIRY DESK • INDIA & GLOBAL NRI",
      title: "Inquire for Pooja, Live NRI E-Pooja or Bhagwat Katha",
      subtitle:
        "Muhurat, Vidhi scope, Samagri arrangements, and Dakshina are finalized personally with Pujya Shree Raghu Dada's desk — no online payment is required here.",
    },
    trackPage: {
      eyebrow: "DEVOTEE LOOKUP PORTAL",
      title: "Track Your Consultation or Sacred Inquiry",
      subtitle:
        "For your privacy, verify using your RD-... consultation reference or INQ-... inquiry reference along with your registered Email or WhatsApp number.",
    },
  },
  gu: {
    sacredGreeting: "રાધે રાધે • જય દ્વારકાધીશ",
    nav: {
      home: "મુખ્ય પૃષ્ઠ",
      about: "પરિચય",
      services: "સેવાઓ",
      katha: "ભાગવત કથા",
      media: "કથા અને મીડિયા",
      contact: "સંપર્ક",
      bookCta: "સમય આરક્ષિત કરો",
      trackLink: "બુકિંગ / પૂછપરછ ટ્રેક કરો",
      faqLink: "તૈયારી અને પ્રશ્નો",
    },
    hero: {
      eyebrow: "યુવા ભાગવતાચાર્ય • વૈદિક જ્યોતિષાચાર્ય",
      honorificName: "પૂજ્ય શ્રી રઘુ દાદા",
      title:
        "વિશ્વભરના પરિવારો માટે વૈદિક જ્યોતિષ, પવિત્ર વિધિ અને શ્રીમદ્ ભાગવત જ્ઞાન",
      subtitle:
        "વિશ્વભરમાં ઓનલાઈન અથવા રૂબરૂમાં જન્મકુંડળી પરામર્શ, વાસ્તુ માર્ગદર્શન અને શાસ્ત્રોક્ત વૈદિક પૂજા શાંતિ અને સ્પષ્ટતા સાથે પ્રાપ્ત કરો.",
      lineageNote: "ભાગવતાચાર્ય પૂજ્ય શ્રી હર્ષદ દાદાના સુપુત્ર",
      primaryCta: "જ્યોતિષ / વાસ્તુ સ્લોટ બુક કરો",
      secondaryCta: "પૂજા / કથા માટે પૂછપરછ કરો",
    },
    dualTrack: {
      track1Badge: "માર્ગ ૦૧ • નિશ્ચિત સ્લોટ (ઓનલાઈન / રૂબરૂ)",
      track1Title: "વૈદિક જ્યોતિષ અને વાસ્તુ પરામર્શ",
      track1Description:
        "INR અને USD માં સ્પષ્ટ પરામર્શ શુલ્ક તથા આપના સ્થાનિક સમય મુજબ ત્વરિત સ્લોટ બુકિંગ.",
      track2Badge: "માર્ગ ૦૨ • વ્યક્તિગત સેવા સંકલન",
      track2Title: "પૂજા, લાઈવ NRI ઈ-પૂજા અને શ્રીમદ્ ભાગવત કથા",
      track2Description:
        "શુભ મુહૂર્ત, સામગ્રી અને આયોજન માટે સીધો સંપર્ક કરો — પૂજા કે કથાના કોઈ નિશ્ચિત ઓનલાઈન દર નથી.",
    },
    footer: {
      motto:
        "ભારત અને વિદેશસ્થિત NRI પરિવારોની શાસ્ત્રોક્ત વૈદિક જ્યોતિષ પરામર્શ, પવિત્ર પૂજા-વિધિ અને શ્રીમદ્ ભાગવત કથા દ્વારા સેવા.",
      deskHoursNote:
        "મુહૂર્ત, પૂજા અને શ્રીમદ્ ભાગવત કથા સંકલન માટે સેવા ડેસ્ક દરરોજ સવારે 9:00 થી રાત્રે 8:00 IST સુધી ઉપલબ્ધ છે.",
      quickLinksHeading: "મુખ્ય લિંક્સ",
      sacredServicesHeading: "પવિત્ર સેવાઓ",
      astrologyTrackLabel: "જ્યોતિષ અને વાસ્તુ (નિશ્ચિત સ્લોટ)",
      poojaTrackLabel: "પૂજા અને લાઈવ NRI ઈ-પૂજા",
      kathaTrackLabel: "શ્રીમદ્ ભાગવત કથા",
      kathaHostCtaLabel: "કથા આયોજન માટે સંપર્ક કરો",
    },
    servicesPage: {
      eyebrow: "પવિત્ર સેવાઓ • જ્યોતિષ, વાસ્તુ અને અનુષ્ઠાન",
      title: "પવિત્ર માર્ગદર્શન અને વૈદિક સેવાઓ",
      subtitle:
        "INR અથવા USD માં નિશ્ચિત સ્લોટ સાથે વૈદિક જ્યોતિષ અને વાસ્તુ પરામર્શ ઓનલાઈન બુક કરો, અથવા પૂજા, લાઈવ NRI ઈ-પૂજા અને શ્રીમદ્ ભાગવત કથા માટે અમારા સેવા ડેસ્ક સાથે સીધો સંપર્ક કરો.",
      track1Heading:
        "માર્ગ ૧ • જ્યોતિષ અને વાસ્તુ પરામર્શ (નિશ્ચિત સ્લોટ અને નિશ્ચિત શુલ્ક)",
      track2Heading:
        "માર્ગ ૨ • પૂજા, લાઈવ NRI ઈ-પૂજા અને શ્રીમદ્ ભાગવત કથા (પૂછપરછ માટે જોડાઓ)",
      inquiryPriceNote: "મુહૂર્ત, સામગ્રી અને દક્ષિણા સેવા ડેસ્ક દ્વારા નક્કી થશે",
    },
    bookPage: {
      eyebrow: "નિશ્ચિત સ્લોટ પરામર્શ • IST અને સ્થાનિક સમય",
      title: "જ્યોતિષ અથવા વાસ્તુ પરામર્શ બુક કરો",
      subtitle:
        "ઓનલાઈન કે રૂબરૂ શાંત અને ગોપનીય ૧-ઓન-૧ માર્ગદર્શન માટે IST સમય આપમેળે આપના સ્થાનિક સમય મુજબ દર્શાવવામાં આવે છે.",
      steps: [
        "પરામર્શ પસંદ કરો",
        "તારીખ અને સમય",
        "ભક્તની વિગતો",
        "પુષ્ટિ અને ચુકવણી",
      ],
    },
    contactPage: {
      eyebrow: "પવિત્ર પૂછપરછ ડેસ્ક • ભારત અને વિશ્વ NRI",
      title: "પૂજા, લાઈવ NRI ઈ-પૂજા અથવા ભાગવત કથા માટે પૂછપરછ કરો",
      subtitle:
        "શુભ મુહૂર્ત, વિધિ, સામગ્રી વ્યવસ્થા અને દક્ષિણા પૂજ્ય શ્રી રઘુ દાદાના સેવા ડેસ્ક સાથે વ્યક્તિગત રીતે નક્કી થાય છે — અહીં કોઈ ઓનલાઈન ચુકવણી જરૂરી નથી.",
    },
    trackPage: {
      eyebrow: "ભક્ત સ્ટેટસ પોર્ટલ",
      title: "આપના પરામર્શ અથવા પવિત્ર પૂછપરછની સ્થિતિ જાણો",
      subtitle:
        "આપની ગોપનીયતા માટે RD-... પરામર્શ સંદર્ભ અથવા INQ-... પૂછપરછ સંદર્ભ સાથે નોંધાયેલ ઈમેલ અથવા WhatsApp નંબર દાખલ કરો.",
    },
  },
  hi: {
    sacredGreeting: "राधे राधे • जय द्वारकाधीश",
    nav: {
      home: "मुख्य पृष्ठ",
      about: "परिचय",
      services: "सेवाएँ",
      katha: "भागवत कथा",
      media: "कथा एवं मीडिया",
      contact: "संपर्क",
      bookCta: "परामर्श बुक करें",
      trackLink: "बुकिंग / पूछताछ ट्रैक करें",
      faqLink: "तैयारी एवं प्रश्न",
    },
    hero: {
      eyebrow: "युवा भागवताचार्य • वैदिक ज्योतिषाचार्य",
      honorificName: "पूज्य श्री रघु दादा",
      title:
        "विश्वभर के परिवारों के लिए वैदिक ज्योतिष, पवित्र विधि एवं श्रीमद् भागवत ज्ञान",
      subtitle:
        "विश्वभर में ऑनलाइन अथवा प्रत्यक्ष रूप से जन्मकुंडली परामर्श, वास्तु मार्गदर्शन एवं शास्त्रोक्त वैदिक पूजा शांत और स्पष्ट मार्गदर्शन के साथ प्राप्त करें।",
      lineageNote: "भागवताचार्य पूज्य श्री हर्षद दादा के सुपुत्र",
      primaryCta: "ज्योतिष / वास्तु स्लॉट बुक करें",
      secondaryCta: "पूजा / कथा हेतु पूछताछ करें",
    },
    dualTrack: {
      track1Badge: "मार्ग 01 • निश्चित स्लॉट (ऑनलाइन / प्रत्यक्ष)",
      track1Title: "वैदिक ज्योतिष एवं वास्तु परामर्श",
      track1Description:
        "INR एवं USD में स्पष्ट परामर्श शुल्क और आपके स्थानीय समय के अनुसार त्वरित स्लॉट बुकिंग।",
      track2Badge: "मार्ग 02 • व्यक्तिगत सेवा समन्वय",
      track2Title: "पूजा, लाइव NRI ई-पूजा एवं श्रीमद् भागवत कथा",
      track2Description:
        "शुभ मुहूर्त, सामग्री और व्यवस्था के लिए सीधे सेवा डेस्क से जुड़ें — पूजा या कथा का कोई निश्चित ऑनलाइन शुल्क नहीं।",
    },
    footer: {
      motto:
        "भारत एवं विश्वभर में बसे NRI परिवारों की शास्त्रोक्त वैदिक ज्योतिष परामर्श, पवित्र पूजा-विधि और श्रीमद् भागवत कथा द्वारा सेवा।",
      deskHoursNote:
        "मुहूर्त, पूजा एवं श्रीमद् भागवत कथा समन्वय के लिए सेवा डेस्क प्रतिदिन प्रातः 9:00 से रात्रि 8:00 IST तक उपलब्ध है।",
      quickLinksHeading: "त्वरित लिंक",
      sacredServicesHeading: "पवित्र सेवाएँ",
      astrologyTrackLabel: "ज्योतिष एवं वास्तु (निश्चित स्लॉट)",
      poojaTrackLabel: "पूजा एवं लाइव NRI ई-पूजा",
      kathaTrackLabel: "श्रीमद् भागवत कथा",
      kathaHostCtaLabel: "कथा आयोजन हेतु संपर्क करें",
    },
    servicesPage: {
      eyebrow: "पवित्र सेवाएँ • ज्योतिष, वास्तु एवं अनुष्ठान",
      title: "पवित्र मार्गदर्शन एवं वैदिक सेवाएँ",
      subtitle:
        "INR या USD में निश्चित स्लॉट के साथ वैदिक ज्योतिष एवं वास्तु परामर्श ऑनलाइन बुक करें, अथवा पूजा, लाइव NRI ई-पूजा और श्रीमद् भागवत कथा के लिए हमारे सेवा डेस्क से सीधे जुड़ें।",
      track1Heading:
        "मार्ग 1 • ज्योतिष एवं वास्तु परामर्श (निश्चित स्लॉट व निश्चित शुल्क)",
      track2Heading:
        "मार्ग 2 • पूजा, लाइव NRI ई-पूजा एवं श्रीमद् भागवत कथा (पूछताछ हेतु जुड़ें)",
      inquiryPriceNote: "मुहूर्त, सामग्री और दक्षिणा सेवा डेस्क द्वारा तय होगी",
    },
    bookPage: {
      eyebrow: "निश्चित स्लॉट परामर्श • IST एवं स्थानीय समय",
      title: "ज्योतिष या वास्तु परामर्श बुक करें",
      subtitle:
        "ऑनलाइन अथवा प्रत्यक्ष रूप से शांत और गोपनीय 1-ऑन-1 मार्गदर्शन हेतु सभी IST स्लॉट स्वतः आपके स्थानीय समय क्षेत्र में दिखते हैं।",
      steps: [
        "परामर्श चुनें",
        "तिथि व समय",
        "भक्त विवरण",
        "पुष्टि व भुगतान",
      ],
    },
    contactPage: {
      eyebrow: "पवित्र पूछताछ डेस्क • भारत एवं वैश्विक NRI",
      title: "पूजा, लाइव NRI ई-पूजा या भागवत कथा हेतु पूछताछ करें",
      subtitle:
        "शुभ मुहूर्त, विधि व्यवस्था, सामग्री और दक्षिणा पूज्य श्री रघु दादा के सेवा डेस्क के साथ व्यक्तिगत रूप से तय की जाती है — यहाँ किसी ऑनलाइन भुगतान की आवश्यकता नहीं है।",
    },
    trackPage: {
      eyebrow: "भक्त स्थिति पोर्टल",
      title: "अपने परामर्श या पवित्र पूछताछ की स्थिति देखें",
      subtitle:
        "आपकी गोपनीयता हेतु अपने RD-... परामर्श संदर्भ या INQ-... पूछताछ संदर्भ के साथ पंजीकृत ईमेल या WhatsApp नंबर द्वारा सत्यापन करें।",
    },
  },
};
