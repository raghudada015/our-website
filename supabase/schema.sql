-- ============================================================================
-- Pujya Shree Raghu Dada — Supabase PostgreSQL Schema
-- Idempotent DDL enforcing strict business rules at the database level:
--   1. Fixed-slot consultations (Astrology & Vastu) require price_inr > 0,
--      price_usd > 0, and duration_minutes > 0.
--   2. Connect-inquiry offerings (Pooja, Live NRI E-Pooja, Bhagwat Katha)
--      MUST have price_inr IS NULL and price_usd IS NULL.
--   3. Partial unique index guarantees zero double-bookings for active IST slots.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Services Catalog
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'vedic_astrology',
      'muhurat_vastu',
      'online_pooja',
      'in_person_vidhi',
      'bhagwat_katha'
    )
  ),
  booking_mode TEXT NOT NULL CHECK (
    booking_mode IN ('fixed-slot', 'connect-inquiry')
  ),
  short_description TEXT NOT NULL,
  -- Whole currency units (e.g. 1100 = ₹1,100; 31 = $31); NULL for connect-inquiry
  price_inr INTEGER,
  price_usd INTEGER,
  pricing_label TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  supported_modes JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT services_booking_mode_pricing_check CHECK (
    (
      booking_mode = 'fixed-slot'
      AND price_inr IS NOT NULL
      AND price_inr > 0
      AND price_usd IS NOT NULL
      AND price_usd > 0
      AND duration_minutes > 0
    )
    OR
    (
      booking_mode = 'connect-inquiry'
      AND price_inr IS NULL
      AND price_usd IS NULL
    )
  )
);

CREATE INDEX IF NOT EXISTS services_active_sort_idx
  ON services (is_active, sort_order);

-- ----------------------------------------------------------------------------
-- 2. Master Weekly IST Availability Rules (0 = Sunday .. 6 = Saturday)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS availability_rules (
  day_of_week SMALLINT PRIMARY KEY CHECK (day_of_week >= 0 AND day_of_week <= 6),
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  windows JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. Single-Date IST Overrides
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS date_overrides (
  date_iso TEXT PRIMARY KEY CHECK (date_iso ~ '^\d{4}-\d{2}-\d{2}$'),
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  windows JSONB NOT NULL DEFAULT '[]'::jsonb,
  note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. Multi-Day Blocked Dates & Katha Ranges
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blocked_ranges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  start_date_iso TEXT NOT NULL CHECK (start_date_iso ~ '^\d{4}-\d{2}-\d{2}$'),
  end_date_iso TEXT NOT NULL CHECK (end_date_iso ~ '^\d{4}-\d{2}-\d{2}$'),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT blocked_ranges_date_order_check CHECK (end_date_iso >= start_date_iso)
);

CREATE INDEX IF NOT EXISTS blocked_ranges_dates_idx
  ON blocked_ranges (start_date_iso, end_date_iso);

ALTER TABLE blocked_ranges ADD COLUMN IF NOT EXISTS reason_type TEXT;
ALTER TABLE blocked_ranges ADD COLUMN IF NOT EXISTS partial_day_window JSONB;
ALTER TABLE blocked_ranges ADD COLUMN IF NOT EXISTS linked_inquiry_id TEXT;
ALTER TABLE blocked_ranges ADD COLUMN IF NOT EXISTS google_event_id TEXT;
ALTER TABLE blocked_ranges ADD COLUMN IF NOT EXISTS is_public_on_calendar BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE blocked_ranges ADD COLUMN IF NOT EXISTS notes TEXT;

-- ----------------------------------------------------------------------------
-- 5. Devotee Clients Directory
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_whatsapp TEXT NOT NULL,
  city TEXT,
  country TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (
    preferred_language IN ('en', 'gu', 'hi')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS clients_email_lower_idx
  ON clients (LOWER(email));

CREATE INDEX IF NOT EXISTS clients_phone_whatsapp_idx
  ON clients (phone_whatsapp);

-- ----------------------------------------------------------------------------
-- 6. Fixed-Slot Consultation Bookings (Astrology & Vastu)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT UNIQUE NOT NULL,
  service_id TEXT NOT NULL REFERENCES services(id) ON UPDATE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  consultation_mode TEXT NOT NULL,
  date_iso TEXT NOT NULL CHECK (date_iso ~ '^\d{4}-\d{2}-\d{2}$'),
  start_time_ist TEXT NOT NULL CHECK (start_time_ist ~ '^\d{2}:\d{2}$'),
  end_time_ist TEXT NOT NULL CHECK (end_time_ist ~ '^\d{2}:\d{2}$'),
  visitor_timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (
    status IN (
      'confirmed',
      'pending',
      'held',
      'rescheduled',
      'completed',
      'cancelled'
    )
  ),
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'USD')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  intake_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  pandit_notes TEXT,
  meeting_url TEXT,
  devotee_guidance_summary TEXT,
  reschedule_request JSONB,
  hold_expires_at TIMESTAMPTZ,
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent migration for existing databases adding online video link, devotee guidance, reschedule, Google Calendar, and slot hold columns
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS meeting_url TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS devotee_guidance_summary TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS reschedule_request JSONB;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS google_event_id TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS hold_expires_at TIMESTAMPTZ;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT;

-- Zero double-bookings guarantee for active IST slots (including held & rescheduled)
DROP INDEX IF EXISTS bookings_active_slot_unique;
CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_unique
  ON bookings (date_iso, start_time_ist)
  WHERE status IN ('confirmed', 'pending', 'held', 'rescheduled');

CREATE INDEX IF NOT EXISTS bookings_client_idx
  ON bookings (client_id, date_iso DESC);

CREATE INDEX IF NOT EXISTS bookings_held_expiry_idx
  ON bookings (hold_expires_at)
  WHERE status = 'held';

CREATE INDEX IF NOT EXISTS bookings_razorpay_order_idx
  ON bookings (razorpay_order_id)
  WHERE razorpay_order_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 7. Consultation Payments Ledger
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref TEXT UNIQUE NOT NULL,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  method TEXT,
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'USD')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL CHECK (
    status IN ('pending', 'paid', 'failed', 'refunded')
  ),
  provider_order_id TEXT,
  provider_payment_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS payments_booking_idx
  ON payments (booking_id);

