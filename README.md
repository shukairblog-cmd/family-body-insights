# FamilyBody Insights

A production-ready, bilingual (Arabic/English) family health dashboard for tracking InBody body composition results, comparing progress, and generating smart health insights.

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts
- **Backend**: Supabase (PostgreSQL, Auth, Storage, RLS)
- **i18n**: next-intl — full RTL/LTR support
- **Deployment**: Vercel

---

## Quick Start

### 1. Clone & Install

```bash
cd "FamilyBody Insights"
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env.local
```

Fill in:
- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your anon key
- `SUPABASE_SERVICE_ROLE_KEY` — service role key (server-side)
- `MISTRAL_API_KEY` — (optional) for OCR image import via Mistral AI

### 3. Set Up Supabase

**Run the migration** in your Supabase SQL editor:
```sql
-- Copy and run: supabase/migrations/001_initial_schema.sql
```

**Create storage buckets** in Supabase Dashboard → Storage:
- `avatars` (public)
- `inbody-images` (private)

**Enable Google Auth** in Supabase Dashboard → Authentication → Providers.

**Seed data** (development only):
```sql
-- Copy and run: supabase/seed.sql
-- Update UUIDs with real auth.users IDs after signing up
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — defaults to Arabic (RTL).

Switch to English: [http://localhost:3000/en](http://localhost:3000/en)

---

## Project Structure

```
src/
├── app/
│   ├── [locale]/
│   │   ├── page.tsx                    # Landing page
│   │   ├── layout.tsx                  # Root layout (i18n + theme)
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx          # Email + Google login
│   │   │   └── reset-password/page.tsx # Password reset
│   │   └── (dashboard)/
│   │       ├── layout.tsx              # Sidebar + Header layout
│   │       ├── dashboard/page.tsx      # Main dashboard
│   │       ├── members/page.tsx        # Family member management
│   │       ├── reports/page.tsx        # InBody reports + history
│   │       ├── comparison/page.tsx     # Report & member comparison
│   │       ├── goals/page.tsx          # Goal tracking
│   │       ├── import/page.tsx         # Smart Paste + OCR + Manual
│   │       └── settings/page.tsx       # Theme, language, export
│   ├── api/
│   │   ├── analyze/route.ts            # Smart analysis generation
│   │   ├── alerts/route.ts             # Alert generation
│   │   ├── export/pdf/route.ts         # PDF data endpoint
│   │   └── import/
│   │       ├── ocr/route.ts            # OCR via Mistral AI
│   │       └── smart-paste/route.ts    # Smart paste parser
│   └── globals.css
├── components/
│   ├── ui/                             # Base UI components
│   ├── layout/                         # Header, Sidebar, Switchers
│   ├── dashboard/                      # StatCard, AlertsCenter
│   ├── charts/                         # Recharts components
│   ├── reports/                        # ReportCard, ReportForm, SmartAnalysis
│   ├── comparison/                     # ComparisonTable
│   ├── import/                         # SmartPaste, OCRImport
│   ├── members/                        # MemberForm
│   └── goals/                          # GoalForm, GoalProgressChart
├── hooks/
│   ├── use-family.ts
│   ├── use-reports.ts
│   ├── use-notifications.ts
│   └── use-goals.ts
├── lib/
│   ├── supabase/client.ts + server.ts + middleware.ts
│   ├── analysis.ts                     # Bilingual smart analysis
│   ├── alerts.ts                       # Alert generation logic
│   ├── smart-paste.ts                  # Arabic/English text parser
│   ├── pdf-export.ts                   # PDF generation (jsPDF)
│   └── utils.ts                        # Date, formatting, health helpers
├── i18n/routing.ts + request.ts
├── messages/
│   ├── en.json                         # English translations
│   └── ar.json                         # Arabic translations
├── middleware.ts                        # Auth protection + i18n routing
├── types/database.ts                   # Supabase generated types
└── types/index.ts                      # App domain types
supabase/
├── migrations/001_initial_schema.sql   # Full schema + RLS policies
└── seed.sql                            # Sample family data
```

---

## Features

| Feature | Status |
|---------|--------|
| Email + Google authentication | ✅ |
| Arabic (RTL) + English (LTR) | ✅ |
| Family member management | ✅ |
| Manual InBody report entry | ✅ |
| Smart Paste (Arabic/English) | ✅ |
| OCR import (via Mistral AI) | ✅ |
| Smart health analysis (bilingual) | ✅ |
| Smart alerts (fat, muscle, visceral) | ✅ |
| Progress charts (Recharts) | ✅ |
| Report-to-report comparison | ✅ |
| Member-to-member comparison | ✅ |
| Goal tracking + progress | ✅ |
| PDF export (personal + family) | ✅ |
| Dark mode | ✅ |
| Row Level Security (RLS) | ✅ |
| Responsive design | ✅ |

---

## Smart Paste Examples

### Arabic input:
```
الوزن: 76.6
العضلات: 31
نسبة الدهون: 27.6%
الدهون الحشوية: 8
```

### English input:
```
Weight: 76.6
SMM: 31
PBF: 27.6%
Visceral Fat Level: 8
```

---

## Deploying to Vercel

1. Push to GitHub
2. Connect repo to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

The app uses **Next.js App Router** — no special Vercel config needed. All Supabase calls use the `@supabase/ssr` package for proper server-side cookie handling.

---

## RLS Security Summary

- Family members can only see their own data
- Family admins can see all members in their family
- No cross-family data access is possible
- All database functions use `SECURITY DEFINER` for safe privilege elevation
