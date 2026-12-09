"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";

const FONTS_HREF = "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Marcellus&family=Amiri:wght@400;700&family=Public+Sans:wght@400;500;600;700&family=Baloo+2:wght@500;600;700;800&family=Exo+2:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Bungee&family=DM+Serif+Display&family=Caveat:wght@600;700&family=Jost:wght@400;500;600&display=swap";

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

function Countdown({ target, variant }: { target: string; variant: "row" | "circles" }) {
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

function BdayCountdown({ target }: { target: string }) {
  const { d, h, m, s } = useCountdown(target);
  return (
    <div className="cd">
      <div><b>{d === null ? "\u2013" : String(d)}</b><span>Days</span></div>
      <div><b>{h === null ? "\u2013" : pad2(h)}</b><span>Hours</span></div>
      <div><b>{m === null ? "\u2013" : pad2(m)}</b><span>Mins</span></div>
      <div><b>{s === null ? "\u2013" : pad2(s)}</b><span>Secs</span></div>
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

async function postRsvp(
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
function WeddingRsvp({ slug, uid }: { slug: string; uid: string }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [attending, setAttending] = useState("Yes, I\u2019ll be there");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [guestCount, setGuestCount] = useState(0);
  const [error, setError] = useState("");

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
function BirthdayRsvp({ slug, defaultCount }: { slug: string; defaultCount: string }) {
  const [name, setName] = useState("");
  const [attend, setAttend] = useState("yes");
  const [countLabel, setCountLabel] = useState(defaultCount);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [guestCount, setGuestCount] = useState(0);
  const [error, setError] = useState("");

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

function StandaloneLinks() {
  return (
    <nav className="standalone-links" aria-label="Standalone invitations">
      <Link href="/barat">The Barat &mdash; Red Invitation</Link>
      <Link href="/gold-envelope">Zoya &amp; Arham &mdash; Gold Envelope</Link>
    </nav>
  );
}

function Design1() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Design 1, Sheesh Mahal by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 01</p>
            <h2>Aqd Invites — “Sheesh Mahal”</h2>
            <p>Source: Video 1 · Deep emerald &amp; gold Mughal doors</p>
          </div>

          <div className={opened ? "phone d1 opened" : "phone d1"} id="phone1">
            <div className="screen">
              <div className="scroll" id="scroll1" ref={scrollRef}>
                <div className="d1-inner">
                  <p className="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">Zain<span className="amp">&amp;</span>Anaya</h3>
                  <p className="dateline">December 2026 · Karachi</p>

                  <div className="orn"><i></i></div>

                  <h3 className="sec">The Letter</h3>
                  <p className="body-txt">With hearts full of gratitude, we write to share our happiest news. What was <em>written in the stars</em> has found its day — and no celebration of ours is complete without you beside us. Please accept this invitation as a token of our love, and honour us with your presence.</p>

                  <h3 className="sec">Our Families</h3>
                  <div className="fam-grid">
                    <div className="fam">
                      <p className="role">The Groom</p>
                      <p className="who">Zain Ahmed<br />son of<br />Mr. &amp; Mrs. Tariq Ahmed</p>
                    </div>
                    <div className="fam">
                      <p className="role">The Bride</p>
                      <p className="who">Anaya Khan<br />daughter of<br />Mr. &amp; Mrs. Imran Khan</p>
                    </div>
                  </div>

                  <h3 className="sec">The Festivities</h3>

                  <div className="event">
                    <svg className="arch-ic" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 3 C30 10 38 14 38 24 L38 49 L6 49 L6 24 C6 14 14 10 22 3 Z" fill="none" stroke="#e9c979" strokeWidth="2"/><path d="M22 10 C27 15 32 18 32 25 L32 43 L12 43 L12 25 C12 18 17 15 22 10 Z" fill="rgba(233,201,121,.14)" stroke="#b98a2f" strokeWidth="1.2"/><circle cx="22" cy="30" r="3.4" fill="#e9c979"/></svg>
                    <h4>Mehndi</h4>
                    <p className="when">Thursday · 17 December 2026<br />7:30 PM onwards</p>
                    <p className="where">Gul Bahar Lawn, Clifton, Karachi</p>
                    <p className="dress">Dress code: yellow, green &amp; marigold</p>
                  </div>

                  <div className="event">
                    <svg className="arch-ic" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 3 C30 10 38 14 38 24 L38 49 L6 49 L6 24 C6 14 14 10 22 3 Z" fill="none" stroke="#e9c979" strokeWidth="2"/><path d="M22 10 C27 15 32 18 32 25 L32 43 L12 43 L12 25 C12 18 17 15 22 10 Z" fill="rgba(233,201,121,.14)" stroke="#b98a2f" strokeWidth="1.2"/><circle cx="22" cy="30" r="3.4" fill="#e9c979"/></svg>
                    <h4>Baraat</h4>
                    <p className="when">Friday · 18 December 2026<br />8:00 PM · Dinner 9:30 PM</p>
                    <p className="where">The Marigold Hall, Clifton, Karachi</p>
                  </div>

                  <div className="event">
                    <svg className="arch-ic" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 3 C30 10 38 14 38 24 L38 49 L6 49 L6 24 C6 14 14 10 22 3 Z" fill="none" stroke="#e9c979" strokeWidth="2"/><path d="M22 10 C27 15 32 18 32 25 L32 43 L12 43 L12 25 C12 18 17 15 22 10 Z" fill="rgba(233,201,121,.14)" stroke="#b98a2f" strokeWidth="1.2"/><circle cx="22" cy="30" r="3.4" fill="#e9c979"/></svg>
                    <h4>Walima</h4>
                    <p className="when">Sunday · 20 December 2026<br />7:00 PM onwards</p>
                    <p className="where">Pearl Continental Gardens, Karachi</p>
                  </div>

                  <h3 className="sec">Counting the Days</h3>
                  <Countdown target="2026-12-18T18:00:00" variant="row" />

                  <h3 className="sec">RSVP</h3>
                  <p className="body-txt">Kindly respond by 1 December 2026.</p>
                  <WeddingRsvp slug="sheesh-mahal" uid="f1" />

                  <h3 className="sec">A Dua for the Couple</h3>
                  <p className="dua-ar">بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ</p>
                  <p className="dua-en">&ldquo;May Allah bless you both, shower His blessings upon you, and unite you both in goodness.&rdquo;</p>

                  <p className="foot">Aqd Invites · Sheesh Mahal</p>
                </div>
              </div>

              {/* Doors overlay */}
              <div className="doors" id="doors1" onClick={() => setOpened(true)}>
                <div className="door left"></div>
                <div className="door right"></div>
                <div className="door-brand">
                  <p className="b1">Aqd Invites · Sheesh Mahal</p>
                  <p className="b2">Zain &amp; Anaya</p>
                </div>
                <button className="medallion" id="medallion1" onClick={() => setOpened(true)} type="button" aria-label="Open the Sheesh Mahal invitation">
                  <svg viewBox="0 0 62 62" aria-hidden="true"><g fill="none" stroke="#5e430e" strokeWidth="1.6"><circle cx="31" cy="31" r="27" strokeOpacity=".55"/><circle cx="31" cy="31" r="19"/></g><g fill="#5e430e"><path d="M31 16 L34.5 27.5 L46 31 L34.5 34.5 L31 46 L27.5 34.5 L16 31 L27.5 27.5 Z"/><circle cx="31" cy="31" r="3.2" fill="#fdf3d0"/></g></svg>
                </button>
                <p className="door-hint">Touch the medallion to enter</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design2() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 2, Royal Mughal by Ghazia Creatives">
          <div className="design-label">
            <p className="no">Design 02</p>
            <h2>Ghazia Creatives — “Royal Mughal”</h2>
            <p>Source: Video 2 · Cream &amp; gold, cinematic curtain opening</p>
          </div>

          <div className={opened ? "phone d2 opened" : "phone d2"} id="phone2">
            <div className="screen">
              <div className="scroll" id="scroll2" ref={scrollRef}>
                <div className="d2-inner">
                  <p className="caps together">Together with their families</p>
                  <h3 className="script beautiful">Our Beautiful Day</h3>

                  <div className="date-heart">
                    <svg viewBox="0 0 148 118" width="148" height="118" aria-hidden="true">
                      <path d="M74 108 C30 82 14 58 14 38 C14 20 27 10 42 10 C56 10 68 18 74 30 C80 18 92 10 106 10 C121 10 134 20 134 38 C134 58 118 82 74 108 Z" fill="none" stroke="#b8862e" strokeWidth="2"/>
                      <path d="M74 100 C36 77 22 57 22 39 C22 25 32 17 43 17 C55 17 66 24 74 36 C82 24 93 17 105 17 C116 17 126 25 126 39 C126 57 112 77 74 100 Z" fill="rgba(217,171,78,.14)" stroke="#d9ab4e" strokeWidth="1"/>
                      <g fill="#b8862e"><circle cx="14" cy="38" r="2.4"/><circle cx="134" cy="38" r="2.4"/><circle cx="74" cy="8" r="2.4"/></g>
                    </svg>
                    <div style={{position: "absolute", inset: "0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: "16px"}}>
                      <p className="d18">18th</p>
                      <p className="dmon">December 2026</p>
                    </div>
                  </div>

                  <h3 className="script couple">Taria Sheikh</h3>
                  <p className="daughter">daughter of Mr. &amp; Mrs. Usman Sheikh</p>

                  <div className="arch-wrap">
                    <svg viewBox="0 0 218 240" width="218" height="240" role="img" aria-label="Mughal arch with hanging jasmine garlands">
                      <path d="M109 8 C140 34 178 44 178 92 L178 232 L40 232 L40 92 C40 44 78 34 109 8 Z" fill="rgba(255,255,255,.35)" stroke="#b8862e" strokeWidth="2.5"/>
                      <path d="M109 22 C134 44 164 52 164 94 L164 220 L54 220 L54 94 C54 52 84 44 109 22 Z" fill="none" stroke="#d9ab4e" strokeWidth="1.2"/>
                      <g stroke="#8a9a5b" strokeWidth="1.1">
                        <line x1="76" y1="52" x2="76" y2="168"/><line x1="93" y1="44" x2="93" y2="188"/><line x1="109" y1="40" x2="109" y2="198"/><line x1="125" y1="44" x2="125" y2="188"/><line x1="142" y1="52" x2="142" y2="168"/>
                      </g>
                      <g fill="#fffdf4" stroke="#d9c98f" strokeWidth=".7">
                        <circle cx="76" cy="66" r="4"/><circle cx="76" cy="86" r="4"/><circle cx="76" cy="106" r="4"/><circle cx="76" cy="126" r="4"/><circle cx="76" cy="146" r="4"/><circle cx="76" cy="164" r="3.4"/>
                        <circle cx="93" cy="60" r="4"/><circle cx="93" cy="82" r="4"/><circle cx="93" cy="104" r="4"/><circle cx="93" cy="126" r="4"/><circle cx="93" cy="148" r="4"/><circle cx="93" cy="168" r="4"/><circle cx="93" cy="185" r="3.4"/>
                        <circle cx="109" cy="58" r="4.4"/><circle cx="109" cy="82" r="4.4"/><circle cx="109" cy="106" r="4.4"/><circle cx="109" cy="130" r="4.4"/><circle cx="109" cy="154" r="4.4"/><circle cx="109" cy="176" r="4"/><circle cx="109" cy="195" r="3.4"/>
                        <circle cx="125" cy="60" r="4"/><circle cx="125" cy="82" r="4"/><circle cx="125" cy="104" r="4"/><circle cx="125" cy="126" r="4"/><circle cx="125" cy="148" r="4"/><circle cx="125" cy="168" r="4"/><circle cx="125" cy="185" r="3.4"/>
                        <circle cx="142" cy="66" r="4"/><circle cx="142" cy="86" r="4"/><circle cx="142" cy="106" r="4"/><circle cx="142" cy="126" r="4"/><circle cx="142" cy="146" r="4"/><circle cx="142" cy="164" r="3.4"/>
                      </g>
                      <g fill="#a3b86b">
                        <ellipse cx="70" cy="56" rx="5" ry="2.4" transform="rotate(-32 70 56)"/><ellipse cx="148" cy="56" rx="5" ry="2.4" transform="rotate(32 148 56)"/>
                        <ellipse cx="86" cy="48" rx="5" ry="2.4" transform="rotate(-24 86 48)"/><ellipse cx="132" cy="48" rx="5" ry="2.4" transform="rotate(24 132 48)"/>
                        <ellipse cx="102" cy="42" rx="5" ry="2.4" transform="rotate(-14 102 42)"/><ellipse cx="116" cy="42" rx="5" ry="2.4" transform="rotate(14 116 42)"/>
                      </g>
                      <g fill="#b8862e"><circle cx="76" cy="52" r="2.6"/><circle cx="93" cy="44" r="2.6"/><circle cx="109" cy="40" r="2.6"/><circle cx="125" cy="44" r="2.6"/><circle cx="142" cy="52" r="2.6"/></g>
                      <path d="M40 232 L178 232" stroke="#b8862e" strokeWidth="2.5"/>
                      <g fill="#d9ab4e"><circle cx="58" cy="226" r="2.2"/><circle cx="109" cy="226" r="2.2"/><circle cx="160" cy="226" r="2.2"/></g>
                    </svg>
                  </div>

                  <p className="blessing">With the blessings of Allah and the prayers of our elders, we joyfully invite you to celebrate the beginning of our new life together.</p>

                  <h3 className="sec">Counting Down</h3>
                  <Countdown target="2026-12-18T18:00:00" variant="circles" />

                  <h3 className="sec">Our Timeline</h3>
                  <div className="timeline">
                    <div className="tl-item">
                      <h4>Nikah</h4>
                      <p className="tt">Friday · 18 Dec · 6:00 PM</p>
                      <p>The Nikah ceremony beneath the jasmine arch, followed by dua for the couple.</p>
                    </div>
                    <div className="tl-item">
                      <h4>Rukhsati</h4>
                      <p className="tt">Friday · 18 Dec · 8:30 PM</p>
                      <p>A farewell full of love, blessings and happy tears.</p>
                    </div>
                    <div className="tl-item">
                      <h4>Dinner</h4>
                      <p className="tt">Friday · 18 Dec · 9:00 PM</p>
                      <p>A royal feast served in the garden pavilion.</p>
                    </div>
                  </div>

                  <h3 className="sec">The Venue</h3>
                  <div className="venue-box">
                    <p className="vname">Enchanted Forest</p>
                    <p>Block 13, Gulshan-e-Iqbal<br />Karachi, Pakistan</p>
                  </div>

                  <h3 className="sec">RSVP</h3>
                  <p style={{fontSize: "17.5px", fontStyle: "italic", color: "#5d4a28", margin: "0"}}>Kindly respond by 1 December 2026.</p>
                  <WeddingRsvp slug="royal-mughal" uid="f2" />

                  <p className="foot">Ghazia Creatives · Royal Mughal</p>
                </div>
              </div>

              {/* Curtains overlay */}
              <div className="curtains" id="curtains2" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Royal Mughal invitation">
                <div className="curtain left"></div>
                <div className="curtain right"></div>
                <div className="curtain-top"></div>
                <svg className="ribbon" width="120" height="130" viewBox="0 0 120 130" aria-hidden="true">
                  <path d="M56 52 C44 74 40 96 44 122 L54 112 L62 124 C64 96 62 72 60 54 Z" fill="#c0273f"/>
                  <path d="M64 52 C76 74 80 96 76 122 L66 112 L58 124 C56 96 58 72 60 54 Z" fill="#a51f33"/>
                  <path d="M58 46 C38 26 14 24 10 38 C6 52 30 60 56 56 Z" fill="#c94057"/>
                  <path d="M62 46 C82 26 106 24 110 38 C114 52 90 60 64 56 Z" fill="#c94057"/>
                  <path d="M58 48 C42 34 24 32 20 40 C16 48 36 54 56 53 Z" fill="#e0707f"/>
                  <path d="M62 48 C78 34 96 32 100 40 C104 48 84 54 64 53 Z" fill="#e0707f"/>
                  <circle cx="60" cy="50" r="10" fill="#8f1a2c"/>
                  <circle cx="60" cy="50" r="6" fill="#c0273f"/>
                </svg>
                <p className="curtain-hint"><b>Royal Mughal</b>Tap to open the curtains</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design3() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 3, Siyah-o-Zar by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 03</p>
            <h2>Aqd Invites — “Siyah-o-Zar”</h2>
            <p>Source: Video 1 · Black &amp; gold palace hall</p>
          </div>

          <div className={opened ? "phone d3 opened" : "phone d3"} id="phone3">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d3-inner">
                  <svg className="chand" width="150" height="118" viewBox="0 0 150 118" aria-hidden="true">
                    <line x1="75" y1="0" x2="75" y2="16" stroke="#b98a2f" strokeWidth="2"/>
                    <circle cx="75" cy="22" r="5" fill="#e6c878"/>
                    <path d="M30 62 C30 34 52 20 75 20 C98 20 120 34 120 62" fill="none" stroke="#c9a24b" strokeWidth="2"/>
                    <g stroke="#c9a24b" strokeWidth="1.6">
                      <line x1="42" y1="44" x2="42" y2="60"/><line x1="58" y1="32" x2="58" y2="50"/><line x1="75" y1="27" x2="75" y2="47"/><line x1="92" y1="32" x2="92" y2="50"/><line x1="108" y1="44" x2="108" y2="60"/>
                    </g>
                    <g fill="#f4e0a1">
                      <circle cx="42" cy="66" r="4.4"/><circle cx="58" cy="56" r="4.4"/><circle cx="75" cy="53" r="5.4"/><circle cx="92" cy="56" r="4.4"/><circle cx="108" cy="66" r="4.4"/>
                    </g>
                    <g fill="#e6c878" opacity=".85">
                      <path d="M42 74 l2.4 5 -2.4 5 -2.4 -5 Z"/><path d="M58 64 l2.4 5 -2.4 5 -2.4 -5 Z"/><path d="M75 62 l2.6 5.6 -2.6 5.6 -2.6 -5.6 Z"/><path d="M92 64 l2.4 5 -2.4 5 -2.4 -5 Z"/><path d="M108 74 l2.4 5 -2.4 5 -2.4 -5 Z"/>
                    </g>
                    <ellipse cx="75" cy="104" rx="52" ry="7" fill="rgba(230,200,120,.13)"/>
                  </svg>

                  <div className="frame-box">
                    <p className="caps together">Together with their families</p>
                    <h3 className="script names">Hamza<span className="amp">&amp;</span>Inaya</h3>
                    <p className="honour">request the honour of your presence at their wedding</p>
                    <p className="urdu">آپ کی آمد ہمارے لیے باعثِ مسرت ہوگی</p>
                  </div>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt">Beneath a ceiling of a thousand lights, two families become one. We have kept a seat of honour for you in our hall of gold — <em>come, and let the night shine brighter</em> for your being there.</p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>Mehndi</h4>
                    <p className="when">Thursday · 24 December 2026<br />7:30 PM onwards</p>
                    <p className="where">The Ivory Court, DHA, Lahore</p>
                  </div>
                  <div className="ev-card">
                    <h4>Baraat</h4>
                    <p className="when">Saturday · 26 December 2026<br />8:00 PM · Dinner 9:30 PM</p>
                    <p className="where">Siyah-o-Zar Hall, Gulberg, Lahore</p>
                  </div>
                  <div className="ev-card">
                    <h4>Walima</h4>
                    <p className="when">Monday · 28 December 2026<br />7:00 PM onwards</p>
                    <p className="where">Pearl Continental Ballroom, Lahore</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target="2026-12-26T20:00:00" variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>Siyah-o-Zar Hall</b>Main Boulevard, Gulberg III,<br />Lahore, Pakistan</p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by 10 December 2026.</p>
                  <WeddingRsvp slug="siyah-o-zar" uid="f3" />

                  <p className="foot-note">Aqd Invites · Siyah-o-Zar</p>
                </div>
              </div>

              {/* Veil: black palace doors */}
              <div className="open-veil" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Siyah-o-Zar invitation">
                <div className="sz-door left"></div>
                <div className="sz-door right"></div>
                <div className="veil-brand">
                  <p className="b1">Aqd Invites · Siyah-o-Zar</p>
                  <p className="b2">Hamza &amp; Inaya</p>
                </div>
                <div className="sz-seal"><span>H · I</span></div>
                <p className="veil-hint">Tap the seal to enter</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design4() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 4, Motia Raat by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 04</p>
            <h2>Aqd Invites — “Motia Raat”</h2>
            <p>Source: Video 1 · Midnight-blue moonlit pavilion &amp; pool</p>
          </div>

          <div className={opened ? "phone d4 opened" : "phone d4"} id="phone4">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d4-inner">
                  <div className="stars"></div>
                  <svg className="moon" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
                    <circle cx="36" cy="36" r="21" fill="#f6efdb"/>
                    <circle cx="29" cy="30" r="4" fill="#e7dcbd"/><circle cx="43" cy="42" r="3.2" fill="#e7dcbd"/><circle cx="40" cy="27" r="2.2" fill="#eadfc2"/>
                  </svg>
                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">Arham<span className="amp">&amp;</span>Hareem</h3>
                  <p className="dateline">January 2027 · Islamabad</p>

                  <svg className="scene" width="272" height="196" viewBox="0 0 272 196" role="img" aria-label="White marble pavilion beside a moonlit pool with floating diyas">
                    <rect x="86" y="34" width="100" height="58" rx="3" fill="#e9eef5"/>
                    <path d="M96 92 L96 58 C96 48 104 46 104 38 C104 46 112 48 112 58 L112 92 Z" fill="#0a2447"/>
                    <path d="M128 92 L128 54 C128 42 136 40 136 30 C136 40 144 42 144 54 L144 92 Z" fill="#0a2447"/>
                    <path d="M160 92 L160 58 C160 48 168 46 168 38 C168 46 176 48 176 58 L176 92 Z" fill="#0a2447"/>
                    <path d="M136 8 C141 14 148 16 148 24 L124 24 C124 16 131 14 136 8 Z" fill="#dfe7f1"/>
                    <rect x="80" y="90" width="112" height="5" fill="#cfd9e6"/>
                    <rect x="70" y="95" width="132" height="4" fill="#bcc9da"/>
                    <rect x="60" y="99" width="152" height="89" fill="#0d2c52"/>
                    <g stroke="#31598c" strokeWidth="1.4" opacity=".8">
                      <line x1="76" y1="116" x2="196" y2="116"/><line x1="84" y1="134" x2="188" y2="134"/><line x1="94" y1="152" x2="178" y2="152"/><line x1="106" y1="170" x2="166" y2="170"/>
                    </g>
                    <g fill="#f6efdb" opacity=".85">
                      <ellipse cx="136" cy="112" rx="13" ry="3.4"/><ellipse cx="136" cy="128" rx="9" ry="2.4"/>
                    </g>
                    <g>
                      <ellipse cx="88" cy="126" rx="6" ry="2.6" fill="#8a5a1d"/><circle cx="88" cy="123" r="2.6" fill="#ffca6a"/>
                      <ellipse cx="184" cy="144" rx="6" ry="2.6" fill="#8a5a1d"/><circle cx="184" cy="141" r="2.6" fill="#ffca6a"/>
                      <ellipse cx="120" cy="164" rx="6" ry="2.6" fill="#8a5a1d"/><circle cx="120" cy="161" r="2.6" fill="#ffca6a"/>
                      <ellipse cx="158" cy="122" rx="6" ry="2.6" fill="#8a5a1d"/><circle cx="158" cy="119" r="2.6" fill="#ffca6a"/>
                    </g>
                    <g fill="#ffffff" opacity=".9">
                      <circle cx="76" cy="146" r="2.2"/><circle cx="196" cy="164" r="2.2"/><circle cx="104" cy="182" r="2"/><circle cx="172" cy="182" r="2"/>
                    </g>
                  </svg>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt">On a night perfumed with jasmine, under a full and patient moon, we begin our forever. <em>Walk with us to the water&rsquo;s edge</em> — your presence is the light we wish upon this evening.</p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>Mehndi</h4>
                    <p className="when">Thursday · 7 January 2027<br />7:00 PM onwards</p>
                    <p className="where">Jasmine Court, F-7, Islamabad</p>
                  </div>
                  <div className="ev-card">
                    <h4>Baraat</h4>
                    <p className="when">Saturday · 9 January 2027<br />7:30 PM · Dinner 9:00 PM</p>
                    <p className="where">The Moonlit Pavilion, Margalla Road, Islamabad</p>
                  </div>
                  <div className="ev-card">
                    <h4>Walima</h4>
                    <p className="when">Sunday · 10 January 2027<br />7:00 PM onwards</p>
                    <p className="where">Serena Gardens, Islamabad</p>
                  </div>

                  <h3 className="sec-h">Counting the Nights</h3>
                  <Countdown target="2027-01-09T19:30:00" variant="circles" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>The Moonlit Pavilion</b>Margalla Road, E-11,<br />Islamabad, Pakistan</p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by 20 December 2026.</p>
                  <WeddingRsvp slug="motia-raat" uid="f4" />

                  <p className="foot-note">Aqd Invites · Motia Raat</p>
                </div>
              </div>

              {/* Veil: jasmine garland curtains */}
              <div className="open-veil" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Motia Raat invitation">
                <div className="mr-curtain left"></div>
                <div className="mr-curtain right"></div>
                <div className="veil-brand">
                  <p className="b1">Aqd Invites · Motia Raat</p>
                  <p className="b2">Arham &amp; Hareem</p>
                </div>
                <svg className="mr-moon" width="84" height="84" viewBox="0 0 72 72" aria-hidden="true">
                  <circle cx="36" cy="36" r="21" fill="#f6efdb"/>
                  <circle cx="29" cy="30" r="4" fill="#e7dcbd"/><circle cx="43" cy="42" r="3.2" fill="#e7dcbd"/><circle cx="40" cy="27" r="2.2" fill="#eadfc2"/>
                </svg>
                <p className="veil-hint">Tap to part the jasmine</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design5() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 5, Kashi Mahal by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 05</p>
            <h2>Aqd Invites — “Kashi Mahal”</h2>
            <p>Source: Video 1 · Terracotta brick &amp; blue Kashi tile courtyard</p>
          </div>

          <div className={opened ? "phone d5 opened" : "phone d5"} id="phone5">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d5-inner">
                  <div className="tile-band" aria-hidden="true"></div>
                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">Daniyal<span className="amp">&amp;</span>Anaya</h3>
                  <p className="dateline">January 2027 · Multan</p>

                  <svg className="scene" width="272" height="216" viewBox="0 0 272 216" role="img" aria-label="Mughal courtyard with a fountain, seen through a brick arch with blue tilework">
                    <path d="M20 208 L20 84 C20 38 78 30 136 6 C194 30 252 38 252 84 L252 208 L224 208 L224 92 C224 56 184 46 136 28 C88 46 48 56 48 92 L48 208 Z" fill="#b4552d"/>
                    <path d="M48 208 L48 92 C48 56 88 46 136 28 C184 46 224 56 224 92 L224 208 Z" fill="#fdf6e3"/>
                    <rect x="88" y="86" width="96" height="66" fill="#e8d9b8"/>
                    <rect x="106" y="98" width="16" height="24" rx="7" fill="#46617e"/>
                    <rect x="150" y="98" width="16" height="24" rx="7" fill="#46617e"/>
                    <path d="M126 152 L126 118 C126 108 146 108 146 118 L146 152 Z" fill="#7a4a28"/>
                    <rect x="84" y="80" width="104" height="7" fill="#96431f"/>
                    <g fill="#46617e"><circle cx="96" cy="70" r="3"/><circle cx="136" cy="64" r="3"/><circle cx="176" cy="70" r="3"/></g>
                    <g fill="#7d8f5f"><circle cx="66" cy="140" r="9"/><circle cx="206" cy="140" r="9"/><circle cx="76" cy="128" r="6"/><circle cx="196" cy="128" r="6"/></g>
                    <rect x="56" y="152" width="160" height="56" fill="#d9b98c"/>
                    <g stroke="#b98d54" strokeWidth="1.2"><line x1="56" y1="170" x2="216" y2="170"/><line x1="56" y1="188" x2="216" y2="188"/></g>
                    <ellipse cx="136" cy="182" rx="34" ry="9" fill="#cbb086"/>
                    <ellipse cx="136" cy="179" rx="27" ry="7" fill="#7fa8c9"/>
                    <path d="M136 176 C132 164 140 164 136 152" fill="none" stroke="#7fa8c9" strokeWidth="2.4" strokeLinecap="round"/>
                    <circle cx="136" cy="150" r="3" fill="#7fa8c9"/>
                  </svg>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt">Through the old brick arch, past the fountain where the water never tires, our families welcome you to a courtyard built on centuries of love. <em>Come, be part of its next story.</em></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>Mehndi</h4>
                    <p className="when">Wednesday · 13 January 2027<br />7:00 PM onwards</p>
                    <p className="where">The Haveli Courtyard, Old City, Multan</p>
                  </div>
                  <div className="ev-card">
                    <h4>Baraat</h4>
                    <p className="when">Friday · 15 January 2027<br />8:00 PM · Dinner 9:30 PM</p>
                    <p className="where">Kashi Mahal, Bosan Road, Multan</p>
                  </div>
                  <div className="ev-card">
                    <h4>Walima</h4>
                    <p className="when">Sunday · 17 January 2027<br />7:00 PM onwards</p>
                    <p className="where">Ramada Lawns, Multan</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target="2027-01-15T20:00:00" variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>Kashi Mahal</b>Bosan Road, Gulgasht Colony,<br />Multan, Pakistan</p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by 1 January 2027.</p>
                  <WeddingRsvp slug="kashi-mahal" uid="f5" />

                  <p className="foot-note">Aqd Invites · Kashi Mahal</p>
                </div>
              </div>

              {/* Veil: brick arch gates */}
              <div className="open-veil" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Kashi Mahal invitation">
                <div className="km-gate left"></div>
                <div className="km-gate right"></div>
                <div className="veil-brand">
                  <p className="b1">Aqd Invites · Kashi Mahal</p>
                  <p className="b2">Daniyal &amp; Anaya</p>
                </div>
                <div className="km-medal"><span>D · A</span></div>
                <p className="veil-hint">Tap to enter the courtyard</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design6() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 6, Gulistan by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 06</p>
            <h2>Aqd Invites — “Gulistan”</h2>
            <p>Source: Video 1 · White marble dome covered in pink roses</p>
          </div>

          <div className={opened ? "phone d6 opened" : "phone d6"} id="phone6">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d6-inner">
                  <svg width="240" height="196" viewBox="0 0 240 196" role="img" aria-label="White marble dome and arch covered in pink roses" style={{display: "block", margin: "0 auto"}}>
                    <path d="M120 14 C146 30 158 48 158 70 L82 70 C82 48 94 30 120 14 Z" fill="#f3ece2"/>
                    <path d="M120 14 C146 30 158 48 158 70 L82 70 C82 48 94 30 120 14 Z" fill="none" stroke="#d9cbb6" strokeWidth="1.6"/>
                    <path d="M96 66 C100 44 108 32 120 24 M144 66 C140 44 132 32 120 24" fill="none" stroke="#e0d3bf" strokeWidth="1.4"/>
                    <rect x="116" y="4" width="8" height="10" rx="3" fill="#c9a24b"/>
                    <circle cx="120" cy="4" r="3" fill="#c9a24b"/>
                    <rect x="70" y="70" width="100" height="6" fill="#e7dcc8"/>
                    <path d="M84 188 L84 112 C84 88 102 82 120 70 C138 82 156 88 156 112 L156 188 L146 188 L146 114 C146 96 134 90 120 81 C106 90 94 96 94 114 L94 188 Z" fill="#f7f1e6" stroke="#d9cbb6" strokeWidth="1.4"/>
                    <g>
                      <circle cx="88" cy="100" r="7" fill="#e59cae"/><circle cx="88" cy="100" r="3" fill="#c05c74"/>
                      <circle cx="98" cy="86" r="6" fill="#eeb3c0"/><circle cx="98" cy="86" r="2.6" fill="#cd7189"/>
                      <circle cx="112" cy="76" r="7" fill="#e59cae"/><circle cx="112" cy="76" r="3" fill="#c05c74"/>
                      <circle cx="128" cy="76" r="6" fill="#eeb3c0"/><circle cx="128" cy="76" r="2.6" fill="#cd7189"/>
                      <circle cx="142" cy="86" r="7" fill="#e59cae"/><circle cx="142" cy="86" r="3" fill="#c05c74"/>
                      <circle cx="152" cy="100" r="6" fill="#eeb3c0"/><circle cx="152" cy="100" r="2.6" fill="#cd7189"/>
                      <circle cx="86" cy="122" r="6" fill="#eeb3c0"/><circle cx="86" cy="122" r="2.6" fill="#cd7189"/>
                      <circle cx="154" cy="122" r="7" fill="#e59cae"/><circle cx="154" cy="122" r="3" fill="#c05c74"/>
                      <circle cx="88" cy="146" r="6.4" fill="#e59cae"/><circle cx="88" cy="146" r="2.8" fill="#c05c74"/>
                      <circle cx="152" cy="146" r="6.4" fill="#e59cae"/><circle cx="152" cy="146" r="2.8" fill="#c05c74"/>
                    </g>
                    <g fill="#8fa873">
                      <ellipse cx="102" cy="94" rx="6" ry="3" transform="rotate(-30 102 94)"/><ellipse cx="138" cy="94" rx="6" ry="3" transform="rotate(30 138 94)"/>
                      <ellipse cx="94" cy="134" rx="6" ry="3" transform="rotate(-40 94 134)"/><ellipse cx="146" cy="134" rx="6" ry="3" transform="rotate(40 146 134)"/>
                      <ellipse cx="120" cy="70" rx="6" ry="3"/>
                    </g>
                    <rect x="78" y="188" width="84" height="4" fill="#e7dcc8"/>
                  </svg>

                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">Rayan<span className="amp">&amp;</span>Aleena</h3>
                  <p className="invite-line">invite you to celebrate their wedding</p>
                  <p className="dateline">February 2027 · Karachi</p>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt">In a garden where roses climb white marble, we will promise each other forever. <em>Every petal on this arch is a prayer</em> — come and add yours, and share the sweetest day of our lives.</p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>Mehndi</h4>
                    <p className="when">Thursday · 4 February 2027<br />7:00 PM onwards</p>
                    <p className="where">Rose Court, Clifton, Karachi</p>
                  </div>
                  <div className="ev-card">
                    <h4>Baraat</h4>
                    <p className="when">Saturday · 6 February 2027<br />7:30 PM · Dinner 9:00 PM</p>
                    <p className="where">Gulistan Marble Hall, DHA, Karachi</p>
                  </div>
                  <div className="ev-card">
                    <h4>Walima</h4>
                    <p className="when">Sunday · 7 February 2027<br />7:00 PM onwards</p>
                    <p className="where">Mövenpick Gardens, Karachi</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target="2027-02-06T19:30:00" variant="circles" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>Gulistan Marble Hall</b>Khayaban-e-Ittehad, DHA Phase 6,<br />Karachi, Pakistan</p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by 20 January 2027.</p>
                  <WeddingRsvp slug="gulistan" uid="f6" />

                  <p className="foot-note">Aqd Invites · Gulistan</p>
                </div>
              </div>

              {/* Veil: rose-covered panels */}
              <div className="open-veil" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Gulistan invitation">
                <div className="gl-panel left"></div>
                <div className="gl-panel right"></div>
                <div className="veil-brand">
                  <p className="b1">Aqd Invites · Gulistan</p>
                  <p className="b2">Rayan &amp; Aleena</p>
                </div>
                <svg className="gl-rose" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
                  <circle cx="48" cy="48" r="30" fill="#e59cae"/>
                  <path d="M48 26 a22 22 0 1 1 -22 22 a17 17 0 1 0 17 -17 a12 12 0 1 1 -12 12 a7.5 7.5 0 1 0 7.5 -7.5" fill="none" stroke="#9c4258" strokeWidth="3.4" strokeLinecap="round"/>
                  <ellipse cx="26" cy="72" rx="9" ry="4.4" fill="#8fa873" transform="rotate(-32 26 72)"/>
                  <ellipse cx="70" cy="72" rx="9" ry="4.4" fill="#8fa873" transform="rotate(32 70 72)"/>
                </svg>
                <p className="veil-hint">Tap to open the garden gate</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design7() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 7, Noor Mahal by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 07</p>
            <h2>Aqd Invites — “Noor Mahal”</h2>
            <p>Source: Video 1 · Cream &amp; maroon card with lanterns and the Taj Mahal</p>
          </div>

          <div className={opened ? "phone d7 opened" : "phone d7"} id="phone7">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d7-inner">
                  <div className="lantern-row" aria-hidden="true">
                    <svg width="34" height="62" viewBox="0 0 34 62"><line x1="17" y1="0" x2="17" y2="10" stroke="#b8862e" strokeWidth="1.6"/><path d="M10 14 L24 14 L27 22 L24 44 L10 44 L7 22 Z" fill="#f3d9a0" stroke="#b8862e" strokeWidth="1.6"/><circle cx="17" cy="33" r="5" fill="#e8973f"/><path d="M12 48 L22 48 L17 56 Z" fill="#b8862e"/></svg>
                    <svg width="34" height="62" viewBox="0 0 34 62"><line x1="17" y1="0" x2="17" y2="10" stroke="#b8862e" strokeWidth="1.6"/><path d="M10 14 L24 14 L27 22 L24 44 L10 44 L7 22 Z" fill="#f3d9a0" stroke="#b8862e" strokeWidth="1.6"/><circle cx="17" cy="33" r="5" fill="#e8973f"/><path d="M12 48 L22 48 L17 56 Z" fill="#b8862e"/></svg>
                  </div>
                  <p className="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">Ahmad<span className="weds">weds</span>Mawra</h3>
                  <p className="dateline">Friday <b>12</b> March · 2027</p>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt">By lantern-light and with the blessings of our elders, we invite you to witness a love written with patience and prayer. <em>Your presence will complete our joy</em> — please honour us by joining the celebration.</p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>Mehndi</h4>
                    <p className="when">Wednesday · 10 March 2027<br />7:00 PM onwards</p>
                    <p className="where">Noor Courtyard, Cantt, Lahore</p>
                  </div>
                  <div className="ev-card">
                    <h4>Baraat</h4>
                    <p className="when">Friday · 12 March 2027<br />6:00 PM · Dinner 8:30 PM</p>
                    <p className="where">Noor Mahal Marquee, Raiwind Road, Lahore</p>
                  </div>
                  <div className="ev-card">
                    <h4>Walima</h4>
                    <p className="when">Sunday · 14 March 2027<br />7:00 PM onwards</p>
                    <p className="where">Faletti&rsquo;s Gardens, Lahore</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target="2027-03-12T18:00:00" variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>Noor Mahal Marquee</b>Raiwind Road, near Thokar Niaz Beg,<br />Lahore, Pakistan</p>

                  <svg className="taj" width="240" height="128" viewBox="0 0 240 128" role="img" aria-label="Taj Mahal illustration with reflecting pool">
                    <g fill="#efe3c8" stroke="#b8862e" strokeWidth="1.4">
                      <rect x="18" y="52" width="7" height="56"/><rect x="215" y="52" width="7" height="56"/>
                      <path d="M21.5 38 C25 44 26 48 26 52 L17 52 C17 48 18 44 21.5 38 Z"/>
                      <path d="M218.5 38 C222 44 223 48 223 52 L214 52 C214 48 215 44 218.5 38 Z"/>
                      <rect x="44" y="70" width="6" height="38"/><rect x="190" y="70" width="6" height="38"/>
                      <path d="M47 58 C50 63 51 66 51 70 L43 70 C43 66 44 63 47 58 Z"/>
                      <path d="M193 58 C196 63 197 66 197 70 L189 70 C189 66 190 63 193 58 Z"/>
                      <rect x="66" y="72" width="108" height="36"/>
                      <path d="M84 72 C84 58 96 54 96 46 C96 54 108 58 108 72 Z"/>
                      <path d="M132 72 C132 58 144 54 144 46 C144 54 156 58 156 72 Z"/>
                      <path d="M120 8 C136 22 144 36 144 54 L144 72 L96 72 L96 54 C96 36 104 22 120 8 Z"/>
                    </g>
                    <rect x="117" y="0" width="6" height="9" rx="2.4" fill="#b8862e"/>
                    <path d="M120 108 L120 82 C120 76 128 76 128 82 L128 108 Z" fill="#7c2231" opacity=".75"/>
                    <rect x="58" y="108" width="124" height="4" fill="#d9c9a3"/>
                    <g stroke="#b9cdd6" strokeWidth="1.6" opacity=".85"><line x1="84" y1="118" x2="156" y2="118"/><line x1="98" y1="124" x2="142" y2="124"/></g>
                  </svg>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by 25 February 2027.</p>
                  <WeddingRsvp slug="noor-mahal" uid="f7" />

                  <p className="foot-note">Aqd Invites · Noor Mahal</p>
                </div>
              </div>

              {/* Veil: ivory cover that lifts */}
              <div className="open-veil" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Noor Mahal invitation">
                <div className="nm-cover"></div>
                <div className="veil-brand">
                  <p className="b1">Aqd Invites · Noor Mahal</p>
                  <p className="b2">Ahmad weds Mawra</p>
                </div>
                <div className="nm-seal"><span>A · M</span></div>
                <p className="veil-hint">Tap the seal to open</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>

        
  );
}

function Design8() {
  const [opened, setOpened] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 8, Written in the Stars by Aqd Invites">
          <div className="design-label">
            <p className="no">Design 08</p>
            <h2>Aqd Invites — “Written in the Stars”</h2>
            <p>Source: Video 1 · Emerald &amp; gold celestial mandala</p>
          </div>

          <div className={opened ? "phone d8 opened" : "phone d8"} id="phone8">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d8-inner">
                  <div className="stars"></div>
                  <h3 className="script heading">Written in the Stars</h3>

                  <svg className="mandala" width="168" height="168" viewBox="0 0 168 168" role="img" aria-label="Concentric gold mandala medallion">
                    <circle cx="84" cy="84" r="80" fill="none" stroke="#b98a2f" strokeWidth="2"/>
                    <circle cx="84" cy="84" r="72" fill="none" stroke="#e9c979" strokeWidth="1"/>
                    <g fill="#e9c979">
                      <path d="M84 6 L88 16 L84 20 L80 16 Z"/><path d="M84 148 L88 158 L84 162 L80 158 Z"/><path d="M6 84 L16 80 L20 84 L16 88 Z"/><path d="M148 84 L158 80 L162 84 L158 88 Z"/>
                      <path d="M29 29 L38 33 L37 39 L31 37 Z"/><path d="M139 29 L130 33 L131 39 L137 37 Z"/><path d="M29 139 L38 135 L37 129 L31 131 Z"/><path d="M139 139 L130 135 L131 129 L137 131 Z"/>
                    </g>
                    <circle cx="84" cy="84" r="60" fill="rgba(233,201,121,.08)" stroke="#c9a24b" strokeWidth="1.4"/>
                    <g fill="none" stroke="#e9c979" strokeWidth="1.5">
                      <path d="M84 28 C90 40 90 48 84 56 C78 48 78 40 84 28 Z"/><path d="M84 112 C90 124 90 132 84 140 C78 132 78 124 84 112 Z"/>
                      <path d="M28 84 C40 78 48 78 56 84 C48 90 40 90 28 84 Z"/><path d="M112 84 C124 78 132 78 140 84 C132 90 124 90 112 84 Z"/>
                      <path d="M44 44 C54 48 58 54 60 62 C52 60 46 54 44 44 Z"/><path d="M124 44 C114 48 110 54 108 62 C116 60 122 54 124 44 Z"/>
                      <path d="M44 124 C54 120 58 114 60 106 C52 108 46 114 44 124 Z"/><path d="M124 124 C114 120 110 114 108 106 C116 108 122 114 124 124 Z"/>
                    </g>
                    <circle cx="84" cy="84" r="34" fill="none" stroke="#b98a2f" strokeWidth="1.6"/>
                    <circle cx="84" cy="84" r="27" fill="none" stroke="#e9c979" strokeWidth="1"/>
                    <path d="M84 66 L88.5 79.5 L103 84 L88.5 88.5 L84 102 L79.5 88.5 L65 84 L79.5 79.5 Z" fill="#e9c979"/>
                    <circle cx="84" cy="84" r="4" fill="#f3e9cf"/>
                  </svg>

                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">Ayaan<span className="amp">&amp;</span>Mahnoor</h3>
                  <p className="dateline">December 2026 · Karachi</p>

                  <div className="orn"><i></i></div>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt">Long before we met, the heavens had already written this day. Every star in the mandala above is a witness — <em>and now we ask you to be one too.</em> Come and celebrate what was always meant to be.</p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>Mehndi</h4>
                    <p className="when">Thursday · 10 December 2026<br />7:30 PM onwards</p>
                    <p className="where">Starlight Lawn, Clifton, Karachi</p>
                  </div>
                  <div className="ev-card">
                    <h4>Baraat</h4>
                    <p className="when">Saturday · 12 December 2026<br />7:00 PM · Dinner 9:00 PM</p>
                    <p className="where">The Celestial Hall, DHA, Karachi</p>
                  </div>
                  <div className="ev-card">
                    <h4>Walima</h4>
                    <p className="when">Sunday · 13 December 2026<br />7:00 PM onwards</p>
                    <p className="where">Pearl Continental Gardens, Karachi</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target="2026-12-12T19:00:00" variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>The Celestial Hall</b>Khayaban-e-Bukhari, DHA Phase 6,<br />Karachi, Pakistan</p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by 28 November 2026.</p>
                  <WeddingRsvp slug="written-in-the-stars" uid="f8" />

                  <p className="foot-note">Aqd Invites · Written in the Stars</p>
                </div>
              </div>

              {/* Veil: the great mandala */}
              <div className="open-veil ws-veil" onClick={() => setOpened(true)} onKeyDown={openOnKey} role="button" tabIndex={0} aria-label="Open the Written in the Stars invitation">
                <div className="veil-brand">
                  <p className="b1">Aqd Invites</p>
                  <p className="b2">Written in the Stars</p>
                </div>
                <svg className="ws-mandala" width="252" height="252" viewBox="0 0 168 168" aria-hidden="true">
                  <circle cx="84" cy="84" r="80" fill="none" stroke="#b98a2f" strokeWidth="2"/>
                  <circle cx="84" cy="84" r="72" fill="none" stroke="#e9c979" strokeWidth="1"/>
                  <g fill="#e9c979">
                    <path d="M84 6 L88 16 L84 20 L80 16 Z"/><path d="M84 148 L88 158 L84 162 L80 158 Z"/><path d="M6 84 L16 80 L20 84 L16 88 Z"/><path d="M148 84 L158 80 L162 84 L158 88 Z"/>
                    <path d="M29 29 L38 33 L37 39 L31 37 Z"/><path d="M139 29 L130 33 L131 39 L137 37 Z"/><path d="M29 139 L38 135 L37 129 L31 131 Z"/><path d="M139 139 L130 135 L131 129 L137 131 Z"/>
                  </g>
                  <circle cx="84" cy="84" r="60" fill="rgba(233,201,121,.08)" stroke="#c9a24b" strokeWidth="1.4"/>
                  <g fill="none" stroke="#e9c979" strokeWidth="1.5">
                    <path d="M84 28 C90 40 90 48 84 56 C78 48 78 40 84 28 Z"/><path d="M84 112 C90 124 90 132 84 140 C78 132 78 124 84 112 Z"/>
                    <path d="M28 84 C40 78 48 78 56 84 C48 90 40 90 28 84 Z"/><path d="M112 84 C124 78 132 78 140 84 C132 90 124 90 112 84 Z"/>
                    <path d="M44 44 C54 48 58 54 60 62 C52 60 46 54 44 44 Z"/><path d="M124 44 C114 48 110 54 108 62 C116 60 122 54 124 44 Z"/>
                    <path d="M44 124 C54 120 58 114 60 106 C52 108 46 114 44 124 Z"/><path d="M124 124 C114 120 110 114 108 106 C116 108 122 114 124 124 Z"/>
                  </g>
                  <circle cx="84" cy="84" r="34" fill="none" stroke="#b98a2f" strokeWidth="1.6"/>
                  <circle cx="84" cy="84" r="27" fill="none" stroke="#e9c979" strokeWidth="1"/>
                  <path d="M84 66 L88.5 79.5 L103 84 L88.5 88.5 L84 102 L79.5 88.5 L65 84 L79.5 79.5 Z" fill="#e9c979"/>
                  <circle cx="84" cy="84" r="4" fill="#f3e9cf"/>
                </svg>
                <p className="veil-hint">Tap the mandala to enter</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>
        </section>
  );
}

function Bday1() {
  const [opened, setOpened] = useState(false);
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Birthday design 1, First Birthday Pastel">
          <div className="design-label">
            <span className="tag">Best-seller · Milestone</span>
            <h2>First Birthday — Pastel</h2>
            <p>Best for: 1st birthdays · soft sage, dusty rose, ivory &amp; gentle gold</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-pastel opened" : "screen t-pastel"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">Our Little One Is Turning</p>
              <h3 className="inv-name">Ayaan</h3>
              <p className="inv-sub">One year of giggles, cuddles &amp; cake</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">Saturday, 13 February 2027</p>
                <p>4:00 PM onwards</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>Join us for an afternoon of pastel balloons, soft music, a smash-cake moment and sweet photo corners as our little sunshine celebrates his very first birthday.</p>
              <p className="cd-title">Counting Down</p>
              <BdayCountdown target="2027-02-13T16:00:00" />
              <div className="venue">
                <b>The Ivory Garden</b>
                Gulberg III, Lahore
                <br /><a href="https://www.google.com/maps/search/?api=1&amp;query=Gulberg+III+Lahore" target="_blank" rel="noopener">Get Directions</a>
              </div>
              <BirthdayRsvp slug="pastel-first-birthday" defaultCount="2 Persons" />
              <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>
            </div>
            <div className="cover slide">
              <div className="cover-inner">
                <svg className="cover-art" width="190" height="92" viewBox="0 0 190 92" aria-hidden="true">
                  <g>
                    <ellipse cx="38" cy="30" rx="17" ry="21" fill="#e5b0a6"/><path d="M38 51 q3 8 -2 14 q-4 6 1 12" stroke="#b08a7a" strokeWidth="1.6" fill="none"/>
                    <ellipse cx="95" cy="22" rx="19" ry="24" fill="#e8c877"/><path d="M95 46 q3 9 -2 15 q-4 6 1 13" stroke="#b08a3e" strokeWidth="1.6" fill="none"/>
                    <ellipse cx="152" cy="30" rx="17" ry="21" fill="#b7c9ae"/><path d="M152 51 q3 8 -2 14 q-4 6 1 12" stroke="#7d9474" strokeWidth="1.6" fill="none"/>
                  </g>
                </svg>
                <div className="big-one">1</div>
                <h3>Ayaan Turns One</h3>
                <p>SATURDAY · 13 FEBRUARY 2027</p>
                <svg width="150" height="26" viewBox="0 0 150 26" aria-hidden="true" style={{marginTop: "14px"}}>
                  <g fill="#ffffff" opacity=".9"><ellipse cx="30" cy="17" rx="26" ry="9"/><ellipse cx="48" cy="12" rx="16" ry="8"/><ellipse cx="105" cy="17" rx="26" ry="9"/><ellipse cx="122" cy="12" rx="15" ry="8"/></g>
                </svg>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              <button className="open-btn" type="button" aria-label="Open Ayaan's first birthday invitation" onClick={() => setOpened(true)}></button>
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

function Bday2() {
  const [opened, setOpened] = useState(false);
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Birthday design 2, Dinosaur Dig">
          <div className="design-label">
            <span className="tag">Top Kids Theme</span>
            <h2>Dinosaur Dig</h2>
            <p>Best for: ages 3–7 · jungle green, earthy brown &amp; playful orange</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-dino opened" : "screen t-dino"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">A Dino-Mite Party</p>
              <h3 className="inv-name">Zayan</h3>
              <p className="inv-sub">is turning 5 — stomp on over!</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">Saturday, 20 March 2027</p>
                <p>3:00 PM – 6:00 PM</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>Grab your explorer hats! Fossil dig pit, dino egg hunt, volcano cake and a roaring good time for all our little palaeontologists.</p>
              <p className="cd-title">The Countdown Roars On</p>
              <BdayCountdown target="2027-03-20T15:00:00" />
              <div className="venue">
                <b>Jurassic Play Arena</b>
                DHA Phase 6, Lahore
                <br /><a href="https://www.google.com/maps/search/?api=1&amp;query=DHA+Phase+6+Lahore" target="_blank" rel="noopener">Get Directions</a>
              </div>
              <BirthdayRsvp slug="dinosaur-dig" defaultCount="2 Persons" />
              <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>
            </div>
            <div className="cover doors">
              <div className="bdoor left"></div><div className="bdoor right"></div>
              <div className="cover-inner">
                <svg className="cover-art" width="215" height="160" viewBox="0 0 220 170" aria-hidden="true">
                  <path d="M32 112 Q4 96 12 66 Q30 92 54 100 Z" fill="#4c9a66"/>
                  <polygon points="60,80 75,50 90,74" fill="#f08c28"/><polygon points="92,66 108,38 122,62" fill="#f08c28"/><polygon points="124,60 140,36 152,62" fill="#f08c28"/>
                  <ellipse cx="112" cy="106" rx="64" ry="43" fill="#57a773"/>
                  <ellipse cx="124" cy="120" rx="37" ry="26" fill="#d8edc8"/>
                  <circle cx="168" cy="60" r="31" fill="#57a773"/>
                  <ellipse cx="188" cy="71" rx="20" ry="14" fill="#74c28c"/>
                  <circle cx="182" cy="67" r="2.4" fill="#2c4a33"/><circle cx="193" cy="69" r="2.4" fill="#2c4a33"/>
                  <circle cx="159" cy="52" r="8" fill="#fff"/><circle cx="160" cy="53" r="4" fill="#22331f"/>
                  <path d="M170 80 Q183 88 196 78" stroke="#2c4a33" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  <circle cx="148" cy="70" r="5.5" fill="#ffb03a" opacity=".65"/>
                  <ellipse cx="84" cy="147" rx="13" ry="8" fill="#4c9a66"/><ellipse cx="140" cy="147" rx="13" ry="8" fill="#4c9a66"/>
                  <ellipse cx="66" cy="118" rx="10" ry="15" fill="#4c9a66" transform="rotate(24 66 118)"/>
                </svg>
                <h3>Dino-Mite <em>Party!</em></h3>
                <p>Zayan is turning 5 · Sat 20 March 2027</p>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              <button className="open-btn" type="button" aria-label="Open Zayan's dinosaur birthday invitation" onClick={() => setOpened(true)}></button>
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

function Bday3() {
  const [opened, setOpened] = useState(false);
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Birthday design 3, Trip Around the Sun space theme">
          <div className="design-label">
            <span className="tag">Trending · Space</span>
            <h2>Trip Around the Sun</h2>
            <p>Best for: ages 5–10 · deep navy, silver &amp; neon green</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-space opened" : "screen t-space"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">Mission: Birthday</p>
              <h3 className="inv-name">Ibrahim</h3>
              <p className="inv-sub">Our little astronaut completes his 7th trip around the sun</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">Saturday, 10 April 2027</p>
                <p>Blast-off at 5:00 PM</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>Join the crew for moon-bounce games, rocket-building, galaxy slime and a cake that's truly out of this world. Space suits optional, curiosity required.</p>
              <p className="cd-title">Countdown to Launch</p>
              <BdayCountdown target="2027-04-10T17:00:00" />
              <div className="venue">
                <b>Starlight Rooftop</b>
                MM Alam Road, Gulberg, Lahore
                <br /><a href="https://www.google.com/maps/search/?api=1&amp;query=MM+Alam+Road+Lahore" target="_blank" rel="noopener">Get Directions</a>
              </div>
              <BirthdayRsvp slug="trip-around-the-sun" defaultCount="2 Persons" />
              <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>
            </div>
            <div className="cover slide">
              <span className="star" style={{top: "8%", left: "12%", width: "3px", height: "3px"}}></span><span className="star" style={{top: "14%", left: "82%", width: "4px", height: "4px", animationDelay: ".4s"}}></span><span className="star" style={{top: "26%", left: "64%", width: "2.5px", height: "2.5px", animationDelay: ".9s"}}></span><span className="star" style={{top: "38%", left: "8%", width: "3px", height: "3px", animationDelay: "1.3s"}}></span><span className="star" style={{top: "52%", left: "90%", width: "3px", height: "3px", animationDelay: ".2s"}}></span><span className="star" style={{top: "64%", left: "16%", width: "2.5px", height: "2.5px", animationDelay: "1.7s"}}></span><span className="star" style={{top: "76%", left: "78%", width: "3.5px", height: "3.5px", animationDelay: ".7s"}}></span><span className="star" style={{top: "86%", left: "38%", width: "2.5px", height: "2.5px", animationDelay: "1.1s"}}></span><span className="star" style={{top: "20%", left: "36%", width: "2px", height: "2px", animationDelay: "1.9s"}}></span><span className="star" style={{top: "58%", left: "48%", width: "2px", height: "2px", animationDelay: ".5s"}}></span>
              <div className="cover-inner">
                <svg className="cover-art" width="170" height="130" viewBox="0 0 170 130" aria-hidden="true">
                  <defs><radialGradient id="planetG" cx="38%" cy="34%" r="80%"><stop offset="0%" stopColor="#8ea2e8"/><stop offset="55%" stopColor="#5a6fc0"/><stop offset="100%" stopColor="#37458a"/></radialGradient></defs>
                  <ellipse cx="85" cy="70" rx="72" ry="17" fill="none" stroke="#c9d4ea" strokeWidth="5" transform="rotate(-11 85 70)" opacity=".9"/>
                  <circle cx="85" cy="64" r="38" fill="url(#planetG)"/>
                  <ellipse cx="70" cy="52" rx="12" ry="7" fill="#ffffff" opacity=".18"/><ellipse cx="98" cy="76" rx="9" ry="5" fill="#000000" opacity=".12"/>
                  <ellipse cx="85" cy="70" rx="72" ry="17" fill="none" stroke="#8fa3d9" strokeWidth="2" transform="rotate(-11 85 70)" opacity=".5"/>
                </svg>
                <svg width="52" height="78" viewBox="0 0 60 90" aria-hidden="true" style={{marginTop: "2px"}}>
                  <path d="M30 3 C45 15 47 34 45 52 L15 52 C13 34 15 15 30 3 Z" fill="#e9edf6"/>
                  <circle cx="30" cy="27" r="7.5" fill="#29b6ff" stroke="#9fb2cc" strokeWidth="2.5"/>
                  <path d="M15 42 L4 62 L15 59 Z" fill="#ff5f6d"/><path d="M45 42 L56 62 L45 59 Z" fill="#ff5f6d"/>
                  <path d="M23 60 Q30 82 37 60 Q30 66 23 60 Z" fill="#ffb03a"/>
                </svg>
                <h3>Trip Around <em>the Sun</em></h3>
                <p>Our little astronaut turns 7 · Sat 10 April 2027</p>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Launch</span>
              </div>
              <button className="open-btn" type="button" aria-label="Open Ibrahim's space birthday invitation" onClick={() => setOpened(true)}></button>
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

function Bday4() {
  const [opened, setOpened] = useState(false);
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Birthday design 4, Gold Milestone 50th">
          <div className="design-label">
            <span className="tag">Best-seller · Adult Milestone</span>
            <h2>Gold Milestone</h2>
            <p>Best for: 40th, 50th, 60th birthdays · black &amp; gold foil elegance</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-gold opened" : "screen t-gold"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">Fifty &amp; Fabulous</p>
              <h3 className="inv-name">Ahmed</h3>
              <p className="inv-sub">Half a century of golden moments</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">Saturday, 23 January 2027</p>
                <p>7:00 PM · Black tie &amp; gold accents</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>An evening of fine dining, live classics and a toast to fifty remarkable years. Join us as we celebrate a milestone written in gold.</p>
              <p className="cd-title">The Golden Countdown</p>
              <BdayCountdown target="2027-01-23T19:00:00" />
              <div className="venue">
                <b>The Grand Orchid Ballroom</b>
                Pearl Continental Hotel, Lahore
                <br /><a href="https://www.google.com/maps/search/?api=1&amp;query=Pearl+Continental+Lahore" target="_blank" rel="noopener">Get Directions</a>
              </div>
              <BirthdayRsvp slug="gold-milestone" defaultCount="1 Person" />
              <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>
            </div>
            <div className="cover doors">
              <div className="bdoor left"></div><div className="bdoor right"></div>
              <span className="confetti" style={{top: "12%", left: "16%", background: "#d4af37", transform: "rotate(24deg)"}}></span>
              <span className="confetti" style={{top: "20%", right: "14%", background: "#f0d47a", transform: "rotate(-18deg)"}}></span>
              <span className="confetti" style={{top: "70%", left: "10%", background: "#b8912f", transform: "rotate(40deg)"}}></span>
              <span className="confetti" style={{top: "78%", right: "18%", background: "#d4af37", transform: "rotate(-30deg)"}}></span>
              <span className="confetti" style={{top: "34%", left: "6%", background: "#f7e08c", transform: "rotate(12deg)"}}></span>
              <span className="confetti" style={{top: "58%", right: "7%", background: "#f0d47a", transform: "rotate(55deg)"}}></span>
              <div className="cover-inner">
                <svg width="190" height="26" viewBox="0 0 190 26" aria-hidden="true"><g stroke="#d4af37" strokeWidth="1.6"><line x1="0" y1="13" x2="72" y2="13"/><line x1="118" y1="13" x2="190" y2="13"/></g><rect x="88" y="6" width="14" height="14" transform="rotate(45 95 13)" fill="none" stroke="#d4af37" strokeWidth="1.6"/></svg>
                <div className="fifty">50</div>
                <h3>Fifty &amp; Fabulous</h3>
                <p>Ahmed · Sat 23 January 2027</p>
                <svg width="190" height="26" viewBox="0 0 190 26" aria-hidden="true" style={{marginTop: "12px"}}><g stroke="#d4af37" strokeWidth="1.6"><line x1="0" y1="13" x2="72" y2="13"/><line x1="118" y1="13" x2="190" y2="13"/></g><rect x="88" y="6" width="14" height="14" transform="rotate(45 95 13)" fill="none" stroke="#d4af37" strokeWidth="1.6"/></svg>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              <button className="open-btn" type="button" aria-label="Open Ahmed's 50th birthday invitation" onClick={() => setOpened(true)}></button>
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

function Bday5() {
  const [opened, setOpened] = useState(false);
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Birthday design 5, Neon Disco 21st">
          <div className="design-label">
            <span className="tag">Most Popular · Young Adult</span>
            <h2>Neon Disco 21st</h2>
            <p>Best for: 18th &amp; 21st birthdays · neon pink, electric blue, retro glow</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-neon opened" : "screen t-neon"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">Finally Legal · Finally Twenty-One</p>
              <h3 className="inv-name">Maha</h3>
              <p className="inv-sub">Turns 21 — let's glow all night</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">Saturday, 15 May 2027</p>
                <p>8:00 PM till late · Dress: retro glam</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>Disco ball, neon lights and all the throwback hits. Mocktail bar, glow sticks at the door and a dance floor that doesn't quit.</p>
              <p className="cd-title">Countdown to the Party</p>
              <BdayCountdown target="2027-05-15T20:00:00" />
              <div className="venue">
                <b>Neon Nights Studio</b>
                Johar Town, Lahore
                <br /><a href="https://www.google.com/maps/search/?api=1&amp;query=Johar+Town+Lahore" target="_blank" rel="noopener">Get Directions</a>
              </div>
              <BirthdayRsvp slug="neon-disco-21st" defaultCount="1 Person" />
              <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>
            </div>
            <div className="cover fade">
              <div className="cover-inner">
                <svg className="cover-art" width="130" height="150" viewBox="0 0 130 150" aria-hidden="true">
                  <line x1="65" y1="0" x2="65" y2="26" stroke="#8f8fc7" strokeWidth="2"/>
                  <circle cx="65" cy="72" r="46" fill="#23234d"/>
                  <g fill="#3d3d78"><circle cx="65" cy="72" r="46" fill="none"/></g>
                  <g fill="#5656a8"><rect x="27" y="44" width="14" height="14" rx="3"/><rect x="58" y="30" width="14" height="14" rx="3"/><rect x="89" y="44" width="14" height="14" rx="3"/><rect x="42" y="66" width="14" height="14" rx="3"/><rect x="74" y="66" width="14" height="14" rx="3"/><rect x="27" y="88" width="14" height="14" rx="3"/><rect x="58" y="100" width="14" height="14" rx="3"/><rect x="89" y="88" width="14" height="14" rx="3"/></g>
                  <g fill="#29b6ff"><rect x="43" y="45" width="13" height="13" rx="3" opacity=".85"/><rect x="75" y="45" width="13" height="13" rx="3" opacity=".6"/><rect x="58" y="67" width="13" height="13" rx="3" opacity=".9"/><rect x="43" y="89" width="13" height="13" rx="3" opacity=".6"/><rect x="75" y="89" width="13" height="13" rx="3" opacity=".85"/></g>
                  <g fill="#ff2e9a"><rect x="28" y="66" width="13" height="13" rx="3" opacity=".8"/><rect x="90" y="66" width="13" height="13" rx="3" opacity=".8"/><rect x="58" y="46" width="13" height="13" rx="3" opacity=".55"/><rect x="59" y="88" width="13" height="13" rx="3" opacity=".55"/></g>
                  <ellipse cx="50" cy="52" rx="12" ry="7" fill="#ffffff" opacity=".28" transform="rotate(-24 50 52)"/>
                  <g fill="#ffd166"><path d="M14 118 l2.2 4.6 4.6 2.2 -4.6 2.2 -2.2 4.6 -2.2 -4.6 -4.6 -2.2 4.6 -2.2 Z"/><path d="M112 108 l1.8 3.8 3.8 1.8 -3.8 1.8 -1.8 3.8 -1.8 -3.8 -3.8 -1.8 3.8 -1.8 Z"/></g>
                </svg>
                <div className="twenty">TWENTY<br />ONE</div>
                <p>Maha turns 21 · Sat 15 May 2027</p>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              <button className="open-btn" type="button" aria-label="Open Maha's 21st birthday invitation" onClick={() => setOpened(true)}></button>
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

function Bday6() {
  const [opened, setOpened] = useState(false);
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Birthday design 6, Berry Sweet Sixteen">
          <div className="design-label">
            <span className="tag">Trending 2026 · Girls</span>
            <h2>Berry Sweet Sixteen</h2>
            <p>Best for: sweet sixteens &amp; girls' birthdays · strawberry red, leafy green, gingham</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-berry opened" : "screen t-berry"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">A Berry Sweet Celebration</p>
              <h3 className="inv-name">Ayesha</h3>
              <p className="inv-sub">is turning sixteen!</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">Saturday, 5 June 2027</p>
                <p>4:00 PM · Garden party</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>Strawberry lemonade, picnic blankets, flower crowns and a berry-topped cake in the garden. Sweet treats and sweeter memories.</p>
              <p className="cd-title">Counting the Sweet Days</p>
              <BdayCountdown target="2027-06-05T16:00:00" />
              <div className="venue">
                <b>Berry Blossom Café Garden</b>
                Civil Lines, Faisalabad
                <br /><a href="https://www.google.com/maps/search/?api=1&amp;query=Civil+Lines+Faisalabad" target="_blank" rel="noopener">Get Directions</a>
              </div>
              <BirthdayRsvp slug="berry-sweet-sixteen" defaultCount="2 Persons" />
              <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>
            </div>
            <div className="cover doors">
              <div className="bdoor left"></div><div className="bdoor right"></div>
              <div className="cover-inner">
                <svg className="cover-art" width="120" height="105" viewBox="0 0 120 105" aria-hidden="true">
                  <g>
                    <path d="M60 34 C40 18 14 26 16 50 C18 76 44 92 60 100 C76 92 102 76 104 50 C106 26 80 18 60 34 Z" fill="#e0445c"/>
                    <path d="M60 34 C40 18 14 26 16 50 C18 76 44 92 60 100" fill="#d93b4e"/>
                    <path d="M38 30 Q60 8 82 30 Q70 22 60 30 Q50 22 38 30 Z" fill="#4c8a3f"/>
                    <path d="M60 28 Q62 14 74 8" stroke="#4c8a3f" strokeWidth="4" fill="none" strokeLinecap="round"/>
                    <g fill="#ffd9de"><ellipse cx="42" cy="52" rx="2.4" ry="3.4"/><ellipse cx="60" cy="46" rx="2.4" ry="3.4"/><ellipse cx="78" cy="52" rx="2.4" ry="3.4"/><ellipse cx="50" cy="68" rx="2.4" ry="3.4"/><ellipse cx="70" cy="68" rx="2.4" ry="3.4"/><ellipse cx="60" cy="82" rx="2.4" ry="3.4"/></g>
                  </g>
                </svg>
                <h3>Berry Sweet<br />Sixteen</h3>
                <p>Ayesha · Sat 5 June 2027</p>
                <svg width="130" height="20" viewBox="0 0 130 20" aria-hidden="true" style={{marginTop: "10px"}}>
                  <g><circle cx="18" cy="10" r="4" fill="#f6c6cd"/><circle cx="14" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="22" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="14" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="22" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="18" cy="10" r="2.2" fill="#e8a13c"/>
                  <circle cx="65" cy="10" r="4" fill="#f6c6cd"/><circle cx="61" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="69" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="61" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="69" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="65" cy="10" r="2.2" fill="#e8a13c"/>
                  <circle cx="112" cy="10" r="4" fill="#f6c6cd"/><circle cx="108" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="116" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="108" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="116" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="112" cy="10" r="2.2" fill="#e8a13c"/></g>
                </svg>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              <button className="open-btn" type="button" aria-label="Open Ayesha's berry sweet sixteen invitation" onClick={() => setOpened(true)}></button>
            </div>
            <div className="notch"></div>
          </div></div>
        </section>
  );
}

export default function Home() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href={FONTS_HREF} rel="stylesheet" />

    <div className="wrap">
      <header className="page-head">
        <p className="kicker">Reference Recreations</p>
        <h1>Wedding Invitation Designs</h1>
        <p>Fourteen designs in total — eight wedding recreations from the reference videos, from the emerald Sheesh Mahal doors and the cream Royal Mughal curtains to the black-and-gold Siyah-o-Zar palace and the midnight-blue Motia Raat, plus six birthday invitations below — kept here as inspiration for the designs we create next. Tap each card to open it, just like a guest would.</p>
        <div className="head-rule"><span>✦</span></div>
      </header>
      <StandaloneLinks />
      <div className="designs">
        <Design1 />
        <Design2 />
        <Design3 />
        <Design4 />
        <Design5 />
        <Design6 />
        <Design7 />
        <Design8 />


      </div>

      <header className="section-head">
        <p className="kicker">More Celebrations</p>
        <h2>Birthday Invitations</h2>
        <p>Six birthday designs in the same interactive format — tap a cover to open it, watch the live countdown, and try the RSVP form. Names, ages and dates are sample content.</p>
        <div className="head-rule"><span>✦</span></div>
      </header>

      <div className="designs bday">
        <Bday1 />
        <Bday2 />
        <Bday3 />
        <Bday4 />
        <Bday5 />
        <Bday6 />


      </div>
    </div>
    </>
  );
}
