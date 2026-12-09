import type { Metadata } from "next";
import Link from "next/link";
import { DesignBySlug, DesignGallery } from "@/components/TemplateRenderer";

export const metadata: Metadata = {
  title: "Digital Invitations - Wedding & Birthday Invitations",
  description:
    "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
  openGraph: {
    title: "Digital Invitations - Wedding & Birthday Invitations",
    description:
      "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
    type: "website",
  },
};

const STEPS = [
  {
    step: "1",
    title: "Choose a template",
    body: "Browse the designs below and pick the one that fits your celebration.",
  },
  {
    step: "2",
    title: "Add your details",
    body: "Add names, date, venue and your message - the invitation updates instantly.",
  },
  {
    step: "3",
    title: "Share the link",
    body: "Share the link on WhatsApp and collect RSVPs as guests reply.",
  },
];

const FAQS = [
  {
    question: "Is it really free?",
    answer:
      "Yes. Every design and every feature is free forever - there are no trials, no paywalls, and no hidden charges.",
  },
  {
    question: "How do I create an invitation?",
    answer:
      "Choose a design, add the names, date, venue and your message, and your invitation is ready. It takes just a few minutes, and no design skills are needed.",
  },
  {
    question: "Do my guests need an account?",
    answer:
      "No. Guests open your invitation from the link you share - no account, no app to install, and no sign-up.",
  },
  {
    question: "How does RSVP tracking work?",
    answer:
      "Each invitation has an RSVP form. When guests reply, their answers are saved to your invitation, so you can see who is coming and how many seats to plan for.",
  },
  {
    question: "Can I edit my invitation after sharing?",
    answer:
      "Yes. Sign in, open your invitation from My Invitations, and update the details. The same link shows the updated invitation to everyone.",
  },
  {
    question: "When should I send it?",
    answer:
      "Send wedding invitations at least four to six weeks before the event, so guests have time to plan and reply. For birthdays, one to two weeks is usually enough.",
  },
];

