-- ============================================================================
-- Pujya Shree Raghu Dada — Client Demo Showcase Dataset (Idempotent)
-- ============================================================================
-- Run this script when you want realistic showcase consultations, payments,
-- Pooja/Katha inquiries, and upcoming 2027 Katha Yatra events visible in the
-- Admin Portal, /katha, and /track for client walkthroughs.
--
-- Notes:
--   * Never alters `services`, `availability_rules`, `media_items`,
--     `devotee_reflections`, or `desk_integrations`.
--   * Uses `order_seed_*` / `pay_seed_*` payment IDs so the Admin Payments
--     Ledger automatically tags them as `Sample / Test Record`.
--   * Schedules bookings on Dec 23–Jan 04 and Katha blocks in mid-Jan 2027 so
--     immediate Dec 20–31 consultation slots remain open for live `/book` tests.
--   * Before final public go-live, run `supabase/reset_and_seed.sql` to wipe
--     all sample rows cleanly while preserving Google Calendar tokens.
-- ============================================================================

-- 1. Showcase Devotee Clients (India & Global NRI)
INSERT INTO clients (
  id, full_name, email, phone_whatsapp, city, country, preferred_language
)
VALUES
  (
    '11111111-1111-4111-8111-111111111001',
    'Aarav & Priya Mehta',
    'aarav.mehta.demo@example.com',
    '+91 98250 11223',
    'Surat, Gujarat',
    'India',
    'gu'
  ),
  (
    '11111111-1111-4111-8111-111111111002',
    'Rohanbhai Deshmukh',
    'rohan.deshmukh.demo@example.com',
    '+91 98201 44556',
    'Mumbai, Maharashtra',
    'India',
    'hi'
  ),
  (
    '11111111-1111-4111-8111-111111111003',
    'Devanshi & Siddharth Shah',
    'devanshi.shah.demo@example.com',
    '+1 732 555 0148',
    'Edison, New Jersey',
    'United States',
    'en'
  ),
  (
    '11111111-1111-4111-8111-111111111004',
    'Karan & Nidhi Patel',
    'karan.patel.demo@example.com',
    '+91 98980 33445',
    'Ahmedabad, Gujarat',
    'India',
    'gu'
  ),
  (
    '11111111-1111-4111-8111-111111111005',
    'Neha & Vikram Kapoor',
    'neha.kapoor.demo@example.com',
    '+44 7700 900412',
    'Harrow, London',
    'United Kingdom',
    'en'
  )
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  email = EXCLUDED.email,
  phone_whatsapp = EXCLUDED.phone_whatsapp,
  city = EXCLUDED.city,
  country = EXCLUDED.country,
  preferred_language = EXCLUDED.preferred_language;

