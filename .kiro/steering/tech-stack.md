# Pulse Consultant Ltd — Tech Stack Reference

## Repository
- **GitHub:** `Benjaminfromthe/Pulse-Consultant`
- **Vercel project:** `pulse-consultant.vercel.app`
- **Branch:** `master` → auto-deploys to Vercel on every push

---

## Runtime & Framework

| Layer | Detail |
|---|---|
| **Runtime** | Node 26 LTS (required by Payload 3.x CLI — `engines: >=26.13.1`) |
| **Framework** | Next.js **16.4.6** App Router (`src/app/`) |
| **React** | 19.3.0 |
| **TypeScript** | `^5` strict mode |
| **CSS** | Tailwind CSS **4.3.3** (`@import "tailwindcss"` syntax in `globals.css`; `postcss.config.mjs` with `@tailwindcss/postcss`) |
| **Icons** | `lucide-react` **1.81.0** — zero Material Symbols / icon font anywhere in the codebase |
| **i18n** | `next-intl` v4 in **without-routing mode** (`localePrefix: 'as-needed'`); `/en` default, `/fr` message scaffolding; NO `[locale]` route folders |

---

## CMS — Payload CMS 3.x

- **Version:** `payload@3.94.1` (all `@payloadcms/*` packages pinned to `3.94.1`)
- **Config:** `src/payload.config.ts`
- **Admin route group:** `src/app/(payload)/` — isolated from the public site's `src/app/(app)/`
  - `layout.tsx` uses Payload's `RootLayout` + `handleServerFunctions` (server action)
  - `admin/[[...segments]]/page.tsx` passes `configPromise` (a Promise, not the raw object)
  - `serverFunctions.ts` is `'use server'` with `handleServerFunctions`
- **TypeScript alias:** `@payload-config` → `./src/payload.config.ts` (in `tsconfig.json`)
- **Collections** (`src/collections/`):
  - `Users` — auth, roles: `super-admin | editor | viewer` (default `super-admin`)
  - `Media` — Cloudinary upload; `category` field routes to `pulse-consultant/<category>/`
  - `Services` — 9 advisory practices, slugs, methodology, SEO
  - `Industries` — 5 priority sectors, slugs, challenges
  - `CaseStudies` — `isApprovedForPublic` gate; only approved+published visible via REST
  - `TeamMembers` — qualifications, certifications, `isLeadership`, `isActive`
  - `Insights` — articles/market-analysis/white-paper/publication/press-release/newsletter
  - `Inquiries` — contact form submissions; `create: () => false` (Server Action uses `overrideAccess:true`)
- **Access helpers:** `src/lib/access.ts` — `isAdminOrEditor`, `isSuperAdmin`, `isAuthenticated`

---

## Database — Supabase PostgreSQL

- **Adapter:** `@payloadcms/db-postgres@3.94.1` using `pg@8.23.1`
- **Connection strings** (env vars — never hardcode or log):
  - `DATABASE_URL` → Supabase **Transaction Pooler** port **6543** — runtime app queries
  - `DIRECT_URL` → Supabase **Session Pooler** or direct port **5432** — migrations & schema push
  - `DATABASE_URI` → legacy alias for `DATABASE_URL` (kept for backwards compat)
- **SSL handling:** `payload.config.ts` strips `sslmode`/`sslrootcert`/`uselibpqcompat` from the DSN and forces `ssl: { rejectUnauthorized: false }` — this is intentional for Vercel + pg v8 compatibility
- **Schema sync:** `PAYLOAD_DB_PUSH=true` triggers Drizzle `push` on first `/admin` request; **always unset after first deploy**
- **Migrations folder:** `src/migrations/` (tracked; migration files go here)

---

## Storage — Cloudinary

- **Plugin:** `@payloadcms/plugin-cloud-storage@3.94.1`
- **Adapter:** custom `cloudinaryAdapter` in `src/lib/storage.ts`
- **Credentials env vars (server-only):** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Public URL env var:** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (client-side, non-sensitive)
- **Folder structure:** `pulse-consultant/<category>/` where `category` is the Media document's `category` field
  - `team-avatar` → `pulse-consultant/team-avatar/`
  - `case-study` → `pulse-consultant/case-study/`
  - `insight-cover` → `pulse-consultant/insight-cover/`
  - `document` → `pulse-consultant/document/`
- **`disableLocalStorage: true`** — nothing written to filesystem; `disablePayloadAccessControl: true` — Cloudinary CDN serves assets directly
- **Company profile PDF:** `public/pulse-consultant-company-profile.pdf` (static fallback); runtime URL resolved by `src/lib/companyProfileUrl.ts`
- **`next.config.ts`:** `remotePatterns: [{ hostname: 'res.cloudinary.com' }]` for `next/image`

