import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function error(message: string, status = 400) {
  return NextResponse.json({ subscribed: false, error: message }, { status });
}

/**
 * POST /api/newsletter - subscribes an email address to the newsletter.
 * No auth required.
 * Body: { email }
 * Returns { subscribed: true }. A duplicate email is treated as success.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error("Invalid JSON body.");
  }

  const email =
    typeof (body as { email?: unknown })?.email === "string"
      ? (body as { email: string }).email.trim().toLowerCase()
      : "";
  if (!EMAIL_RE.test(email)) {
    return error("Please enter a valid email address.");
  }

  const supabase = getSupabaseAdmin();
  const { error: insertError } = await supabase
    .from("newsletter_subscribers")
    .insert({ email });

  // Duplicate email (unique violation) counts as already subscribed.
  if (insertError && insertError.code !== "23505") {
    return error("Something went wrong. Please try again.", 500);
  }

  return NextResponse.json({ subscribed: true });
}