-- 2. Showcase Fixed-Slot Consultations (`bookings`)
--    Note: `amount` column stores MAJOR currency units (501 = ₹501, 2100 = ₹2,100, 25 = $25).
INSERT INTO bookings (
  id, booking_ref, service_id, client_id, consultation_mode,
  date_iso, start_time_ist, end_time_ist, visitor_timezone,
  status, currency, amount, intake_data, pandit_notes,
  meeting_url, devotee_guidance_summary, razorpay_order_id
)
VALUES
  (
    '22222222-2222-4222-8222-222222222001',
    'RD-2026-DEMO01',
    'srv-kundli-life',
    '11111111-1111-4111-8111-111111111001',
    'online_video',
    '2026-12-23',
    '10:00',
    '10:15',
    'Asia/Kolkata',
    'confirmed',
    'INR',
    501,
    '{"birthDate":"1994-08-19","birthTime":"07:42","birthPlace":"Surat, Gujarat","primaryQuestions":"Career transition & family Griha Shanti guidance for 2027."}'::jsonb,
    'Review Guru Mahadasha & Saturn transit ahead of call.',
    'https://meet.google.com/demo-kundli-room',
    'Please keep birth chart details handy 5 minutes before the IST session.',
    'order_seed_2026_demo01'
  ),
  (
    '22222222-2222-4222-8222-222222222002',
    'RD-2026-DEMO02',
    'srv-vastu-consultation',
    '11111111-1111-4111-8111-111111111002',
    'online_video',
    '2026-12-26',
    '17:00',
    '17:30',
    'Asia/Kolkata',
    'confirmed',
    'INR',
    2100,
    '{"propertyType":"Commercial Office / Showroom","facingDirection":"North-East (Ishan)","primaryQuestions":"New textile office layout balance without structural demolition."}'::jsonb,
    'Floor plan compass check scheduled.',
    'https://meet.google.com/demo-vastu-room',
    'Keep compass directions and floor plan PDF ready on WhatsApp.',
    'order_seed_2026_demo02'
  ),
  (
    '22222222-2222-4222-8222-222222222003',
    'RD-2026-DEMO03',
    'srv-kundli-milan',
    '11111111-1111-4111-8111-111111111003',
    'online_video',
    '2026-12-29',
    '19:00',
    '19:15',
    'America/New_York',
    'confirmed',
    'USD',
    25,
    '{"birthDate":"1996-11-11","birthTime":"14:15","birthPlace":"Ahmedabad, Gujarat","partnerBirthDate":"1995-04-06","partnerBirthTime":"09:30","partnerBirthPlace":"Edison, NJ, USA","primaryQuestions":"Ashtakoot Milan & auspicious May 2027 Vivah Muhurat."}'::jsonb,
    'Both families joining online from New Jersey & Ahmedabad.',
    'https://meet.google.com/demo-milan-room',
    'Slot auto-synced for 8:30 AM EST (7:00 PM IST).',
    'order_seed_2026_demo03'
  ),
  (
    '22222222-2222-4222-8222-222222222004',
    'RD-2027-DEMO04',
    'srv-career-muhurat',
    '11111111-1111-4111-8111-111111111004',
    'in_person_temple',
    '2027-01-04',
    '11:00',
    '11:15',
    'Asia/Kolkata',
    'confirmed',
    'INR',
    501,
    '{"birthDate":"1991-02-24","birthTime":"06:10","birthPlace":"Rajkot, Gujarat","primaryQuestions":"New manufacturing unit Bhoomi Pujan & inauguration Muhurat in February 2027."}'::jsonb,
    'Surat Ashram in-person consultation.',
    NULL,
    'In-person Surat Seva Desk consultation confirmed.',
    'order_seed_2027_demo04'
  ),
  (
    '22222222-2222-4222-8222-222222222005',
    'RD-2026-DEMO05',
    'srv-kundli-life',
    '11111111-1111-4111-8111-111111111005',
    'online_video',
    '2026-12-18',
    '18:30',
    '18:45',
    'Europe/London',
    'completed',
    'USD',
    25,
    '{"birthDate":"1990-07-03","birthTime":"21:20","birthPlace":"Vadodara, Gujarat","primaryQuestions":"Annual horoscope alignment & child education Sankalp."}'::jsonb,
    'Completed with Vishnu Sahasranam & Thursday Dana guidance.',
    'https://meet.google.com/demo-uk-completed',
    'Sattvik Sankalp summary shared with family.',
    'order_seed_2026_demo05'
  )
ON CONFLICT (id) DO UPDATE SET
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
  meeting_url = EXCLUDED.meeting_url,
  devotee_guidance_summary = EXCLUDED.devotee_guidance_summary;