---

## Other Services

| Service | Env var prefix | Purpose |
|---|---|---|
| **Resend** | `RESEND_*` | Email notifications from contact form |
| **Cloudflare Turnstile** | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Spam protection on InquiryForm |
| **Cal.com** | `NEXT_PUBLIC_CAL_LINK` | Embedded scheduling widget |
| **WhatsApp** | `NEXT_PUBLIC_WHATSAPP_NUMBER` | Click-to-chat FAB |
| **Google Analytics / Plausible** | `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Optional analytics (disabled if unset) |
| **next-intl** | — | i18n; messages at `src/messages/en.json` + `src/messages/fr.json` |

---

## Route Architecture

```
src/app/
├── (app)/           ← Public site — Header/Footer/WhatsApp in layout
│   ├── layout.tsx   ← Plus Jakarta Sans font, NextIntlClientProvider, Analytics, OG JSON-LD
│   ├── page.tsx     ← Homepage (all Stitch sections, lucide-react icons)
│   ├── about/
│   ├── contact/
│   ├── industries/[slug]/
│   ├── insights/[slug]/
│   ├── projects/[slug]/
│   ├── services/[slug]/
│   └── team/
└── (payload)/       ← Payload admin — ISOLATED, its own html/body shell
    ├── layout.tsx   ← Payload RootLayout, handleServerFunctions server action
    ├── admin/[[...segments]]/  ← configPromise pattern
    └── api/[...slug]/          ← Payload REST routes
```

---

## Key Lib Files

| File | Purpose |
|---|---|
| `src/lib/payload.ts` | `getPayloadClient()` — module-level singleton |
| `src/lib/storage.ts` | Cloudinary adapter + `cloudinaryMediaStorage` plugin |
| `src/lib/access.ts` | Role-based access helpers for collections |
| `src/lib/companyProfileUrl.ts` | Resolves PDF URL (Cloudinary or static fallback) |
| `src/lib/whatsapp.ts` | Pre-filled WhatsApp URL builder |
| `src/lib/schemas/inquirySchema.ts` | Zod schema — 9 services, 5 sectors |

---

## Build & Typegen Commands

```powershell
# Production build (Vercel runs this on deploy)
npm run build

# Local dev server
npm run dev

# Generate Payload TypeScript types (requires Node 26 + live DB)
npx payload generate:types

# Generate Next.js types
npx next typegen

# TypeScript check only
npx tsc --noEmit
```

---

## Safe DB Scripts (`scripts/`)

> All scripts read env vars from `--env-file=.env.local` or `process.env`.
> **None print secrets, connection strings, or credentials to stdout.**

| Script | Usage | Notes |
|---|---|---|
| `schema-push.cjs` | `node --env-file=.env.local scripts/schema-push.cjs` | Spins up `next dev` with `PAYLOAD_DB_PUSH=true` + `DATABASE_URL=$DIRECT_URL`, pings `/admin` to trigger Drizzle push, then kills the process. Use for initial schema creation. |
| `set-user-role.cjs` | `node --env-file=.env.local scripts/set-user-role.cjs user@email.com super-admin` | Sets a user's role in the `users` table via `DIRECT_URL`. Outputs only `{updated, role, secrets_printed: false}`. |
| `seed.cjs` | `npm run seed` (via `node --env-file=.env.local`) | Idempotent Payload Local API seed — 9 services, 5 sectors, 3 case studies, 6 team members, 3 insights |
| `db-check.cjs` | Diagnostic only | Checks DB connectivity without printing secrets |
| `pg-probe.cjs` | Diagnostic only | Low-level pg connection probe |
| `cloudinary-smoke.mjs` | Diagnostic only | Verifies Cloudinary credentials are reachable |
| `migrate-media-cloudinary.cjs` | One-off migration | Migrates existing local media to Cloudinary |

---

## npm Scripts

```json
"dev":   "next dev"
"build": "next build"
"start": "next start"
"lint":  "eslint"
"seed":  "node scripts/seed.cjs"
```

---

## Design System

- **Font:** `Plus Jakarta Sans` only — no serif (Playfair Display removed)
- **Colors:** navy `#10243D`, teal `#087F75`, gold `#C5A15B`, off-white `#F5F7FA`
- **Icons:** `lucide-react` SVG components — no Material Symbols, no icon fonts
- **CSS:** Tailwind 4 `@theme` block in `src/app/globals.css`; custom scrollbar (teal/offwhite); `scrollbar-gutter: stable`
- **Stitch tokens:** Stitch-compatible `font-*` / `text-*` utility classes in `globals.css @layer utilities`
