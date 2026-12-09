import type { Metadata } from "next";
import { DesignGallery } from "@/components/TemplateRenderer";

export const metadata: Metadata = {
  title: "All Designs — Digital Invitations",
  description:
    "Browse all wedding and birthday invitation designs. Tap any design to open it and try it like a guest would.",
  openGraph: {
    title: "All Designs — Digital Invitations",
    description:
      "Browse all wedding and birthday invitation designs. Tap any design to open it and try it like a guest would.",
    type: "website",
  },
};

export default function DesignsPage() {
  return (
    <div className="overflow-x-hidden">
      <div className="mx-auto w-full max-w-4xl px-4 pt-12 text-center sm:px-6 sm:pt-16">
        <h1 className="animate-fade-up text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          All Designs
        </h1>
        <p className="animate-fade-up mx-auto mt-3 max-w-xl text-base leading-relaxed text-stone-600">
          Wedding and birthday invitations in one place — tap any design to
          open it, watch the countdown, and try the RSVP.
        </p>
      </div>
      <div className="reveal">
        <DesignGallery />
      </div>
    </div>
  );
}