CREATE UNIQUE INDEX IF NOT EXISTS payments_provider_order_unique
  ON payments (provider_order_id)
  WHERE provider_order_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS payments_provider_payment_unique
  ON payments (provider_payment_id)
  WHERE provider_payment_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 8. Unified Pooja, Live E-Pooja & Bhagwat Katha Inquiries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS service_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_ref TEXT UNIQUE NOT NULL,
  intent TEXT NOT NULL CHECK (
    intent IN ('pooja', 'e-pooja', 'katha', 'general')
  ),
  service_id TEXT REFERENCES services(id) ON UPDATE CASCADE ON DELETE SET NULL,
  service_title TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_whatsapp TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  preferred_date_or_month TEXT,
  family_gotra_or_notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'contacted', 'finalized', 'archived')
  ),
  admin_notes TEXT,
  confirmed_muhurat_label TEXT,
  devotee_guidance_note TEXT,
  ceremony_stream_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent migrations for devotee-facing Muhurat, Samagri, Live E-Pooja & Calendar approval fields
ALTER TABLE service_inquiries ADD COLUMN IF NOT EXISTS confirmed_muhurat_label TEXT;
ALTER TABLE service_inquiries ADD COLUMN IF NOT EXISTS devotee_guidance_note TEXT;
ALTER TABLE service_inquiries ADD COLUMN IF NOT EXISTS ceremony_stream_url TEXT;
ALTER TABLE service_inquiries ADD COLUMN IF NOT EXISTS decided_start_date_iso TEXT;
ALTER TABLE service_inquiries ADD COLUMN IF NOT EXISTS decided_end_date_iso TEXT;
ALTER TABLE service_inquiries ADD COLUMN IF NOT EXISTS linked_blocked_range_id TEXT;

CREATE INDEX IF NOT EXISTS service_inquiries_status_created_idx
  ON service_inquiries (status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 9. Public Katha & Sacred Utsav Announcements (Zero Ticket Fees)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS katha_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  occasion_type TEXT NOT NULL CHECK (
    occasion_type IN (
      'Shrimad Bhagwat Katha',
      'Shri Ram Katha',
      'Sacred Mahotsav',
      'Global NRI Satsang'
    )
  ),
  city TEXT NOT NULL,
  state_or_country TEXT NOT NULL,
  venue_name TEXT NOT NULL,
  start_date_iso TEXT NOT NULL,
  end_date_iso TEXT NOT NULL,
  daily_timing_ist TEXT NOT NULL,
  language TEXT NOT NULL CHECK (
    language IN ('Gujarati', 'Hindi', 'Gujarati & Hindi')
  ),
  host_committee TEXT,
  youtube_live_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (
    status IN ('upcoming', 'live-now', 'completed')
  ),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT katha_events_date_range_check CHECK (end_date_iso >= start_date_iso)
);

