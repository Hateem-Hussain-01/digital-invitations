// Parameterized invitation data - Worker A (templates).
// Every sample string below was copied verbatim from the v1 pages
// (src/app/(home)/page.tsx, src/app/barat/page.tsx,
// src/app/gold-envelope/page.tsx). Nothing here is invented: placeholders
// the originals shipped with (e.g. "Venue - to be confirmed",
// "0300 0000000", "zoya.arham@…") are kept exactly as-is.
// Live invitations supply their own values; any field a live invitation
// omits falls back to its template's SAMPLE_DATA entry (see resolveData),
// never to invented text.

export interface InviteEvent {
  /** Display name of the event, e.g. "Mehndi", "Baraat", "Walima". */
  name: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** Display time, e.g. "7:30 PM onwards". */
  time: string;
  /** Venue display name / address line. */
  venue: string;
  /** Google Maps directions URL for this venue, when the sample has one. */
  mapUrl?: string;
  /** Full display date line, e.g. "Thursday · 17 December 2026". */
  dateLabel?: string;
  /** Full display time line (used by the Royal Mughal timeline). */
  timeLabel?: string;
  /** 24h "HH:MM" start time, for countdown computation. */
  time24?: string;
  /** Extra line under an event, e.g. a dress code or an arrival note. */
  note?: string;
  /** Short description (Royal Mughal timeline items). */
  description?: string;
  /** Venue address lines, rendered with <br /> between them. */
  address?: string[];
  /** "Address" vs "Venue" label on the Gold Envelope detail lines. */
  venueLabel?: string;
  /** "Location" vs "Location Map" label on the Gold Envelope map button. */
  mapLabel?: string;
}

export interface InviteData {
  /** Invitation slug (RSVP slug in demo mode). */
  slug: string;
  /** Template key, e.g. "sheesh-mahal", "barat-red", "gold-envelope". */
  template: string;
  kind: "wedding" | "birthday";
  /** Template display title, e.g. "Sheesh Mahal". */
  title: string;
  /** Couple / celebrant first names, e.g. ["Zain", "Anaya"]. */
  names: string[];
  /** Celebrant age (birthday templates). */
  age?: number;
  /** Main invitation message / letter text. */
  message?: string;
  events: InviteEvent[];
  contact?: { phone?: string; email?: string };
  hostName?: string;

  // --- Optional template copy / sample fields. A live invitation may
  // supply any of these; when omitted, resolveData falls back to the
  // template's SAMPLE_DATA entry. ---
  /** Full names, e.g. ["Zain Ahmed", "Anaya Khan"]. */
  fullNames?: string[];
  /** Parents, e.g. ["Mr. & Mrs. Tariq Ahmed", "Mr. & Mrs. Imran Khan"]. */
  parents?: string[];
  /** "son of" / "daughter of" (parallel to parents). */
  familyRoles?: string[];
  /** Dateline line, e.g. "December 2026 · Karachi". */
  dateline?: string;
  /** Template studio / designer, e.g. "Aqd Invites". */
  designer?: string;
  /** Gallery number, e.g. "Design 01". */
  designNo?: string;
  /** Gallery source line. */
  source?: string;
  /** RSVP deadline display, e.g. "1 December 2026". */
  rsvpDeadline?: string;
  /** ISO countdown target, e.g. "2026-12-18T18:00:00". */
  countdownTarget?: string;
  /** Main venue name for the venue box / venue line. */
  venueName?: string;
  /** Main venue address lines. */
  venueAddress?: string[];
  /** Emphasised phrase inside message (rendered in <em>). */
  messageEm?: string;
  /** Birthday gallery tag, e.g. "Best-seller · Milestone". */
  tag?: string;
  /** Birthday gallery "Best for: ..." line. */
  bestFor?: string;
  /** Birthday gallery heading (when it differs from title). */
  labelTitle?: string;
  /** Birthday kicker line above the name. */
  kicker?: string;
  /** Birthday line under the name. */
  sub?: string;
  /** Birthday countdown heading. */
  countdownTitle?: string;
  /** Birthday cover heading. */
  coverTitle?: string;
  /** Emphasised phrase inside coverTitle (rendered in <em>). */
  coverEm?: string;
  /** Birthday cover date line. */
  coverSub?: string;
  /** Default guest-count option on the birthday RSVP form. */
  defaultCount?: string;
  /** Baraat save-the-date schedule lines. */
  schedule?: string[];
  /** Gold Envelope thank-you contact lines. */
  contactLines?: { label: string; value: string }[];
  /** Gold Envelope WhatsApp number (digits only, for wa.me). */
  whatsapp?: string;
}

