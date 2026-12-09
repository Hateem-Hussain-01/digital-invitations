import { randomBytes } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  formatDateLabel,
  type InviteData,
  type InviteEvent,
} from "@/data/invite-types";

export type { InviteData, InviteEvent } from "@/data/invite-types";

/**
 * Server-only invitation helpers (service-role key via getSupabaseAdmin).
 * Never import this file from a client component.
 *
 * InviteData / InviteEvent live in src/data/invite-types.ts (single source
 * of truth) and are re-exported here for existing importers.
 */

export interface PublicInvitation {
  slug: string;
  template: string;
  kind: "wedding" | "birthday";
  data: InviteData;
}

export interface OwnedInvitationSummary {
  slug: string;
  template: string;
  kind: "wedding" | "birthday";
  title: string;
  created_at: string;
}

/** The 16 known template slugs (8 wedding + 6 birthday + barat + gold envelope). */
export const TEMPLATE_SLUGS = [
  "sheesh-mahal",
  "royal-mughal",
  "siyah-o-zar",
  "motia-raat",
  "kashi-mahal",
  "gulistan",
  "noor-mahal",
  "written-in-the-stars",
  "pastel-first-birthday",
  "dinosaur-dig",
  "trip-around-the-sun",
  "gold-milestone",
  "neon-disco-21st",
  "berry-sweet-sixteen",
  "barat-red",
  "gold-envelope",
] as const;

export const SLUG_PATTERN = /^[a-z0-9-]+$/;

/** Lowercase, spaces to hyphens, strip unsafe chars, max 60 chars. */
export function generateSlug(base: string): string {
  const slug = base
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return slug;
}

/** Kept for internal use (e.g. future idempotency keys); NOT a manage token. */
export function generateRandomHex(bytes = 16): string {
  return randomBytes(bytes).toString("hex");
}

type NormalizedInput = Omit<InviteData, "slug" | "title"> & { slug?: string };

/**
 * Validates a create/patch payload the same way for both.
 * Returns the cleaned fields, or an error message string.
 * - template must be one of the 16 known slugs
 * - kind wedding | birthday
 * - names: non-empty array of non-empty strings (max 2 wedding, 1 birthday)
 * - events: at least 1, each with non-empty name/date/venue, date must parse
 * - slug, if given, must match ^[a-z0-9-]+$
 */