-- 3. Showcase Payments Ledger (`payments`)
INSERT INTO payments (
  id, payment_ref, booking_id, provider, method,
  currency, amount, status, provider_order_id, provider_payment_id
)
VALUES
  (
    '33333333-3333-4333-8333-333333333001',
    'PAY-DEMO-01',
    '22222222-2222-4222-8222-222222222001',
    'razorpay',
    'upi',
    'INR',
    501,
    'paid',
    'order_seed_2026_demo01',
    'pay_seed_2026_demo01'
  ),
  (
    '33333333-3333-4333-8333-333333333002',
    'PAY-DEMO-02',
    '22222222-2222-4222-8222-222222222002',
    'razorpay',
    'netbanking',
    'INR',
    2100,
    'paid',
    'order_seed_2026_demo02',
    'pay_seed_2026_demo02'
  ),
  (
    '33333333-3333-4333-8333-333333333003',
    'PAY-DEMO-03',
    '22222222-2222-4222-8222-222222222003',
    'razorpay',
    'card',
    'USD',
    25,
    'paid',
    'order_seed_2026_demo03',
    'pay_seed_2026_demo03'
  ),
  (
    '33333333-3333-4333-8333-333333333004',
    'PAY-DEMO-04',
    '22222222-2222-4222-8222-222222222004',
    'razorpay',
    'upi',
    'INR',
    501,
    'paid',
    'order_seed_2027_demo04',
    'pay_seed_2027_demo04'
  ),
  (
    '33333333-3333-4333-8333-333333333005',
    'PAY-DEMO-05',
    '22222222-2222-4222-8222-222222222005',
    'razorpay',
    'card',
    'USD',
    25,
    'paid',
    'order_seed_2026_demo05',
    'pay_seed_2026_demo05'
  )
ON CONFLICT (id) DO UPDATE SET
  booking_id = EXCLUDED.booking_id,
  method = EXCLUDED.method,
  currency = EXCLUDED.currency,
  amount = EXCLUDED.amount,
  status = EXCLUDED.status;

-- 4. Showcase Pooja, E-Pooja & Bhagwat Katha Inquiries (`service_inquiries`)
INSERT INTO service_inquiries (
  id, inquiry_ref, intent, service_id, service_title,
  full_name, email, phone_whatsapp, country, city,
  preferred_date_or_month, family_gotra_or_notes, status,
  admin_notes, confirmed_muhurat_label, devotee_guidance_note, ceremony_stream_url
)
VALUES
  (
    '44444444-4444-4444-8444-444444444001',
    'INQ-2026-DEMO01',
    'e-pooja',
    'srv-nri-epooja',
    'Live NRI E-Pooja & Sankalp Vidhi',
    'Chirag & Neha Patel',
    'chirag.patel.demo@example.com',
    '+1 908 555 0172',
    'United States',
    'Edison, NJ',
    'January 2027 (Uttarayana)',
    'Bharadwaj Gotra • Requesting family Griha Shanti & Satyanarayan Sankalp via live video on a weekend morning EST.',
    'new',
    'Priority NRI weekend callback.',
    NULL,
    NULL,
    NULL
  ),
  (
    '44444444-4444-4444-8444-444444444002',
    'INQ-2026-DEMO02',
    'katha',
    'srv-bhagwat-katha',
    'Shreemad Bhagwat Katha',
    'Shree Vallabh Parivar Mandal',
    'vallabh.mandal.demo@example.com',
    '+91 98242 55667',
    'India',
    'Rajkot, Gujarat',
    'February 2027 (7-Day Saptah)',
    'Community 7-day Shreemad Bhagwat Saptah Mahotsav with Pothi Yatra, Govardhan Utsav & Rukmini Vivah.',
    'contacted',
    'Initial date discussion completed on WhatsApp; venue details awaited.',
    NULL,
    NULL,
    NULL
  ),
  (
    '44444444-4444-4444-8444-444444444003',
    'INQ-2026-DEMO03',
    'pooja',
    'puja-videsh-visa',
    'Videsh Visa Puja',
    'Hetvi & Mihir Joshi',
    'hetvi.joshi.demo@example.com',
    '+91 97270 88991',
    'India',
    'Vadodara, Gujarat',
    'Late December 2026',
    'Kashyap Gotra • Seeking Videsh Visa Puja & Ganesh Sankalp ahead of UK Tier-2 visa biometrics.',
    'new',
    NULL,
    NULL,
    NULL,
    NULL
  ),
  (
    '44444444-4444-4444-8444-444444444004',
    'INQ-2026-DEMO04',
    'e-pooja',
    'yagna-navchandi',
    'Navchandi Yagna',
    'Harishbhai & Kokila Mehta',
    'harish.mehta.demo@example.com',
    '+44 7911 123456',
    'United Kingdom',
    'Harrow, London',
    '08 Jan 2027 • Morning',
    'Vashishtha Gotra • Annual family Navchandi Yagna Sankalp joining online from London.',
    'finalized',
    'Muhurat finalized with host family.',
    'Fri, 8 Jan 2027 • 09:00 AM IST (03:30 AM GMT)',
    'Please keep copper kalash, red flowers & family Sankalp list ready 15 minutes early.',
    'https://meet.google.com/demo-epooja-navchandi'
  )
