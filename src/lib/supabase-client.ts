import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser Supabase client (anon key) — for Supabase Auth only
 * (sign-up / sign-in / sign-out, session handling in Wave 2 auth pages).
 * The anon key is public by design; all database access still goes through
 * the server-side API routes with the service-role key, because RLS has no
 * public policies on the invitations / rsvp_responses tables.
 * Never import this from a server route — use getSupabaseAdmin() instead.
 */
let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowser(): SupabaseClient {
  if (browserClient) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase env vars are not set (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)",
    );
  }
  browserClient = createClient(url, key);
  return browserClient;
}
