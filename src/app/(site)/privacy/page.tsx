import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Digital Invitations",
  description:
    "How Digital Invitations collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="di-eyebrow">Last updated: December 2026</p>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#101010] sm:text-4xl">
          Privacy Policy
        </h1>
        <div className="di-gold-divider di-gold-divider--left" aria-hidden="true">
          <span>✦</span>
        </div>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-[#6b5d4f]">
          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              What we collect
            </h2>
            <p className="mt-2">
              We collect only what is needed to run the service:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>
                Your account email address, when you create an account.
              </li>
              <li>
                The invitation details you enter, such as names, dates, venues
                and messages.
              </li>
              <li>
                Guest RSVP replies, including the guest name, attendance and
                any message they leave.
              </li>
              <li>
                Your email address, if you subscribe to our newsletter.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              How we use it
            </h2>
            <p className="mt-2">
              We use this information to run your invitations and RSVPs: to
              show your invitation to your guests, to record their replies for
              you, and to send you new designs if you subscribed to the
              newsletter. We do not use your information for any other purpose.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              We do not sell your data
            </h2>
            <p className="mt-2">
              We never sell, rent or share your personal information with
              third parties for advertising. Your invitation details are only
              visible to people you share the invitation link with.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              Deletion requests
            </h2>
            <p className="mt-2">
              If you would like your account, invitations or newsletter
              subscription deleted, email us at{" "}
              <a
                href="mailto:mhateemjutt1412@gmail.com"
                className="text-[#A31621] underline"
              >
                mhateemjutt1412@gmail.com
              </a>{" "}
              and we will remove your information.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
