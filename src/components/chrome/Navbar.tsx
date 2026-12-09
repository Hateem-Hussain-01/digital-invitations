"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const [query, setQuery] = useState("");
  const router = useRouter();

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

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    router.push(
      trimmed
        ? `/designs?search=${encodeURIComponent(trimmed)}`
        : "/designs",
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e8e8] bg-white shadow-[0_1px_8px_rgba(16,16,16,0.06)]">
      <nav
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="font-display min-w-0 text-xl lowercase tracking-tight text-[#101010] sm:text-2xl"
          onClick={() => setOpen(false)}
        >
          digital invitations
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-xs font-medium uppercase tracking-wider text-[#101010] transition-colors hover:text-[#A31621]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          <form
            role="search"
            onSubmit={handleSearch}
            className="hidden items-center md:flex"
          >
            <label htmlFor="navbar-search" className="sr-only">
              Search designs
            </label>
            <input
              id="navbar-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search designs…"
              className="h-9 w-44 rounded-full border border-[#e0e0e0] bg-white px-3 text-sm text-[#101010] placeholder:text-[#6b5d4f] focus:border-[#A31621] focus:outline-none lg:w-52"
            />
          </form>

          {loggedIn ? (
            <>
              <Link
                href="/my-invitations"
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-[#101010] transition-colors hover:text-[#A31621] sm:inline-block"
              >
                My Invitations
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-[#101010] transition-colors hover:text-[#A31621] sm:inline-block"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-[#101010] transition-colors hover:text-[#A31621] sm:inline-block"
            >
              Login
            </Link>
          )}
          <Link
            href="/create"
            className="di-btn-gold hidden sm:inline-block"
          >
            Create Invitation
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#101010] hover:bg-[#f4efe6] lg:hidden"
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
          className="border-t border-[#eeeeee] bg-white px-4 pb-4 pt-2 lg:hidden"
        >
          <form role="search" onSubmit={handleSearch} className="py-2 md:hidden">
            <label htmlFor="mobile-search" className="sr-only">
              Search designs
            </label>
            <input
              id="mobile-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search designs…"
              className="h-10 w-full rounded-full border border-[#e0e0e0] bg-white px-3 text-sm text-[#101010] placeholder:text-[#6b5d4f] focus:border-[#A31621] focus:outline-none"
            />
          </form>
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-md px-2 py-2 text-xs font-medium uppercase tracking-wider text-[#101010] hover:bg-[#f4efe6] hover:text-[#A31621]"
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
                    className="block rounded-md px-2 py-2 text-base font-medium text-[#101010] hover:bg-[#f4efe6]"
                    onClick={() => setOpen(false)}
                  >
                    My Invitations
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-md px-2 py-2 text-left text-base font-medium text-[#101010] hover:bg-[#f4efe6]"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link
                  href="/login"
                  className="block rounded-md px-2 py-2 text-base font-medium text-[#101010] hover:bg-[#f4efe6]"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
              </li>
            )}
            <li>
              <Link
                href="/create"
                className="di-btn-gold mt-2 block text-center"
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
