-- ============================================================================
-- Pujya Shree Raghu Dada — Idempotent Supabase Seed Data
-- Run after `supabase/schema.sql` to populate the initial 8-service catalog,
-- IST availability schedule, sample Katha blocks, clients, bookings,
-- consultation payments, and Pooja/Katha inquiries.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Services Catalog (4 Fixed-Slot + 4 Connect-to-Finalize)
-- ----------------------------------------------------------------------------
INSERT INTO services (
  id, slug, title, category, booking_mode, short_description,
  price_inr, price_usd, pricing_label, duration_minutes,
  supported_modes, highlights, is_active, sort_order
)
VALUES
  (
    'srv-kundli-life',
    'complete-janma-kundli-life-guidance',
    'Complete Janma Kundli & Life Guidance',
    'vedic_astrology',
    'fixed-slot',
    'In-depth Vedic birth-chart analysis covering planetary Dashas, life purpose, family harmony, and balanced Sattvik remedies.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Complete Lagna, Chandra & Navamsha chart reading", "Dasha & Gochar timeline for the next 2–3 years", "Practical, Sattvik mantra & seva-based remedies", "Available globally via HD video or in person"]'::jsonb,
    TRUE,
    1
  ),
  (
    'srv-career-muhurat',
    'career-business-financial-muhurat',
    'Career, Business & Financial Muhurat Consultation',
    'vedic_astrology',
    'fixed-slot',
    'Focused Jyotish session for career transitions, new ventures, partnership alignment, and auspicious launch Muhurats.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Dashamsha (D-10) career & wealth house evaluation", "Auspicious Muhurat dates tailored to your timezone", "Clarity on business partnerships & timing"]'::jsonb,
    TRUE,
    2
  ),
  (
    'srv-kundli-milan',
    'marriage-compatibility-kundli-milan-vivah-muhurat',
    'Marriage Compatibility (Kundli Milan) & Vivah Muhurat',
    'vedic_astrology',
    'fixed-slot',
    'Detailed Ashtakoot Guna Milan, Nadi & Mangal Dosha review, and auspicious wedding dates for families in India and abroad.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Ashtakoot Milan & deep Navamsha compatibility check", "Clear explanation of Manglik / Nadi nuances", "Timezone-accurate Vivah & Sagai Muhurat options"]'::jsonb,
    TRUE,
    3
  ),
  (
    'srv-vastu-consultation',
    'home-commercial-vastu-shastra-consultation',
    'Home & Commercial Vastu Shastra Consultation',
    'muhurat_vastu',
    'fixed-slot',
    'Floor-plan review or on-site Vastu assessment offering non-demolition remedies for peace, health, and prosperity.',
    2100,
    25,
    NULL,
    30,
    '["online_video", "in_person_residence"]'::jsonb,
    '["Compass-oriented floor plan & directional review", "Zero-demolition practical Vastu adjustments", "Ideal for new home buyers & NRI property owners"]'::jsonb,
    TRUE,
    4
  ),
  (
    'srv-palmistry-hastrekha',
    'palmistry-hastrekha-consultation',
    'Palmistry (Hastrekha) Consultation',
    'vedic_astrology',
    'fixed-slot',
    'Traditional Hastrekha & Samudrika Shastra palm reading covering life lines, career mounts, marriage signs, and Sattvik guidance.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Life, Heart, Head & Fate line analysis (Hastrekha)", "Planetary mount & Samudrika Shastra sign reading", "Works seamlessly even without exact birth time"]'::jsonb,
    TRUE,
    5
  ),
  (
    'srv-nri-epooja',
    'live-nri-epooja-sankalp-vidhi',
    'Live NRI E-Pooja & Sankalp Vidhi (Online Video Participation)',
    'online_pooja',
    'connect-inquiry',
    '90-minute live interactive Vedic Pooja conducted on your family''s behalf with full Gotra & Nakshatra Sankalp via video.',
    NULL,
    NULL,
    'Connect for Muhurat & Dakshina',
    90,
    '["online_video"]'::jsonb,
    '["Personalized Gotra, Nakshatra & family Sankalpam", "All Pooja Samagri arranged in India by the Seva Desk", "Live HD video participation & Aarti with family"]'::jsonb,
    TRUE,
    5
  ),
  (
    'srv-griha-pravesh',
    'griha-pravesh-vastu-shanti',
    'Griha Pravesh & Vastu Shanti Pooja',
    'in_person_vidhi',
    'connect-inquiry',
    'Complete Vedic Griha Pravesh, Kalash Pujan, Navgraha Havan, and Vastu Shanti vidhi — planned directly with our desk for auspicious Muhurat & Samagri.',
    NULL,
    NULL,
    'Dakshina Discussed on Call',
    240,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Personalized Shubh Muhurat & full Samagri checklist provided", "Available on-site in India or guided live Sankalp for NRI homes", "Muhurat, Samagri & Dakshina finalized directly on call"]'::jsonb,
    TRUE,
    6
  ),
  (
    'srv-satyanarayan-katha',
    'shrimad-satyanarayan-katha-havan',
    'Shrimad Satyanarayan Katha & Havan',
    'in_person_vidhi',
    'connect-inquiry',
    '3-hour traditional Shri Satyanarayan Vrat Katha with Panchamrit Pujan, Vedic Havan, and family Aarti.',
    NULL,
    NULL,
    'Connect for Muhurat & Dakshina',
    180,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Clear storytelling so younger generations connect with the Katha", "Includes Sankalpam, Panchamrit Abhishek & Havan", "Available on-site or via guided online video participation"]'::jsonb,
    TRUE,
    7
  ),
  (
    'srv-bhagwat-katha',
    'shrimad-bhagwat-katha-satsang-invitation',
    'Shrimad Bhagwat Katha & Satsang Invitation',
    'bhagwat_katha',
    'connect-inquiry',
    'Invite Pujya Shree Raghu Dada for a 7-day Shrimad Bhagwat Saptah, Ram Katha, or devotional Satsang in India or overseas.',
    NULL,
    NULL,
    'Custom Event & Dates',
    0,
    '["on_site_katha"]'::jsonb,
    '["7-day Shrimad Bhagwat Saptah, Shiv Mahapuran, or Devotional Pravachan", "Guidance on Pothi Yatra, Vyaspeeth, Sangeet & Mandap planning", "Direct coordination via Seva Desk (+91 63555 80770)"]'::jsonb,
    TRUE,
    8
  )
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  booking_mode = EXCLUDED.booking_mode,
  short_description = EXCLUDED.short_description,
  price_inr = EXCLUDED.price_inr,
  price_usd = EXCLUDED.price_usd,
  pricing_label = EXCLUDED.pricing_label,
  duration_minutes = EXCLUDED.duration_minutes,
  supported_modes = EXCLUDED.supported_modes,
  highlights = EXCLUDED.highlights,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 2. Weekly IST Availability Rules (0 = Sunday .. 6 = Saturday)
