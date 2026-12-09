import type { Metadata } from "next";
import { DesignGallery } from "@/components/TemplateRenderer";

export const metadata: Metadata = {
  title: "Wedding Invitations - Digital Invitations",
  description:
    "Browse all wedding and birthday invitation designs. Tap any design to open it and try it like a guest would.",
  openGraph: {
    title: "Wedding Invitations - Digital Invitations",
    description:
      "Browse all wedding and birthday invitation designs. Tap any design to open it and try it like a guest would.",
    type: "website",
  },
};

type GalleryCategory = "all" | "wedding" | "birthday";

function parseCategory(value: string | undefined): GalleryCategory {
  if (value === "wedding" || value === "birthday") return value;
  return "all";
}

export default async function DesignsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const params = await searchParams;
  const initialSearch = params.search ?? "";
  const initialCategory = parseCategory(params.category);

  return (
    <div className="overflow-x-hidden bg-white">
      <section className="bg-[#F4EFE6]">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="di-eyebrow">Our collection</p>
          <h1 className="font-display mt-3 text-4xl leading-tight font-bold tracking-tight text-[#101010] sm:text-5xl">
            Wedding Invitations
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6b5d4f]">
            Beautiful digital invitations - free forever. Pick a design, add
            your details, and share the link.
          </p>
        </div>
      </section>
      <section className="border-t border-[#eeeeee] py-6">
        <DesignGallery
          initialSearch={initialSearch}
          initialCategory={initialCategory}
        />
      </section>
    </div>
  );
}
