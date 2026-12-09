"use client";

import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/designs", label: "Designs" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/create", label: "Create Invitation" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="text-lg font-bold text-white">Digital Invitations</p>
          <p className="mt-2 text-sm leading-relaxed text-stone-400">
            Beautiful digital wedding and birthday invitations — create, share,
            and celebrate.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <p className="text-sm font-semibold uppercase tracking-wide text-stone-400">
            Explore
          </p>
          <ul className="mt-3 space-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-stone-300 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-stone-400">
            Contact
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href="mailto:mhateemjutt1412@gmail.com"
                className="break-all transition-colors hover:text-white"
              >
                mhateemjutt1412@gmail.com
              </a>
            </li>
            <li>
              <a
                href="tel:+923217855411"
                className="transition-colors hover:text-white"
              >
                +92 321 7855411
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/923217855411"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                WhatsApp: +92 321 7855411
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-center text-sm text-stone-400 sm:px-6">
          © 2026 Digital Invitations
        </p>
      </div>
    </footer>
  );
}