-- ----------------------------------------------------------------------------
INSERT INTO availability_rules (day_of_week, is_open, windows)
VALUES
  (0, TRUE, '[{"startTime":"09:00","endTime":"12:00"},{"startTime":"18:00","endTime":"21:30"}]'::jsonb),
  (1, TRUE, '[{"startTime":"08:30","endTime":"12:30"},{"startTime":"16:30","endTime":"21:30"}]'::jsonb),
  (2, TRUE, '[{"startTime":"08:30","endTime":"12:30"},{"startTime":"16:30","endTime":"21:30"}]'::jsonb),
  (3, TRUE, '[{"startTime":"08:30","endTime":"12:30"},{"startTime":"16:30","endTime":"21:30"}]'::jsonb),
  (4, TRUE, '[{"startTime":"08:30","endTime":"12:30"},{"startTime":"16:30","endTime":"21:30"}]'::jsonb),
  (5, TRUE, '[{"startTime":"08:30","endTime":"12:30"},{"startTime":"16:30","endTime":"21:30"}]'::jsonb),
  (6, TRUE, '[{"startTime":"08:30","endTime":"13:00"},{"startTime":"17:00","endTime":"21:30"}]'::jsonb)
ON CONFLICT (day_of_week) DO UPDATE SET
  is_open = EXCLUDED.is_open,
  windows = EXCLUDED.windows,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 3. Sample Date Override (Ekadashi Morning Seva)
-- ----------------------------------------------------------------------------
INSERT INTO date_overrides (date_iso, is_closed, windows, note)
VALUES
  (
    '2026-12-16',
    FALSE,
    '[{"startTime":"17:00","endTime":"21:30"}]'::jsonb,
    'Ekadashi Morning Seva — Evening Online Consultations Open'
  )
ON CONFLICT (date_iso) DO UPDATE SET
  is_closed = EXCLUDED.is_closed,
  windows = EXCLUDED.windows,
  note = EXCLUDED.note,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 4. Multi-Day Katha & Festival Blocked Ranges
