"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabase-client";

function nextPath(): string {
  if (typeof window === "undefined") return "/create";
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") ? next : "/create";
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Already logged in? Go straight where the login was for.
  useEffect(() => {
    getSupabaseBrowser()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) window.location.href = nextPath();
      })
      .catch(() => undefined);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data, error: signInError } = await getSupabaseBrowser().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      if (!data.session) {
        setError("Signed in, but no session was returned. Please try again.");
        return;
      }
      window.location.href = nextPath();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setGoogleBusy(true);
    try {
      const { error: oauthError } = await getSupabaseBrowser().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/create` },
      });
      if (oauthError) setError(oauthError.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google sign-in failed. Please try again.");
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <div className="bg-[#F4EFE6]">
      <div className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:px-6 sm:py-16">
        <div className="di-card animate-fade-up px-6 py-8 sm:px-8">
          <div className="text-center">
            <span aria-hidden="true" className="text-xl text-[#6b4a0e]">
              ✦
            </span>
            <span className="di-gold-divider mx-auto mt-3 block w-16" />
            <p className="di-eyebrow mt-4">Welcome</p>
            <h1 className="font-display mt-2 text-3xl text-[#101010] sm:text-4xl">
              Welcome{" "}
              <span className="font-script text-[1.15em] text-[#6b4a0e]">back</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Log in to create and manage your invitations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <div>
              <label htmlFor="email" className="di-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="di-input"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="di-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="di-input"
                placeholder="Your password"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="di-btn-crimson w-full">
              {busy ? "Logging in…" : "Log in"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-stone-200" />
            <span className="text-xs font-medium uppercase tracking-wide text-stone-500">or</span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleBusy}
            className="di-btn-outline w-full"
          >
            {googleBusy ? "Redirecting…" : "Continue with Google"}
          </button>

          <p className="mt-6 text-center text-sm text-stone-600">
            Don&apos;t have an account yet?{" "}
            <Link href="/signup" className="font-semibold text-[#BB253C] hover:text-[#8F651F]">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
