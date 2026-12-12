# Production Go-Live Checklist — Pujya Shree Raghu Dada

This runbook covers everything required to take the **Pujya Shree Raghu Dada** platform from local demo mode (`localStorage` + `mockData.ts`) to full live production with Supabase PostgreSQL, Razorpay dual-currency (`INR` & `USD`) payments, Resend notifications, and Vercel hosting.

---

## 1. Drop-In Photography (`public/images/`)

Place real photographs into `public/images/` using these exact filenames from [`src/lib/mediaAssets.ts`](src/lib/mediaAssets.ts). Until a file exists, `EditorialPhotoFrame` renders a Warm Traditional sacred frame automatically with zero broken-image icons.

| Slot | Target Path | Recommended Size | Aspect Ratio | Used On |
| :--- | :--- | :--- | :--- | :--- |
| Home Hero Portrait | `public/images/raghudada-hero.jpg` | `1200x1500` | `4:5` | Home (`/`) |
| Lineage Vyaspeeth | `public/images/katha-lineage.jpg` | `1200x900` | `4:3` | Home (`/`) |
| About Hero Portrait | `public/images/raghudada-about-portrait.jpg` | `1200x1500` | `4:5` | About (`/about`) |
| Gallery — Katha Stage | `public/images/katha-stage.jpg` | `1200x900` | `4:3` | About (`/about`) |
| Gallery — Vedic Pooja | `public/images/vedic-pooja.jpg` | `1200x900` | `4:3` | About (`/about`) |
| Gallery — Online Guidance | `public/images/global-guidance-session.jpg` | `1200x900` | `4:3` | About (`/about`) |
| Featured Katha Spotlight | `public/images/katha-spotlight.jpg` | `1600x900` | `16:9` | Media (`/media`) |

---

## 2. Supabase PostgreSQL Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and execute [`supabase/schema.sql`](supabase/schema.sql) first to create all 8 tables (`services`, `availability_rules`, `date_overrides`, `blocked_ranges`, `clients`, `bookings`, `payments`, `service_inquiries`), RLS defaults, `fixed-slot` vs. `connect-inquiry` pricing `CHECK` constraints, and the `bookings_active_slot_unique` partial unique index.
3. Execute [`supabase/seed.sql`](supabase/seed.sql) to populate the initial 8 services, 7 weekly IST rules, Katha blocks, and starter records.
4. From **Project Settings → API**, copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never prefix with `NEXT_PUBLIC_`)*

---

## 3. Razorpay Live & Webhook Setup (`INR` & `USD`)

> Fixed-slot online payments are exclusively for **Astrology & Vastu Consultations**. Pooja, Live NRI E-Pooja, and Shrimad Bhagwat Katha remain connect-to-finalize via `/contact`.

1. Ensure both domestic (`INR` — UPI, domestic cards, NetBanking) and international (`USD` — Visa/Mastercard/Amex) payments are enabled on your Razorpay account.
2. In **Razorpay Dashboard → Settings → API Keys**, generate keys and set:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
3. In **Razorpay Dashboard → Settings → Webhooks**, add a webhook pointing to:
   - `https://<your-domain>/api/payments/razorpay/webhook`
4. Subscribe to these events:
   - `payment.captured`
   - `payment.failed`
   - `refund.processed`
5. Set the webhook secret in `RAZORPAY_WEBHOOK_SECRET`.

---

## 4. Resend Domain & Email Notifications

1. Add and verify your sending domain (e.g., `raghudada.com`) in [Resend](https://resend.com/) (SPF + DKIM DNS records).
2. Configure environment variables:
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL` (e.g., `Pujya Shree Raghu Dada Desk <desk@raghudada.com>`)
   - `DESK_NOTIFICATION_EMAIL` (receiving internal alerts for new paid consultations and Pooja/Katha inquiries)

---

## 5. Vercel Deployment & Security Hardening

1. Import the repository into Vercel and copy all variables from [`.env.example`](.env.example).
2. **Replace demo admin credentials before going live**:
   - Set `NEXT_PUBLIC_SITE_URL` to your canonical `https://...` URL (no trailing slash).
   - Set a strong custom `ADMIN_DESK_PASSCODE` (must not stay `1080`).
   - Generate a 32+ character `ADMIN_SESSION_SECRET` (e.g., `openssl rand -hex 32`).
3. Deploy and connect your custom domain in Vercel.
4. Verify live diagnostics and crawl endpoints after deployment:
   - `GET /api/health` → confirm `status: "healthy"`, `database: "supabase"`, `databaseReachable: true`, `payments: "razorpay-live-or-test"`, `webhook: true`, `email: true`, and `adminPasscodeCustom: true`.
   - `GET /robots.txt` → confirms `/admin` and `/api/` are disallowed.
   - `GET /sitemap.xml` → confirms all public routes resolve with your canonical `NEXT_PUBLIC_SITE_URL`.