CREATE INDEX IF NOT EXISTS katha_events_published_start_idx
  ON katha_events (is_published, start_date_iso ASC);

-- ----------------------------------------------------------------------------
-- 10. Devotee Reflections & Blessings (Curated India & NRI Plaques)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS devotee_reflections (
  id TEXT PRIMARY KEY,
  devotee_name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('India', 'Global / NRI')),
  offering_category TEXT NOT NULL CHECK (
    offering_category IN (
      'Astrology & Kundli',
      'Vastu Shastra',
      'Live NRI E-Pooja',
      'Shrimad Bhagwat Katha'
    )
  ),
  rating SMALLINT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  quote TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE devotee_reflections
  ADD COLUMN IF NOT EXISTS rating SMALLINT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5);

CREATE INDEX IF NOT EXISTS devotee_reflections_published_featured_idx
  ON devotee_reflections (is_published, is_featured DESC, created_at DESC);

-- ----------------------------------------------------------------------------
-- 11. Curated Sacred Media Library (YouTube & Instagram)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('YouTube', 'Instagram', 'Facebook')),
  category TEXT NOT NULL CHECK (
    category IN (
      'Shrimad Bhagwat Katha',
      'Pooja & Yagya',
      'Astrology & Kundli',
      'Vastu Guidance',
      'Bhajan & Satsang',
      'Gau Seva',
      'NRI Videos'
    )
  ),
  external_url TEXT NOT NULL,
  youtube_video_id TEXT,
  duration_label TEXT NOT NULL,
  published_label TEXT NOT NULL,
  summary TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE media_items DROP CONSTRAINT IF EXISTS media_items_platform_check;
ALTER TABLE media_items ADD CONSTRAINT media_items_platform_check CHECK (platform IN ('YouTube', 'Instagram', 'Facebook'));

ALTER TABLE media_items DROP CONSTRAINT IF EXISTS media_items_category_check;
ALTER TABLE media_items ADD CONSTRAINT media_items_category_check CHECK (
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

CREATE INDEX IF NOT EXISTS media_items_published_featured_idx
  ON media_items (is_published, is_featured DESC, created_at DESC);

-- ----------------------------------------------------------------------------
-- 12. Desk Calendar & External Integrations (Google Calendar OAuth Storage)
-- Server-only tokens managed exclusively via SUPABASE_SERVICE_ROLE_KEY.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS desk_integrations (
  provider TEXT PRIMARY KEY,
  is_connected BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'disconnected',
  account_email TEXT,
  calendar_id TEXT NOT NULL DEFAULT 'primary',
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE desk_integrations ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'disconnected';

-- ----------------------------------------------------------------------------
-- 9. Row-Level Security Defaults (Public Read on Catalog & Schedule Only)
-- All writes & PII reads run through server-side Next.js routes using
-- SUPABASE_SERVICE_ROLE_KEY.
-- ----------------------------------------------------------------------------
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE date_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_ranges ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE katha_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE devotee_reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE desk_integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_active_services ON services;
CREATE POLICY public_read_active_services
  ON services FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS public_read_availability_rules ON availability_rules;
CREATE POLICY public_read_availability_rules
  ON availability_rules FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS public_read_date_overrides ON date_overrides;
CREATE POLICY public_read_date_overrides
  ON date_overrides FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS public_read_blocked_ranges ON blocked_ranges;
CREATE POLICY public_read_blocked_ranges
  ON blocked_ranges FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS public_read_published_katha_events ON katha_events;
CREATE POLICY public_read_published_katha_events
  ON katha_events FOR SELECT
  USING (is_published = TRUE);

DROP POLICY IF EXISTS public_read_published_devotee_reflections ON devotee_reflections;
CREATE POLICY public_read_published_devotee_reflections
  ON devotee_reflections FOR SELECT
  USING (is_published = TRUE);

DROP POLICY IF EXISTS public_read_published_media_items ON media_items;
CREATE POLICY public_read_published_media_items
  ON media_items FOR SELECT
  USING (is_published = TRUE);