export interface DesignProps {
  data: InviteData;
  mode: "demo" | "live";
  /** Slug the RSVP forms submit under: the design's own slug in demo
   *  mode, the user's invitation slug in live mode. */
  rsvpSlug: string;
  /** Grid-preview hover only: when true, the design renders with its
   *  cover open so the card can auto-scroll through the invitation.
   *  Never set on viewer / live-invite renders. */
  previewHover?: boolean;
  /** Grid-preview only: when true, the design renders fully inert - no
   *  links, buttons, forms, or inputs. The grid preview sits inside the
   *  card's outer Link, so any interactive element nested inside it
   *  would be invalid HTML (nested <a>) and break hydration (React
   *  #418: the browser closes the outer anchor while parsing, so the
   *  client DOM no longer matches the server HTML and React falls back
   *  to a client re-render, replaying the hero entrance animation).
   *  Never set on viewer / live-invite renders, where the real links,
   *  buttons, and RSVP forms must keep working. */
  preview?: boolean;
}

export const SAMPLE_DATA: Record<string, InviteData> = {
  "sheesh-mahal": {
    slug: "sheesh-mahal",
    template: "sheesh-mahal",
    kind: "wedding",
    title: "Sheesh Mahal",
    names: ["Zain", "Anaya"],
    fullNames: ["Zain Ahmed", "Anaya Khan"],
    parents: ["Mr. & Mrs. Tariq Ahmed", "Mr. & Mrs. Imran Khan"],
    familyRoles: ["son of", "daughter of"],
    dateline: "December 2026 · Karachi",
    designer: "Aqd Invites",
    designNo: "Design 01",
    source: "Source: Video 1 · Deep emerald & gold Mughal doors",
    message:
      "With hearts full of gratitude, we write to share our happiest news. What was written in the stars has found its day - and no celebration of ours is complete without you beside us. Please accept this invitation as a token of our love, and honour us with your presence.",
    messageEm: "written in the stars",
    countdownTarget: "2026-12-18T18:00:00",
    rsvpDeadline: "1 December 2026",
    events: [
      {
        name: "Mehndi",
        date: "2026-12-17",
        time: "7:30 PM onwards",
        time24: "19:30",
        dateLabel: "Thursday · 17 December 2026",
        venue: "Gul Bahar Lawn, Clifton, Karachi",
        note: "Dress code: yellow, green & marigold",
      },
      {
        name: "Baraat",
        date: "2026-12-18",
        time: "8:00 PM · Dinner 9:30 PM",
        time24: "20:00",
        dateLabel: "Friday · 18 December 2026",
        venue: "The Marigold Hall, Clifton, Karachi",
      },
      {
        name: "Walima",
        date: "2026-12-20",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Sunday · 20 December 2026",
        venue: "Pearl Continental Gardens, Karachi",
      },
    ],
  },
  "royal-mughal": {
    slug: "royal-mughal",
    template: "royal-mughal",
    kind: "wedding",
    title: "Royal Mughal",
    names: ["Taria Sheikh"],
    parents: ["Mr. & Mrs. Usman Sheikh"],
    familyRoles: ["daughter of"],
    designer: "Ghazia Creatives",
    designNo: "Design 02",
    source: "Source: Video 2 · Cream & gold, cinematic curtain opening",
    countdownTarget: "2026-12-18T18:00:00",
    rsvpDeadline: "1 December 2026",
    venueName: "Enchanted Forest",
    venueAddress: ["Block 13, Gulshan-e-Iqbal", "Karachi, Pakistan"],
    events: [
      {
        name: "Nikah",
        date: "2026-12-18",
        time: "6:00 PM",
        time24: "18:00",
        timeLabel: "Friday · 18 Dec · 6:00 PM",
        venue: "Enchanted Forest",
        description:
          "The Nikah ceremony beneath the jasmine arch, followed by dua for the couple.",
      },
      {
        name: "Rukhsati",
        date: "2026-12-18",
        time: "8:30 PM",
        time24: "20:30",
        timeLabel: "Friday · 18 Dec · 8:30 PM",
        venue: "Enchanted Forest",
        description: "A farewell full of love, blessings and happy tears.",
      },
      {
        name: "Dinner",
        date: "2026-12-18",
        time: "9:00 PM",
        time24: "21:00",
        timeLabel: "Friday · 18 Dec · 9:00 PM",
        venue: "Enchanted Forest",
        description: "A royal feast served in the garden pavilion.",
      },
    ],
  },
  "siyah-o-zar": {
    slug: "siyah-o-zar",
    template: "siyah-o-zar",
    kind: "wedding",
    title: "Siyah-o-Zar",
    names: ["Hamza", "Inaya"],
    designer: "Aqd Invites",
    designNo: "Design 03",
    source: "Source: Video 1 · Black & gold palace hall",
    message:
      "Beneath a ceiling of a thousand lights, two families become one. We have kept a seat of honour for you in our hall of gold - come, and let the night shine brighter for your being there.",
    messageEm: "come, and let the night shine brighter",
    countdownTarget: "2026-12-26T20:00:00",
    rsvpDeadline: "10 December 2026",
    venueName: "Siyah-o-Zar Hall",
    venueAddress: ["Main Boulevard, Gulberg III,", "Lahore, Pakistan"],
    events: [
      {
        name: "Mehndi",
        date: "2026-12-24",
        time: "7:30 PM onwards",
        time24: "19:30",
        dateLabel: "Thursday · 24 December 2026",
        venue: "The Ivory Court, DHA, Lahore",
      },
      {
        name: "Baraat",
        date: "2026-12-26",
        time: "8:00 PM · Dinner 9:30 PM",
        time24: "20:00",
        dateLabel: "Saturday · 26 December 2026",
        venue: "Siyah-o-Zar Hall, Gulberg, Lahore",
      },
      {
        name: "Walima",
        date: "2026-12-28",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Monday · 28 December 2026",
        venue: "Pearl Continental Ballroom, Lahore",
      },
    ],
  },
  "motia-raat": {
    slug: "motia-raat",
    template: "motia-raat",
    kind: "wedding",
    title: "Motia Raat",
    names: ["Arham", "Hareem"],
    dateline: "January 2027 · Islamabad",
    designer: "Aqd Invites",
    designNo: "Design 04",
    source: "Source: Video 1 · Midnight-blue moonlit pavilion & pool",
    message:
      "On a night perfumed with jasmine, under a full and patient moon, we begin our forever. Walk with us to the water’s edge - your presence is the light we wish upon this evening.",
    messageEm: "Walk with us to the water’s edge",
    countdownTarget: "2027-01-09T19:30:00",
    rsvpDeadline: "20 December 2026",
    venueName: "The Moonlit Pavilion",
    venueAddress: ["Margalla Road, E-11,", "Islamabad, Pakistan"],
    events: [
      {
        name: "Mehndi",
        date: "2027-01-07",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Thursday · 7 January 2027",
        venue: "Jasmine Court, F-7, Islamabad",
      },
      {
        name: "Baraat",
        date: "2027-01-09",
        time: "7:30 PM · Dinner 9:00 PM",
        time24: "19:30",
        dateLabel: "Saturday · 9 January 2027",
        venue: "The Moonlit Pavilion, Margalla Road, Islamabad",
      },
      {
        name: "Walima",
        date: "2027-01-10",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Sunday · 10 January 2027",
        venue: "Serena Gardens, Islamabad",
      },
    ],
  },
  "kashi-mahal": {
    slug: "kashi-mahal",
    template: "kashi-mahal",
    kind: "wedding",
    title: "Kashi Mahal",
    names: ["Daniyal", "Anaya"],
    dateline: "January 2027 · Multan",
    designer: "Aqd Invites",
    designNo: "Design 05",
    source: "Source: Video 1 · Terracotta brick & blue Kashi tile courtyard",
    message:
      "Through the old brick arch, past the fountain where the water never tires, our families welcome you to a courtyard built on centuries of love. Come, be part of its next story.",
    messageEm: "Come, be part of its next story.",
    countdownTarget: "2027-01-15T20:00:00",
    rsvpDeadline: "1 January 2027",
    venueName: "Kashi Mahal",
    venueAddress: ["Bosan Road, Gulgasht Colony,", "Multan, Pakistan"],
    events: [
      {
        name: "Mehndi",
        date: "2027-01-13",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Wednesday · 13 January 2027",
        venue: "The Haveli Courtyard, Old City, Multan",
      },
      {
        name: "Baraat",
        date: "2027-01-15",
        time: "8:00 PM · Dinner 9:30 PM",
        time24: "20:00",
        dateLabel: "Friday · 15 January 2027",
        venue: "Kashi Mahal, Bosan Road, Multan",
      },
      {
        name: "Walima",
        date: "2027-01-17",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Sunday · 17 January 2027",
        venue: "Ramada Lawns, Multan",
      },
    ],
  },
  gulistan: {
    slug: "gulistan",
    template: "gulistan",
    kind: "wedding",
    title: "Gulistan",
    names: ["Rayan", "Aleena"],
    dateline: "February 2027 · Karachi",
    designer: "Aqd Invites",
    designNo: "Design 06",
    source: "Source: Video 1 · White marble dome covered in pink roses",
    message:
      "In a garden where roses climb white marble, we will promise each other forever. Every petal on this arch is a prayer - come and add yours, and share the sweetest day of our lives.",
    messageEm: "Every petal on this arch is a prayer",
    countdownTarget: "2027-02-06T19:30:00",
    rsvpDeadline: "20 January 2027",
    venueName: "Gulistan Marble Hall",
    venueAddress: ["Khayaban-e-Ittehad, DHA Phase 6,", "Karachi, Pakistan"],
    events: [
      {
        name: "Mehndi",
        date: "2027-02-04",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Thursday · 4 February 2027",
        venue: "Rose Court, Clifton, Karachi",
      },
      {
        name: "Baraat",
        date: "2027-02-06",
        time: "7:30 PM · Dinner 9:00 PM",
        time24: "19:30",
        dateLabel: "Saturday · 6 February 2027",
        venue: "Gulistan Marble Hall, DHA, Karachi",
      },
      {
        name: "Walima",
        date: "2027-02-07",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Sunday · 7 February 2027",
        venue: "Mövenpick Gardens, Karachi",
      },
    ],
  },
  "noor-mahal": {
    slug: "noor-mahal",
    template: "noor-mahal",
    kind: "wedding",
    title: "Noor Mahal",
    names: ["Ahmad", "Mawra"],
    designer: "Aqd Invites",
    designNo: "Design 07",
    source: "Source: Video 1 · Cream & maroon card with lanterns and the Taj Mahal",
    message:
      "By lantern-light and with the blessings of our elders, we invite you to witness a love written with patience and prayer. Your presence will complete our joy - please honour us by joining the celebration.",
    messageEm: "Your presence will complete our joy",
    countdownTarget: "2027-03-12T18:00:00",
    rsvpDeadline: "25 February 2027",
    venueName: "Noor Mahal Marquee",
    venueAddress: ["Raiwind Road, near Thokar Niaz Beg,", "Lahore, Pakistan"],
    events: [
      {
        name: "Mehndi",
        date: "2027-03-10",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Wednesday · 10 March 2027",
        venue: "Noor Courtyard, Cantt, Lahore",
      },
      {
        name: "Baraat",
        date: "2027-03-12",
        time: "6:00 PM · Dinner 8:30 PM",
        time24: "18:00",
        dateLabel: "Friday · 12 March 2027",
        venue: "Noor Mahal Marquee, Raiwind Road, Lahore",
      },
      {
        name: "Walima",
        date: "2027-03-14",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Sunday · 14 March 2027",
        venue: "Faletti’s Gardens, Lahore",
      },
    ],
  },
  "written-in-the-stars": {
    slug: "written-in-the-stars",
    template: "written-in-the-stars",
    kind: "wedding",
    title: "Written in the Stars",
    names: ["Ayaan", "Mahnoor"],
    dateline: "December 2026 · Karachi",
    designer: "Aqd Invites",
    designNo: "Design 08",
    source: "Source: Video 1 · Emerald & gold celestial mandala",
    message:
      "Long before we met, the heavens had already written this day. Every star in the mandala above is a witness - and now we ask you to be one too. Come and celebrate what was always meant to be.",
    messageEm: "and now we ask you to be one too.",
    countdownTarget: "2026-12-12T19:00:00",
    rsvpDeadline: "28 November 2026",
    venueName: "The Celestial Hall",
    venueAddress: ["Khayaban-e-Bukhari, DHA Phase 6,", "Karachi, Pakistan"],
    events: [
      {
        name: "Mehndi",
        date: "2026-12-10",
        time: "7:30 PM onwards",
        time24: "19:30",
        dateLabel: "Thursday · 10 December 2026",
        venue: "Starlight Lawn, Clifton, Karachi",
      },
      {
        name: "Baraat",
        date: "2026-12-12",
        time: "7:00 PM · Dinner 9:00 PM",
        time24: "19:00",
        dateLabel: "Saturday · 12 December 2026",
        venue: "The Celestial Hall, DHA, Karachi",
      },
      {
        name: "Walima",
        date: "2026-12-13",
        time: "7:00 PM onwards",
        time24: "19:00",
        dateLabel: "Sunday · 13 December 2026",
        venue: "Pearl Continental Gardens, Karachi",
      },
    ],
  },
  "pastel-first-birthday": {
    slug: "pastel-first-birthday",
    template: "pastel-first-birthday",
    kind: "birthday",
    title: "Pastel First Birthday",
    labelTitle: "First Birthday - Pastel",
    tag: "Best-seller · Milestone",
    bestFor:
      "Best for: 1st birthdays · soft sage, dusty rose, ivory & gentle gold",
    names: ["Ayaan"],
    age: 1,
    kicker: "Our Little One Is Turning",
    sub: "One year of giggles, cuddles & cake",
    message:
      "Join us for an afternoon of pastel balloons, soft music, a smash-cake moment and sweet photo corners as our little sunshine celebrates his very first birthday.",
    countdownTitle: "Counting Down",
    countdownTarget: "2027-02-13T16:00:00",
    coverTitle: "Ayaan Turns One",
    coverSub: "SATURDAY · 13 FEBRUARY 2027",
    defaultCount: "2 Persons",
    events: [
      {
        name: "Birthday",
        date: "2027-02-13",
        time: "4:00 PM onwards",
        time24: "16:00",
        dateLabel: "Saturday, 13 February 2027",
        venue: "The Ivory Garden",
        address: ["Gulberg III, Lahore"],
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=Gulberg+III+Lahore",
      },
    ],
  },
  "dinosaur-dig": {
    slug: "dinosaur-dig",
    template: "dinosaur-dig",
    kind: "birthday",
    title: "Dinosaur Dig",
    tag: "Top Kids Theme",
    bestFor:
      "Best for: ages 3-7 · jungle green, earthy brown & playful orange",
    names: ["Zayan"],
    age: 5,
    kicker: "A Dino-Mite Party",
    sub: "is turning 5 - stomp on over!",
    message:
      "Grab your explorer hats! Fossil dig pit, dino egg hunt, volcano cake and a roaring good time for all our little palaeontologists.",
    countdownTitle: "The Countdown Roars On",
    countdownTarget: "2027-03-20T15:00:00",
    coverTitle: "Dino-Mite Party!",
    coverEm: "Party!",
    coverSub: "Zayan is turning 5 · Sat 20 March 2027",
    defaultCount: "2 Persons",
    events: [
      {
        name: "Birthday",
        date: "2027-03-20",
        time: "3:00 PM - 6:00 PM",
        time24: "15:00",
        dateLabel: "Saturday, 20 March 2027",
        venue: "Jurassic Play Arena",
        address: ["DHA Phase 6, Lahore"],
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=DHA+Phase+6+Lahore",
      },
    ],
  },
  "trip-around-the-sun": {
    slug: "trip-around-the-sun",
    template: "trip-around-the-sun",
    kind: "birthday",
    title: "Trip Around the Sun",
    tag: "Trending · Space",
    bestFor: "Best for: ages 5-10 · deep navy, silver & neon green",
    names: ["Ibrahim"],
    age: 7,
    kicker: "Mission: Birthday",
    sub: "Our little astronaut completes his 7th trip around the sun",
    message:
      "Join the crew for moon-bounce games, rocket-building, galaxy slime and a cake that's truly out of this world. Space suits optional, curiosity required.",
    countdownTitle: "Countdown to Launch",
    countdownTarget: "2027-04-10T17:00:00",
    coverTitle: "Trip Around the Sun",
    coverEm: "the Sun",
    coverSub: "Our little astronaut turns 7 · Sat 10 April 2027",
    defaultCount: "2 Persons",
    events: [
      {
        name: "Birthday",
        date: "2027-04-10",
        time: "Blast-off at 5:00 PM",
        time24: "17:00",
        dateLabel: "Saturday, 10 April 2027",
        venue: "Starlight Rooftop",
        address: ["MM Alam Road, Gulberg, Lahore"],
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=MM+Alam+Road+Lahore",
      },
    ],
  },
  "gold-milestone": {
    slug: "gold-milestone",
    template: "gold-milestone",
    kind: "birthday",
    title: "Gold Milestone",
    tag: "Best-seller · Adult Milestone",
    bestFor:
      "Best for: 40th, 50th, 60th birthdays · black & gold foil elegance",
    names: ["Ahmed"],
    age: 50,
    kicker: "Fifty & Fabulous",
    sub: "Half a century of golden moments",
    message:
      "An evening of fine dining, live classics and a toast to fifty remarkable years. Join us as we celebrate a milestone written in gold.",
    countdownTitle: "The Golden Countdown",
    countdownTarget: "2027-01-23T19:00:00",
    coverTitle: "Fifty & Fabulous",
    coverSub: "Ahmed · Sat 23 January 2027",
    defaultCount: "1 Person",
    events: [
      {
        name: "Birthday",
        date: "2027-01-23",
        time: "7:00 PM · Black tie & gold accents",
        time24: "19:00",
        dateLabel: "Saturday, 23 January 2027",
        venue: "The Grand Orchid Ballroom",
        address: ["Pearl Continental Hotel, Lahore"],
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=Pearl+Continental+Lahore",
      },
    ],
  },
  "neon-disco-21st": {
    slug: "neon-disco-21st",
    template: "neon-disco-21st",
    kind: "birthday",
    title: "Neon Disco 21st",
    tag: "Most Popular · Young Adult",
    bestFor:
      "Best for: 18th & 21st birthdays · neon pink, electric blue, retro glow",
    names: ["Maha"],
    age: 21,
    kicker: "Finally Legal · Finally Twenty-One",
    sub: "Turns 21 - let's glow all night",
    message:
      "Disco ball, neon lights and all the throwback hits. Mocktail bar, glow sticks at the door and a dance floor that doesn't quit.",
    countdownTitle: "Countdown to the Party",
    countdownTarget: "2027-05-15T20:00:00",
    coverTitle: "TWENTY ONE",
    coverSub: "Maha turns 21 · Sat 15 May 2027",
    defaultCount: "1 Person",
    events: [
      {
        name: "Birthday",
        date: "2027-05-15",
        time: "8:00 PM till late · Dress: retro glam",
        time24: "20:00",
        dateLabel: "Saturday, 15 May 2027",
        venue: "Neon Nights Studio",
        address: ["Johar Town, Lahore"],
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=Johar+Town+Lahore",
      },
    ],
  },
  "berry-sweet-sixteen": {
    slug: "berry-sweet-sixteen",
    template: "berry-sweet-sixteen",
    kind: "birthday",
    title: "Berry Sweet Sixteen",
    tag: "Trending 2026 · Girls",
    bestFor:
      "Best for: sweet sixteens & girls' birthdays · strawberry red, leafy green, gingham",
    names: ["Ayesha"],
    age: 16,
    kicker: "A Berry Sweet Celebration",
    sub: "is turning sixteen!",
    message:
      "Strawberry lemonade, picnic blankets, flower crowns and a berry-topped cake in the garden. Sweet treats and sweeter memories.",
    countdownTitle: "Counting the Sweet Days",
    countdownTarget: "2027-06-05T16:00:00",
    coverTitle: "Berry Sweet Sixteen",
    coverSub: "Ayesha · Sat 5 June 2027",
    defaultCount: "2 Persons",
    events: [
      {
        name: "Birthday",
        date: "2027-06-05",
        time: "4:00 PM · Garden party",
        time24: "16:00",
        dateLabel: "Saturday, 5 June 2027",
        venue: "Berry Blossom Café Garden",
        address: ["Civil Lines, Faisalabad"],
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=Civil+Lines+Faisalabad",
      },
    ],
  },
  "barat-red": {
    slug: "barat-red",
    template: "barat-red",
    kind: "wedding",
    title: "The Baraat - Umer & Asma",
    names: ["Umer", "Asma"],
    fullNames: ["Umer Afzal", "Asma Amir"],
    hostName: "Mr. & Mrs. Amir Khan",
    parents: ["Mr. & Mrs. Afzal"],
    dateline: "29 November, 2029",
    rsvpDeadline: "15 November, 2029",
    schedule: ["8:00 PM (Welcoming)", "10:00 PM (Nikkah)", "11:00 PM (Rukhsati)"],
    events: [
      {
        name: "Baraat",
        date: "2029-11-29",
        time: "8:00 PM (Welcoming)",
        time24: "20:00",
        dateLabel: "29 November, 2029",
        venue: "Ahmed Banquet",
        address: ["Plot SB-4 & SB-5, Sector Z-5,", "Gulshan-e-Maymar, Karachi."],
      },
    ],
  },
  "gold-envelope": {
    slug: "gold-envelope",
    template: "gold-envelope",
    kind: "wedding",
    title: "Zoya & Arham - Gold Envelope",
    names: ["Zoya", "Arham"],
    contactLines: [
      { label: "Zoya's family", value: "0300 0000000" },
      { label: "Arham's family", value: "0321 0000000" },
      { label: "Email", value: "zoya.arham@…" },
    ],
    whatsapp: "923000000000",
    events: [
      {
        name: "Dholki",
        date: "2027-03-09",
        time: "8:00 PM",
        time24: "20:00",
        dateLabel: "9 March 2027",
        venue: "Zoya's home, Model Town, Lahore",
        venueLabel: "Address",
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=Model+Town+Lahore",
      },
      {
        name: "Nikah",
        date: "2027-03-11",
        time: "5:00 PM",
        time24: "17:00",
        dateLabel: "11 March 2027",
        venue: "Badshahi Mosque, Walled City, Lahore",
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=Badshahi+Mosque+Lahore",
        mapLabel: "Location Map",
        note: "Please arrive 15 minutes early",
      },
      {
        name: "Mehndi",
        date: "2027-03-13",
        time: "6:00 PM",
        time24: "18:00",
        dateLabel: "13 March 2027",
        venue: "The Courtyard, Lahore",
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=The+Courtyard+Lahore",
      },
      {
        name: "Baraat",
        date: "2027-03-15",
        time: "7:00 PM",
        time24: "19:00",
        dateLabel: "15 March 2027",
        venue: "Venue - to be confirmed",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=Lahore",
      },
      {
        name: "Walima",
        date: "2027-03-17",
        time: "6:00 PM",
        time24: "18:00",
        dateLabel: "17 March 2027",
        venue: "Venue - to be confirmed",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=Lahore",
      },
    ],
  },
};

