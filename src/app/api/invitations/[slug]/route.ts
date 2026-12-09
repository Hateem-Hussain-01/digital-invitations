import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import {
  getInvitationBySlug,
  updateInvitation,
  validateInviteInput,
} from "@/lib/invitations";

export const runtime = "nodejs";

function error(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/**
 * GET /api/invitations/[slug] — PUBLIC read.
 * Returns { slug, template, kind, data }. No owner info, no token.
 * 404 for an unknown slug.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) return error("Invitation not found.", 404);
  return NextResponse.json(invitation);
}

/**
 * PATCH /api/invitations/[slug] — edit. LOGIN + OWNERSHIP REQUIRED.
 * Header: Authorization: Bearer <supabase access token>
 * Body: { data } — the full invitation payload, validated like create
 * (template, kind, names, events, …). No manage token.
 * 401 when not logged in, 404 for an unknown slug, 403 when the invitation
 * belongs to someone else.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const user = await getAuthUser(req);
  if (!user) return error("Please log in to edit this invitation.", 401);

  const { slug } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error("Invalid JSON body.");
  }
  if (!body || typeof body !== "object") return error("Invalid request body.");
  const data = (body as Record<string, unknown>).data;

  const validated = validateInviteInput(data);
  if (!validated.ok) return error(validated.error);

  const result = await updateInvitation(slug, user.id, validated.value);
  if (!result.ok) return error(result.error, result.status);

  return NextResponse.json({ ok: true, ...result.invitation });
}
