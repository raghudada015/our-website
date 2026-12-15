-- ============================================================================
-- Pujya Shree Raghu Dada — Idempotent Supabase Production Seed Data
-- Run after `supabase/schema.sql` to populate/sync the production catalog,
-- weekly IST availability, sample upcoming Katha blocks, verified devotee
-- reflections, all 8 official YouTube videos, and clean Dec 2026–Feb 2027 samples.
-- Safe to re-run at any time without erasing `desk_integrations` or live bookings.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Services Catalog (4 Fixed-Slot Consultations + 4 Core Inquiry Services + 8 Yagnas + 9 Pujas & Paths)
-- ----------------------------------------------------------------------------
DELETE FROM services WHERE id = 'srv-palmistry-hastrekha';

INSERT INTO services (
  id, slug, title, category, booking_mode, short_description,
  price_inr, price_usd, pricing_label, duration_minutes,
  supported_modes, highlights, is_active, sort_order
)
VALUES
  -- 4 Fixed-Slot Consultations
  (
    'srv-kundli-life',
    'complete-janma-kundli-life-guidance',
    'Complete Janma Kundli / Horoscope',
    'vedic_astrology',
    'fixed-slot',
    'Birth-chart, Mahadasha & calm Sattvik remedies via video or temple.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Birth Chart & Dasha", "Video / Temple", "Sattvik Remedies"]'::jsonb,
    TRUE,
    1
  ),
  (
    'srv-vastu-consultation',
    'home-commercial-vastu-shastra-consultation',
    'Vastu Shastra Consultation',
    'muhurat_vastu',
    'fixed-slot',
    'Zero-demolition energy balance for homes, offices & factories.',
    2100,
    51,
    NULL,
    30,
    '["online_video", "in_person_residence"]'::jsonb,
    '["Zero Demolition", "Floor Plan / Site", "Home & Factory"]'::jsonb,
    TRUE,
    2
  ),
  (
    'srv-kundli-milan',
    'marriage-compatibility-kundli-milan-vivah-muhurat',
    'Marriage Compatibility / Kundli Milan',
    'vedic_astrology',
    'fixed-slot',
    'Ashtakoot Milan, Navamsha harmony & auspicious Vivah Muhurat.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Ashtakoot Guna Milan", "Navamsha Harmony Check", "Vivah & Sagai Muhurat"]'::jsonb,
    TRUE,
    3
  ),
  (
    'srv-career-muhurat',
    'career-business-financial-muhurat',
    'Career, Business & Muhurat',
    'vedic_astrology',
    'fixed-slot',
    'Dashamsha work clarity, venture timing & Shubh Muhurat.',
    501,
    25,
    NULL,
    15,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Dashamsha D-10 Analysis", "Venture & Launch Timing", "NRI Timezone Friendly"]'::jsonb,
    TRUE,
    4
  ),
  -- Core Connect-to-Finalize Inquiry Services (price_inr = NULL, price_usd = NULL)
  (
    'srv-nri-epooja',
    'live-nri-epooja-sankalp-vidhi',
    'Live NRI E-Pooja & Sankalp Vidhi',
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
    6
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
    7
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
    8
  ),
  (
    'srv-bhagwat-katha',
    'shrimad-bhagwat-katha-satsang-invitation',
    'Shreemad Bhagwat Katha',
    'bhagwat_katha',
    'connect-inquiry',
    'Seven-day sacred Bhagwatam uniting elders and youth across India & international communities.',
    NULL,
    NULL,
    'Custom Event & Dates',
    0,
    '["on_site_katha"]'::jsonb,
    '["7-day Shreemad Bhagwat Saptah, Ram/Shiv Katha, or Devotional Pravachan", "Guidance on Pothi Yatra, Vyaspeeth, Sangeet & Mandap planning", "Direct coordination via Seva Desk (+91 63555 80770)"]'::jsonb,
    TRUE,
    9
  ),
  -- All 8 Sacred Yagnas (aligned 1:1 with SACRED_YAGNAS_LIST, price_inr = NULL, price_usd = NULL)
  (
    'yagna-grah-shanti',
    'grah-shanti-yagna',
    'Grah Shanti Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Planets & Family Peace',
    NULL,
    NULL,
    'Connect for Muhurat',
    180,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Vedic Navgraha Japa & Havan with Ahuti", "Personalized family Gotra & Nakshatra Sankalpam", "Samagri checklist & Panchang Muhurat coordinated by desk"]'::jsonb,
    TRUE,
    10
  ),
  (
    'yagna-vastu-shanti',
    'vastu-shanti-yagna',
    'Vastu Shanti Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Home & Land Harmony',
    NULL,
    NULL,
    'Connect for Muhurat',
    180,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Vastu Purusha Mandal Pujan & Havan", "Directional harmony before moving in or launch", "Full Vedic Samagri guidance from the Seva Desk"]'::jsonb,
    TRUE,
    11
  ),
  (
    'yagna-navchandi',
    'navchandi-yagna',
    'Navchandi Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Ninefold Devi Shakti Grace',
    NULL,
    NULL,
    'Connect for Muhurat',
    300,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Authentic Durga Saptashati recitations & Havan", "Auspicious Navratri or family Sankalp Muhurat", "Coordinated end-to-end with Acharya desk"]'::jsonb,
    TRUE,
    12
  ),
  (
    'yagna-ganesh',
    'ganesh-yagna',
    'Ganesh Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Obstacle-Free Auspicious Starts',
    NULL,
    NULL,
    'Connect for Muhurat',
    150,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Ganapati Atharvashirsha & Modak Ahuti Havan", "Ideal for new beginnings, home, or business launch", "Panchang Muhurat & Samagri coordinated by desk"]'::jsonb,
    TRUE,
    13
  ),
  (
    'yagna-vishnu',
    'vishnu-yagna',
    'Vishnu Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Sattvik Abundance & Prosperity',
    NULL,
    NULL,
    'Connect for Muhurat',
    180,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Vishnu Sahasranama & Purusha Sukta Havan", "Family peace, dharmic prosperity & harmony", "On-site or live NRI video Sankalp supported"]'::jsonb,
    TRUE,
    14
  ),
  (
    'yagna-rudra',
    'rudra-yagna',
    'Rudra Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Shiva Abhishek & Wellbeing',
    NULL,
    NULL,
    'Connect for Muhurat',
    180,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Shri Rudram chanting, Panchamrit Abhishek & Havan", "Ideal for Shravan, Mahashivratri & health prayers", "Live NRI video Sankalp available"]'::jsonb,
    TRUE,
    15
  ),
  (
    'yagna-laghurudra',
    'laghurudra-yagna',
    'LaghuRudra Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Elevenfold Rudri Healing Chant',
    NULL,
    NULL,
    'Connect for Muhurat',
    300,
    '["in_person_residence", "online_video"]'::jsonb,
    '["11-avarthan Shukla Yajurveda Rudrashtadhyayi Path & Havan", "Deep spiritual purification & ancestral peace", "Coordinated with Vedic pandit team via desk"]'::jsonb,
    TRUE,
    16
  ),
  (
    'yagna-satchandi',
    'satchandi-yagna',
    'Satchandi Yagna',
    'in_person_vidhi',
    'connect-inquiry',
    'Supreme Devi Shakti Protection',
    NULL,
    NULL,
    'Connect for Muhurat',
    360,
    '["in_person_residence", "online_video"]'::jsonb,
    '["100-parayan Durga Saptashati Maha Yagna", "Multi-day sankalp & Dashansh Havan Vidhi", "Full arrangements finalized directly with Seva Desk"]'::jsonb,
    TRUE,
    17
  ),
  -- All 9 Sacred Pujas, Paths & Events (aligned 1:1 with SACRED_PUJAS_PATHS_LIST, price_inr = NULL, price_usd = NULL)
  (
    'puja-home',
    'home-puja',
    'Home Puja',
    'in_person_vidhi',
    'connect-inquiry',
    'Calm Griha Pujan Blessings',
    NULL,
    NULL,
    'Connect for Muhurat',
    120,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Kalash Sthapana, Ganesh-Laxmi Pujan & Havan", "Ideal for new home, milestone, or family peace", "Muhurat & Samagri checklist shared by desk"]'::jsonb,
    TRUE,
    18
  ),
  (
    'puja-office',
    'office-puja',
    'Office Puja',
    'in_person_vidhi',
    'connect-inquiry',
    'Workspace Clarity & Growth',
    NULL,
    NULL,
    'Connect for Muhurat',
    120,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Ganesh, Saraswati & Shubh Labh workspace pujan", "Auspicious muhurat for office inauguration or Diwali", "Live online Sankalp supported for overseas offices"]'::jsonb,
    TRUE,
    19
  ),
  (
    'puja-showroom',
    'show-room-puja',
    'Show Room Puja',
    'in_person_vidhi',
    'connect-inquiry',
    'Auspicious Showroom Opening',
    NULL,
    NULL,
    'Connect for Muhurat',
    120,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Vastu-aligned opening Pujan & Vighnaharta Sankalp", "Shubh Choghadiya & Muhurat selected by Acharya", "Full Samagri guidance provided ahead of opening"]'::jsonb,
    TRUE,
    20
  ),
  (
    'puja-factory',
    'factory-puja',
    'Factory Puja',
    'in_person_vidhi',
    'connect-inquiry',
    'Industrial & Machinery Protection',
    NULL,
    NULL,
    'Connect for Muhurat',
    150,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Vishwakarma, Ayudha & Vastu Shanti factory pujan", "Team wellbeing & smooth industrial operations prayer", "Flexible site or live remote coordination"]'::jsonb,
    TRUE,
    21
  ),
  (
    'puja-festival',
    'festival-puja',
    'Festival Puja',
    'in_person_vidhi',
    'connect-inquiry',
    'Navratri & Diwali Vidhi',
    NULL,
    NULL,
    'Connect for Muhurat',
    120,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Shastric Navratri Ghatasthapana, Chopda Pujan & Shivratri", "Clear Muhurat timings for India & global timezones", "Live NRI video participation available"]'::jsonb,
    TRUE,
    22
  ),
  (
    'path-durga-saptashati',
    'durga-saptashati-path',
    'Durga Saptashati Path',
    'in_person_vidhi',
    'connect-inquiry',
    'Complete Devi Chandi Parayan',
    NULL,
    NULL,
    'Connect for Muhurat',
    180,
    '["in_person_residence", "online_video"]'::jsonb,
    '["13-chapter Devi Mahatmyam Path with Shastric Vidhi", "Auspicious Ashtami, Navami or family sankalp timing", "Live NRI video participation supported"]'::jsonb,
    TRUE,
    23
  ),
  (
    'path-sunderkand',
    'sunderkand-path',
    'Sunderkand Path',
    'in_person_vidhi',
    'connect-inquiry',
    'Devotional Hanuman Bhakti Path',
    NULL,
    NULL,
    'Connect for Muhurat',
    150,
    '["in_person_residence", "online_video"]'::jsonb,
    '["Heartfelt Shri Ramcharitmanas Sunderkand recitation", "Tuesday, Saturday & auspicious family gatherings", "Sattvik Prasad & Aarti guidance included"]'::jsonb,
    TRUE,
    24
  ),
  (
    'puja-vaidik-marriage',
    'vaidik-marriage-event',
    'Vaidik Marriage Event',
    'in_person_vidhi',
    'connect-inquiry',
    'Sacred Saptapadi Vivah Sanskar',
    NULL,
    NULL,
    'Connect for Muhurat',
    240,
    '["in_person_residence"]'::jsonb,
    '["Ganesh Sthapana, Kanyadaan, Hastamelap & Saptapadi", "Clear English, Gujarati & Hindi meaning for guests", "Pre-wedding Muhurat & Samagri checklist coordinated"]'::jsonb,
    TRUE,
    25
  ),
  (
    'puja-videsh-visa',
    'videsh-visa-puja',
    'Videsh Visa Puja',
    'online_pooja',
    'connect-inquiry',
    'Smooth Foreign Journey Sankalp',
    NULL,
    NULL,
    'Connect for Muhurat',
    60,
    '["online_video", "in_person_temple"]'::jsonb,
    '["Focused Ganesh, Hanuman & Graha Anukulya Sankalp", "Ideal before student, work, PR or visa milestones", "Join live via video from anywhere in the world"]'::jsonb,
    TRUE,
    26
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
-- 2. Master Weekly IST Availability Rules (0 = Sunday .. 6 = Saturday)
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
-- 3. Sample Date Override (Ekadashi Morning Seva — Dec 2026)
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
    'Shreemad Bhagwat Katha Saptah — Surat',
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
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  start_date_iso = EXCLUDED.start_date_iso,
  end_date_iso = EXCLUDED.end_date_iso,
  reason = EXCLUDED.reason;

-- ----------------------------------------------------------------------------
-- 5. Sample Devotee Clients
-- ----------------------------------------------------------------------------
INSERT INTO clients (id, full_name, email, phone_whatsapp, city, country, preferred_language)
VALUES
  ('20000000-0000-4000-8000-000000000001', 'Krunal Patel', 'krunal.patel@example.in', '+919825011223', 'Ahmedabad', 'India', 'gu'),
  ('20000000-0000-4000-8000-000000000002', 'Dr. Nirav Mehta', 'nirav.mehta@example.com', '+17325550194', 'Edison, NJ', 'United States', 'en')
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6. Sample Fixed-Slot Upcoming Consultation Bookings (Mid–Late Dec 2026)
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
    '2026-12-27',
    '19:30',
    '19:45',
    'America/New_York',
    'confirmed',
    'USD',
    25,
    '{"birthDate":"1986-08-19","birthTime":"06:42","birthPlace":"Vadodara, Gujarat, India","questions":"Evaluating a clinic partnership expansion in 2027 and seeking clarity on Saturn transit."}'::jsonb,
    'NRI devotee in EST; video consultation link verified.'
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    'RD-2026-1044',
    'srv-vastu-consultation',
    '20000000-0000-4000-8000-000000000001',
    'online_video',
    '2026-12-28',
    '18:00',
    '18:30',
    'Asia/Kolkata',
    'confirmed',
    'INR',
    2100,
    '{"propertyType":"4BHK Apartment","facingDirection":"North-East","questions":"Reviewing North-East entrance and mandir placement without structural demolition."}'::jsonb,
    'Ahmedabad residence Vastu plan attached via WhatsApp.'
  )