/** One design preview, scaled down for the hero collage. */
function MiniPreview({ slug, className }: { slug: string; className?: string }) {
  return (
    <div
      className={`di-grid-preview pointer-events-none h-[220px] w-[120px] shrink-0 overflow-hidden rounded-xl bg-white shadow-[0_12px_32px_rgba(16,16,16,0.18)] ring-1 ring-black/5 sm:h-[363px] sm:w-[198px] ${className ?? ""}`}
      aria-hidden="true"
    >
      <div className="w-[360px] origin-top-left scale-[0.333] sm:scale-[0.55]">
        <DesignBySlug slug={slug} />
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden bg-white">
      {/* Hero */}
      <section className="bg-[#F4EFE6]">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          {/* Collage of 3 mini design previews */}
          <div className="di-hero-collage order-2 flex min-w-0 items-start justify-center lg:order-1">
            <MiniPreview slug="sheesh-mahal" className="di-hero-fan -rotate-3" />
            <MiniPreview slug="royal-mughal" className="di-hero-fan -ml-6 mt-5 rotate-1 sm:-ml-10 sm:mt-8" />
            <MiniPreview slug="gold-envelope" className="di-hero-fan -ml-6 mt-2 rotate-3 sm:-ml-10" />
          </div>
          <div className="order-1 min-w-0 text-center lg:order-2 lg:text-left">
            <p className="di-eyebrow di-hero-eyebrow lg:text-left">Wedding &amp; Birthday Invitations</p>
            <h1 className="di-hero-title font-display mt-4 text-4xl leading-tight font-bold tracking-tight text-[#101010] sm:text-5xl md:text-6xl">
              WEDDING INVITATIONS
            </h1>
            <div
              aria-hidden="true"
              className="di-hero-rule mx-auto mt-5 h-0 w-12 border-t-[3px] border-double border-[#c8993f] lg:mx-0"
            />
            <p className="di-hero-copy mx-auto mt-5 max-w-md text-base leading-relaxed text-[#6b5d4f] sm:text-lg lg:mx-0">
              Beautiful digital invitations - free forever. Pick a design, add
              your details, and share the link.
            </p>
            <div className="di-hero-cta mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
              <Link href="/create" className="di-btn-gold w-full sm:w-auto">
                Create Your Invitation
              </Link>
              <Link href="/designs" className="di-btn-outline w-full sm:w-auto">
                Browse Designs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Free forever - top feature section */}
      <section className="border-t border-[#eeeeee] bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div data-reveal>
            <p className="di-eyebrow text-center">No cost, no catch</p>
            <h2 className="di-section-title mt-3 text-center">
              Free forever, made to share
            </h2>
            <div className="di-gold-divider" aria-hidden="true">
              <span>✦</span>
            </div>
          </div>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div data-reveal data-reveal-delay="0">
              <p className="text-sm text-[#6b4a0e]" aria-hidden="true">
                ✦
              </p>
              <h3 className="font-display mt-2 text-xl font-semibold text-[#101010]">
                Free Forever
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#6b5d4f]">
                Every design, every feature - free. No trials, no paywalls,
                no hidden charges.
              </p>
            </div>
            <div data-reveal data-reveal-delay="90">
              <p className="text-sm text-[#6b4a0e]" aria-hidden="true">
                ✦
              </p>
              <h3 className="font-display mt-2 text-xl font-semibold text-[#101010]">
                Your Invitation Is a Website
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#6b5d4f]">
                Every invitation gets its own shareable web page.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Replies - top feature section */}
      <section className="border-t border-[#eeeeee] bg-[#F4EFE6]">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div data-reveal>
            <p className="di-eyebrow text-center">For hosts &amp; guests</p>
            <h2 className="di-section-title mt-3 text-center">
              Replies without the chasing
            </h2>
            <div className="di-gold-divider" aria-hidden="true">
              <span>✦</span>
            </div>
          </div>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div data-reveal data-reveal-delay="0">
              <p className="text-sm text-[#6b4a0e]" aria-hidden="true">
                ✦
              </p>
              <h3 className="font-display mt-2 text-xl font-semibold text-[#101010]">
                RSVP Tracking
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#6b5d4f]">
                Guests reply right on the invitation, so you always know who
                is coming and how many seats to plan for.
              </p>
            </div>
            <div data-reveal data-reveal-delay="90">
              <p className="text-sm text-[#6b4a0e]" aria-hidden="true">
                ✦
              </p>
              <h3 className="font-display mt-2 text-xl font-semibold text-[#101010]">
                Share on WhatsApp
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#6b5d4f]">
                Send your invitation as a link to family and friends,
                wherever they are. No app to install, no printing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Template gallery */}
      <section className="border-t border-[#eeeeee] py-6">
        <DesignGallery />
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-6xl scroll-mt-20 border-t border-[#eeeeee] px-4 py-14 sm:px-6 sm:py-20"
      >
        <div data-reveal>
          <p className="di-ornament" aria-hidden="true">
            ✦ ❦ ✦
          </p>
          <p className="di-eyebrow text-center">How it works</p>
          <h2 className="di-section-title mt-3 text-center">How It Works</h2>
          <div className="di-gold-divider" aria-hidden="true">
            <span>✦</span>
          </div>
          <p className="mx-auto mt-4 max-w-xl text-center text-base leading-relaxed text-[#6b5d4f]">
            Three simple steps.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((item, i) => (
            <article
              key={item.step}
              className="di-card p-6 text-center"
              data-reveal
              data-reveal-delay={i * 100}
            >
              <p className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#a31621] text-lg font-bold text-[#f4efe6] ring-4 ring-[#eed591]">
                {item.step}
              </p>
              <h3 className="font-display mt-4 text-lg font-semibold text-[#101010]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6b5d4f]">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SEO text */}
      <section className="border-t border-[#eeeeee] bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 className="di-section-title text-center" data-reveal>
            Free Digital Wedding Invitations
          </h2>
          <div className="di-gold-divider" aria-hidden="true" data-reveal data-reveal-delay="60">
            <span>✦</span>
          </div>
          <p className="mt-6 text-base leading-relaxed text-[#6b5d4f]" data-reveal data-reveal-delay="120">
            A digital wedding invitation is the simplest way to invite your
            family and friends. Choose one of our designs - from the emerald
            Sheesh Mahal doors to the cream Royal Mughal curtains - add the
            names, date and venue, and your invitation is ready to share.
            There is nothing to print, nothing to post, and nothing to pay.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#6b5d4f]" data-reveal data-reveal-delay="180">
            Share the link on WhatsApp and your guests open it straight away,
            on any phone. They can see the countdown, the event details for
            the Mehndi, Baraat and Walima, and reply with their RSVP right on
            the invitation - so you always know who is coming.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#eeeeee] bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <div data-reveal>
            <p className="di-eyebrow text-center">Good to know</p>
            <h2 className="di-section-title mt-3 text-center">
              Frequently Asked Questions
            </h2>
            <div className="di-gold-divider" aria-hidden="true">
              <span>✦</span>
            </div>
          </div>
          <div className="mt-10 space-y-8">
            {FAQS.map((faq, i) => (
              <article
                key={faq.question}
                data-reveal
                data-reveal-delay={i * 60}
              >
                <h3 className="font-display text-lg font-semibold text-[#101010]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#6b5d4f]">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden border-t-[3px] border-double border-[#c8993f] bg-gradient-to-b from-[#660101] to-[#1c0205]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full border-2 border-[#c8993f]/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-6 h-40 w-40 rounded-full border-2 border-[#c8993f]/60"
        />
        <div className="relative mx-auto w-full max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-16" data-reveal>
          <p className="di-eyebrow text-[#e9c979]">Begin today</p>
          <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#f4efe6] sm:text-3xl">
            Ready to create{" "}
            <span className="font-script font-script--light font-normal">
              yours?
            </span>
          </h2>
          <div className="di-gold-divider" aria-hidden="true">
            <span>✦</span>
          </div>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#f4efe6]/85">
            Pick a design, add your details, and share the link - it takes
            just a few minutes.
          </p>
          <Link href="/create" className="di-btn-gold mt-7 inline-block">
            Create Your Invitation
          </Link>
        </div>
      </section>
    </div>
  );
}
