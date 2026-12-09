import type { Metadata } from "next";
import Link from "next/link";
import { DesignGallery } from "@/components/TemplateRenderer";

export const metadata: Metadata = {
  title: "Digital Invitations — Wedding & Birthday Invitations",
  description:
    "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
  openGraph: {
    title: "Digital Invitations — Wedding & Birthday Invitations",
    description:
      "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
    type: "website",
  },
};

const FEATURES = [
  {
    title: "Create in minutes",
    body: "Pick a design, fill in your event details, and your invitation is ready to share — no design skills needed.",
  },
  {
    title: "Share on WhatsApp",
    body: "Send your invitation as a link to family and friends, wherever they are. No app to install, no printing.",
  },
  {
    title: "RSVP tracking",
    body: "Guests reply right on the invitation, so you always know who is coming and how many seats to plan for.",
  },
  {
    title: "Free forever",
    body: "Every design, every feature — free. No trials, no paywalls, no hidden charges.",
  },
];

const STEPS = [
  {
    step: "1",
    title: "Template chuno",
    body: "Browse the designs below and pick the one that fits your celebration.",
  },
  {
    step: "2",
    title: "Details bharo",
    body: "Add names, date, venue and your message — the invitation updates instantly.",
  },
  {
    step: "3",
    title: "Link share karo",
    body: "Share the link on WhatsApp and collect RSVPs as guests reply.",
  },
];

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50 via-white to-white">
        {/* Floating decorative elements (CSS only) */}
        <div
          aria-hidden="true"
          className="animate-float pointer-events-none absolute -left-6 top-16 h-24 w-24 rounded-full border-2 border-amber-200/70"
        />
        <div
          aria-hidden="true"
          className="animate-float pointer-events-none absolute right-4 top-24 h-16 w-16 rounded-full bg-amber-100"
          style={{ animationDelay: "1s" }}
        />
        <div
          aria-hidden="true"
          className="animate-float pointer-events-none absolute bottom-10 left-1/4 hidden h-10 w-10 rotate-45 rounded-md border-2 border-stone-200 sm:block"
          style={{ animationDelay: "2s" }}
        />
        <div
          aria-hidden="true"
          className="animate-float pointer-events-none absolute right-1/4 top-10 hidden text-2xl text-amber-300 sm:block"
          style={{ animationDelay: "0.5s" }}
        >
          ✦
        </div>

        <div className="relative mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="animate-fade-in-down text-sm font-semibold tracking-widest text-amber-700 uppercase">
            Wedding &amp; Birthday Invitations
          </p>
          <h1 className="animate-fade-up mt-4 text-4xl leading-tight font-bold tracking-tight text-stone-900 sm:text-5xl md:text-6xl">
            Beautiful invitations,
            <br />
            made in minutes.
          </h1>
          <p
            className="animate-fade-up mx-auto mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg"
            style={{ animationDelay: "0.15s" }}
          >
            Create a digital invitation for your wedding or birthday, share it
            on WhatsApp, and track RSVPs — all free.
          </p>
          <div
            className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ animationDelay: "0.3s" }}
          >
            <Link
              href="/create"
              className="w-full rounded-full bg-amber-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 sm:w-auto"
            >
              Create Your Invitation
            </Link>
            <Link
              href="/designs"
              className="w-full rounded-full border border-stone-300 bg-white px-7 py-3 text-sm font-semibold text-stone-900 transition-colors hover:border-amber-600 hover:text-amber-700 sm:w-auto"
            >
              Browse Designs
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="reveal mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 className="text-center text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          Everything you need, nothing you don&apos;t
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-base leading-relaxed text-stone-600">
          From the first template to the last RSVP, the whole thing stays
          simple.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="rounded-xl border border-stone-200 bg-white p-5 transition hover:border-amber-600"
            >
              <h3 className="text-base font-semibold text-stone-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {feature.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Template gallery */}
      <section className="reveal border-t border-stone-100 bg-stone-50/60 py-6">
        <DesignGallery />
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="reveal mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20"
      >
        <h2 className="text-center text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          How It Works
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-base leading-relaxed text-stone-600">
          Three steps — bas, ho gaya.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((item) => (
            <article
              key={item.step}
              className="rounded-xl border border-stone-200 bg-white p-6 text-center"
            >
              <p className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-600 text-lg font-bold text-white">
                {item.step}
              </p>
              <h3 className="mt-4 text-lg font-semibold text-stone-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="reveal bg-amber-600">
        <div className="mx-auto w-full max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ready to create yours?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-amber-100">
            Pick a design, add your details, and share the link — it takes
            just a few minutes.
          </p>
          <Link
            href="/create"
            className="mt-7 inline-block rounded-full bg-white px-7 py-3 text-sm font-semibold text-amber-700 shadow-sm transition-colors hover:bg-amber-50"
          >
            Create Your Invitation
          </Link>
        </div>
      </section>
    </div>
  );
}
