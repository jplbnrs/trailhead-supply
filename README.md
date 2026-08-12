# Trailhead Supply

Small outdoor-gear storefront: React + Vite frontend on top of Supabase
(Postgres + Auth + PostgREST). Public product catalog, cart, checkout, and a
per-customer order ledger enforced with row-level security.

## Stack

- Vite + React 18 + TypeScript, plain CSS
- supabase-js v2 (password auth + PostgREST queries)
- Postgres schema with RLS: owner-field (`customers`, `orders`),
  public-flag (`products`), via-join (`order_items`), plus a trigger that
  keeps `orders.total` in sync with line items

## Setup

1. Create a Supabase project.
2. Run `supabase/migrations/0001_init.sql` in the SQL editor.
3. Seed users + data:

   ```sh
   npm install
   SUPABASE_URL=https://YOUR-PROJECT.supabase.co \
   SUPABASE_SERVICE_ROLE_KEY=... \
   npm run seed
   ```

4. Run the frontend:

   ```sh
   cp .env.example .env   # fill in VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
   npm run dev
   ```

Demo login: `trailhead+demo@example.com` / `trailhead-demo-1`

## Deploy

Import the repo into Vercel (framework: Vite). Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` as environment variables. `vercel.json` already
handles the SPA fallback rewrite.