export function validateInviteInput(
  body: unknown,
): { ok: true; value: NormalizedInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body." };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.template !== "string" || !(TEMPLATE_SLUGS as readonly string[]).includes(b.template)) {
    return { ok: false, error: "Unknown template." };
  }
  const template = b.template;

  if (b.kind !== "wedding" && b.kind !== "birthday") {
    return { ok: false, error: "Kind must be wedding or birthday." };
  }
  const kind = b.kind;

  if (!Array.isArray(b.names) || b.names.length === 0) {
    return { ok: false, error: "Please enter at least one name." };
  }
  const names = b.names.map((n) => (typeof n === "string" ? n.trim() : ""));
  if (names.some((n) => n.length === 0)) {
    return { ok: false, error: "Names must not be empty." };
  }
  if (names.some((n) => n.length > 120)) {
    return { ok: false, error: "Names must be 120 characters or fewer." };
  }
  if (kind === "wedding" && names.length > 2) {
    return { ok: false, error: "A wedding invitation has at most 2 names." };
  }
  if (kind === "birthday" && names.length > 1) {
    return { ok: false, error: "A birthday invitation has 1 name." };
  }

  if (!Array.isArray(b.events) || b.events.length === 0) {
    return { ok: false, error: "Please add at least one event." };
  }
  const events: InviteEvent[] = [];
  for (const raw of b.events as unknown[]) {
    if (!raw || typeof raw !== "object") {
      return { ok: false, error: "Each event needs a name, date and venue." };
    }
    const e = raw as Record<string, unknown>;
    const name = typeof e.name === "string" ? e.name.trim() : "";
    const date = typeof e.date === "string" ? e.date.trim() : "";
    const venue = typeof e.venue === "string" ? e.venue.trim() : "";
    if (!name || !date || !venue) {
      return { ok: false, error: "Each event needs a name, date and venue." };
    }
    if (Number.isNaN(Date.parse(date))) {
      return { ok: false, error: `Event date "${date}" is not a real date.` };
    }
    // Display labels are derived from the USER's date/time here, because
    // the design components render a stored dateLabel/timeLabel first
    // (eventDateLabel/eventTimeLabel) and resolveData() only falls back to
    // the template sample for labels the live event omits. Without this,
    // a live invitation would show the sample's dates. `time` is only set
    // when the user gave one, so an omitted time keeps the sample's time
    // instead of blanking it.
    const dateLabel = formatDateLabel(date);
    const timeStr =
      typeof e.time === "string" ? e.time.trim().slice(0, 100) : "";
    const event = { name, date, venue, dateLabel } as InviteEvent;
    if (timeStr) {
      event.time = timeStr;
      event.timeLabel = `${dateLabel} · ${timeStr}`;
    }
    if (typeof e.mapUrl === "string" && e.mapUrl.trim()) {
      event.mapUrl = e.mapUrl.trim().slice(0, 500);
    }
    events.push(event);
  }

  let slug: string | undefined;
  if (b.slug !== undefined && b.slug !== null && b.slug !== "") {
    if (typeof b.slug !== "string" || !SLUG_PATTERN.test(b.slug)) {
      return {
        ok: false,
        error: "Slug may only contain lowercase letters, numbers and hyphens.",
      };
    }
    slug = b.slug;
  }

  const value: NormalizedInput = { template, kind, names, events };
  if (slug) value.slug = slug;
  // Person fields. When a live invitation omits them, resolveData() falls
  // back to the template sample — which would print someone else's full
  // names / parents on a real invitation. So they are defaulted here:
  // fullNames defaults to the user's own names, parents defaults to []
  // (suppresses the sample parents; the design then shows a blank line
  // instead of the wrong family), dateline is derived from the first
  // event's date when not supplied.
  const stringArray = (raw: unknown, max: number): string[] | null => {
    if (!Array.isArray(raw)) return null;
    const out = raw.map((n) => (typeof n === "string" ? n.trim() : ""));
    if (out.length > max || out.some((n) => n.length === 0 || n.length > 120)) {
      return null;
    }
    return out;
  };
  if (b.fullNames !== undefined) {
    const fullNames = stringArray(b.fullNames, 2);
    if (fullNames === null) {
      return { ok: false, error: "Full names must be at most 2 names." };
    }
    value.fullNames = fullNames;
  } else {
    value.fullNames = names;
  }
  if (b.parents !== undefined) {
    const parents = stringArray(b.parents, 2);
    if (parents === null) {
      return { ok: false, error: "Parents must be at most 2 names." };
    }
    value.parents = parents;
  } else {
    value.parents = [];
  }
  if (typeof b.dateline === "string" && b.dateline.trim()) {
    value.dateline = b.dateline.trim().slice(0, 200);
  } else if (events[0]) {
    value.dateline = formatDateLabel(events[0].date);
  }
  // RSVP deadline + countdown target. Same story as dateline: the sample's
  // "1 December 2026" deadline and 2026-12-18 countdown would otherwise
  // show on a live invitation (and the countdown would already be expired).
  // Derived from the user's own events: deadline = first event minus 14
  // days, countdown = first event at 18:00.
  if (typeof b.rsvpDeadline === "string" && b.rsvpDeadline.trim()) {
    value.rsvpDeadline = b.rsvpDeadline.trim().slice(0, 100);
  } else if (events[0]) {
    value.rsvpDeadline = rsvpDeadlineFor(events[0].date);
  }
  if (
    typeof b.countdownTarget === "string" &&
    b.countdownTarget.trim() &&
    !Number.isNaN(Date.parse(b.countdownTarget.trim()))
  ) {
    value.countdownTarget = b.countdownTarget.trim().slice(0, 100);
  } else if (events[0]) {
    value.countdownTarget = `${events[0].date}T18:00:00`;
  }
  if (typeof b.age === "number" && Number.isInteger(b.age) && b.age > 0 && b.age <= 150) {
    value.age = b.age;
  } else if (b.age !== undefined && b.age !== null) {
    return { ok: false, error: "Age must be a whole number." };
  }
  if (typeof b.message === "string" && b.message.trim()) {
    value.message = b.message.trim().slice(0, 2000);
  }
  // invite-types defines contact as { phone?, email? }; a plain string is
  // still accepted (treated as a phone number) for backwards compatibility.
  if (typeof b.contact === "string" && b.contact.trim()) {
    value.contact = { phone: b.contact.trim().slice(0, 200) };
  } else if (b.contact && typeof b.contact === "object") {
    const c = b.contact as Record<string, unknown>;
    const contact: { phone?: string; email?: string } = {};
    if (typeof c.phone === "string" && c.phone.trim()) {
      contact.phone = c.phone.trim().slice(0, 200);
    }
    if (typeof c.email === "string" && c.email.trim()) {
      contact.email = c.email.trim().slice(0, 200);
    }
    if (contact.phone || contact.email) value.contact = contact;
  }
  if (typeof b.hostName === "string" && b.hostName.trim()) {
    value.hostName = b.hostName.trim().slice(0, 200);
  }
  return { ok: true, value };
}