ON CONFLICT (booking_ref) DO UPDATE SET
  service_id = EXCLUDED.service_id,
  client_id = EXCLUDED.client_id,
  consultation_mode = EXCLUDED.consultation_mode,
  date_iso = EXCLUDED.date_iso,
  start_time_ist = EXCLUDED.start_time_ist,
  end_time_ist = EXCLUDED.end_time_ist,
  visitor_timezone = EXCLUDED.visitor_timezone,
  status = EXCLUDED.status,
  currency = EXCLUDED.currency,
  amount = EXCLUDED.amount,
  intake_data = EXCLUDED.intake_data,
  pandit_notes = EXCLUDED.pandit_notes,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 7. Sample Consultation Payments (Matching Exact ₹2,100 & $25 Fees)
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
    'razorpay',
    'card',
    'USD',
    25,
    'paid',
    'order_seed_kundli_1041',
    'pay_seed_kundli_1041'
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    'RCPT-RD-1044',
    '30000000-0000-4000-8000-000000000002',
    'razorpay',
    'upi',
    'INR',
    2100,
    'paid',
    'order_seed_vastu_1044',
    'pay_seed_vastu_1044'
  )
ON CONFLICT (payment_ref) DO UPDATE SET
  provider = EXCLUDED.provider,
  method = EXCLUDED.method,
  currency = EXCLUDED.currency,
  amount = EXCLUDED.amount,
  status = EXCLUDED.status,
  provider_order_id = EXCLUDED.provider_order_id,
  provider_payment_id = EXCLUDED.provider_payment_id;

