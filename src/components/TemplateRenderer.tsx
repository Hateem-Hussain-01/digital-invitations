"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { SAMPLE_DATA, type DesignProps } from "@/data/invite-types";
import { INVITATIONS, type InvitationInfo } from "@/data/invitations";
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

function GoogleFontsLinks() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href={FONTS_HREF} rel="stylesheet" />
    </>
  );
}

/**
 * Renders ONE invitation template from InviteData — the design component
 * only, no CTA and no footer. Shared by TemplateRenderer (which adds the
 * demo CTA + branding footer) and DesignBySlug (used by the design viewer
 * pages, which add their own CTA + footer).
 */
function designContent(template: string, props: DesignProps): ReactNode {
  switch (template) {
    case "sheesh-mahal": return <Design1 {...props} />;
    case "royal-mughal": return <Design2 {...props} />;
    case "siyah-o-zar": return <Design3 {...props} />;
    case "motia-raat": return <Design4 {...props} />;
    case "kashi-mahal": return <Design5 {...props} />;
    case "gulistan": return <Design6 {...props} />;
    case "noor-mahal": return <Design7 {...props} />;
    case "written-in-the-stars": return <Design8 {...props} />;
    case "pastel-first-birthday": return <Bday1 {...props} />;
    case "dinosaur-dig": return <Bday2 {...props} />;
    case "trip-around-the-sun": return <Bday3 {...props} />;
    case "gold-milestone": return <Bday4 {...props} />;
    case "neon-disco-21st": return <Bday5 {...props} />;
    case "berry-sweet-sixteen": return <Bday6 {...props} />;
    case "barat-red": return <BaratInvitation {...props} />;
    case "gold-envelope": return <GoldEnvelopeInvitation {...props} />;
    default:
      return (
        <main
          style={{
            minHeight: "100dvh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            padding: 24,
            backgroundColor: "#F4EFE6",
            textAlign: "center",
          }}
        >
          <p className="di-eyebrow">Digital Invitations</p>
          <p className="di-ornament" aria-hidden="true">
            &#10022; &#10087; &#10022;
          </p>
          <h1 className="di-section-title">
            Unknown{" "}
            <span className="font-script" style={{ color: "#B78829" }}>
              invitation
            </span>{" "}
            template
          </h1>
          <div className="di-gold-divider" aria-hidden="true">
            <span>&#10022;</span>
          </div>
          <p style={{ margin: "0 0 8px", color: "#6d4c2a", fontSize: 15 }}>
            We couldn&apos;t recognise the template &ldquo;{template}
            &rdquo;. Please check the link and try again.
          </p>
          <Link href="/" className="di-btn-gold">
            Back to home
          </Link>
        </main>
      );
  }
}

/**
 * Renders ONE invitation template from InviteData, in demo or live mode.
 * The demo CTA ("Use This Design") shows in demo mode only; the free
 * branding footer ("Created with Digital Invitations" + "Want to create
 * your own? Click here") shows in BOTH modes, at the very end, in normal
 * flow so it never covers design content.
 *
 * Baraat / Gold Envelope render their own CTA + footer inside their
 * Thank You scene (their CSS is a flex, overflow-hidden 100dvh stage, so
 * chrome after the stage would never be visible) — TemplateRenderer does
 * not append a second copy for them.
 */
