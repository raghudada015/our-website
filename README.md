# Pujya Shree Raghu Dada — Official Platform & Admin Operations Panel

Official web application for **Pujya Shree Raghu Dada** (Youngster Bhagwatacharya, Vedic Astrologer & Ritual Guide, son of Bhagwatacharya Pujya Shree Harshad Dada), serving devotees in India and worldwide (US, UK, Canada, UAE, Australia) in **English, ગુજરાતી, and हिन्दी**.

## Core Business & Pricing Architecture

- **Astrology & Vastu Consultations (`fixed-slot`)**:
  - Bookable online or in-person via `/book` with fixed `INR` (₹) and `USD` ($) fees, automatic `Asia/Kolkata` (IST) to visitor local timezone conversion, Razorpay checkout with server-side HMAC verification, `.ics` calendar export, printable Sacred Vouchers, and WhatsApp guidance summaries.
- **Pooja, Live NRI E-Pooja & Shrimad Bhagwat Katha (`connect-inquiry`)**:
  - Zero fixed online pricing across the entire codebase, database schema (`CHECK` constraint), structured data, CSV exports, and WhatsApp links. Devotees connect via `/contact` or the official WhatsApp desk (`+91 63555 80770`) to coordinate auspicious Muhurat, Vidhi Samagri, and Dakshina directly.

---

## 1. Local Development Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase or Razorpay credentials, the app operates seamlessly in local demo mode backed by [`src/lib/mockData.ts`](src/lib/mockData.ts) and browser `localStorage`.

---

## 2. Supabase PostgreSQL Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. In the Supabase **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql) (idempotent DDL creating all 11 tables: `services`, `availability_rules`, `date_overrides`, `blocked_ranges`, `clients`, `bookings`, `payments`, `service_inquiries`, `katha_events`, `devotee_reflections`, and `media_items`, along with the zero-price `connect-inquiry` check constraint and partial unique IST slot index).
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate initial offerings, weekly IST rules, sample consultations, Katha announcements, devotee reflections, and curated media items.
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` / Vercel.

---

## 3. Razorpay (`INR` & `USD`) & Resend Configuration

1. **Razorpay**:
   - Enable domestic (`INR`) and international (`USD`) payment methods in the Razorpay Dashboard.
   - Configure `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
   - Point a Razorpay Webhook to `https://<your-domain>/api/payments/razorpay/webhook` for `payment.captured`, `payment.failed`, and `refund.processed`.
2. **Resend**:
   - Verify your sending domain (SPF + DKIM) in [Resend](https://resend.com/).
   - Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (e.g. `Pujya Shree Raghu Dada Desk <desk@raghudada.com>`), and `DESK_NOTIFICATION_EMAIL`.

---

## 4. Photography & Site Configuration

- **Real Photography**: Drop final JPGs into `public/images/` matching the slot manifest in [`src/lib/mediaAssets.ts`](src/lib/mediaAssets.ts) (`EditorialPhotoFrame` renders a Warm Traditional sacred frame cleanly until images are added).
- **Canonical Identity**: Review social URLs, phone number, and brand metadata in [`src/lib/siteConfig.ts`](src/lib/siteConfig.ts).

---

## 5. Admin Security & Vercel Deployment

1. Set `ADMIN_PASSCODE` (or `ADMIN_DESK_PASSCODE`) to a private production passcode (never leave `1080` live) and set a random 32+ character `ADMIN_SESSION_SECRET`.
2. Set `NEXT_PUBLIC_SITE_URL` to your canonical `https://...` domain (no trailing slash).
3. Deploy to [Vercel](https://vercel.com/) and verify:
   - `GET /api/health` confirms Supabase connectivity, Razorpay, webhook, Resend, and custom passcode readiness.
   - `GET /robots.txt` disallows `/admin` and `/api/`.
   - `GET /sitemap.xml` emits canonical URLs for all public routes.
   - `npm run lint` and `npm run build` pass cleanly before every production release.
