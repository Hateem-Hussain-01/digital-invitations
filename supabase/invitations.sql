-- Digital Invitations — user-created invitations
-- Project: Codebettle web (phuzoxshzdfzjvephlhq) — the only Supabase project on the account.
-- Applied via the Supabase Management API query endpoint.
-- One row per invitation created through POST /api/invitations (login required).
-- owner_id is the Supabase Auth user id; deleting the user deletes their
-- invitations (ON DELETE CASCADE). There is NO manage token: ownership is
-- enforced server-side in the API routes by comparing owner_id to the
-- authenticated user. The public invite page reads via the API route only.
-- RSVP rows for these invitations live in public.rsvp_responses keyed by
-- invitation_slug (no schema change needed there).
--
-- NOTE (9 Dec 2026): an earlier version of this file created a manage_token
-- column. That was replaced by owner_id per Hateem's decision (login required,
-- no manage tokens). The live table was migrated with ALTER TABLE:
-- manage_token dropped, owner_id added, FK added. This file is the final
-- schema for a fresh install.

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  owner_id uuid not null references auth.users (id) on delete cascade,
  template text not null,
  kind text not null check (kind in ('wedding', 'birthday')),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invitations_slug_idx
  on public.invitations (slug);

create index if not exists invitations_owner_id_idx
  on public.invitations (owner_id, created_at desc);

alter table public.invitations enable row level security;

-- No public policies: the Next.js API routes read/write with the service-role
-- key (server-side only). Guests never touch this table directly.

select to_regclass('public.invitations') as invitations_table;
