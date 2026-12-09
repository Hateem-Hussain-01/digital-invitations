"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabase-client";
import { SAMPLE_DATA } from "@/data/invite-types";

interface MyInvitation {
  slug: string;
  template: string;
  kind: "wedding" | "birthday";
  title: string;
  created_at: string;
}

export default function MyInvitationsPage() {
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [invitations, setInvitations] = useState<MyInvitation[]>([]);
  const [error, setError] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = getSupabaseBrowser();
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        window.location.href = "/login?next=/my-invitations";
        return;
      }
      try {
        const res = await fetch("/api/invitations", {
          headers: { Authorization: `Bearer ${data.session.access_token}` },
        });
        const body = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          invitations?: MyInvitation[];
        };
        if (cancelled) return;
        if (!res.ok || !body.ok) {
          if (res.status === 401) {
            window.location.href = "/login?next=/my-invitations";
            return;
          }
          setError(body.error ?? "Could not load your invitations.");
          return;
        }
        setInvitations(body.invitations ?? []);
      } catch {
        if (!cancelled) setError("Could not load your invitations. Please try again.");
      } finally {
        if (!cancelled) setStatus("ready");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function copyLink(slug: string) {
    const url = `${window.location.origin}/invite/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug((s) => (s === slug ? null : s)), 2000);
  }

  function formatDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }

  return (
    <div className="bg-[#F4EFE6]">
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="di-eyebrow">Your collection</p>
        <h1 className="font-display animate-fade-up mt-2 text-3xl text-[#101010] sm:text-4xl">
          My{" "}
          <span className="font-script text-[1.15em] text-[#6b4a0e]">Invitations</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-600">
          Every invitation you have created, in one place.
        </p>

        {status === "loading" ? (
          <p className="mt-8 text-stone-600">Loading…</p>
        ) : error ? (
          <p role="alert" className="mt-8 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {error}
          </p>
        ) : invitations.length === 0 ? (
          <div className="di-card mt-8 p-8 text-center sm:p-10">
            <span aria-hidden="true" className="text-xl text-[#6b4a0e]">
              ✦
            </span>
            <span className="di-gold-divider mx-auto mt-3 block w-16" />
            <p className="font-display mt-4 text-2xl text-[#101010]">
              No invitations yet
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-600">
              You haven&apos;t created an invitation yet. Choose a design and
              make your first one - it only takes a few minutes.
            </p>
            <Link href="/create" className="di-btn-gold mt-6 inline-block">
              Create your first invitation
            </Link>
          </div>
        ) : (
          <ul className="mt-8 flex flex-col gap-4">
            {invitations.map((inv) => (
              <li key={inv.slug} className="di-card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl text-[#101010]">{inv.title}</h2>
                    <p className="mt-0.5 text-sm text-stone-500">
                      {SAMPLE_DATA[inv.template]?.title ?? inv.template} ·{" "}
                      {inv.kind === "wedding" ? "Wedding" : "Birthday"} · Created{" "}
                      {formatDate(inv.created_at)}
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-stone-500">
                      /invite/{inv.slug}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/invite/${inv.slug}`}
                      className="di-btn-outline px-3 py-1.5 text-xs"
                    >
                      View
                    </Link>
                    <Link
                      href={`/create?edit=${encodeURIComponent(inv.slug)}`}
                      className="di-btn-outline px-3 py-1.5 text-xs"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => copyLink(inv.slug)}
                      className="di-btn-outline px-3 py-1.5 text-xs"
                    >
                      {copiedSlug === inv.slug ? "Copied!" : "Copy link"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
