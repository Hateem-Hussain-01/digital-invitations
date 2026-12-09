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
  /** Dominant colour of the design, from the design language. Drives the gallery colour filter. */
  color: string;
  /** Gallery category label, e.g. "Wedding Invitations". */
  categoryLabel: string;
}

export const INVITATIONS: InvitationInfo[] = [
  // Wedding designs (home gallery, top, in order)
  { slug: "sheesh-mahal", name: "Sheesh Mahal", kind: "wedding", maxGuests: 6, color: "Emerald", categoryLabel: "Wedding Invitations" },
  { slug: "royal-mughal", name: "Royal Mughal", kind: "wedding", maxGuests: 6, color: "Gold", categoryLabel: "Wedding Invitations" },
  { slug: "siyah-o-zar", name: "Siyah-o-Zar", kind: "wedding", maxGuests: 6, color: "Black", categoryLabel: "Wedding Invitations" },
  { slug: "motia-raat", name: "Motia Raat", kind: "wedding", maxGuests: 6, color: "Navy", categoryLabel: "Wedding Invitations" },
  { slug: "kashi-mahal", name: "Kashi Mahal", kind: "wedding", maxGuests: 6, color: "Terracotta", categoryLabel: "Wedding Invitations" },
  { slug: "gulistan", name: "Gulistan", kind: "wedding", maxGuests: 6, color: "Rose", categoryLabel: "Wedding Invitations" },
  { slug: "noor-mahal", name: "Noor Mahal", kind: "wedding", maxGuests: 6, color: "Cream", categoryLabel: "Wedding Invitations" },
  {
    slug: "written-in-the-stars",
    name: "Written in the Stars",
    kind: "wedding",
    maxGuests: 6,
    color: "Emerald",
    categoryLabel: "Wedding Invitations",
  },
  // Birthday designs (home gallery, "Birthday Invitations", in order)
  {
    slug: "pastel-first-birthday",
    name: "Pastel First Birthday",
    kind: "birthday",
    maxGuests: 6,
    color: "Pastel",
    categoryLabel: "Birthday Invitations",
  },
  { slug: "dinosaur-dig", name: "Dinosaur Dig", kind: "birthday", maxGuests: 6, color: "Green", categoryLabel: "Birthday Invitations" },
  {
    slug: "trip-around-the-sun",
    name: "Trip Around the Sun",
    kind: "birthday",
    maxGuests: 6,
    color: "Navy",
    categoryLabel: "Birthday Invitations",
  },
  { slug: "gold-milestone", name: "Gold Milestone", kind: "birthday", maxGuests: 6, color: "Black", categoryLabel: "Birthday Invitations" },
  { slug: "neon-disco-21st", name: "Neon Disco 21st", kind: "birthday", maxGuests: 6, color: "Purple", categoryLabel: "Birthday Invitations" },
  {
    slug: "berry-sweet-sixteen",
    name: "Berry Sweet Sixteen",
    kind: "birthday",
    maxGuests: 6,
    color: "Pink",
    categoryLabel: "Birthday Invitations",
  },
  // Standalone invitations
  { slug: "barat-red", name: "The Baraat — Umer & Asma", kind: "standalone", maxGuests: 6, color: "Red", categoryLabel: "Wedding Invitations" },
  {
    slug: "gold-envelope",
    name: "Zoya & Arham — Gold Envelope",
    kind: "standalone",
    maxGuests: 6,
    color: "Gold",
    categoryLabel: "Wedding Invitations",
  },
];

export const INVITATION_BY_SLUG: Record<string, InvitationInfo> = Object.fromEntries(
  INVITATIONS.map((inv) => [inv.slug, inv]),
);

export function isKnownInvitation(slug: unknown): slug is string {
  return typeof slug === "string" && slug in INVITATION_BY_SLUG;
}
