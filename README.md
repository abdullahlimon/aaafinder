# AZFinder

MVP dropshipping product research: **AliExpress** product data (Playwright scrape + mock fallback), **TikTok**-style trend numbers (public page scrape + mock), optional **Amazon** rating/review scrape, **composite score** stored in PostgreSQL, and a small **Next.js** dashboard.

**Stack:** Next.js (App Router), Tailwind CSS, Prisma 7, PostgreSQL, Playwright. **No paid APIs** — only free scraping and mock data when sites block automation.

## Prerequisites

- Node.js 20+
- PostgreSQL ([Supabase](https://supabase.com) free tier works well) or local Postgres
- `npx playwright install chromium` (first time you run scrapers)

## Setup

1. **Clone / open** the `azfinder` directory.

2. **Environment**

   ```bash
   cp .env.example .env
   ```

   Fill in `.env` using the comments in `.env.example`. If you use **Supabase**, see [Using Supabase](#using-supabase-postgres) below.

3. **Database**

   ```bash
   npm install
   npx prisma migrate deploy
   ```

   For local development you can use `npx prisma migrate dev` instead.

4. **Playwright browsers** (required for real scrapes; mocks work without this, but installs are recommended):

   ```bash
   npx playwright install chromium
   ```

5. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Using Supabase (Postgres)

1. Create a project at [supabase.com](https://supabase.com) → **New project** (pick a region and database password).

2. Open **Project Settings** → **Database** → **Connection string** (or **Connect** in newer UI).

3. **Local dev (simplest):** copy the **direct** URI (host like `db.<project-ref>.supabase.co`, port **5432**) into `.env` as `DATABASE_URL`. You do not need `DIRECT_URL` for local work.

4. **Vercel / serverless:** use two variables:
   - **`DATABASE_URL`** — **Transaction** pooler (often port **6543**, includes `?pgbouncer=true`). This is what `lib/prisma.ts` uses so you do not exhaust connections.
   - **`DIRECT_URL`** — **Direct** connection (port **5432**). Prisma Migrate reads this via `prisma.config.ts` so migrations do not go through PgBouncer (pooler migrations can hang or fail).

5. Run migrations against that database (from your machine or in the Vercel build):

   ```bash
   npx prisma migrate deploy
   ```

6. Optional: manage data in **Table Editor** or **SQL Editor** in the Supabase dashboard.

This app only needs Postgres (no Supabase Auth or client SDK required unless you add them later).

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build (needs `DATABASE_URL`) |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run db:generate` | Regenerate Prisma Client |
| `npm run db:migrate` | Create/apply migrations (dev) |
| `npm run db:push` | Push schema without migration files |
| `npm run db:studio` | Prisma Studio |

## API overview

| Method | Path | Purpose |
|--------|------|---------|
| `GET` / `POST` | `/api/products` | List (query: `search`, `minScore`, `maxPrice`) / create product |
| `POST` | `/api/tiktok` | Upsert TikTok metrics for a `productId` |
| `POST` | `/api/score` | Compute and store score for a `productId` |
| `POST` | `/api/scrape/aliexpress` | Body `{ "url" }` → scraped or mock product fields |
| `POST` | `/api/scrape/tiktok` | Optional `{ "url" }` → trend-style metrics or mock |
| `POST` | `/api/scrape/amazon` | Body `{ "productId", "url" }` → updates Amazon fields on product |
| `GET` / `POST` | `/api/saved` | List saved products / save by `productId` |
| `DELETE` | `/api/saved/[productId]` | Remove bookmark |

## Folder structure (high level)

```text
app/
  api/…              Route handlers
  add/               Add-product flow UI
  saved/             Saved products UI
  layout.tsx, page.tsx
components/          Dashboard, cards, nav, flows
lib/
  prisma.ts          Prisma + pg adapter singleton
  score/             calculateScore()
  scraping/          Playwright helpers + site-specific scrapers
  serialize.ts      JSON-safe product payloads
prisma/
  schema.prisma
  migrations/
```

## Notes

- Scrapers target public HTML and **degrade to mock data** on errors, captchas, or layout changes. Treat numbers as directional, not exact.
- Prisma 7 uses a **driver adapter** (`@prisma/adapter-pg` + `pg`); see `lib/prisma.ts`.
- `SavedProduct` enforces **one row per product** (`@@unique([productId])`).