-- ----------------------------------------------------------------------------
-- 8. Sample Pooja & Bhagwat Katha Inquiries (Mid–Late Dec 2026)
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
    'Live NRI E-Pooja & Sankalp Vidhi',
    'Neha & Vikram Parekh',
    'neha.parekh@example.com',
    '+17325550188',
    'United States',
    'Edison, New Jersey',
    '2026-12-19 (Margashirsha Ashtami / Morning EST)',
    'Gotra: Garg. Family members: Vikram, Neha, Kavya & Aarush Parekh. Seeking Live NRI E-Pooja & Grah Shanti Sankalp for new family venture.',
    'new',
    NULL
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    'INQ-2026-302',
    'katha',
    'srv-bhagwat-katha',
    'Shreemad Bhagwat Katha & Satsang Invitation',
    'Shri Dwarkadhish Satsang Samiti (UK)',
    'committee@dwarkadhishuk.example.co.uk',
    '+447700900834',
    'United Kingdom',
    'Harrow, London',
    'Late December 2026 Committee Review / Feb–July 2027 Saptah',
    'Community invitation for a 7-Day Shreemad Bhagwat Katha Saptah (~600 devotees daily). Seeking auspicious Muhurat dates and planning call with Seva Desk.',
    'contacted',
    'Shared initial Panchang window options on WhatsApp.'
  )