export function TemplateRenderer({ data, mode, rsvpSlug }: DesignProps) {
  const props = { data, mode, rsvpSlug };
  const content = designContent(data.template, props);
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
 * Renders ONE gallery design in demo mode, from its sample data — the
 * same demo props the old gallery used. Used by the design viewer pages
 * (/designs/[slug]). Returns null for an unknown slug; the viewer page
 * answers those with notFound(). No CTA or footer here: the viewer page
 * adds its own "Use This Design" button and the BrandingFooter.
 */
export function DesignBySlug({ slug }: { slug: string }) {
  const sample = SAMPLE_DATA[slug];
  if (!sample) return null;
  return (
    <>
      <GoogleFontsLinks />
      {designContent(slug, { data: sample, mode: "demo", rsvpSlug: slug })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Design gallery — Basic Invite-style 5-column product catalog        */
/* ------------------------------------------------------------------ */

/** The 14 gallery designs: 8 wedding + 6 birthday. Standalone
 *  invitations (barat-red, gold-envelope) have their own pages and are
 *  not gallery cards. */
const GALLERY_DESIGNS = INVITATIONS.filter((inv) => inv.kind !== "standalone");

const GALLERY_COLORS = Array.from(
  new Set(GALLERY_DESIGNS.map((inv) => inv.color)),
).sort((a, b) => a.localeCompare(b));

export type GalleryCategory = "all" | "wedding" | "birthday";
export type GallerySort = "featured" | "name";

/** Where a card preview links: gallery designs open their viewer page;
 *  standalone designs already have their own pages. */
function viewerHref(slug: string): string {
  if (slug === "barat-red") return "/barat";
  if (slug === "gold-envelope") return "/gold-envelope";
  return `/designs/${slug}`;
}

/** Real features only — no offers, no prices, no testimonials. */
const PROMO_FEATURES: { title: string; text: string }[] = [
  { title: "Free Forever", text: "Every design, every feature free." },
  {
    title: "Your Invitation Is a Website",
    text: "Every invitation gets its own shareable web page.",
  },
  { title: "RSVP Tracking", text: "Guests reply on the invitation." },
  { title: "Share on WhatsApp", text: "Send the link, no app needed." },
];

function PromoTile({ features }: { features: { title: string; text: string }[] }) {
  return (
    <div className="flex flex-col justify-center gap-5 rounded-2xl border border-[#e3d5b8] bg-[#fbf6ea] p-6 text-center">
      {features.map((f) => (
        <div key={f.title}>
          <p className="text-sm text-[#b78829]" aria-hidden="true">
            &#10022;
          </p>
          <p className="font-display mt-1 text-xl font-semibold leading-snug text-[#101010]">
            {f.title}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#6b5d4f]">{f.text}</p>
        </div>
      ))}
    </div>
  );
}

function DesignCard({ inv }: { inv: InvitationInfo }) {
  const articleRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [hoverEnabled, setHoverEnabled] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const scrollRaf = useRef(0);
  const scrollTimer = useRef<number | null>(null);

  // Hover effects only exist where a real mouse hover exists, and never
  // when the user prefers reduced motion. Touch devices keep tap-to-open.
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setHoverEnabled(fine && !reduced);
  }, []);

  // On hover the cover opens and the preview slowly scrolls through the
  // whole invitation; on leave it scrolls back to the top and the cover
  // closes again. The card itself never moves in the layout — only the
  // content inside the preview frame scrolls.
  useEffect(() => {
    if (!hoverEnabled) return;
    const frame = frameRef.current;
    if (!frame) return;
    const scroller = frame.querySelector<HTMLElement>(".scroll, .invite");
    if (!scroller) return;
    if (previewOpen) {
      // Let the cover/veil finish opening before scrolling.
      scrollTimer.current = window.setTimeout(() => {
        const max = scroller.scrollHeight - scroller.clientHeight;
        if (max <= 0) return;
        const from = scroller.scrollTop;
        const start = performance.now();
        const duration = 16000;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          scroller.scrollTop = from + (max - from) * t;
          if (t < 1) scrollRaf.current = requestAnimationFrame(tick);
        };
        scrollRaf.current = requestAnimationFrame(tick);
      }, 1100);
    } else if (scroller.scrollTop > 0) {
      const from = scroller.scrollTop;
      const start = performance.now();
      const duration = 800;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        scroller.scrollTop = from * (1 - eased);
        if (t < 1) scrollRaf.current = requestAnimationFrame(tick);
      };
      scrollRaf.current = requestAnimationFrame(tick);
    }
    return () => {
      if (scrollTimer.current !== null) window.clearTimeout(scrollTimer.current);
      cancelAnimationFrame(scrollRaf.current);
    };
  }, [previewOpen, hoverEnabled]);

  const onEnter = () => {
    if (!hoverEnabled) return;
    setPreviewOpen(true);
  };
  const onLeave = () => {
    if (!hoverEnabled) return;
    setPreviewOpen(false);
    const el = articleRef.current;
    if (el) el.style.transform = "";
  };
  const onMove = (e: ReactMouseEvent) => {
    if (!hoverEnabled) return;
    const el = articleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    // Slight tilt only: at most 3 degrees each way, plus the 4px lift.
    // Written straight to the DOM (no React state) so moving the mouse
    // does not re-render the whole design on every pixel.
    el.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-4px)`;
  };

  const demo: DesignProps = {
    data: SAMPLE_DATA[inv.slug],
    mode: "demo",
    rsvpSlug: inv.slug,
    previewHover: previewOpen,
  };
  return (
    <article
      ref={articleRef}
      className="di-card-tilt flex flex-col"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onMouseMove={onMove}
    >
      <Link
        href={viewerHref(inv.slug)}
        className="group block overflow-hidden rounded-2xl border border-[#e8dfcf] bg-white"
        aria-label={`View the ${inv.name} design`}
      >
        {/* Scaled live preview of the design's cover. The design is
            400px wide; scaled to half it fits the card column. The frame
            is exactly the phone's height (660px at half scale), with
            overflow hidden and pointer-events off, so the cover shows but
            cannot be tapped open here — the link takes the visitor to the
            full viewer page instead. The gallery header above the phone
            is hidden in previews (see .di-grid-preview in designs.css).
            Centring: margin auto CANNOT centre a 400px box inside a
            ~230px frame (negative free space resolves the start margin
            to 0 in Chrome, shifting the phone right and clipping it) —
            so the wrapper is absolutely positioned at left 50% with an
            explicit -200px margin instead. */}
        <div
          ref={frameRef}
          className="di-grid-preview relative h-[330px] overflow-hidden bg-white"
          style={{ pointerEvents: "none" }}
          aria-hidden="true"
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: 400,
              marginLeft: -200,
              transform: "scale(0.5)",
              transformOrigin: "top center",
            }}
          >
            {designContent(inv.slug, demo)}
          </div>
        </div>
      </Link>
      <h3 className="font-display mt-4 text-center text-xl font-semibold leading-snug text-[#101010]">
        <Link href={viewerHref(inv.slug)} className="transition-colors hover:text-[#8f651f]">
          {inv.name}
        </Link>
      </h3>
      <p className="mt-1 text-center text-[11px] uppercase tracking-[0.18em] text-[#8a7a68]">
        {inv.categoryLabel}
      </p>
      <hr className="mx-auto my-3 w-10 border-t border-[#ddd0ba]" />
      <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a31621]">
        Free
      </p>
      <Link
        href={`/create?template=${encodeURIComponent(inv.slug)}`}
        className="di-btn-gold mt-3 w-full"
      >
        Use This Design
      </Link>
    </article>
  );
}

export interface DesignGalleryProps {
  initialCategory?: GalleryCategory;
  initialSearch?: string;
  initialSort?: GallerySort;
}

/**
 * The designs catalog: filter bar (category pills, colour + sort
 * dropdowns, search), a live result count, and a 5-column product grid
 * of scaled live design previews, with real-feature promo tiles mixed in
 * after the 4th and 9th cards. The full interactive designs live on the
 * viewer pages (/designs/[slug]) now, not inline in the gallery.
 */
export function DesignGallery({
  initialCategory = "all",
  initialSearch = "",
  initialSort = "featured",
}: DesignGalleryProps) {
  const [category, setCategory] = useState<GalleryCategory>(initialCategory);
  const [color, setColor] = useState<string>("all");
  const [search, setSearch] = useState<string>(initialSearch);
  const [sort, setSort] = useState<GallerySort>(initialSort);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = GALLERY_DESIGNS.filter((inv) => {
      if (category !== "all" && inv.kind !== category) return false;
      if (color !== "all" && inv.color !== color) return false;
      if (
        q &&
        !`${inv.name} ${inv.categoryLabel} ${inv.color}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sort === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [category, color, search, sort]);

  const filtersActive =
    category !== "all" || color !== "all" || search.trim() !== "" || sort !== "featured";
  const resetFilters = () => {
    setCategory("all");
    setColor("all");
    setSearch("");
    setSort("featured");
  };

  const categories: { value: GalleryCategory; label: string }[] = [
    { value: "all", label: "All" },
    { value: "wedding", label: "Wedding" },
    { value: "birthday", label: "Birthday" },
  ];

  // Grid items: cards with a promo tile after the 4th and 9th cards.
  // Each tile carries two of the four real features, so all four appear.
  const gridItems: ReactNode[] = [];
  visible.forEach((inv, i) => {
    gridItems.push(<DesignCard key={inv.slug} inv={inv} />);
    if (i === 3) {
      gridItems.push(
        <PromoTile key="promo-1" features={[PROMO_FEATURES[0], PROMO_FEATURES[1]]} />,
      );
    }
    if (i === 8) {
      gridItems.push(
        <PromoTile key="promo-2" features={[PROMO_FEATURES[2], PROMO_FEATURES[3]]} />,
      );
    }
  });

  return (
    <div className="bg-white">
      <GoogleFontsLinks />
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        {/* Filter bar — centred, small letterspaced caps. */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map((c) => {
              const active = category === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                    active
                      ? "border-[#c8993f] bg-[#fbf1d7] text-[#8f651f]"
                      : "border-[#ddd0ba] bg-white text-[#6b5d4f] hover:border-[#c8993f] hover:text-[#8f651f]"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b5d4f]">
              Color
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Filter by color"
                className="rounded-full border border-[#ddd0ba] bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#101010] outline-none focus:border-[#c8993f]"
              >
                <option value="all">All Colors</option>
                {GALLERY_COLORS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b5d4f]">
              Search
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search designs"
                aria-label="Search designs"
                className="w-44 rounded-full border border-[#ddd0ba] bg-white px-4 py-2 text-xs font-normal normal-case tracking-normal text-[#101010] outline-none placeholder:text-[#a89a86] focus:border-[#c8993f]"
              />
            </label>
            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b5d4f]">
              Sort by
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as GallerySort)}
                aria-label="Sort designs"
                className="rounded-full border border-[#ddd0ba] bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#101010] outline-none focus:border-[#c8993f]"
              >
                <option value="featured">Featured</option>
                <option value="name">Name A&ndash;Z</option>
              </select>
            </label>
            {filtersActive && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a31621] underline underline-offset-4 hover:text-[#7e1019]"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Result count — real numbers, updates with filters/search. */}
        <p className="mt-8 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a7a68]">
          Showing {visible.length} of {GALLERY_DESIGNS.length} designs
        </p>

        {visible.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-2xl font-semibold text-[#101010]">
              No designs match your filters
            </p>
            <p className="mt-2 text-sm text-[#6b5d4f]">
              Try a different color, category, or search.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="di-btn-gold mt-6"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {gridItems}
          </div>
        )}
      </div>
      <BrandingFooter />
    </div>
  );
}
