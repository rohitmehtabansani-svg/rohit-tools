# ROHIT TOOLS

**One Platform, Multiple Digital Services.**

A completely independent, scalable multi-service SaaS web application built with Next.js App Router, TypeScript, Tailwind CSS v4, and Supabase (PostgreSQL + Auth + Storage + strict RLS).

> **Important:** Do **not** connect this project to any existing Rohit Online Center website or Supabase project. Create a brand-new Supabase project specifically for ROHIT TOOLS.

## Included Modules

- **Public SaaS Website:** Homepage, live search & category filtering (`/services`), pricing schedule (`/pricing`), About (`/about`), Contact with DB-backed tickets (`/contact`), editable Privacy Policy (`/privacy`) and Terms (`/terms`).
- **Complete Auth System:** Register, Login, Logout, Forgot Password, Password Reset, Email Verification callback, Profile & Settings.
- **Modular Service Registry:** Add future tools (ID Card Maker, Visiting Card Maker, Resume Maker, Passport Photo Maker, etc.) under `src/lib/services/registry.ts` without modifying core auth, wallet, or dashboard code.
- **Shok Sandesh Maker (Live Service #1):**
  - Full Hindi information form & dynamic ceremony rows
  - Auto Hindi weekday calculation from date pickers
  - 5 traditional editable card templates with floral SVG corners, garlands, arch header, and double-line borders
  - Font selector (`Noto Sans Devanagari`, `Mangal`, plus built-in **Kruti Dev 010 → Unicode** converter)
  - Font scale, line spacing, alignment, padding, border, and color controls
  - Custom portrait & decorative image uploads (type & 5 MB validated)
  - Private project saving & editing
  - **Exact A4 Portrait (`210mm × 297mm`)** layouts: **1-up**, **2-up**, and **4-up (2×2)** with cutting guides
  - **Vector PDF Export** (`POST /api/pdf/shok-sandesh` via Chromium + HarfBuzz Devanagari shaping) + exact **Direct Browser Print** (`@media print`)
- **Future-Ready Wallet & Gift Card Architecture:** 15-table PostgreSQL schema with locked atomic RPCs (`redeem_gift_card`, `deduct_service_credits`, `admin_adjust_wallet`), immutable append-only ledger (`wallet_transactions`), SHA-256 hashed gift card codes, and inactive-by-default payment feature flags.
- **Secure Admin Panel (`/admin`):** Analytics, service enable/disable & pricing config, users & wallet adjustments, card templates, gift card batch generator, wallet transaction monitor, support tickets, and site/announcement/payment settings.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Create a **new** Supabase project (Free tier) and run the SQL migrations in order in the Supabase SQL Editor:
   - `supabase/migrations/0001_init_schema.sql`
   - `supabase/migrations/0002_rls_and_security.sql`
   - `supabase/migrations/0003_wallet_rpcs.sql`
   - `supabase/migrations/0004_storage.sql`
   - `supabase/migrations/0005_seed.sql`
   - `supabase/migrations/0006_print_portal_recharge.sql`
4. Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
5. Sign up once, then grant yourself `super_admin`:
   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'super_admin' from public.profiles where email = 'you@example.com'
   on conflict do nothing;
   ```
6. Open `/admin` → **Site & UPI** and enter your UPI ID (`yourname@ybl` / `yourname@upi`) to activate **0% fee UPI QR + UTR wallet recharge** automatically!
7. Push code to **GitHub Free**, then deploy free on **Netlify** or **Vercel** (or **Cloudflare** with OpenNext) using the same two Supabase env vars.

## Free Government APIs Included
- **India Post Pincode API** (`GET /api/utils/pincode?pin=XXXXXX`) — 100% free, no API key required. Auto-fills Post Office, District & State inside Shok Sandesh Maker.
- For citizen documents (Aadhaar, PAN, DL), integrate **only official API Setu / DigiLocker** after formal approval and user consent.

## Print Portal Wallet Flow (₹0 Fee)
1. User signs up & opens **Wallet & Recharge** (`/wallet`).
2. Auto-generated **UPI QR code** appears for the chosen amount.
3. User pays via PhonePe / GPay / Paytm and submits their **UTR / Transaction ID**.
4. Admin opens `/admin` → **UPI Recharges** and clicks **Approve** (1 click) → wallet balance updates atomically with immutable ledger record.
5. Paid service charges deduct server-side via `POST /api/services/charge` (`deduct_service_credits` RPC).
6. Start the development server:
   ```bash
   npm run dev
   ```

## Exact A4 Printing Tips

- Paper Size: **A4 (210 × 297 mm)**
- Orientation: **Portrait**
- Margins: **None**
- Scale: **100% (Actual Size)**
- Background Graphics: **Enabled**

## Vector PDF Deployment Note

- On Windows/Linux hosts with Chrome or Edge installed, `POST /api/pdf/shok-sandesh` automatically generates a true vector PDF with HarfBuzz Devanagari shaping and embedded `Noto Sans Devanagari` fonts.
- On serverless hosts without Chromium, users automatically fall back to exact vector browser Print → Save as PDF (or you can point `CHROME_EXECUTABLE_PATH` to a bundled Chromium binary).