ON CONFLICT (inquiry_ref) DO UPDATE SET
  intent = EXCLUDED.intent,
  service_id = EXCLUDED.service_id,
  service_title = EXCLUDED.service_title,
  preferred_date_or_month = EXCLUDED.preferred_date_or_month,
  family_gotra_or_notes = EXCLUDED.family_gotra_or_notes,
  status = EXCLUDED.status,
  admin_notes = EXCLUDED.admin_notes,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 9. 3 Clean Upcoming Katha Yatra Events (Late Dec 2026 – Feb 2027)
-- ----------------------------------------------------------------------------
INSERT INTO katha_events (
  id, title, occasion_type, city, state_or_country, venue_name,
  start_date_iso, end_date_iso, daily_timing_ist, language,
  host_committee, youtube_live_url, status, is_published
)
VALUES
  (
    'katha-surat-2026',
    'Shreemad Bhagwat Saptah Gyan Yagna',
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
    'katha-ahmedabad-2027',
    'Mahashivratri Pavana Shreemad Bhagwat Saptah',
    'Shrimad Bhagwat Katha',
    'Ahmedabad',
    'Gujarat, India',
    'Sola Bhagwat Vidyapeeth Sanskar Hall',
    '2027-02-11',
    '2027-02-17',
    '3:00 PM – 6:30 PM IST',
    'Gujarati & Hindi',
    'Ahmedabad Hari-Bhakti Satsang Parivar',
    'https://www.youtube.com/@raghudadaradheradhe',
    'upcoming',
    TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  occasion_type = EXCLUDED.occasion_type,
  city = EXCLUDED.city,
  state_or_country = EXCLUDED.state_or_country,
  venue_name = EXCLUDED.venue_name,
  start_date_iso = EXCLUDED.start_date_iso,
  end_date_iso = EXCLUDED.end_date_iso,
  daily_timing_ist = EXCLUDED.daily_timing_ist,
  language = EXCLUDED.language,
  host_committee = EXCLUDED.host_committee,
  youtube_live_url = EXCLUDED.youtube_live_url,
  status = EXCLUDED.status,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 10. 6 Authentic Verified Devotee Reflections (India, USA, UK, Canada, UAE)
-- ----------------------------------------------------------------------------
INSERT INTO devotee_reflections (
  id, devotee_name, city, country, region, offering_category,
  rating, quote, is_featured, is_published
)
VALUES
  (
    'ref-nj-epooja',
    'Chirag & Neha Patel',
    'Edison, NJ',
    'United States',
    'Global / NRI',
    'Live NRI E-Pooja',
    5,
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
    5,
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
    5,
    'Hosting our community''s seven-day Shreemad Bhagwat Katha with Pujya Shree Raghu Dada brought three generations together every evening. Youth and elders alike connected with his devotional narration and gentle humility.',
    TRUE,
    TRUE
  ),
  (
    'ref-toronto-milan',
    'Harshvardhan & Krishna Joshi',
    'Brampton, Toronto',
    'Canada',
    'Global / NRI',
    'Astrology & Kundli',
    5,
    'Pujya Shree Raghu Dada explained Ashtakoot Kundli Milan and auspicious Vivah Muhurat windows in Canada time with genuine clarity. Both families felt peaceful confidence without any superstition.',
    FALSE,
    TRUE
  ),
  (
    'ref-dubai-vastu',
    'Sandeep & Meera Trivedi',
    'Dubai',
    'United Arab Emirates',
    'Global / NRI',
    'Vastu Shastra',
    5,
    'Having the booking calendar automatically convert IST slots into Gulf Standard Time made scheduling effortless. The non-demolition Vastu review brought tremendous clarity before moving into our new home.',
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
    5,
    'From advising the auspicious Uttarayana Muhurat to guiding the Samagri list ahead of time, Dada''s desk coordinated our family Satsang with great care and reverence.',
    FALSE,
    TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  devotee_name = EXCLUDED.devotee_name,
  city = EXCLUDED.city,
  country = EXCLUDED.country,
  region = EXCLUDED.region,
  offering_category = EXCLUDED.offering_category,
  rating = EXCLUDED.rating,
  quote = EXCLUDED.quote,
  is_featured = EXCLUDED.is_featured,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

-- ----------------------------------------------------------------------------
-- 11. All 9 Official YouTube Videos (Matches INITIAL_SACRED_MEDIA 100%)
-- ----------------------------------------------------------------------------
ALTER TABLE media_items DROP CONSTRAINT IF EXISTS media_items_platform_check;
ALTER TABLE media_items ADD CONSTRAINT media_items_platform_check
  CHECK (platform IN ('YouTube', 'Instagram', 'Facebook'));

ALTER TABLE media_items DROP CONSTRAINT IF EXISTS media_items_category_check;
ALTER TABLE media_items ADD CONSTRAINT media_items_category_check
  CHECK (
    category IN (
      'Shrimad Bhagwat Katha',
      'Pooja & Yagya',
      'Astrology & Kundli',
      'Vastu Guidance',
      'Bhajan & Satsang',
      'Gau Seva',
      'NRI Videos'
    )
  );

DELETE FROM media_items
WHERE id IN (
  'sm-bhagwat-govardhan',
  'sm-kundli-dasha-awareness',
  'sm-vastu-home-temple',
  'sm-bhajan-radhe-naam',
  'sm-bhagwat-youth-dharma',
  'sm-astrology-muhurat-clarity'
);

INSERT INTO media_items (
  id, title, platform, category, external_url, youtube_video_id,
  duration_label, published_label, summary, is_featured, is_published
)
VALUES
  (
    'sm-ambaji-maha-pooja',
    'Ambaji Dham Maha Pooja & Sacred Vedic Mantra',
    'YouTube',
    'Pooja & Yagya',
    'https://youtube.com/shorts/AL4ciiNaXRE',
    'AL4ciiNaXRE',
    'Featured Pooja • YouTube Short',
    'Margashirsha 2026',
    'Sacred Maha Pooja and mantra sankalp at Arasur Ambaji Dham performed by Pujya Shree Raghu Dada.',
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
    'Gau Seva • YouTube Short',
    'Margashirsha 2026',
    'Dedicated Gau Seva glimpse celebrating compassion, dharma, and sacred service to Gaumata.',
    TRUE,
    TRUE
  ),
  (
    'sm-astrology-puja-yagya',
    'Vedic Astrology Puja & Aushadhi Yagya Vidhi',
    'YouTube',
    'Pooja & Yagya',
    'https://youtube.com/shorts/wVgN7TJ-tks',
    'wVgN7TJ-tks',
    'Kundli & Yagya • YouTube Short',
    'Margashirsha 2026',
    'Authentic Vedic Yagya and Kundli-remedy Pooja performed with sacred herbs and mantra chanting.',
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
    'Sacred Katha • YouTube Short',
    'Margashirsha 2026',
    'Devotional Satyanarayan Bhagwan Katha & Sankalp narration for peace, family unity, and blessings.',
    TRUE,
    TRUE
  ),
  (
    'sm-ambe-maa-mantra-33s',
    'Vedic Mantra & Ambe Maa Pooja Blessing (0:33)',
    'YouTube',
    'Pooja & Yagya',
    'https://youtube.com/shorts/FuAkILC_qG4',
    'FuAkILC_qG4',
    '0:33 • Mantra & Pooja',
    'Margashirsha 2026',
    '33-second Vedic mantra recitation and Ambe Maa Pooja blessing for strength and peace.',
    TRUE,
    TRUE
  ),
  (
    'sm-vastu-bhumi-dosh',
    'Vastu & Bhumi Dosh Shastra Guidance',
    'YouTube',
    'Vastu Guidance',
    'https://youtube.com/shorts/O-C0uhslKoA',
    'O-C0uhslKoA',
    'Vastu Guidance • YouTube Short',
    'Margashirsha 2026',
    'Understanding Bhumi Dosh and practical Vedic Vastu alignment for homes and land.',
    FALSE,
    TRUE
  ),
  (
    'sm-bhajan-gunthi-gulab',
    'Gunthi Gulab Na Re — Devotional Katha Kirtan',
    'YouTube',
    'Bhajan & Satsang',
    'https://youtube.com/shorts/qYJI-GTLAks',
    'qYJI-GTLAks',
    'Bhajan & Kirtan • YouTube Short',
    'Margashirsha 2026',
    'Soulful Gujarati devotional kirtan from the Shrimad Bhagwat Katha Vyaspeeth.',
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
    'Stotra Recitation • YouTube Short',
    'Margashirsha 2026',
    'Melodious recitation of Govind Damodar Madhaveti Stotra inspiring daily Krishna-bhakti.',
    FALSE,
    TRUE
  ),
  (
    'sm-mxn0cjb8',
    'Horoscope Puja Online South Africa 🇿🇦 in India 🇮🇳',
    'YouTube',
    'NRI Videos',
    'https://youtube.com/shorts/Ez3nQHhxpkk',
    'Ez3nQHhxpkk',
    'NRI Videos • Short • YouTube',
    'Margashirsha 2026',
    'Live NRI online horoscope consultation and Vedic Sankalp Pooja performed in India for devotees in South Africa.',
    FALSE,
    TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  platform = EXCLUDED.platform,
  category = EXCLUDED.category,
  external_url = EXCLUDED.external_url,
  youtube_video_id = EXCLUDED.youtube_video_id,
  duration_label = EXCLUDED.duration_label,
  published_label = EXCLUDED.published_label,
  summary = EXCLUDED.summary,
  is_featured = EXCLUDED.is_featured,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();
