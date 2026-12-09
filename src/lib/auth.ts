import type { User } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase";

/**
 * Server-side auth verification.
 * Reads the access token from `Authorization: Bearer <access_token>` and
 * verifies it against Supabase Auth. Returns the user, or null when there
 * is no token or the token is invalid/expired.
 * Google OAuth needs nothing extra here - Supabase issues the same
 * access token for OAuth sign-ins, and this verifies it the same way.
 */
export async function getAuthUser(req: Request): Promise<User | null> {
  const header = req.headers.get("authorization");
  if (!header || !header.toLowerCase().startsWith("bearer ")) return null;
  const token = header.slice("bearer ".length).trim();
  if (!token) return null;
  try {
    const { data, error } = await getSupabaseAdmin().auth.getUser(token);
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}
