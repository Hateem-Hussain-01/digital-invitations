-- Digital Invitations — newsletter subscribers
-- Project: Codebettle web (phuzoxshzdfzjvephlhq) — the only Supabase project on the account.
-- Applied via the Supabase Management API query endpoint.
-- One row per newsletter signup from POST /api/newsletter (no auth required).
-- Duplicate emails are treated as already subscribed by the API route.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz default now()
);
