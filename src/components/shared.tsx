"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { CSSProperties } from "react";

function pad2(n: number) {
  return (n < 10 ? "0" : "") + n;
}

interface CountdownParts {
  d: number | null;
  h: number | null;
  m: number | null;
  s: number | null;
}

/** Live countdown. Renders placeholders until mounted (avoids SSR hydration mismatch). */
function useCountdown(target: string): CountdownParts {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return { d: null, h: null, m: null, s: null };
  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

export function Countdown({ target, variant }: { target: string; variant: "row" | "circles" }) {
  const { d, h, m, s } = useCountdown(target);
  const wrap = variant === "row" ? "cd-row" : "cd-circles";
  const box = variant === "row" ? "cd-box" : "cd-circle";
  return (
    <div className={wrap}>
      <div className={box}><b>{d === null ? "00" : pad2(d)}</b><span>Days</span></div>
      <div className={box}><b>{h === null ? "00" : pad2(h)}</b><span>Hours</span></div>
      <div className={box}><b>{m === null ? "00" : pad2(m)}</b><span>Mins</span></div>
      <div className={box}><b>{s === null ? "00" : pad2(s)}</b><span>Secs</span></div>
    </div>
  );
}

export function BdayCountdown({ target }: { target: string }) {
  const { d, h, m, s } = useCountdown(target);
  return (
    <div className="cd">
      <div><b>{d === null ? "-" : String(d)}</b><span>Days</span></div>
      <div><b>{h === null ? "-" : pad2(h)}</b><span>Hours</span></div>
      <div><b>{m === null ? "-" : pad2(m)}</b><span>Mins</span></div>
      <div><b>{s === null ? "-" : pad2(s)}</b><span>Secs</span></div>
    </div>
  );
}

type Attendance = "yes" | "no" | "maybe";

interface RsvpPayload {
  invitation_slug: string;
  guest_name: string;
  attendance: Attendance;
  guest_count: number;
  is_family?: boolean;
}

export async function postRsvp(
  payload: RsvpPayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true };
    let message = "Could not save your response. Please try again.";
    try {
      const data: unknown = await res.json();
      if (data && typeof data === "object" && "error" in data) {
        const err = (data as { error?: unknown }).error;
        if (typeof err === "string" && err.trim()) message = err;
      }
    } catch {
      // keep the default message
    }
    return { ok: false, error: message };
  } catch {
    return { ok: false, error: "Could not reach the server. Please check your connection and try again." };
  }
}

