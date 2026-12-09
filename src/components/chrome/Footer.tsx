"use client";

import { useState } from "react";
import Link from "next/link";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/designs", label: "Designs" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/create", label: "Create Invitation" },
  { href: "/my-invitations", label: "My Invitations" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function handleSubscribe(event: React.FormEvent) {
    event.preventDefault();
    if (status === "saving") return;
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data: { subscribed?: boolean; error?: string } =
        await res.json().catch(() => ({}));
      if (res.ok && data.subscribed) {
        setStatus("done");
        setMessage("You're on the list - we'll share new designs with you.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(
          data.error ?? "Something went wrong. Please try again.",
        );
      }
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <footer className="bg-[#F4EFE6] text-[#101010]" data-reveal>
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <nav aria-label="Quick links">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#101010]">
            Quick Links
          </p>
          <div
            aria-hidden="true"
            className="mt-2 h-0 w-10 border-t-[3px] border-double border-[#c8993f]"
          />
          <ul className="mt-3 space-y-2">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-[#101010] transition-colors hover:text-[#A31621]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#101010]">
            Stay in touch
          </p>
          <div
            aria-hidden="true"
            className="mt-2 h-0 w-10 border-t-[3px] border-double border-[#c8993f]"
          />
          <p className="mt-3 text-sm leading-relaxed text-[#101010]/75">
            New designs and features, straight to your inbox.
          </p>
          {status === "done" ? (
            <p role="status" className="mt-3 text-sm font-medium text-[#0b3d2c]">
              {message}
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-3">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="flex gap-2">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Your email address"
                  className="h-10 min-w-0 flex-1 rounded-md border border-[#d8cdb4] bg-white px-3 text-sm text-[#101010] placeholder:text-[#6b5d4f] focus:border-[#A31621] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "saving"}
                  className="di-btn-gold shrink-0 disabled:opacity-60"
                >
                  {status === "saving" ? "Signing up…" : "Sign Up"}
                </button>
              </div>
              {status === "error" && (
                <p role="alert" className="mt-2 text-sm text-[#A31621]">
                  {message}
                </p>
              )}
            </form>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#101010]">
            Contact Us
          </p>
          <div
            aria-hidden="true"
            className="mt-2 h-0 w-10 border-t-[3px] border-double border-[#c8993f]"
          />
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href="mailto:mhateemjutt1412@gmail.com"
                className="break-all text-[#101010] transition-colors hover:text-[#A31621]"
              >
                Email us: mhateemjutt1412@gmail.com
              </a>
            </li>
            <li>
              <a
                href="tel:+923217855411"
                className="text-[#101010] transition-colors hover:text-[#A31621]"
              >
                Call us: +92 321 7855411
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/923217855411"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#101010] transition-colors hover:text-[#A31621]"
              >
                WhatsApp: +92 321 7855411
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#d8cdb4]">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-center text-sm text-[#101010]/70 sm:px-6">
          © 2026 Digital Invitations
        </p>
      </div>
    </footer>
  );
}