ON CONFLICT (id) DO UPDATE SET
  intent = EXCLUDED.intent,
  service_id = EXCLUDED.service_id,
  service_title = EXCLUDED.service_title,
  status = EXCLUDED.status,
  confirmed_muhurat_label = EXCLUDED.confirmed_muhurat_label,
  devotee_guidance_note = EXCLUDED.devotee_guidance_note,
  ceremony_stream_url = EXCLUDED.ceremony_stream_url;

-- 5. Showcase Katha Yatra Events (`katha_events`) — Jan & Feb 2027
INSERT INTO katha_events (
  id, title, occasion_type, city, state_or_country, venue_name,
  start_date_iso, end_date_iso, daily_timing_ist, language,
  host_committee, youtube_live_url, status, is_published
)
VALUES
  (
    'katha-surat-uttaryan-2027',
    'Shreemad Bhagwat Saptah Gyan Yagna',
    'Shrimad Bhagwat Katha',
    'Surat',
    'Gujarat, India',
    'Shree Dwarkadhish Dham Grounds, Vesu',
    '2027-01-14',
    '2027-01-20',
    '03:30 PM – 07:00 PM IST',
    'Gujarati',
    'Shree Dwarkadhish Satsang Samiti',
    'https://www.youtube.com/@raghudadaradheradhe',
    'upcoming',
    TRUE
  ),
  (
    'katha-ahmedabad-mahotsav-2027',
    'Vasanta Panchami Bhagwat Katha & Yagna',
    'Sacred Mahotsav',
    'Ahmedabad',
    'Gujarat, India',
    'Sola Bhagwat Vidyapith Auditorium',
    '2027-02-01',
    '2027-02-07',
    '04:00 PM – 07:30 PM IST',
    'Gujarati & Hindi',
    'Navrangpura Seva Trust',
    'https://www.youtube.com/@raghudadaradheradhe',
    'upcoming',
    TRUE
  ),
  (
    'katha-nri-satsang-2027',
    'Global NRI Live Gita & Bhagwat Satsang',
    'Global NRI Satsang',
    'Online Worldwide',
    'USA / UK / Canada / UAE',
    'YouTube Live & Dedicated Zoom Sankalp',
    '2027-02-15',
    '2027-02-17',
    '07:30 PM – 09:00 PM IST',
    'Gujarati & Hindi',
    'Pujya Shree Raghu Dada Seva Desk',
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
  status = EXCLUDED.status,
  is_published = EXCLUDED.is_published;

-- 6. Upcoming Katha Travel Block (Mid-Jan 2027 so Dec 20–Jan 02 `/book` stays open)
INSERT INTO blocked_ranges (
  id, title, reason_type, start_date_iso, end_date_iso, reason,
  is_public_on_calendar, notes
)
VALUES
  (
    '55555555-5555-4555-8555-555555555001',
    'Surat Shreemad Bhagwat Saptah Yagna',
    'katha',
    '2027-01-14',
    '2027-01-20',
    'Shreemad Bhagwat Saptah Gyan Yagna (Surat)',
    TRUE,
    'Auto-linked Katha Yatra week; consultation slots paused on Vyaspeeth days.'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  reason_type = EXCLUDED.reason_type,
  start_date_iso = EXCLUDED.start_date_iso,
  end_date_iso = EXCLUDED.end_date_iso,
  reason = EXCLUDED.reason,
  is_public_on_calendar = EXCLUDED.is_public_on_calendar;
