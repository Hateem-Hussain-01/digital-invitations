import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - Digital Invitations",
  description: "The terms for using Digital Invitations.",
};

export default function TermsPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="di-eyebrow">Last updated: December 2026</p>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#101010] sm:text-4xl">
          Terms of Service
        </h1>
        <div className="di-gold-divider di-gold-divider--left" aria-hidden="true">
          <span>✦</span>
        </div>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-[#6b5d4f]">
          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              Free service
            </h2>
            <p className="mt-2">
              Digital Invitations is free to use. Every design and every
              feature is available at no charge, with no trials, no paywalls
              and no hidden fees.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              Your content
            </h2>
            <p className="mt-2">
              You own the content you enter - the names, dates, messages and
              photos on your invitations. By creating an invitation, you
              confirm that you have the right to use the content you add.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              Acceptable use
            </h2>
            <p className="mt-2">
              Do not upload or share unlawful content, or content that harms
              others. We may remove invitations that break this rule.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              Sample designs
            </h2>
            <p className="mt-2">
              The designs shown in the gallery are demos. They use sample
              names and details so you can see how each design looks before
              you create your own invitation.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              Changes to the service
            </h2>
            <p className="mt-2">
              We may change, update or discontinue the service at any time.
              We will do our best to keep your invitations available, but we
              cannot guarantee the service will always be available.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
