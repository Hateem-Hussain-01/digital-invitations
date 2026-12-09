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
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="animate-fade-up text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        My Invitations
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
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-base text-stone-700">You haven&apos;t created an invitation yet.</p>
          <Link
            href="/create"
            className="mt-4 inline-block rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700"
          >
            Create your first invitation
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {invitations.map((inv) => (
            <li
              key={inv.slug}
              className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">{inv.title}</h2>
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
                    className="rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
                  >
                    View
                  </Link>
                  <Link
                    href={`/create?edit=${encodeURIComponent(inv.slug)}`}
                    className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => copyLink(inv.slug)}
                    className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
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
  );
}
