# Affiliate AI MVP

Bootstrap project for generating affiliate buyer guides using Next.js 14, Tailwind CSS, Supabase, Stripe, and OpenAI.

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Fill in marketplace, Stripe, Supabase, and OpenAI credentials.
4. Run the dev server:
   ```bash
   npm run dev
   ```

## Supabase configuration

1. Add the following variables to `.env.local` (and Vercel if deploying):
   ```text
   SUPABASE_URL=
   SUPABASE_ANON_KEY=
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY= # optional for admin scripts
   ```
2. Create the `guides` table and policies:
   ```sql
   create extension if not exists "pgcrypto";

   create table if not exists public.guides (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users(id) on delete cascade,
     topic text not null,
     source text not null,
     product_count int not null,
     tone text not null,
     products jsonb,
     guide jsonb,
     created_at timestamptz not null default now()
   );

   alter table public.guides enable row level security;

   create policy "User can view own guides" on public.guides
     for select using (auth.uid() = user_id);

   create policy "User can insert own guides" on public.guides
     for insert with check (auth.uid() = user_id);
   ```
3. Enable email/password auth in Supabase and configure SMTP so confirmation messages are delivered.

## Features included

- Tailwind UI scaffold with hero, authentication gating, intake form, and output preview
- Supabase-powered email/password auth with session-aware header and sign-in flow
- API routes for marketplace product search, guide generation, and persistence
- Marketplace helpers for eBay and AliExpress with graceful fallbacks
- Supabase-backed storage for generated guides with a history panel
- OpenAI integration (falls back to mock data if no API key)

## Next steps

- Enforce usage limits per plan and surface quota messaging
- Connect Stripe for billing and plan enforcement
- Add export actions (HTML, Markdown, WordPress API)
- Implement Supabase edge functions for webhook-driven usage tracking
- Add integration tests for API routes and UI flows
