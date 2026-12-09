import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DesignBySlug } from "@/components/TemplateRenderer";
import { BrandingFooter } from "@/components/shared";
import { INVITATIONS, INVITATION_BY_SLUG } from "@/data/invitations";

/** The 14 gallery designs. Standalone invitations (barat-red,
 *  gold-envelope) have their own pages and redirect from here. */
const GALLERY_SLUGS = INVITATIONS.filter((inv) => inv.kind !== "standalone").map(
  (inv) => inv.slug,
);

export function generateStaticParams() {
  return GALLERY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const inv = INVITATION_BY_SLUG[slug];
  if (!inv) return { title: "Design Not Found - Digital Invitations" };
  return {
    title: `${inv.name} - Digital Invitations`,
    description: `View the ${inv.name} ${inv.categoryLabel.toLowerCase()} design and use it for your own invitation. Free.`,
  };
}

/**
 * Design viewer - the full interactive design (tap-to-open, countdown,
 * RSVP) in demo mode, on a minimal white page so the design itself is
 * the focus. Standalone slugs redirect to their own pages; anything
 * else unknown is a 404.
 */
export default async function DesignViewerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "barat-red") redirect("/barat");
  if (slug === "gold-envelope") redirect("/gold-envelope");
  const inv = INVITATION_BY_SLUG[slug];
  if (!inv || inv.kind === "standalone") notFound();

  return (
    <div className="viewer-scope bg-white">
      <div className="mx-auto w-full max-w-xl px-4 pb-16 pt-10 sm:px-6">
        <Link
          href="/designs"
          className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8f651f] underline-offset-4 hover:underline"
        >
          &larr; All designs
        </Link>
        <div className="mt-6 text-center">
          <p className="di-eyebrow">{inv.categoryLabel}</p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#101010] sm:text-4xl">
            {inv.name}
          </h1>
          <Link
            href={`/create?template=${encodeURIComponent(inv.slug)}`}
            className="di-btn-gold mt-5"
          >
            Use This Design
          </Link>
        </div>
        <div className="mt-8 flex justify-center">
          <DesignBySlug slug={slug} />
        </div>
      </div>
      <BrandingFooter />
    </div>
  );
}
