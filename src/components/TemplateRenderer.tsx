"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SAMPLE_DATA, type DesignProps } from "@/data/invite-types";
import { BrandingFooter, DemoCta } from "./shared";
import {
  Design1,
  Design2,
  Design3,
  Design4,
  Design5,
  Design6,
  Design7,
  Design8,
} from "./designs/wedding";
import {
  Bday1,
  Bday2,
  Bday3,
  Bday4,
  Bday5,
  Bday6,
} from "./designs/birthday";
import { BaratInvitation } from "./BaratInvitation";
import { GoldEnvelopeInvitation } from "./GoldEnvelopeInvitation";

const FONTS_HREF = "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Marcellus&family=Amiri:wght@400;700&family=Public+Sans:wght@400;500;600;700&family=Baloo+2:wght@500;600;700;800&family=Exo+2:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Bungee&family=DM+Serif+Display&family=Caveat:wght@600;700&family=Jost:wght@400;500;600&display=swap";

function StandaloneLinks() {
  return (
    <nav className="standalone-links" aria-label="Standalone invitations">
      <Link href="/barat">The Barat &mdash; Red Invitation</Link>
      <Link href="/gold-envelope">Zoya &amp; Arham &mdash; Gold Envelope</Link>
    </nav>
  );
}

/**
 * Renders ONE invitation template from InviteData, in demo or live mode.
 * The demo CTA ("Is design se apna invitation banao") shows in demo mode
 * only; the free-branding footer ("Created with Digital Invitations" +
 * "Want to create your own? Click here") shows in BOTH modes, at the very
 * end, in normal flow so it never covers design content.
 *
 * Barat / Gold Envelope render their own CTA + footer inside their
 * Thank You scene (their CSS is a flex, overflow-hidden 100dvh stage, so
 * chrome after the stage would never be visible) — TemplateRenderer does
 * not append a second copy for them.
 */
export function TemplateRenderer({ data, mode, rsvpSlug }: DesignProps) {
  const props = { data, mode, rsvpSlug };
  let content: ReactNode;
  switch (data.template) {
    case "sheesh-mahal": content = <Design1 {...props} />; break;
    case "royal-mughal": content = <Design2 {...props} />; break;
    case "siyah-o-zar": content = <Design3 {...props} />; break;
    case "motia-raat": content = <Design4 {...props} />; break;
    case "kashi-mahal": content = <Design5 {...props} />; break;
    case "gulistan": content = <Design6 {...props} />; break;
    case "noor-mahal": content = <Design7 {...props} />; break;
    case "written-in-the-stars": content = <Design8 {...props} />; break;
    case "pastel-first-birthday": content = <Bday1 {...props} />; break;
    case "dinosaur-dig": content = <Bday2 {...props} />; break;
    case "trip-around-the-sun": content = <Bday3 {...props} />; break;
    case "gold-milestone": content = <Bday4 {...props} />; break;
    case "neon-disco-21st": content = <Bday5 {...props} />; break;
    case "berry-sweet-sixteen": content = <Bday6 {...props} />; break;
    case "barat-red": content = <BaratInvitation {...props} />; break;
    case "gold-envelope": content = <GoldEnvelopeInvitation {...props} />; break;
    default:
      content = (
        <p style={{ textAlign: "center", padding: 40 }}>
          Unknown invitation template: {data.template}
        </p>
      );
  }
  const standalone = data.template === "barat-red" || data.template === "gold-envelope";
  return (
    <>
      {content}
      {!standalone && mode === "demo" && <DemoCta template={data.template} />}
      {!standalone && <BrandingFooter />}
    </>
  );
}

/**
 * The home gallery grid + tap-to-open behaviour from the v1 Home(),
 * now built from the extracted components (demo mode, each design's own
 * slug). Reused by the landing page later.
 */
export function DesignGallery() {
  const demo = (slug: string) => ({ data: SAMPLE_DATA[slug], mode: "demo" as const, rsvpSlug: slug });
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href={FONTS_HREF} rel="stylesheet" />

    <div className="wrap">
      <header className="page-head">
        <p className="kicker">Reference Recreations</p>
        <h1>Wedding Invitation Designs</h1>
        <p>Fourteen designs in total — eight wedding recreations from the reference videos, from the emerald Sheesh Mahal doors and the cream Royal Mughal curtains to the black-and-gold Siyah-o-Zar palace and the midnight-blue Motia Raat, plus six birthday invitations below — kept here as inspiration for the designs we create next. Tap each card to open it, just like a guest would.</p>
        <div className="head-rule"><span>✦</span></div>
      </header>
      <StandaloneLinks />
      <div className="designs">
        <Design1 {...demo("sheesh-mahal")} />
        <DemoCta template="sheesh-mahal" />
        <Design2 {...demo("royal-mughal")} />
        <DemoCta template="royal-mughal" />
        <Design3 {...demo("siyah-o-zar")} />
        <DemoCta template="siyah-o-zar" />
        <Design4 {...demo("motia-raat")} />
        <DemoCta template="motia-raat" />
        <Design5 {...demo("kashi-mahal")} />
        <DemoCta template="kashi-mahal" />
        <Design6 {...demo("gulistan")} />
        <DemoCta template="gulistan" />
        <Design7 {...demo("noor-mahal")} />
        <DemoCta template="noor-mahal" />
        <Design8 {...demo("written-in-the-stars")} />
        <DemoCta template="written-in-the-stars" />


      </div>

      <header className="section-head">
        <p className="kicker">More Celebrations</p>
        <h2>Birthday Invitations</h2>
        <p>Six birthday designs in the same interactive format — tap a cover to open it, watch the live countdown, and try the RSVP form. Names, ages and dates are sample content.</p>
        <div className="head-rule"><span>✦</span></div>
      </header>

      <div className="designs bday">
        <Bday1 {...demo("pastel-first-birthday")} />
        <DemoCta template="pastel-first-birthday" />
        <Bday2 {...demo("dinosaur-dig")} />
        <DemoCta template="dinosaur-dig" />
        <Bday3 {...demo("trip-around-the-sun")} />
        <DemoCta template="trip-around-the-sun" />
        <Bday4 {...demo("gold-milestone")} />
        <DemoCta template="gold-milestone" />
        <Bday5 {...demo("neon-disco-21st")} />
        <DemoCta template="neon-disco-21st" />
        <Bday6 {...demo("berry-sweet-sixteen")} />
        <DemoCta template="berry-sweet-sixteen" />


      </div>
      <BrandingFooter />
    </div>
    </>
  );
}
