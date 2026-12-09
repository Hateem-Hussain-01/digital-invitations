"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabase-client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Already logged in? Go straight to creating.
  useEffect(() => {
    getSupabaseBrowser()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) window.location.href = "/create";
      })
      .catch(() => undefined);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: signUpError } = await getSupabaseBrowser().auth.signUp({
        email: email.trim(),
        password,
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      if (data.session) {
        // Email confirmation is off - we are signed in already.
        window.location.href = "/create";
        return;
      }
      // Email confirmation is on - do NOT fake a login.
      setNotice(
        "We've sent a confirmation link to your email. Please check your inbox to activate your account.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setNotice("");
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
            <p className="di-eyebrow mt-4">Join us</p>
            <h1 className="font-display mt-2 text-3xl text-[#101010] sm:text-4xl">
              Create your{" "}
              <span className="font-script text-[1.15em] text-[#6b4a0e]">account</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Create a free account to design and share your digital invitations.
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="di-input"
                placeholder="At least 6 characters"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-lg bg-green-50 px-3 py-2.5 text-sm text-green-800">
                {notice}
              </p>
            )}

            <button type="submit" disabled={busy} className="di-btn-crimson w-full">
              {busy ? "Creating your account…" : "Sign up"}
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
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#BB253C] hover:text-[#8F651F]">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
