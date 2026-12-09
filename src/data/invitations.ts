// Invitation registry for v1.
// Slugs must match the design names in the ported artifact pages exactly.
// maxGuests is the v1 allowance for every invitation (spec dropdown max is 6).
// Per-invitation / per-event allowances and family configuration are v2.

export const MAX_GUESTS = 6;

export interface InvitationInfo {
  slug: string;
  name: string;
  kind: "wedding" | "birthday" | "standalone";
  maxGuests: number;
}

export const INVITATIONS: InvitationInfo[] = [
  // Wedding designs (home gallery, top, in order)
  { slug: "sheesh-mahal", name: "Sheesh Mahal", kind: "wedding", maxGuests: 6 },
  { slug: "royal-mughal", name: "Royal Mughal", kind: "wedding", maxGuests: 6 },
  { slug: "siyah-o-zar", name: "Siyah-o-Zar", kind: "wedding", maxGuests: 6 },
  { slug: "motia-raat", name: "Motia Raat", kind: "wedding", maxGuests: 6 },
  { slug: "kashi-mahal", name: "Kashi Mahal", kind: "wedding", maxGuests: 6 },
  { slug: "gulistan", name: "Gulistan", kind: "wedding", maxGuests: 6 },
  { slug: "noor-mahal", name: "Noor Mahal", kind: "wedding", maxGuests: 6 },
  {
    slug: "written-in-the-stars",
    name: "Written in the Stars",
    kind: "wedding",
    maxGuests: 6,
  },
  // Birthday designs (home gallery, "Birthday Invitations", in order)
  {
    slug: "pastel-first-birthday",
    name: "Pastel First Birthday",
    kind: "birthday",
    maxGuests: 6,
  },
  { slug: "dinosaur-dig", name: "Dinosaur Dig", kind: "birthday", maxGuests: 6 },
  {
    slug: "trip-around-the-sun",
    name: "Trip Around the Sun",
    kind: "birthday",
    maxGuests: 6,
  },
  { slug: "gold-milestone", name: "Gold Milestone", kind: "birthday", maxGuests: 6 },
  { slug: "neon-disco-21st", name: "Neon Disco 21st", kind: "birthday", maxGuests: 6 },
  {
    slug: "berry-sweet-sixteen",
    name: "Berry Sweet Sixteen",
    kind: "birthday",
    maxGuests: 6,
  },
  // Standalone invitations
  { slug: "barat-red", name: "The Barat — Umer & Asma", kind: "standalone", maxGuests: 6 },
  {
    slug: "gold-envelope",
    name: "Zoya & Arham — Gold Envelope",
    kind: "standalone",
    maxGuests: 6,
  },
];

export const INVITATION_BY_SLUG: Record<string, InvitationInfo> = Object.fromEntries(
  INVITATIONS.map((inv) => [inv.slug, inv]),
);

export function isKnownInvitation(slug: unknown): slug is string {
  return typeof slug === "string" && slug in INVITATION_BY_SLUG;
}