// --- Derived / fallback helpers (pure, no React) ---

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/** Parse a YYYY-MM-DD date at noon local time (avoids timezone day shifts). */
function parseDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
}

/** "18th", "1st", "2nd", "3rd", "23rd" … */
export function dayOrdinal(iso?: string): string {
  const dt = iso ? parseDate(iso) : null;
  if (!dt) return "";
  const day = dt.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  return `${day}${suffix}`;
}

/** "December 2026". */
export function monthYear(iso?: string): string {
  const dt = iso ? parseDate(iso) : null;
  if (!dt) return "";
  return `${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** "Saturday, 13 February 2027". */
export function formatLongDate(iso?: string): string {
  const dt = iso ? parseDate(iso) : null;
  if (!dt) return "";
  return `${WEEKDAYS[dt.getDay()]}, ${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** "Thursday · 17 December 2026". */
export function formatDateLabel(iso?: string): string {
  const dt = iso ? parseDate(iso) : null;
  if (!dt) return "";
  return `${WEEKDAYS[dt.getDay()]} · ${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** { weekday: "Friday", day: 12, month: "March", year: 2027 } - for the
 *  Noor Mahal dateline ("Friday <b>12</b> March · 2027"). */
export function datelineParts(iso?: string): {
  weekday: string;
  day: number | "";
  month: string;
  year: number | "";
} {
  const dt = iso ? parseDate(iso) : null;
  if (!dt) return { weekday: "", day: "", month: "", year: "" };
  return {
    weekday: WEEKDAYS[dt.getDay()],
    day: dt.getDate(),
    month: MONTHS[dt.getMonth()],
    year: dt.getFullYear(),
  };
}

/** Display date line for an event: its stored dateLabel, else derived. */
export function eventDateLabel(ev?: InviteEvent): string {
  if (!ev) return "";
  return ev.dateLabel ?? formatDateLabel(ev.date);
}

/** Display time line for an event: its stored timeLabel, else its time. */
export function eventTimeLabel(ev?: InviteEvent): string {
  if (!ev) return "";
  return ev.timeLabel ?? ev.time;
}

/** "H · I" from first names. */
export function initials(first?: string, second?: string): string {
  const a = (first ?? "").charAt(0);
  const b = (second ?? "").charAt(0);
  return b ? `${a} · ${b}` : a;
}

/**
 * Countdown target for a design: its stored countdownTarget, else the
 * first event that carries a time24, else events[0] at 18:00.
 */
export function countdownTargetFor(d: InviteData): string {
  if (d.countdownTarget) return d.countdownTarget;
  const timed = d.events.find((e) => e.time24);
  if (timed) return `${timed.date}T${timed.time24}:00`;
  if (d.events[0]) return `${d.events[0].date}T18:00:00`;
  return "";
}

/**
 * Merge live data over its template's SAMPLE_DATA entry. Every field the
 * live invitation omits falls back to the sample - never to invented text.
 * Events merge per index so a live event that only overrides e.g. the
 * venue keeps the sample's date/time labels.
 */
export function resolveData(data: InviteData): InviteData {
  const sample = SAMPLE_DATA[data.template] ?? SAMPLE_DATA[data.slug];
  if (!sample) return data;
  const userEvents = data.events ?? [];
  const events: InviteEvent[] = sample.events.map((sev, i) => ({
    ...sev,
    ...(userEvents[i] ?? {}),
  }));
  for (let i = sample.events.length; i < userEvents.length; i++) {
    events.push(userEvents[i]);
  }
  return {
    ...sample,
    ...data,
    events,
    names: data.names && data.names.length > 0 ? data.names : sample.names,
    contact: { ...(sample.contact ?? {}), ...(data.contact ?? {}) },
  };
}
