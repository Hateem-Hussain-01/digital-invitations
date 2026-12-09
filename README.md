# Digital Invitations

Digital Invitations & Personalized Digital Gifts — a complete platform for
creating and sharing digital wedding and birthday invitations. Next.js 16 +
TypeScript + Tailwind 4 (App Router), Supabase (Auth + Postgres), deployed
on Vercel.

Everything is **free** — no premium plan, no paywall, no pricing.

## What the site does

- **Landing page (`/`)** — animated hero, features, the full template
  gallery, How It Works (template chuno → details bharo → link share karo),
  and a final CTA.
- **Designs (`/designs`)** — gallery of 14 invitation designs: 8 wedding
  designs (Sheesh Mahal, Royal Mughal, Siyah-o-Zar, Motia Raat, Kashi Mahal,
  Gulistan, Noor Mahal, Written in the Stars) + 6 birthday designs under
  "Birthday Invitations". Each card opens interactively with a live
  countdown, RSVP form, and Replay.
- **`/barat`** — The Barat red invitation (Umer & Asma, 29 November 2029).
- **`/gold-envelope`** — Zoya & Arham gold envelope invitation
  (Dholki, Nikah, Mehndi, Barat, Walima).
- **Create (`/create`) — LOGIN REQUIRED.** Clicking Create shows
  "Login to Create" first: sign up / log in with Supabase Auth (email +
  password; Google button is wired — the Google provider must be enabled in
  the Supabase dashboard under Authentication → Sign-in Providers → Google).
  Then: pick a template → enter your OWN names, events (date/time/venue),
  message and contact details → live preview → publish. You get a public
  shareable link `/invite/<slug>`.
- **My Invitations (`/my-invitations`)** — the logged-in owner's list of
  their invitations, with View / Edit / Copy link. (The start of the owner
  dashboard; full guest management is v2.)
- **Public invitation (`/invite/<slug>`)** — renders the chosen template
  with the owner's data (names, dates, venues, countdown, RSVP form).
  Every public invitation ends with the branding footer
  "Created with Digital Invitations" + a "Want to create your own?
  Click here" button → `/create`.
- **Working RSVP** — every RSVP form saves through `POST /api/rsvp` into
  the Supabase table `rsvp_responses` (see `supabase/rsvp_responses.sql`).
  Re-submitting with the same name updates the row instead of duplicating
  it. Server-side validation: known invitation only, name required,
  attendance yes/no/maybe, guest count within the invitation's allowance
  (6), 0 guests when not attending.
- **Contact (`/contact`)** — email, phone, WhatsApp + a message form that
  opens the visitor's mail app (mailto fallback; no fake backend).
- **SEO** — per-page metadata + Open Graph, `sitemap.xml`, `robots.txt`.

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
Supabase project on the account. Tables (see `supabase/*.sql`, applied via
the Supabase Management API):

- `invitations` — id, slug (unique), owner_id → auth.users(id), template,
  kind (wedding/birthday), data (JSONB), created_at, updated_at. RLS
  enabled, no public policies; all writes go through the API routes with
  the service-role key, ownership enforced server-side.
- `rsvp_responses` — invitation_slug, guest_name, attendance, guest_count,
  is_family, message, unique (invitation_slug, guest_key). RLS enabled, no
  public policies; only the server-side API route writes to it.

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
`scripts/copy-template-css.mjs` (also in `predev`/`prebuild`) copies the
three template stylesheets to `public/css/` so the public invite page can
load exactly one of them.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm start` — serve the production build

## Content rules

All names, dates, venues, timings, phone numbers and emails on the
invitation pages are exactly as read from the reference video frames.
Anything illegible in the frames stays a visible placeholder
(e.g. "Venue — to be confirmed", "zoya.arham@…") — never invent one.
Sample/demo names appear ONLY in previews; a published invitation shows
only the owner's own data.