-- ----------------------------------------------------------------------------
INSERT INTO blocked_ranges (id, title, start_date_iso, end_date_iso, reason)
VALUES
  (
    '10000000-0000-4000-8000-000000000001',
    'Shrimad Bhagwat Katha Saptah — Surat',
    '2026-12-20',
    '2026-12-26',
    'Bhagwat Katha'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'Shri Dwarkadhish Mandir Utsav Seva',
    '2027-01-03',
    '2027-01-04',
    'Festival / Vrat'
  )
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 5. Sample Devotee Clients
-- ----------------------------------------------------------------------------
INSERT INTO clients (id, full_name, email, phone_whatsapp, city, country, preferred_language)
VALUES
  ('20000000-0000-4000-8000-000000000001', 'Krunal Patel', 'krunal.patel@example.in', '+919825011223', 'Ahmedabad', 'India', 'gu'),
  ('20000000-0000-4000-8000-000000000002', 'Dr. Nirav Mehta', 'nirav.mehta@example.com', '+17325550194', 'Edison, NJ', 'United States', 'en'),
  ('20000000-0000-4000-8000-000000000003', 'Harshvardhan Joshi', 'harsh.joshi@example.ca', '+19055550148', 'Brampton, ON', 'Canada', 'hi')
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6. Sample Fixed-Slot Consultation Bookings
-- ----------------------------------------------------------------------------
INSERT INTO bookings (
  id, booking_ref, service_id, client_id, consultation_mode,
  date_iso, start_time_ist, end_time_ist, visitor_timezone,
  status, currency, amount, intake_data, pandit_notes
)
VALUES
  (
    '30000000-0000-4000-8000-000000000001',
    'RD-2026-1041',
    'srv-kundli-life',
    '20000000-0000-4000-8000-000000000002',
    'online_video',
    '2026-12-11',
    '19:30',
    '20:15',
    'America/New_York',
    'confirmed',
    'USD',
    31,
    '{"birthDate":"1986-08-19","birthTime":"06:42","birthPlace":"Vadodara, Gujarat, India","questions":"Evaluating a clinic partnership expansion in 2027 and seeking clarity on Saturn transit."}'::jsonb,
    'NRI devotee in EST; Zoom/Meet link verified.'
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    'RD-2026-1044',
    'srv-kundli-milan',
    '20000000-0000-4000-8000-000000000003',
    'online_video',
    '2026-12-15',
    '20:00',
    '20:45',
    'America/Toronto',
    'confirmed',
    'USD',
    31,
    '{"birthDate":"1994-03-11","birthTime":"14:15","birthPlace":"Rajkot, Gujarat, India","questions":"Kundli Milan review and selecting auspicious Vivah Muhurat dates for May 2027."}'::jsonb,
    NULL
  )
ON CONFLICT (booking_ref) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 7. Sample Consultation Payments
-- ----------------------------------------------------------------------------
INSERT INTO payments (
  id, payment_ref, booking_id, provider, method, currency, amount,
  status, provider_order_id, provider_payment_id
)
VALUES
  (
    '40000000-0000-4000-8000-000000000001',
    'RCPT-RD-1041',
    '30000000-0000-4000-8000-000000000001',
    'stripe',
    'card',
    'USD',
    31,
    'paid',
    'pi_3Q9Kundli1041',
    'ch_3Q9Kundli1041'
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    'RCPT-RD-1044',
    '30000000-0000-4000-8000-000000000002',
    'stripe',
    'card',
    'USD',
    31,
    'paid',
    'pi_3Q9Milan1044',
    'ch_3Q9Milan1044'
  )
