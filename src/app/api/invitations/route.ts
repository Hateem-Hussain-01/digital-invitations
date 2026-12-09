import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { INVITATION_BY_SLUG } from "@/data/invitations";
import {
  createInvitation,
  listInvitationsByOwner,
  validateInviteInput,
} from "@/lib/invitations";

export const runtime = "nodejs";

function error(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/**
 * POST /api/invitations — creates a user invitation. LOGIN REQUIRED.
 * Header: Authorization: Bearer <supabase access token>
 * Body: { template, kind, names, age?, message?, events, contact?, hostName?, slug? }
 * Returns { ok: true, slug, inviteUrl: `/invite/${slug}` }.
 * No manage token exists anywhere — ownership is owner_id = user.id.
 */
export async function POST(req: Request) {
  const user = await getAuthUser(req);
  if (!user) return error("Please log in to create an invitation.", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error("Invalid JSON body.");
  }

  const validated = validateInviteInput(body);
  if (!validated.ok) return error(validated.error);

  // A user-chosen slug matching a static demo design would never receive
  // RSVPs: POST /api/rsvp resolves the demo registry first.
  if (validated.value.slug && INVITATION_BY_SLUG[validated.value.slug]) {
    return error("That link name is reserved for a demo design.");
  }

  const result = await createInvitation(validated.value, user.id);
  if (!result.ok) return error(result.error, result.status);

  return NextResponse.json({
    ok: true,
    slug: result.invitation.slug,
    inviteUrl: `/invite/${result.invitation.slug}`,
  });
}

/**
 * GET /api/invitations — the logged-in user's own invitations, newest first.
 * Header: Authorization: Bearer <supabase access token>
 * Returns { ok: true, invitations: [{ slug, template, kind, title, created_at }] }.
 */
export async function GET(req: Request) {
  const user = await getAuthUser(req);
  if (!user) return error("Please log in to see your invitations.", 401);

  const invitations = await listInvitationsByOwner(user.id);
  return NextResponse.json({ ok: true, invitations });
}
