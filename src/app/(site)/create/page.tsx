"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabase-client";
import {
  SAMPLE_DATA,
  formatDateLabel,
  type InviteData,
  type InviteEvent,
} from "@/data/invite-types";
import { TemplateRenderer } from "@/components/TemplateRenderer";

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Marcellus&family=Amiri:wght@400;700&family=Public+Sans:wght@400;500;600;700&family=Baloo+2:wght@500;600;700;800&family=Exo+2:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Bungee&family=DM+Serif+Display&family=Caveat:wght@600;700&family=Jost:wght@400;500;600&display=swap";

interface EventRow {
  name: string;
  date: string;
  time: string;
  venue: string;
  mapUrl: string;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

function defaultEvents(kind: "wedding" | "birthday"): EventRow[] {
  const blank = (name: string): EventRow => ({ name, date: "", time: "", venue: "", mapUrl: "" });
  return kind === "wedding"
    ? [blank("Mehndi"), blank("Baraat"), blank("Walima")]
    : [blank("Birthday Party")];
}

function cssHrefFor(template: string): string {
  if (template === "barat-red") return "/css/barat.css";
  if (template === "gold-envelope") return "/css/gold-envelope.css";
  return "/css/designs.css";
}

const PREVIEW_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "27 July 2027" - RSVP deadline, 14 days before the given date. */
function rsvpDeadlineFor(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return "";
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - 14, 12);
  return `${dt.getDate()} ${PREVIEW_MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

function templateKind(template: string): "wedding" | "birthday" {
  return SAMPLE_DATA[template]?.kind ?? "wedding";
}

async function getToken(): Promise<string | null> {
  const { data } = await getSupabaseBrowser().auth.getSession();
  return data.session?.access_token ?? null;
}

export default function CreatePage() {
  const [authStatus, setAuthStatus] = useState<"loading" | "logged-out" | "ready">("loading");
  const [template, setTemplate] = useState("sheesh-mahal");
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [fullName1, setFullName1] = useState("");
  const [fullName2, setFullName2] = useState("");
  const [parent1, setParent1] = useState("");
  const [parent2, setParent2] = useState("");
  const [age, setAge] = useState("");
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [events, setEvents] = useState<EventRow[]>(() => defaultEvents("wedding"));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [published, setPublished] = useState<{ slug: string; inviteUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [editSlug, setEditSlug] = useState<string | null>(null);
  const [editLoaded, setEditLoaded] = useState(false);

  const kind = templateKind(template);
  const sample = SAMPLE_DATA[template];
  const cssHref = cssHrefFor(template);

  // Preselect ?template= / ?edit= from the URL on first mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const edit = params.get("edit");
    if (edit) {
      setEditSlug(edit);
      setSlugInput(edit);
      return;
    }
    const t = params.get("template");
    if (t && SAMPLE_DATA[t]) {
      setTemplate(t);
      setEvents(defaultEvents(SAMPLE_DATA[t].kind));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Session watch (login gate).
  useEffect(() => {
    const supabase = getSupabaseBrowser();
    supabase.auth
      .getSession()
      .then(({ data }) => setAuthStatus(data.session ? "ready" : "logged-out"))
      .catch(() => setAuthStatus("logged-out"));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthStatus(session ? "ready" : "logged-out");
    });
    return () => subscription.unsubscribe();
  }, []);

  // Edit mode: load the owner's invitation once logged in.
  useEffect(() => {
    if (authStatus !== "ready" || !editSlug || editLoaded) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/invitations/${encodeURIComponent(editSlug)}`);
        if (!res.ok) {
          if (!cancelled)
            setError(res.status === 404 ? "Invitation not found." : "Could not load this invitation.");
          setEditLoaded(true);
          return;
        }
        const inv = (await res.json()) as {
          slug: string;
          template: string;
          kind: "wedding" | "birthday";
          data: InviteData;
        };
        if (cancelled) return;
        const d = inv.data;
        setTemplate(inv.template);
        setName1(d.names?.[0] ?? "");
        setName2(d.names?.[1] ?? "");
        setFullName1(d.fullNames?.[0] ?? "");
        setFullName2(d.fullNames?.[1] ?? "");
        setParent1(d.parents?.[0] ?? "");
        setParent2(d.parents?.[1] ?? "");
        setAge(d.age ? String(d.age) : "");
        setMessage(d.message ?? "");
        if (typeof d.contact === "object" && d.contact) {
          setPhone(d.contact.phone ?? "");
          setEmail(d.contact.email ?? "");
        } else if (typeof d.contact === "string") {
          setPhone(d.contact);
        }
        setEvents(
          (d.events ?? []).map((ev) => ({
            name: ev.name ?? "",
            date: ev.date ?? "",
            time: ev.time ?? "",
            venue: ev.venue ?? "",
            mapUrl: ev.mapUrl ?? "",
          })),
        );
        setEditLoaded(true);
      } catch {
        if (!cancelled) {
          setError("Could not load this invitation.");
          setEditLoaded(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authStatus, editSlug, editLoaded]);

  function changeTemplate(next: string) {
    const prevKind = templateKind(template);
    const nextKind = templateKind(next);
    setTemplate(next);
    setPublished(null);
    if (nextKind !== prevKind) {
      setEvents(defaultEvents(nextKind));
      if (nextKind === "wedding") setAge("");
    }
  }

  function updateEvent(index: number, patch: Partial<EventRow>) {
    setEvents((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  const draftSlug = useMemo(() => {
    const chosen = slugify(slugInput);
    if (chosen) return chosen;
    const fromNames = slugify([name1, name2].filter(Boolean).join("-"));
    return fromNames || "preview";
  }, [slugInput, name1, name2]);

  // Live-preview data: only filled fields are sent through, so anything
  // the user has not typed yet falls back to the template's sample text
  // (resolveData inside the designs) instead of showing blanks.
  const draftData: InviteData = useMemo(() => {
    const names = [name1.trim(), name2.trim()].filter(Boolean);
    const draftEvents: InviteEvent[] = events.map((row) => {
      // Only filled fields are included, so anything the user has not
      // typed yet falls back to the template's sample (resolveData).
      const ev: Partial<InviteEvent> = {};
      if (row.name.trim()) ev.name = row.name.trim();
      if (row.date) {
        ev.date = row.date;
        ev.dateLabel = formatDateLabel(row.date);
      }
      if (row.time.trim()) {
        ev.time = row.time.trim();
        if (row.date) ev.timeLabel = `${formatDateLabel(row.date)} · ${row.time.trim()}`;
      }
      if (row.venue.trim()) ev.venue = row.venue.trim();
      if (row.mapUrl.trim()) ev.mapUrl = row.mapUrl.trim();
      return ev as InviteEvent;
    });
    const data: InviteData = {
      slug: draftSlug,
      template,
      kind,
      title: names.join(" & ") || sample?.title || "Invitation",
      names,
      events: draftEvents,
    };
    const ageNum = Number.parseInt(age, 10);
    if (kind === "birthday" && Number.isInteger(ageNum) && ageNum > 0) data.age = ageNum;
    if (message.trim()) data.message = message.trim();
    if (kind === "wedding") {
      // Full names / parents: the designs print these, and anything left
      // out falls back to the template's sample people - so default the
      // full names to the first names and suppress sample parents.
      const fullNames = [fullName1.trim() || name1.trim(), fullName2.trim() || name2.trim()].filter(Boolean);
      if (fullNames.length > 0) data.fullNames = fullNames;
      data.parents = [parent1.trim(), parent2.trim()].filter(Boolean);
    }
    // Deadline + countdown are also sample-backed: derive them from the
    // user's first dated event, mirroring what the API stores on publish.
    const firstDated = events.find((row) => row.date);
    if (firstDated) {
      if (kind === "wedding") data.dateline = formatDateLabel(firstDated.date);
      data.rsvpDeadline = rsvpDeadlineFor(firstDated.date);
      data.countdownTarget = `${firstDated.date}T18:00:00`;
    }
    const contact: { phone?: string; email?: string } = {};
    if (phone.trim()) contact.phone = phone.trim();
    if (email.trim()) contact.email = email.trim();
    if (contact.phone || contact.email) data.contact = contact;
    return data;
  }, [draftSlug, template, kind, name1, name2, fullName1, fullName2, parent1, parent2, events, age, message, phone, email, sample]);

  function validate(): string | null {
    const names = [name1.trim(), name2.trim()].filter(Boolean);
    if (names.length === 0) return "Please enter at least one name.";
    if (kind === "birthday" && names.length > 1)
      return "A birthday invitation has only one name.";
    if (events.length === 0) return "Please add at least one event.";
    for (const row of events) {
      if (!row.name.trim() || !row.date || !row.venue.trim())
        return "Each event needs a name, date and venue.";
      if (Number.isNaN(Date.parse(row.date)))
        return `Event date "${row.date}" is not a real date.`;
    }
    if (slugInput.trim() && !/^[a-z0-9-]+$/.test(slugify(slugInput)))
      return "Link name may only contain lowercase letters, numbers and hyphens.";
    if (slugInput.trim() && slugify(slugInput) !== slugInput.trim())
      return "Link name may only contain lowercase letters, numbers and hyphens (no spaces or capital letters).";
    return null;
  }

  async function handlePublish() {
    setError("");
    setPublished(null);
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      const token = await getToken();
      if (!token) {
        setError("Your session expired. Please log in again.");
        setAuthStatus("logged-out");
        return;
      }
      const names = [name1.trim(), name2.trim()].filter(Boolean);
      const payloadEvents = events.map((row) => {
        const ev: Record<string, string> = {
          name: row.name.trim(),
          date: row.date,
          venue: row.venue.trim(),
        };
        if (row.time.trim()) ev.time = row.time.trim();
        if (row.mapUrl.trim()) ev.mapUrl = row.mapUrl.trim();
        return ev;
      });
      const payload: Record<string, unknown> = {
        template,
        kind,
        names,
        events: payloadEvents,
      };
      const ageNum = Number.parseInt(age, 10);
      if (kind === "birthday" && Number.isInteger(ageNum) && ageNum > 0) payload.age = ageNum;
      if (message.trim()) payload.message = message.trim();
      if (kind === "wedding") {
        const fullNames = [fullName1.trim() || name1.trim(), fullName2.trim() || name2.trim()].filter(Boolean);
        if (fullNames.length > 0) payload.fullNames = fullNames;
        payload.parents = [parent1.trim(), parent2.trim()].filter(Boolean);
      }
      const contact: Record<string, string> = {};
      if (phone.trim()) contact.phone = phone.trim();
      if (email.trim()) contact.email = email.trim();
      if (contact.phone || contact.email) payload.contact = contact;
      if (slugInput.trim()) payload.slug = slugify(slugInput);

      let res: Response;
      if (editSlug) {
        res = await fetch(`/api/invitations/${encodeURIComponent(editSlug)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ data: payload }),
        });
      } else {
        res = await fetch("/api/invitations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        slug?: string;
        inviteUrl?: string;
      };
      if (!res.ok || !body.ok) {
        if (res.status === 403) {
          setError("You don't own this invitation.");
        } else {
          setError(body.error ?? "Could not publish the invitation. Please try again.");
        }
        return;
      }
      const slug = body.slug ?? editSlug ?? draftSlug;
      setPublished({ slug, inviteUrl: body.inviteUrl ?? `/invite/${slug}` });
    } catch {
      setError("Could not publish the invitation. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function copyLink() {
    if (!published) return;
    const url = `${window.location.origin}${published.inviteUrl}`;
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
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (authStatus === "loading") {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-stone-600">Loading…</p>
      </div>
    );
  }

  // ---- Login gate: the "Login to Create" rule ----
  if (authStatus === "logged-out") {
    return (
      <div className="bg-[#F4EFE6]">
        <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
          <div className="di-card animate-fade-up px-6 py-10 text-center sm:px-10">
            <span aria-hidden="true" className="text-xl text-[#6b4a0e]">
              ✦
            </span>
            <span className="di-gold-divider mx-auto mt-3 block w-16" />
            <h1 className="font-display mt-4 text-3xl text-[#101010] sm:text-4xl">
              Log in to{" "}
              <span className="font-script text-[1.15em] text-[#6b4a0e]">create</span>
            </h1>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-stone-600">
              You need an account to create and save your own invitations. Log
              in or sign up - it&apos;s free - and your designs will be saved
              to your account.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/login?next=/create" className="di-btn-crimson">
                Log in
              </Link>
              <Link href="/signup" className="di-btn-outline">
                Sign up
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Step indicator: 1 once details are being filled, 3 once published.
  const currentStep = published
    ? 3
    : name1.trim() || events.some((e) => e.date || e.venue.trim() || e.name.trim())
      ? 2
      : 1;
  const steps = [
    { n: 1, label: "Choose a design" },
    { n: 2, label: "Add your details" },
    { n: 3, label: "Preview & publish" },
  ];

  return (
    <div className="bg-[#F4EFE6]">
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {/* Template CSS + fonts for the live preview. The barat / gold-envelope
          stylesheets set body{display:flex; overflow:hidden} for their
          standalone pages - neutralise that here so the creator form itself
          stays usable while the preview is styled. */}
      <link rel="stylesheet" href={cssHref} />
      {(cssHref !== "/css/designs.css") && (
        <style>{`body{display:block !important;overflow:visible !important;min-height:auto !important;}`}</style>
      )}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href={FONTS_HREF} rel="stylesheet" />

      <p className="di-eyebrow">{editSlug ? "Edit invitation" : "Invitation creator"}</p>
      <h1 className="font-display mt-2 text-3xl text-[#101010] sm:text-4xl">
        {editSlug ? (
          <>
            Edit your{" "}
            <span className="font-script text-[1.15em] text-[#6b4a0e]">invitation</span>
          </>
        ) : (
          <>
            Create your{" "}
            <span className="font-script text-[1.15em] text-[#6b4a0e]">invitation</span>
          </>
        )}
      </h1>
      <p className="mt-2 text-base text-stone-600">
        Pick a design, fill in your own details, and publish - free.
      </p>

      {/* Step indicator */}
      <ol className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-3" aria-label="Creation steps">
        {steps.map((step, i) => (
          <li key={step.n} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="h-px w-6 bg-[#E7DCBD] sm:w-10" />}
            <span
              aria-current={currentStep === step.n ? "step" : undefined}
              className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold ${
                step.n <= currentStep
                  ? "border-[#A31621] bg-[#A31621] text-white ring-2 ring-[#EED591]"
                  : "border-stone-300 bg-white text-stone-500"
              }`}
            >
              {step.n}
            </span>
            <span
              className={`text-sm ${
                step.n === currentStep ? "font-semibold text-[#101010]" : "text-stone-500"
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      {/* Step 1 - template picker */}
      <section className="mt-10">
        <p className="di-eyebrow">Step 1</p>
        <h2 className="di-section-title">Choose a design</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Object.entries(SAMPLE_DATA).map(([key, s]) => (
            <button
              key={key}
              type="button"
              onClick={() => changeTemplate(key)}
              aria-pressed={template === key}
              className={`di-card p-3 text-left transition sm:p-4 ${
                template === key
                  ? "ring-2 ring-[#C8993F]"
                  : "hover:border-[#C8993F]"
              }`}
            >
              <span className="block text-sm font-bold text-[#101010]">{s.title}</span>
              <span className="mt-0.5 block text-xs capitalize text-stone-500">
                {s.kind === "wedding" ? "Wedding" : "Birthday"}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:items-start">
        {/* Step 2 - form */}
        <section>
          <p className="di-eyebrow">Step 2</p>
          <h2 className="di-section-title">Your details</h2>
          <div className="mt-4 flex flex-col gap-4">
            {kind === "wedding" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="di-label">First name *</span>
                  <input value={name1} onChange={(e) => setName1(e.target.value)} className="di-input" placeholder="e.g. Zain" />
                </label>
                <label className="block">
                  <span className="di-label">Second name</span>
                  <input value={name2} onChange={(e) => setName2(e.target.value)} className="di-input" placeholder="e.g. Anaya" />
                </label>
              </div>
            ) : (
              <label className="block">
                <span className="di-label">Celebrant&apos;s name *</span>
                <input value={name1} onChange={(e) => setName1(e.target.value)} className="di-input" placeholder="e.g. Ayaan" />
              </label>
            )}

            {kind === "birthday" && (
              <label className="block max-w-40">
                <span className="di-label">Age</span>
                <input
                  type="number"
                  min={1}
                  max={150}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="di-input"
                  placeholder="e.g. 5"
                />
              </label>
            )}

            {kind === "wedding" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="di-label">Full name (optional)</span>
                    <input value={fullName1} onChange={(e) => setFullName1(e.target.value)} className="di-input" placeholder="Your full name" />
                  </label>
                  <label className="block">
                    <span className="di-label">Full name (optional)</span>
                    <input value={fullName2} onChange={(e) => setFullName2(e.target.value)} className="di-input" placeholder="Your partner's full name" />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="di-label">Parent (optional)</span>
                    <input value={parent1} onChange={(e) => setParent1(e.target.value)} className="di-input" placeholder="e.g. Mr. & Mrs. Ahmed" />
                  </label>
                  <label className="block">
                    <span className="di-label">Parent (optional)</span>
                    <input value={parent2} onChange={(e) => setParent2(e.target.value)} className="di-input" placeholder="e.g. Mr. & Mrs. Khan" />
                  </label>
                </div>
                <p className="-mt-2 text-xs text-stone-500">
                  Full names and parents appear on the invitation. Leave them blank and the first names are used; parents are left out rather than showing the design&apos;s sample family.
                </p>
              </>
            )}

            <label className="block">
              <span className="di-label">Personal message (optional)</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="di-input"
                placeholder="A few warm words for your guests…"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="di-label">Contact phone (optional)</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="di-input" placeholder="e.g. 0300 1234567" />
              </label>
              <label className="block">
                <span className="di-label">Contact email (optional)</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="di-input" placeholder="you@example.com" />
              </label>
            </div>

            <div>
              <span className="di-label">Events *</span>
              <div className="flex flex-col gap-3">
                {events.map((row, i) => (
                  <div key={i} className="di-card p-3">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        value={row.name}
                        onChange={(e) => updateEvent(i, { name: e.target.value })}
                        className="di-input"
                        placeholder="Event name"
                        aria-label={`Event ${i + 1} name`}
                      />
                      <input
                        type="date"
                        value={row.date}
                        onChange={(e) => updateEvent(i, { date: e.target.value })}
                        className="di-input"
                        aria-label={`Event ${i + 1} date`}
                      />
                      <input
                        value={row.time}
                        onChange={(e) => updateEvent(i, { time: e.target.value })}
                        className="di-input"
                        placeholder="Time (e.g. 7:30 PM)"
                        aria-label={`Event ${i + 1} time`}
                      />
                      <input
                        value={row.venue}
                        onChange={(e) => updateEvent(i, { venue: e.target.value })}
                        className="di-input"
                        placeholder="Venue"
                        aria-label={`Event ${i + 1} venue`}
                      />
                    </div>
                    <input
                      value={row.mapUrl}
                      onChange={(e) => updateEvent(i, { mapUrl: e.target.value })}
                      className="di-input mt-2"
                      placeholder="Map link (optional)"
                      aria-label={`Event ${i + 1} map link`}
                    />
                    <div className="mt-2 text-right">
                      <button
                        type="button"
                        onClick={() => setEvents((rows) => rows.filter((_, j) => j !== i))}
                        disabled={events.length <= 1}
                        className="text-sm font-semibold text-[#BB253C] hover:text-[#8F651F] disabled:opacity-40"
                      >
                        Remove event
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setEvents((rows) => [...rows, { name: "", date: "", time: "", venue: "", mapUrl: "" }])
                }
                className="di-btn-outline mt-3"
              >
                + Add event
              </button>
            </div>
          </div>

          {/* Step 3 - publish */}
          <section className="mt-10">
            <p className="di-eyebrow">Step 3</p>
            <h2 className="di-section-title">Publish</h2>
            {editSlug ? (
              <p className="mt-2 text-sm text-stone-600">
                Editing: <span className="font-mono font-semibold text-[#101010]">/invite/{editSlug}</span>
              </p>
            ) : (
              <label className="mt-3 block max-w-sm">
                <span className="di-label">Link name (optional)</span>
                <input
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  className="di-input"
                  placeholder="e.g. zain-anaya-wedding"
                />
                <span className="mt-1 block text-xs text-stone-500">
                  Your link will be /invite/{draftSlug}. Leave blank and we&apos;ll make one from the names.
                </span>
              </label>
            )}

            {error && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <button type="button" onClick={handlePublish} disabled={saving} className="di-btn-gold mt-4">
              {saving ? "Publishing…" : editSlug ? "Save changes" : "Publish invitation"}
            </button>

            {published && (
              <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="text-sm font-bold text-green-900">Your invitation is live!</p>
                <p className="mt-1 break-all font-mono text-sm text-green-800">
                  {typeof window !== "undefined" ? window.location.origin : ""}
                  {published.inviteUrl}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={copyLink} className="di-btn-outline">
                    {copied ? "Copied!" : "Copy link"}
                  </button>
                  <Link href={published.inviteUrl} className="di-btn-gold">
                    View invitation
                  </Link>
                  <Link href="/my-invitations" className="di-btn-outline">
                    My Invitations
                  </Link>
                </div>
              </div>
            )}
          </section>
        </section>

        {/* Live preview */}
        <section className="lg:sticky lg:top-24">
          <p className="di-eyebrow">Preview</p>
          <h2 className="di-section-title">Live preview</h2>
          <p className="mt-1 text-sm text-stone-500">
            This is how your invitation will look to guests. Empty fields show the design&apos;s sample text for now.
          </p>
          <div className="viewer-scope di-card mt-3 overflow-hidden">
            <TemplateRenderer data={draftData} mode="live" rsvpSlug={draftSlug} />
          </div>
        </section>
      </div>
    </div>
    </div>
  );
}