ON CONFLICT (payment_ref) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 8. Sample Pooja, Live E-Pooja & Bhagwat Katha Inquiries
-- ----------------------------------------------------------------------------
INSERT INTO service_inquiries (
  id, inquiry_ref, intent, service_id, service_title,
  full_name, email, phone_whatsapp, country, city,
  preferred_date_or_month, family_gotra_or_notes, status, admin_notes
)
VALUES
  (
    '50000000-0000-4000-8000-000000000001',
    'INQ-2026-301',
    'e-pooja',
    'srv-nri-epooja',
    'Live NRI E-Pooja & Sankalp Vidhi (Online Video Participation)',
    'Neha & Vikram Parekh',
    'neha.parekh@example.com',
    '+17325550188',
    'United States',
    'Edison, New Jersey',
    '2026-12-18 (Margashirsha Ashtami / Morning EST)',
    'Gotra: Garg. Family members: Vikram, Neha, Kavya & Aarush Parekh. Seeking Live NRI E-Pooja for new venture blessings.',
    'new',
    NULL
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    'INQ-2026-302',
    'pooja',
    'srv-griha-pravesh',
    'Griha Pravesh & Vastu Shanti Pooja',
    'Prashantbhai Desai',
    'prashant.desai@example.in',
    '+919825144556',
    'India',
    'Surat, Gujarat',
    'Late January 2027 (Uttarayana Shubh Muhurat)',
    'Gotra: Vashistha. New 4BHK residence in Vesu, Surat. Would like Acharya desk to advise on Muhurat and arrange full Samagri.',
    'contacted',
    'Shared January Uttarayana Muhurat dates on WhatsApp.'
  ),
  (
    '50000000-0000-4000-8000-000000000003',
    'INQ-2026-303',
    'katha',
    'srv-bhagwat-katha',
    'Shrimad Bhagwat Katha & Satsang Invitation',
    'Shri Dwarkadhish Satsang Samiti (UK)',
    'committee@dwarkadhishuk.example.co.uk',
    '+447700900834',
    'United Kingdom',
    'Harrow, London',
    'July 2027 (7-Day Saptah)',
    'Community invitation for a 7-Day Shrimad Bhagwat Katha Saptah (~600 devotees daily). Seeking available July 2027 dates and travel planning call.',
    'new',
    NULL
  )
