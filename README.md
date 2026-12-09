# Digital Invitations

Digital Invitations & Personalized Digital Gifts — wedding and birthday
invitation designs with a working RSVP. Next.js 16 + TypeScript + Tailwind 4
(App Router), deployed on Vercel.

## What is in v1

- **Home (`/`)** — gallery of 14 invitation designs: 8 wedding designs
  (Sheesh Mahal, Royal Mughal, Siyah-o-Zar, Motia Raat, Kashi Mahal,
  Gulistan, Noor Mahal, Written in the Stars) + 6 birthday designs under
  "Birthday Invitations". Each card opens interactively with a live
  countdown, RSVP form, and Replay.
- **`/barat`** — The Barat red invitation (Umer & Asma, 29 November 2029).
- **`/gold-envelope`** — Zoya & Arham gold envelope invitation
  (Dholki, Nikah, Mehndi, Barat, Walima).
- **Working RSVP** — every RSVP form saves through `POST /api/rsvp` into
  the Supabase table `rsvp_responses` (see `supabase/rsvp_responses.sql`).
  Re-submitting with the same name updates the row instead of duplicating
  it. Server-side validation: known invitation only, name required,
  attendance yes/no/maybe, guest count within the invitation's allowance
  (6 in v1), 0 guests when not attending.

Guest management dashboard, personalized guest links, CSV export, per-event
RSVP and family allowances are **v2** — intentionally not in this version.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the real values (never commit them)
npm run dev
```

### Env vars

| Variable | Where it comes from |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (`https://phuzoxshzdfzjvephlhq.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API (anon / publishable key) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API (service_role / secret key, server-only) |

The Supabase project is "Codebettle web" (`phuzoxshzdfzjvephlhq`) — the only
Supabase project on the account. The `rsvp_responses` table was created with
`supabase/rsvp_responses.sql` via the Supabase Management API. RLS is enabled
with no public policies; only the server-side API route (service-role key)
writes to the table.

Set the same three variables in the Vercel project settings for production.
Never commit `.env.local` or any real key.

## Binary assets (Barat artwork + self-hosted fonts)

The GitHub push route used for this repo accepts UTF-8 text files only, so
the Barat artwork (`public/assets/barat/*.webp`) and self-hosted fonts
(`public/fonts/barat/*.woff2`) are stored in git as base64 text (`*.b64`
files next to where the binary belongs). `scripts/decode-assets.mjs`
regenerates the real binaries — it runs automatically before `npm run dev`
and `npm run build` (npm `predev` / `prebuild`), and on Vercel the same
`prebuild` step runs before the Next.js build. The decoded files are
gitignored build artifacts; the `.b64` files are the source of truth and are
byte-identical to the artwork/fonts in the original Barat artifact.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm start` — serve the production build

## Content rules

All names, dates, venues, timings, phone numbers and emails on the
invitation pages are exactly as read from the reference video frames.
Anything illegible in the frames stays a visible placeholder
(e.g. "Venue — to be confirmed", "zoya.arham@…") — never invent one.
