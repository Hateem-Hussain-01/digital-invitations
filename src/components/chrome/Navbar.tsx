"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabase-client";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/designs", label: "Designs" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/create", label: "Create Invitation" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    supabase.auth
      .getSession()
      .then(({ data }) => setLoggedIn(!!data.session))
      .catch(() => setLoggedIn(false));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await getSupabaseBrowser().auth.signOut();
    setLoggedIn(false);
    setOpen(false);
    window.location.href = "/";
  }

  return (
    <header className="animate-fade-in-down sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav
        className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="min-w-0 truncate text-lg font-bold tracking-tight text-stone-900 sm:text-xl"
          onClick={() => setOpen(false)}
        >
          Digital Invitations
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          {loggedIn ? (
            <>
              <Link
                href="/my-invitations"
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-stone-700 transition-colors hover:text-stone-900 sm:inline-block"
              >
                My Invitations
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-stone-700 transition-colors hover:text-stone-900 sm:inline-block"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-stone-700 transition-colors hover:text-stone-900 sm:inline-block"
            >
              Login
            </Link>
          )}
          <Link
            href="/create"
            className="hidden rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 sm:inline-block"
          >
            Create Invitation
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-stone-700 hover:bg-stone-100 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              {open ? "×" : "☰"}
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="border-t border-stone-200 bg-white px-4 pb-4 pt-2 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-md px-2 py-2 text-base font-medium text-stone-700 hover:bg-stone-100"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {loggedIn ? (
              <>
                <li>
                  <Link
                    href="/my-invitations"
                    className="block rounded-md px-2 py-2 text-base font-medium text-stone-700 hover:bg-stone-100"
                    onClick={() => setOpen(false)}
                  >
                    My Invitations
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-md px-2 py-2 text-left text-base font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link
                  href="/login"
                  className="block rounded-md px-2 py-2 text-base font-medium text-stone-700 hover:bg-stone-100"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
              </li>
            )}
            <li>
              <Link
                href="/create"
                className="mt-2 block rounded-full bg-amber-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-amber-700"
                onClick={() => setOpen(false)}
              >
                Create Invitation
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
