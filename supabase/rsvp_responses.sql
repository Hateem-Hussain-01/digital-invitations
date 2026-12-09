-- Digital Invitations — RSVP responses (v1)
-- Project: Codebettle web (phuzoxshzdfzjvephlhq) — the only Supabase project on the account.
-- Applied via the Supabase Management API query endpoint.
-- v1 stores one row per (invitation, guest). Re-submission updates the row (no duplicates).
-- Guest management dashboard, personalized links, CSV export = v2 (not this table's job).

create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  invitation_slug text not null,
  guest_name text not null,
  guest_key text generated always as (lower(btrim(guest_name))) stored,
  attendance text not null check (attendance in ('yes', 'no', 'maybe')),
  guest_count integer not null default 1 check (guest_count >= 0 and guest_count <= 6),
  is_family boolean not null default false,
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (invitation_slug, guest_key)
);

create index if not exists rsvp_responses_invitation_idx
  on public.rsvp_responses (invitation_slug, created_at desc);

alter table public.rsvp_responses enable row level security;

-- No public policies: the Next.js API route writes with the service-role key (server-side only).
-- Guests never read this table directly.

select to_regclass('public.rsvp_responses') as rsvp_responses_table;
