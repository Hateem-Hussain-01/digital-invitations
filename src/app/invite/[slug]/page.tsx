import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getInvitationBySlug } from "@/lib/invitations";
import { TemplateRenderer } from "@/components/TemplateRenderer";

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Marcellus&family=Amiri:wght@400;700&family=Public+Sans:wght@400;500;600;700&family=Baloo+2:wght@500;600;700;800&family=Exo+2:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Bungee&family=DM+Serif+Display&family=Caveat:wght@600;700&family=Jost:wght@400;500;600&display=swap";

function cssHrefFor(template: string): string {
  if (template === "barat-red") return "/css/barat.css";
  if (template === "gold-envelope") return "/css/gold-envelope.css";
  return "/css/designs.css";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getInvitationBySlug(slug);
  // Call notFound() here (before streaming starts) so unknown slugs return
  // a real 404 status: with loading.tsx present, the page-level notFound()
  // runs after the stream has already begun with a 200.
  if (!invitation) notFound();
  return {
    title: invitation.data.title,
    robots: { index: false, follow: false },
  };
}

/**
 * Public invitation page - the invitation itself, with no navbar or
 * footer (it lives outside the (site) route group). Loads exactly the
 * stylesheet its template needs, then renders the template in live mode
 * with the user's own data. RSVP forms inside the designs POST to
 * /api/rsvp with this invitation's slug.
 */
export default async function InvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) notFound();

  const cssHref = cssHrefFor(invitation.template);
  // Baraat ships local woff2 fonts inside barat.css; the other templates
  // use Google Fonts (the same set the gallery page loads).
  const needsGoogleFonts = invitation.template !== "barat-red";

  return (
    <>
      <link rel="stylesheet" href={cssHref} />
      {needsGoogleFonts && (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          <link href={FONTS_HREF} rel="stylesheet" />
        </>
      )}
      <TemplateRenderer data={invitation.data} mode="live" rsvpSlug={slug} />
    </>
  );
}