ON CONFLICT (inquiry_ref) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 9. Public Katha & Sacred Utsav Announcements (Zero Ticket Fees)
-- ----------------------------------------------------------------------------
INSERT INTO katha_events (
  id, title, occasion_type, city, state_or_country, venue_name,
  start_date_iso, end_date_iso, daily_timing_ist, language,
  host_committee, youtube_live_url, status, is_published
)
VALUES
  (
    'katha-surat-2026',
    'Shrimad Bhagwat Saptah Gyan Yagna',
    'Shrimad Bhagwat Katha',
    'Surat',
    'Gujarat, India',
    'Shri Dwarkadhish Dham Sanskar Bhavan, Adajan',
    '2026-12-20',
    '2026-12-26',
    '3:00 PM – 6:30 PM IST',
    'Gujarati & Hindi',
    'Shree Radhe Krishna Parivar & Adajan Satsang Samiti',
    'https://www.youtube.com/@raghudadaradheradhe',
    'upcoming',
    TRUE
  ),
  (
    'katha-jamnagar-2027',
    'Shri Krishna Janmotsav & Bhagwat Katha Parayan',
    'Sacred Mahotsav',
    'Jamnagar',
    'Gujarat, India',
    'Bhanushali Samaj Sanskrutik Kendra',
    '2027-01-18',
    '2027-01-24',
    '3:30 PM – 6:45 PM IST',
    'Gujarati',
    'Jamnagar Bhagwat Prem Mandal',
    'https://www.youtube.com/@raghudadaradheradhe',
    'upcoming',
    TRUE
  ),
  (
    'katha-rajkot-2026',
    'Shrimad Bhagwat Saptah — Kartik Purnima Mahotsav',
    'Shrimad Bhagwat Katha',
    'Rajkot',
    'Gujarat, India',
    'Shri Ranchhoddasji Bapu Ashram Ground',
    '2026-11-18',
    '2026-11-24',
    '3:00 PM – 6:30 PM IST',
    'Gujarati & Hindi',
    'Saurashtra Bhakti Satsang Parivar',
    'https://www.youtube.com/@raghudadaradheradhe',
    'completed',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 10. Devotee Reflections & Blessings Seed
-- ----------------------------------------------------------------------------
INSERT INTO devotee_reflections (
  id, devotee_name, city, country, region, offering_category,
  quote, is_featured, is_published
)
VALUES
  (
    'ref-nj-epooja',
    'Chirag & Neha Patel',
    'Edison, NJ',
    'United States',
    'Global / NRI',
    'Live NRI E-Pooja',
    'Joining our family Griha Shanti Sankalp live from New Jersey felt deeply serene and unhurried. Pujya Shree Raghu Dada recited every family member''s Gotra and Nakshatra with warmth and explained each Vedic mantra for our children in clear English.',
    TRUE,
    TRUE
  ),
  (
    'ref-ahd-kundli',
    'Meera & Krunal Shah',
    'Ahmedabad',
    'India',
    'India',
    'Astrology & Kundli',
    'We appreciated the calm, transparent conversation around my son''s Janma Kundli and Vivah Muhurat. Rather than creating fear, Dada offered practical remedies rooted in daily prayer and disciplined timing.',
    TRUE,
    TRUE
  ),
  (
    'ref-london-katha',
    'Harishbhai & Kokila Mehta',
    'Harrow, London',
    'United Kingdom',
    'Global / NRI',
    'Shrimad Bhagwat Katha',
    'Hosting our community''s seven-day Shrimad Bhagwat Katha with Pujya Shree Raghu Dada brought three generations together every evening. Youth and elders alike connected with his devotional narration and gentle humility.',
    TRUE,
    TRUE
  ),
  (
    'ref-mumbai-vastu',
    'Rohan & Priya Deshmukh',
    'Mumbai',
    'India',
    'India',
    'Vastu Shastra',
    'Dada reviewed our new apartment floor plan over video consultation and gave clear Vastu alignment guidance without suggesting unnecessary structural changes. The fixed IST slot started right on time and answered every question.',
    FALSE,
    TRUE
  ),
  (
    'ref-dubai-astrology',
    'Siddharth & Anjali Joshi',
    'Dubai',
    'United Arab Emirates',
    'Global / NRI',
    'Astrology & Kundli',
    'Having the booking calendar automatically convert IST slots into Gulf Standard Time made scheduling effortless. The Career & Business Muhurat session brought tremendous clarity ahead of our new venture.',
    FALSE,
    TRUE
  ),
  (
    'ref-surat-pooja',
    'Prashant & Nita Desai',
    'Surat',
    'India',
    'India',
    'Shrimad Bhagwat Katha',
    'From advising the auspicious Uttarayana Muhurat to guiding the Samagri list ahead of time, Dada''s desk coordinated our family Satsang with great care and reverence.',
    FALSE,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 11. Curated Sacred Media Library Seed
-- ----------------------------------------------------------------------------
INSERT INTO media_items (
  id, title, platform, category, external_url, youtube_video_id,
  duration_label, published_label, summary, is_featured, is_published
)
VALUES
  (
    'sm-ambaji-maha-pooja',
    'Arasur Ambaji Dham — Maha Pooja & Vedic Mantra',
    'YouTube',
    'Pooja & Yagya',
    'https://youtube.com/shorts/AL4ciiNaXRE',
    'AL4ciiNaXRE',
    'Featured Pooja • Short',
    'Margashirsha 2026',
    'Featured Maha Pooja and sacred mantra Sankalp performed at Arasur Ambaji Dham by Pujya Shree Raghu Dada.',
    TRUE,
    TRUE
  ),
  (
    'sm-gau-seva-prabhu-seva',
    'Gau Seva Vohi Prabhu Seva — Sacred Cow Seva',
    'YouTube',
    'Gau Seva',
    'https://youtube.com/shorts/KaZOEVhRU24',
    'KaZOEVhRU24',
    'Gau Seva • Short',
    'Margashirsha 2026',
    'Dedicated Gau Seva offering celebrating selfless service to Gaumata as direct devotion to the Divine.',
    TRUE,
    TRUE
  ),
  (
    'sm-astrology-puja-yagya',
    'Astrology Puja & Aushadhi Yagya Vidhi',
    'YouTube',
    'Pooja & Yagya',
    'https://youtube.com/shorts/wVgN7TJ-tks',
    'wVgN7TJ-tks',
    'Yagya & Kundli • Short',
    'Margashirsha 2026',
    'Authentic Vedic Yagya and Kundli-aligned Pooja rituals performed with sacred herbs and mantra.',
    TRUE,
    TRUE
  ),
  (
    'sm-satyanarayan-katha',
    'Shree Satyanarayan Bhagwan Katha',
    'YouTube',
    'Shrimad Bhagwat Katha',
    'https://youtube.com/shorts/nMjofiTHbw0',
    'nMjofiTHbw0',
    'Katha Discourse • Short',
    'Margashirsha 2026',
    'Traditional Satyanarayan Bhagwan Katha & family Sankalp guidance for harmony and auspiciousness.',
    TRUE,
    TRUE
  ),
  (
    'sm-ambe-maa-mantra-33s',
    'Vedic Mantra & Ambe Maa Pooja Blessing (33s)',
    'YouTube',
    'Pooja & Yagya',
    'https://youtube.com/shorts/FuAkILC_qG4',
    'FuAkILC_qG4',
    'Mantra Pooja • 33s',
    'Margashirsha 2026',
    'Focused 33-second Vedic mantra chanting and Ambe Maa blessing during live Pooja Vidhi.',
    TRUE,
    TRUE
  ),
  (
    'sm-vastu-bhumi-dosh',
    'Vastu Shastra & Bhumi Dosh Awareness',
    'YouTube',
    'Vastu Guidance',
    'https://youtube.com/shorts/O-C0uhslKoA',
    'O-C0uhslKoA',
    'Vastu Guidance • Short',
    'Margashirsha 2026',
    'Clear Vedic explanation of Bhumi Dosh and home/land Vastu remedies without superstition.',
    FALSE,
    TRUE
  ),
  (
    'sm-bhajan-gunthi-gulab',
    'Gunthi Gulab Na Re — Vyaspeeth Kirtan',
    'YouTube',
    'Bhajan & Satsang',
    'https://youtube.com/shorts/qYJI-GTLAks',
    'qYJI-GTLAks',
    'Kirtan • Short',
    'Margashirsha 2026',
    'Heartfelt Gujarati devotional bhajan from the Shrimad Bhagwat Katha Vyaspeeth.',
    FALSE,
    TRUE
  ),
  (
    'sm-bhajan-govind-damodar',
    'Govind Damodar Madhaveti Stotra',
    'YouTube',
    'Bhajan & Satsang',
    'https://youtube.com/shorts/oKMtS92SuUw',
    'oKMtS92SuUw',
    'Stotra • Short',
    'Margashirsha 2026',
    'Sacred recitation of the Govind Damodar Madhaveti Stotra for daily devotional peace.',
    FALSE,
    TRUE
  ),
  (
    'sm-bhagwat-govardhan',
    'Shrimad Bhagwat Saptah — Govardhan Puja & Humility in Bhakti',
    'YouTube',
    'Shrimad Bhagwat Katha',
    'https://www.youtube.com/@raghudadaradheradhe',
    NULL,
    'Full Katha • 2h 10m',
    'Margashirsha 2026',
    'Evening Saptah prasang exploring Shri Krishna''s Govardhan Leela as a timeless call to fearless faith, family harmony, and gratitude.',
    TRUE,
    TRUE
  ),
  (
    'sm-kundli-dasha-awareness',
    'Understanding Mahadasha & Sade Sati Without Fear',
    'Instagram',
    'Astrology & Kundli',
    'https://www.instagram.com/pujya_shree_raghudada',
    NULL,
    'Short Discourse • 1m',
    'Margashirsha 2026',
    'A clear reminder for youth and families that planetary transits invite steady prayer and disciplined action—not fear or superstition.',
    TRUE,
    TRUE
  ),
  (
    'sm-vastu-home-temple',
    'Sacred Home Mandir & Ishan Corner Alignment for Modern Homes',
    'YouTube',
    'Vastu Guidance',
    'https://www.youtube.com/@raghudadaradheradhe',
    NULL,
    'Guidance Session • 18m',
    'Kartik 2026',
    'Practical Vastu principles for apartment homeowners in India and overseas families setting up a calm daily prayer space.',
    TRUE,
    TRUE
  ),
  (
    'sm-bhajan-radhe-naam',
    'Radhe Naam Sankirtan — Evening Vrindavan Satsang',
    'YouTube',
    'Bhajan & Satsang',
    'https://www.youtube.com/@raghudadaradheradhe',
    NULL,
    'Kirtan Session • 26m',
    'Kartik 2026',
    'Devotional community kirtan and meditative Radhe-Krishna chanting recorded during a family Bhagwat Katha evening.',
    FALSE,
    TRUE
  ),
  (
    'sm-bhagwat-youth-dharma',
    'Why Today''s Youth Still Turn to Shrimad Bhagwat Geeta & Katha',
    'Instagram',
    'Shrimad Bhagwat Katha',
    'https://www.instagram.com/pujya_shree_raghudada',
    NULL,
    'Viral Reel • 58s',
    'Ashwin 2026',
    'Short highlight reflecting on career pressure, inner steadiness, and how sacred Katha speaks directly to modern Indian and NRI households.',
    FALSE,
    TRUE
  ),
  (
    'sm-astrology-muhurat-clarity',
    'Choosing an Auspicious Griha Pravesh & Vivah Muhurat',
    'Instagram',
    'Astrology & Kundli',
    'https://www.instagram.com/pujya_shree_raghudada',
    NULL,
    'Short Insight • 1m',
    'Ashwin 2026',
    'Explains how Panchang Tithi, Nakshatra, and family convenience come together when selecting sacred milestones across timezones.',
    FALSE,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;
