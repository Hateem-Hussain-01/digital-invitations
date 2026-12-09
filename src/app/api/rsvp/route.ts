import { NextResponse } from "next/server";
import { INVITATION_BY_SLUG } from "@/data/invitations";
import { getInvitationBySlug } from "@/lib/invitations";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

type Attendance = "yes" | "no" | "maybe";

const DISPLAY_TO_ATTENDANCE: Record<string, Attendance> = {
  "yes, i'll be there": "yes",
  "yes, i’ll be there": "yes",
  yes: "yes",
  "sorry, i can't attend": "no",
  "sorry, i can’t attend": "no",
  no: "no",
  maybe: "maybe",
};

function normalizeAttendance(value: unknown): Attendance | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  return DISPLAY_TO_ATTENDANCE[key] ?? null;
}

function error(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/**
 * POST /api/rsvp - saves (or updates) one guest's RSVP.
 * Body: { invitation_slug, guest_name, attendance, guest_count?, is_family?, message? }
 * - attendance: "yes" | "no" | "maybe" (display strings accepted too)
 * - guest_count: 0..invitation allowance (6 in v1). 0 when not attending.
 * - Re-submission by the same guest name for the same invitation UPDATES
 *   the row instead of creating a duplicate.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error("Invalid JSON body.");
  }
  if (!body || typeof body !== "object") return error("Invalid request body.");

  const {
    invitation_slug,
    guest_name,
    attendance,
    guest_count,
    is_family,
    message,
  } = body as Record<string, unknown>;

  // --- server-side validation (never trust the browser) ---
  // A slug may be a static demo invitation (registry) OR a user-created
  // invitation in the invitations table. Both allow up to 6 guests.
  // Unknown slug (neither) is still a 400. RSVP stays public - no auth.
  let invitationSlug: string | undefined;
  let maxGuests: number | undefined;
  const staticInvitation =
    typeof invitation_slug === "string"
      ? INVITATION_BY_SLUG[invitation_slug]
      : undefined;
  if (staticInvitation) {
    invitationSlug = staticInvitation.slug;
    maxGuests = staticInvitation.maxGuests;
  } else if (typeof invitation_slug === "string") {
    const userInvitation = await getInvitationBySlug(invitation_slug);
    if (userInvitation) {
      invitationSlug = userInvitation.slug;
      maxGuests = 6;
    }
  }
  if (!invitationSlug || maxGuests === undefined) {
    return error("Unknown invitation.");
  }

  if (typeof guest_name !== "string" || guest_name.trim().length === 0) {
    return error("Please enter your name.");
  }
  const name = guest_name.trim().slice(0, 120);

  const attending = normalizeAttendance(attendance);
  if (!attending) return error("Please choose whether you will be attending.");

  const maxGuestsAllowed = maxGuests;
  let count: number;
  if (guest_count === undefined || guest_count === null || guest_count === "") {
    count = attending === "no" ? 0 : 1;
  } else {
    count = Number(guest_count);
    if (!Number.isInteger(count)) return error("Guest count must be a whole number.");
  }
  if (attending === "no") count = 0;
  if (count < 0 || count > maxGuestsAllowed) {
    return error(`This invitation allows up to ${maxGuestsAllowed} guests.`);
  }
  if (attending !== "no" && count < 1) {
    return error("Please tell us how many people will be attending.");
  }

  const family = is_family === true;
  const note =
    typeof message === "string" && message.trim().length > 0
      ? message.trim().slice(0, 500)
      : null;

  // --- save (insert, or update on duplicate guest) ---
  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch (e) {
    console.error("Supabase not configured:", e);
    return error("RSVP service is not configured. Please try again later.", 500);
  }

  const row = {
    invitation_slug: invitationSlug,
    guest_name: name,
    attendance: attending,
    guest_count: count,
    is_family: family,
    message: note,
    updated_at: new Date().toISOString(),
  };

  const { error: insertError } = await supabase
    .from("rsvp_responses")
    .insert(row);

  if (insertError) {
    // 23505 = unique (invitation_slug, guest_key): same guest replying again.
    if (insertError.code === "23505") {
      const { error: updateError } = await supabase
        .from("rsvp_responses")
        .update({
          attendance: attending,
          guest_count: count,
          is_family: family,
          message: note,
          updated_at: new Date().toISOString(),
        })
        .eq("invitation_slug", invitationSlug)
        .ilike("guest_name", name);
      if (updateError) {
        console.error("RSVP update failed:", updateError);
        return error("Could not save your response. Please try again.", 500);
      }
      return NextResponse.json({
        ok: true,
        updated: true,
        invitation_slug: invitationSlug,
        guest_name: name,
        attendance: attending,
        guest_count: count,
      });
    }
    console.error("RSVP insert failed:", insertError);
    return error("Could not save your response. Please try again.", 500);
  }

  return NextResponse.json({
    ok: true,
    updated: false,
    invitation_slug: invitationSlug,
    guest_name: name,
    attendance: attending,
    guest_count: count,
  });
}