/** Title shown in the owner's list — derived from names, never invented. */
export function deriveTitle(names: string[]): string {
  return names.join(" & ");
}

const RSVP_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "27 July 2027" — the RSVP deadline, 14 days before the given date. */
function rsvpDeadlineFor(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return "";
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - 14, 12);
  return `${dt.getDate()} ${RSVP_MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

function toPublicInvitation(row: {
  slug: string;
  template: string;
  kind: string;
  data: InviteData;
}): PublicInvitation {
  return {
    slug: row.slug,
    template: row.template,
    kind: row.kind as "wedding" | "birthday",
    data: row.data,
  };
}

/** Public read — returns the invitation or null. Never exposes owner_id. */
export async function getInvitationBySlug(
  slug: string,
): Promise<PublicInvitation | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitations")
    .select("slug, template, kind, data")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  return toPublicInvitation(data as { slug: string; template: string; kind: string; data: InviteData });
}

/** Owner's own invitations, newest first (for GET /api/invitations). */
export async function listInvitationsByOwner(
  ownerId: string,
): Promise<OwnedInvitationSummary[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitations")
    .select("slug, template, kind, data, created_at")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => ({
    slug: row.slug as string,
    template: row.template as string,
    kind: row.kind as "wedding" | "birthday",
    title:
      typeof (row.data as Record<string, unknown>)?.title === "string"
        ? ((row.data as Record<string, unknown>).title as string)
        : deriveTitle(
            Array.isArray((row.data as Record<string, unknown>)?.names)
              ? ((row.data as Record<string, unknown>).names as string[])
              : [],
          ),
    created_at: row.created_at as string,
  }));
}

async function slugExists(slug: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("invitations")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();
  return !!data;
}

export type CreateResult =
  | { ok: true; invitation: PublicInvitation }
  | { ok: false; error: string; status: number };

/**
 * Creates an invitation owned by ownerId.
 * - Explicit slug must be unique (400 when taken).
 * - Auto-generated slug (from names) gets -2 / -3 … on collision.
 */
export async function createInvitation(
  input: NormalizedInput,
  ownerId: string,
): Promise<CreateResult> {
  let slug: string;
  if (input.slug) {
    if (await slugExists(input.slug)) {
      return { ok: false, error: "That link is already taken.", status: 400 };
    }
    slug = input.slug;
  } else {
    const base = generateSlug(input.names.join("-")) || "invitation";
    slug = base;
    let n = 2;
    while (await slugExists(slug)) {
      const suffix = `-${n}`;
      slug = `${base.slice(0, 60 - suffix.length)}${suffix}`;
      n += 1;
    }
  }

  const data: InviteData = {
    slug,
    template: input.template,
    kind: input.kind,
    title: deriveTitle(input.names),
    names: input.names,
    events: input.events,
  };
  if (input.fullNames !== undefined) data.fullNames = input.fullNames;
  if (input.parents !== undefined) data.parents = input.parents;
  if (input.dateline !== undefined) data.dateline = input.dateline;
  if (input.rsvpDeadline !== undefined) data.rsvpDeadline = input.rsvpDeadline;
  if (input.countdownTarget !== undefined) data.countdownTarget = input.countdownTarget;
  if (input.age !== undefined) data.age = input.age;
  if (input.message !== undefined) data.message = input.message;
  if (input.contact !== undefined) data.contact = input.contact;
  if (input.hostName !== undefined) data.hostName = input.hostName;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("invitations").insert({
    slug,
    owner_id: ownerId,
    template: input.template,
    kind: input.kind,
    data,
  });
  if (error) {
    // 23505 = unique slug race (two creates at once).
    if (error.code === "23505") {
      return { ok: false, error: "That link is already taken.", status: 400 };
    }
    console.error("Invitation insert failed:", error);
    return { ok: false, error: "Could not create the invitation.", status: 500 };
  }
  return { ok: true, invitation: { slug, template: input.template, kind: input.kind, data } };
}

export type UpdateResult =
  | { ok: true; invitation: PublicInvitation }
  | { ok: false; error: string; status: 404 | 403 | 500 };

/**
 * Updates an invitation's data. Ownership is checked server-side:
 * the stored owner_id must equal ownerId, otherwise 403.
 * The URL slug is authoritative — any slug inside `input` is ignored.
 */
export async function updateInvitation(
  slug: string,
  ownerId: string,
  input: NormalizedInput,
): Promise<UpdateResult> {
  const supabase = getSupabaseAdmin();
  const { data: row, error: fetchError } = await supabase
    .from("invitations")
    .select("slug, template, kind, data, owner_id")
    .eq("slug", slug)
    .maybeSingle();
  if (fetchError) {
    console.error("Invitation fetch failed:", fetchError);
    return { ok: false, error: "Could not load the invitation.", status: 500 };
  }
  if (!row) return { ok: false, error: "Invitation not found.", status: 404 };
  if (row.owner_id !== ownerId) {
    return { ok: false, error: "You do not own this invitation.", status: 403 };
  }

  const data: InviteData = {
    slug,
    template: input.template,
    kind: input.kind,
    title: deriveTitle(input.names),
    names: input.names,
    events: input.events,
  };
  if (input.fullNames !== undefined) data.fullNames = input.fullNames;
  if (input.parents !== undefined) data.parents = input.parents;
  if (input.dateline !== undefined) data.dateline = input.dateline;
  if (input.rsvpDeadline !== undefined) data.rsvpDeadline = input.rsvpDeadline;
  if (input.countdownTarget !== undefined) data.countdownTarget = input.countdownTarget;
  if (input.age !== undefined) data.age = input.age;
  if (input.message !== undefined) data.message = input.message;
  if (input.contact !== undefined) data.contact = input.contact;
  if (input.hostName !== undefined) data.hostName = input.hostName;

  const { error } = await supabase
    .from("invitations")
    .update({
      template: input.template,
      kind: input.kind,
      data,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", slug);
  if (error) {
    console.error("Invitation update failed:", error);
    return { ok: false, error: "Could not update the invitation.", status: 500 };
  }
  return { ok: true, invitation: { slug, template: input.template, kind: input.kind, data } };
}