/** Wedding RSVP: name + attendance select. No guest-count field in the export. */
export function WeddingRsvp({ slug, uid, preview }: { slug: string; uid: string; preview?: boolean }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [attending, setAttending] = useState("Yes, I\u2019ll be there");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [guestCount, setGuestCount] = useState(0);
  const [error, setError] = useState("");

  // Grid-preview mode: the design sits inside the card's outer Link,
  // so render the button as a static lookalike - no nested button, and
  // the form (inputs/selects/submit) is never rendered here.
  if (preview) {
    return <span className="rsvp-btn">RSVP Now</span>;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const attendance: Attendance = attending.startsWith("Yes")
      ? "yes"
      : attending === "Maybe"
        ? "maybe"
        : "no";
    const count = attendance === "no" ? 0 : 1;
    setSending(true);
    setError("");
    const result = await postRsvp({
      invitation_slug: slug,
      guest_name: name.trim(),
      attendance,
      guest_count: count,
    });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setGuestCount(count);
    setDone(true);
  }

  if (done) {
    return (
      <p className="rsvp-thanks show">
        <b>Thank You for Your Response!</b>
        <span>
          Thank you, {name.trim()}! Your response has been received. We look
          forward to celebrating with you.
          {guestCount > 0 ? ` Attending guests: ${guestCount}.` : ""}
        </span>
      </p>
    );
  }

  return (
    <>
      {!showForm && (
        <button className="rsvp-btn" type="button" onClick={() => setShowForm(true)}>
          RSVP Now
        </button>
      )}
      {showForm && (
        <form className="rsvp-form show" onSubmit={submit}>
          <label htmlFor={`${uid}-name`}>Your name</label>
          <input
            id={`${uid}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label htmlFor={`${uid}-att`}>Will you be attending?</label>
          <select
            id={`${uid}-att`}
            name="attending"
            value={attending}
            onChange={(e) => setAttending(e.target.value)}
          >
            <option>Yes, I&rsquo;ll be there</option>
            <option>Maybe</option>
            <option>Sorry, I can&rsquo;t attend</option>
          </select>
          {error && (
            <p role="alert" style={{ color: "#c0392b", fontSize: "16px", fontStyle: "normal", margin: "0 0 12px" }}>
              {error}
            </p>
          )}
          <button className="rsvp-btn" type="submit" disabled={sending}>
            {sending ? "Sending\u2026" : "Send Reply"}
          </button>
        </form>
      )}
    </>
  );
}

const COUNT_OPTIONS = [
  "With Family",
  "1 Person",
  "2 Persons",
  "3 Persons",
  "4 Persons",
  "5 Persons",
  "6 Persons",
];

/** Birthday RSVP: name + attendance + guest-count select (verbatim from the export). */
export function BirthdayRsvp({ slug, defaultCount, preview }: { slug: string; defaultCount: string; preview?: boolean }) {
  const [name, setName] = useState("");
  const [attend, setAttend] = useState("yes");
  const [countLabel, setCountLabel] = useState(defaultCount);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [guestCount, setGuestCount] = useState(0);
  const [error, setError] = useState("");

  // Grid-preview mode: the design sits inside the card's outer Link, so
  // the form renders as static lookalike fields (same layout and theme
  // styling via .field-static / .submit-static in designs.css) - no
  // nested form, inputs, selects, or submit button.
  if (preview) {
    return (
      <div className="rsvp">
        <h3>You Are Invited!</h3>
        <p className="rsvp-sub">We would love to know if you can join us.</p>
        <div className="rsvp-form">
          <label>
            What is your name?
            <span className="field-static">Your name</span>
          </label>
          <label>
            Will you be attending?
            <span className="field-static">Yes, I&apos;ll be there</span>
          </label>
          <label>
            How many people will be attending?
            <span className="field-static">{defaultCount}</span>
          </label>
          <span className="submit-static">Send RSVP</span>
        </div>
      </div>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const attendance: Attendance = attend as Attendance;
    const isFamily = countLabel === "With Family";
    const parsed = parseInt(countLabel, 10);
    // "With Family" carries no number: fall back to the default rule (1 when attending).
    const count = attendance === "no" ? 0 : Number.isNaN(parsed) ? 1 : parsed;
    setSending(true);
    setError("");
    const result = await postRsvp({
      invitation_slug: slug,
      guest_name: name.trim(),
      attendance,
      guest_count: count,
      ...(isFamily ? { is_family: true } : {}),
    });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setGuestCount(count);
    setDone(true);
  }

  return (
    <div className="rsvp">
      <h3>You Are Invited!</h3>
      <p className="rsvp-sub">We would love to know if you can join us.</p>
      <form className={done ? "rsvp-form sent" : "rsvp-form"} onSubmit={submit}>
        <label>
          What is your name?
          <input
            type="text"
            name="guest"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Will you be attending?
          <select name="attend" value={attend} onChange={(e) => setAttend(e.target.value)}>
            <option value="yes">Yes, I'll be there</option>
            <option value="no">Sorry, I can't attend</option>
            <option value="maybe">Maybe</option>
          </select>
        </label>
        <label>
          How many people will be attending?
          <select name="count" value={countLabel} onChange={(e) => setCountLabel(e.target.value)}>
            {COUNT_OPTIONS.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" style={{ color: "#c0392b", fontSize: "14px", margin: "0 0 4px" }}>
            {error}
          </p>
        )}
        <button type="submit" disabled={sending}>
          {sending ? "Sending\u2026" : "Send RSVP"}
        </button>
      </form>
      {done && (
        <div className="rsvp-done">
          <p className="big">Thank You for Your Response!</p>
          <p className="done-text">
            Thank you, {name.trim()}! Your response has been received. We look
            forward to celebrating with you.
            {guestCount > 0 ? ` Attending guests: ${guestCount}.` : ""}
          </p>
        </div>
      )}
    </div>
  );
}

/** Render text with one phrase wrapped in <em> (the letter emphasis). */
export function Em({ text, em }: { text: string; em?: string }) {
  if (!em || !text.includes(em)) return <>{text}</>;
  const i = text.indexOf(em);
  return (
    <>
      {text.slice(0, i)}
      <em>{em}</em>
      {text.slice(i + em.length)}
    </>
  );
}

/** Render address lines joined with <br />. */
export function Lines({ lines }: { lines?: string[] }) {
  if (!lines || lines.length === 0) return null;
  return (
    <>
      {lines.map((l, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {l}
        </span>
      ))}
    </>
  );
}

const CTA_STYLE: CSSProperties = {
  display: "block",
  maxWidth: 400,
  margin: "18px auto",
  padding: "12px 28px",
  borderRadius: 999,
  background: "linear-gradient(135deg, #e9c979 0%, #c8993f 100%)",
  color: "#151108",
  border: "1px solid #c8993f",
  fontWeight: 600,
  fontSize: 16,
  textAlign: "center",
  textDecoration: "none",
  boxShadow: "0 6px 18px rgba(143,101,31,.35)",
};

/** Demo-mode CTA: "Use This Design". Shown in
 *  demo mode only, below the phone frame / after Thank You - never over
 *  the design. Inline styles only: the public invite page loads exactly
 *  one template stylesheet, so this must not depend on globals.css. */
export function DemoCta({ template }: { template: string }) {
  return (
    <Link href={`/create?template=${encodeURIComponent(template)}`} style={CTA_STYLE}>
      Use This Design
    </Link>
  );
}

/**
 * FREE BRANDING - on EVERY public invitation, demo AND live mode.
 * Exact text: "Created with Digital Invitations" (never ".com") + button
 * "Want to create your own? Click here" -> /create. Rendered at the very
 * end of the invitation, in normal flow, so it never covers design content.
 * Inline styles only: the public invite page loads exactly one template
 * stylesheet, so this must not depend on any of the three CSS files.
 */
export function BrandingFooter() {
  return (
    <footer
      style={{
        textAlign: "center",
        padding: "30px 16px 42px",
        marginTop: 8,
        background: "#F4EFE6",
        borderTop: "1px solid #e3d5b8",
      }}
    >
      <p style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: "#3d3226" }}>
        Created with Digital Invitations
      </p>
      <Link
        href="/create"
        style={{
          display: "inline-block",
          padding: "10px 22px",
          borderRadius: 999,
          border: "1px solid #660101",
          color: "#F9EECB",
          background: "#660101",
          textDecoration: "none",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        Want to create your own? Click here
      </Link>
    </footer>
  );
}
