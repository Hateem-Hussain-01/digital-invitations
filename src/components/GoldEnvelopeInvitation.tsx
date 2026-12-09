"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { eventDateLabel, eventTimeLabel, initials, resolveData, type DesignProps } from "@/data/invite-types";
import { BrandingFooter, DemoCta, postRsvp } from "./shared";
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  TouchEvent as ReactTouchEvent,
} from "react";

const TOTAL_SCENES = 8;
const LAST_SCENE = TOTAL_SCENES - 1;

type Petal = {
  left: string;
  duration: string;
  delay: string;
  scale: number;
};


/**
 * Simple RSVP form shown ONLY in live mode, at the end of a live
 * Gold Envelope invitation (the demo artifact has no RSVP form).
 * Reuses the shared postRsvp helper: name + attendance + guest count.
 */
function GoldLiveRsvp({ slug }: { slug: string }) {
  const [name, setName] = useState("");
  const [attend, setAttend] = useState("yes");
  const [count, setCount] = useState("1");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [guestCount, setGuestCount] = useState(0);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const attendance = attend as "yes" | "no" | "maybe";
    const countNum = attendance === "no" ? 0 : parseInt(count, 10) || 1;
    setSending(true);
    setError("");
    const result = await postRsvp({
      invitation_slug: slug,
      guest_name: name.trim(),
      attendance,
      guest_count: countNum,
    });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setGuestCount(countNum);
    setDone(true);
  }

  const box: CSSProperties = {
    margin: "18px 0",
    padding: "18px 16px",
    background: "#fbf1d7",
    border: "1px solid #c9a227",
    borderRadius: 12,
    textAlign: "left",
  };
  const label: CSSProperties = {
    display: "block",
    fontSize: 14,
    fontWeight: 600,
    margin: "0 0 4px",
    color: "#4a2c14",
  };
  const input: CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    marginBottom: 12,
    border: "1px solid #c9a227",
    borderRadius: 8,
    fontSize: 15,
    background: "#fffdf4",
    color: "#4a2c14",
  };

  if (done) {
    return (
      <div style={box}>
        <p style={{ margin: "0 0 6px", fontWeight: 700, color: "#4a2c14" }}>
          Thank You for Your Response!
        </p>
        <p style={{ margin: 0, fontSize: 15, color: "#4a2c14" }}>
          Thank you, {name.trim()}! Your response has been received. We look
          forward to celebrating with you.
          {guestCount > 0 ? ` Attending guests: ${guestCount}.` : ""}
        </p>
      </div>
    );
  }

  return (
    <div style={box}>
      <h3 style={{ margin: "0 0 4px", fontSize: 20, color: "#4a2c14" }}>RSVP</h3>
      <p style={{ margin: "0 0 14px", fontSize: 14, color: "#6d4c2a" }}>
        We would love to know if you can join us.
      </p>
      <form onSubmit={submit}>
        <label style={label} htmlFor="gold-rsvp-name">What is your name?</label>
        <input
          style={input}
          id="gold-rsvp-name"
          type="text"
          required
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label style={label} htmlFor="gold-rsvp-attend">Will you be attending?</label>
        <select
          style={input}
          id="gold-rsvp-attend"
          value={attend}
          onChange={(e) => setAttend(e.target.value)}
        >
          <option value="yes">Yes, I&apos;ll be there</option>
          <option value="no">Sorry, I can&apos;t attend</option>
          <option value="maybe">Maybe</option>
        </select>
        <label style={label} htmlFor="gold-rsvp-count">How many people will be attending?</label>
        <select
          style={input}
          id="gold-rsvp-count"
          value={count}
          onChange={(e) => setCount(e.target.value)}
        >
          <option value="1">1 Person</option>
          <option value="2">2 Persons</option>
          <option value="3">3 Persons</option>
          <option value="4">4 Persons</option>
          <option value="5">5 Persons</option>
          <option value="6">6 Persons</option>
        </select>
        {error && (
          <p role="alert" style={{ color: "#c0392b", fontSize: 14, margin: "0 0 8px" }}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          style={{
            width: "100%",
            padding: "12px",
            border: "none",
            borderRadius: 999,
            background: "#a31621",
            color: "#fdf6e0",
            fontWeight: 700,
            fontSize: 15,
            cursor: "pointer",
          }}
        >
          {sending ? "Sending…" : "Send RSVP"}
        </button>
      </form>
    </div>
  );
}

export function GoldEnvelopeInvitation({ data, mode, rsvpSlug }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;
  const [current, setCurrent] = useState(0);
  const [shown, setShown] = useState<Set<number>>(() => new Set([0]));
  const [opening, setOpening] = useState(false);
  const [backSlide, setBackSlide] = useState<number | null>(null);
  const [petals, setPetals] = useState<Petal[]>([]);

  const currentRef = useRef(0);
  const animatingRef = useRef(false);
  const openedRef = useRef(false);
  const pendingRef = useRef<number | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const sceneRefs = useRef<Array<HTMLElement | null>>([]);
  const goToRef = useRef<(i: number) => void>(() => {});

  const goTo = useCallback((i: number) => {
    const cur = currentRef.current;
    if (i === cur || i < 0 || i >= TOTAL_SCENES || animatingRef.current) return;
    if (cur === 0 && !openedRef.current) {
      pendingRef.current = i;
      startOpening();
      return;
    }
    const dir = i > cur ? 1 : -1;
    animatingRef.current = true;
    if (dir < 0) setBackSlide(i);
    setShown((prev) => new Set(prev).add(i));
    currentRef.current = i;
    setCurrent(i);
    window.setTimeout(() => {
      animatingRef.current = false;
      setShown((prev) => {
        const next = new Set(prev);
        next.delete(cur);
        return next;
      });
    }, 680);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startOpening = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    setOpening(true);
    window.setTimeout(() => {
      const target = pendingRef.current !== null ? pendingRef.current : 1;
      pendingRef.current = null;
      goToRef.current(target);
    }, 1750);
  }, []);

  useEffect(() => {
    goToRef.current = goTo;
  }, [goTo]);

  const handleReplay = () => {
    goTo(0);
    window.setTimeout(() => {
      openedRef.current = false;
      setOpening(false);
    }, 700);
  };

  const handleEnvBodyClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    startOpening();
  };

  const handleNext = () => {
    if (currentRef.current === 0 && !openedRef.current) {
      startOpening();
      return;
    }
    goTo(currentRef.current + 1);
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchRef.current;
    if (!start || currentRef.current === 0) {
      touchRef.current = null;
      return;
    }
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goTo(currentRef.current + (dx < 0 ? 1 : -1));
    }
    touchRef.current = null;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (currentRef.current === 0) return;
      if (e.key === "ArrowRight") goTo(currentRef.current + 1);
      if (e.key === "ArrowLeft") goTo(currentRef.current - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goTo]);

  useEffect(() => {
    setPetals(
      Array.from({ length: 9 }, () => ({
        left: `${4 + Math.random() * 92}%`,
        duration: `${7 + Math.random() * 7}s`,
        delay: `${Math.random() * 9}s`,
        scale: 0.6 + Math.random() * 0.8,
      })),
    );
  }, []);

  useEffect(() => {
    if (backSlide === null) return;
    const el = sceneRefs.current[backSlide];
    if (el) void el.offsetWidth;
    const raf = requestAnimationFrame(() => setBackSlide(null));
    return () => cancelAnimationFrame(raf);
  }, [backSlide]);

  const sceneClass = (i: number, base: string) =>
    `${base}${shown.has(i) ? " shown" : ""}${current === i ? " active" : ""}${
      i === 0 && opening ? " opening" : ""
    }`;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />
      <div
        className="stage"
        id="stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {petals.map((p, i) => (
          <span
            key={i}
            className="petal"
            style={{
              left: p.left,
              animationDuration: p.duration,
              animationDelay: p.delay,
              transform: `scale(${p.scale})`,
            }}
          />
        ))}

      <section ref={(el) => {
        sceneRefs.current[0] = el;
      }} className={sceneClass(0, "scene env-scene")} aria-label="Envelope cover">

    <div className={opening ? "env-body opening" : "env-body"} id="envBody" onClick={handleEnvBodyClick}>
      <svg className="env-floral" viewBox="0 0 340 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <g id="roseB">
            <g fill="#8e1420">
              <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5"/>
              <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(72)"/>
              <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(144)"/>
              <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(216)"/>
              <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(288)"/>
            </g>
            <circle r="8" fill="#a31621"/>
            <path d="M-5.5 -2 a6 6 0 0 1 11 0 a5 5 0 0 1 -3.4 4.6 a4 4 0 0 1 -6 -.8 a3.6 3.6 0 0 1 1.8 -3.8Z" fill="#c22b3a"/>
            <circle r="2.6" fill="#7b1e2b"/><path d="M-2.8 .3 a2.8 2.8 0 0 1 5.6 0" stroke="#e58a97" strokeWidth="1.2" fill="none"/>
          </g>
          <path id="gleaf" d="M0 0 Q8 -7 17 0 Q8 7 0 0Z" fill="#c9a227"/>
          <path id="lleaf" d="M0 0 Q8 -7 17 0 Q8 7 0 0Z" fill="#7a8c4f"/>
          <path id="dleafB" d="M0 0 Q9 -8 19 0 Q9 8 0 0Z" fill="#6e3b2a"/>
          <g id="budB">
            <path d="M0 7 C-5.5 1 -4.5 -7 0 -11 C4.5 -7 5.5 1 0 7Z" fill="#d4697e"/>
            <path d="M0 7 C-1 3 -4 0 -8 1 C-5 5 -2 7 0 7Z" fill="#7a8c4f"/>
            <path d="M0 7 C1 3 4 0 8 1 C5 5 2 7 0 7Z" fill="#5f6f3f"/>
          </g>
          <g id="bloomB">
            <g fill="#fff6da"><circle cx="0" cy="-4.2" r="3.8"/><circle cx="4" cy="-1.3" r="3.8"/><circle cx="2.5" cy="3.4" r="3.8"/><circle cx="-2.5" cy="3.4" r="3.8"/><circle cx="-4" cy="-1.3" r="3.8"/></g>
            <circle r="1.9" fill="#c9a227"/>
          </g>
          
          <g id="sprayL">
            <path d="M30 640 C16 550 42 480 24 394 C12 316 36 240 22 152 C16 106 28 54 20 6" stroke="#6e3b2a" strokeWidth="2.2" fill="none"/>
            <path d="M29 566 C44 528 40 492 53 452" stroke="#6e3b2a" strokeWidth="1.5" fill="none"/>
            <path d="M25 306 C40 274 38 244 51 214" stroke="#6e3b2a" strokeWidth="1.5" fill="none"/>
            <path d="M24 428 C12 400 14 372 8 344" stroke="#6e3b2a" strokeWidth="1.4" fill="none"/>
            <use href="#gleaf" transform="translate(18 584) rotate(-32)"/>
            <use href="#lleaf" transform="translate(42 542) scale(-1 1) rotate(-26)"/>
            <use href="#dleafB" transform="translate(14 470) rotate(-44)"/>
            <use href="#gleaf" transform="translate(40 414) rotate(28)"/>
            <use href="#lleaf" transform="translate(15 356) rotate(-26)"/>
            <use href="#dleafB" transform="translate(40 298) rotate(38)"/>
            <use href="#gleaf" transform="translate(16 244) rotate(-40)"/>
            <use href="#lleaf" transform="translate(42 184) rotate(20)"/>
            <use href="#dleafB" transform="translate(15 126) rotate(-30)"/>
            <use href="#gleaf" transform="translate(38 72) rotate(34)"/>
            <use href="#lleaf" transform="translate(20 34) rotate(-14)"/>
            <use href="#gleaf" transform="translate(46 486) rotate(58)"/>
            <use href="#dleafB" transform="translate(48 330) rotate(64)"/>
            <use href="#lleaf" transform="translate(44 150) rotate(52)"/>
            <use href="#roseB" transform="translate(30 602) scale(1.75)"/>
            <use href="#roseB" transform="translate(54 548) scale(1.0)"/>
            <use href="#roseB" transform="translate(22 500) scale(1.2)"/>
            <use href="#roseB" transform="translate(50 446) scale(.9)"/>
            <use href="#roseB" transform="translate(24 394) scale(1.1)"/>
            <use href="#roseB" transform="translate(48 340) scale(.85)"/>
            <use href="#roseB" transform="translate(25 286) scale(1.05)"/>
            <use href="#roseB" transform="translate(47 228) scale(.85)"/>
            <use href="#roseB" transform="translate(26 172) scale(1.0)"/>
            <use href="#roseB" transform="translate(45 116) scale(.8)"/>
            <use href="#roseB" transform="translate(27 62) scale(.95)"/>
            <use href="#roseB" transform="translate(48 22) scale(.68)"/>
            <use href="#roseB" transform="translate(56 472) scale(.55)"/>
            <use href="#roseB" transform="translate(13 420) scale(.55)"/>
            <use href="#roseB" transform="translate(57 262) scale(.55)"/>
            <use href="#roseB" transform="translate(14 88) scale(.55)"/>
            <use href="#budB" transform="translate(57 516)"/>
            <use href="#budB" transform="translate(12 452)"/>
            <use href="#budB" transform="translate(58 368)"/>
            <use href="#budB" transform="translate(13 318)"/>
            <use href="#budB" transform="translate(56 196)"/>
            <use href="#budB" transform="translate(13 140)"/>
            <use href="#bloomB" transform="translate(52 578)"/>
            <use href="#bloomB" transform="translate(15 474)"/>
            <use href="#bloomB" transform="translate(55 306)"/>
            <use href="#bloomB" transform="translate(16 206)"/>
            <use href="#bloomB" transform="translate(51 148)"/>
            <g fill="#c9a227"><circle cx="59" cy="492" r="2.6"/><circle cx="11" cy="382" r="2.6"/><circle cx="58" cy="238" r="2.6"/><circle cx="12" cy="160" r="2.6"/><circle cx="44" cy="44" r="2.6"/><circle cx="58" cy="600" r="2.6"/></g>
          </g>
        </defs>
        <use href="#sprayL"/>
        <use href="#sprayL" transform="translate(340 0) scale(-1 1)"/>
        
        <g>
          <path d="M56 624 Q170 596 284 624" stroke="#6e3b2a" strokeWidth="1.8" fill="none"/>
          <path d="M96 632 Q170 612 244 632" stroke="#6e3b2a" strokeWidth="1.3" fill="none"/>
          <use href="#gleaf" transform="translate(104 614) rotate(140)"/>
          <use href="#gleaf" transform="translate(236 614) scale(-1 1) rotate(140)"/>
          <use href="#lleaf" transform="translate(146 622) rotate(160)"/>
          <use href="#lleaf" transform="translate(194 622) scale(-1 1) rotate(160)"/>
          <use href="#roseB" transform="translate(88 610) scale(.95)"/>
          <use href="#roseB" transform="translate(252 610) scale(.95)"/>
          <use href="#roseB" transform="translate(170 614) scale(.9)"/>
          <use href="#roseB" transform="translate(128 626) scale(.6)"/>
          <use href="#roseB" transform="translate(212 626) scale(.6)"/>
          <use href="#bloomB" transform="translate(108 598)"/>
          <use href="#bloomB" transform="translate(232 598)"/>
          <use href="#budB" transform="translate(149 604) rotate(-14)"/>
          <use href="#budB" transform="translate(191 604) rotate(14)"/>
          <g fill="#c9a227"><circle cx="170" cy="632" r="2.6"/><circle cx="120" cy="606" r="2.4"/><circle cx="220" cy="606" r="2.4"/></g>
        </g>
      </svg>
      <div className="env-letter">
        <svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <g id="roseL">
              <g fill="#8e1420">
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(72)"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(144)"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(216)"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(288)"/>
              </g>
              <circle r="8" fill="#a31621"/>
              <path d="M-5.5 -2 a6 6 0 0 1 11 0 a5 5 0 0 1 -3.4 4.6 a4 4 0 0 1 -6 -.8 a3.6 3.6 0 0 1 1.8 -3.8Z" fill="#c22b3a"/>
              <circle r="2.6" fill="#7b1e2b"/>
            </g>
            <path id="gleafL" d="M0 0 Q8 -7 17 0 Q8 7 0 0Z" fill="#c9a227"/>
          </defs>
          <path d="M6 294 C14 250 8 226 20 196 M274 294 C266 250 272 226 260 196" stroke="#7a8c4f" strokeWidth="1.7" fill="none"/>
          <use href="#roseL" transform="translate(24 272) scale(1.25)"/>
          <use href="#roseL" transform="translate(256 272) scale(1.25)"/>
          <use href="#roseL" transform="translate(46 240) scale(.8)"/>
          <use href="#roseL" transform="translate(234 240) scale(.8)"/>
          <use href="#roseL" transform="translate(18 210) scale(.6)"/>
          <use href="#roseL" transform="translate(262 210) scale(.6)"/>
          <use href="#gleafL" transform="translate(30 246) rotate(-32)"/><use href="#gleafL" transform="translate(250 246) scale(-1 1) rotate(-32)"/>
          <circle cx="58" cy="282" r="4.6" fill="#e8a2ac"/><circle cx="222" cy="282" r="4.6" fill="#e8a2ac"/>
        </svg>
        <div className="env-text">
          <h1>Wedding Invitation</h1>
          <div className="env-divider">❦</div>
          <p className="tap-open">Tap to Open</p>
        </div>
      </div>
      <div className="env-flap">
        <svg viewBox="0 0 340 370" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#faf0d0"/><stop offset="1" stopColor="#f1daa6"/>
            </linearGradient>
            <path id="flapShape" d="M0 0 V124 q2 39 34 40 q2 38 34 36 q4 36 34 28 q7 34 34 22 q12 30 34 10 q22 20 34 -10 q27 12 34 -22 q30 8 34 -28 q32 2 34 -36 q32 -1 34 -40 V0 Z"/>
            <clipPath id="flapClip2"><path d="M0 0 V124 q2 39 34 40 q2 38 34 36 q4 36 34 28 q7 34 34 22 q12 30 34 10 q22 20 34 -10 q27 12 34 -22 q30 8 34 -28 q32 2 34 -36 q32 -1 34 -40 V0 Z"/></clipPath>
            <g id="roseF">
              <g fill="#8e1420">
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(72)"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(144)"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(216)"/>
                <ellipse cx="0" cy="-5.5" rx="5.2" ry="8.5" transform="rotate(288)"/>
              </g>
              <circle r="8" fill="#a31621"/>
              <path d="M-5.5 -2 a6 6 0 0 1 11 0 a5 5 0 0 1 -3.4 4.6 a4 4 0 0 1 -6 -.8 a3.6 3.6 0 0 1 1.8 -3.8Z" fill="#c22b3a"/>
              <circle r="2.6" fill="#7b1e2b"/><path d="M-2.8 .3 a2.8 2.8 0 0 1 5.6 0" stroke="#e58a97" strokeWidth="1.2" fill="none"/>
            </g>
            <path id="gleafF" d="M0 0 Q8 -7 17 0 Q8 7 0 0Z" fill="#c9a227"/>
            <path id="lleafF" d="M0 0 Q8 -7 17 0 Q8 7 0 0Z" fill="#7a8c4f"/>
            <path id="dleafF" d="M0 0 Q9 -8 19 0 Q9 8 0 0Z" fill="#6e3b2a"/>
            <g id="budF">
              <path d="M0 7 C-5.5 1 -4.5 -7 0 -11 C4.5 -7 5.5 1 0 7Z" fill="#d4697e"/>
              <path d="M0 7 C-1 3 -4 0 -8 1 C-5 5 -2 7 0 7Z" fill="#7a8c4f"/>
              <path d="M0 7 C1 3 4 0 8 1 C5 5 2 7 0 7Z" fill="#5f6f3f"/>
            </g>
            <g id="bloomF">
              <g fill="#fff6da"><circle cx="0" cy="-4.2" r="3.8"/><circle cx="4" cy="-1.3" r="3.8"/><circle cx="2.5" cy="3.4" r="3.8"/><circle cx="-2.5" cy="3.4" r="3.8"/><circle cx="-4" cy="-1.3" r="3.8"/></g>
              <circle r="1.9" fill="#c9a227"/>
            </g>
          </defs>
          <use href="#flapShape" fill="url(#flapGrad)"/>
          <g clipPath="url(#flapClip2)">
            
            <path d="M170 275 C150 190 108 114 52 62 M170 275 C190 190 232 114 288 62 M170 275 C168 190 170 114 170 36 M170 275 C132 208 92 166 34 140 M170 275 C208 208 248 166 306 140" stroke="#6e3b2a" strokeWidth="1.8" fill="none"/>
            <use href="#gleafF" transform="translate(146 36) rotate(24)"/>
            <use href="#gleafF" transform="translate(196 36) scale(-1 1) rotate(24)"/>
            <use href="#lleafF" transform="translate(80 110) rotate(44)"/>
            <use href="#lleafF" transform="translate(260 110) scale(-1 1) rotate(44)"/>
            <use href="#dleafF" transform="translate(128 178) rotate(66)"/>
            <use href="#dleafF" transform="translate(212 178) scale(-1 1) rotate(66)"/>
            <use href="#gleafF" transform="translate(158 244) rotate(96)"/>
            <use href="#gleafF" transform="translate(182 244) scale(-1 1) rotate(96)"/>
            <use href="#lleafF" transform="translate(44 168) rotate(70)"/>
            <use href="#lleafF" transform="translate(296 168) scale(-1 1) rotate(70)"/>
            <use href="#dleafF" transform="translate(100 214) rotate(80)"/>
            <use href="#dleafF" transform="translate(240 214) scale(-1 1) rotate(80)"/>
            <use href="#gleafF" transform="translate(96 158) rotate(10)"/>
            <use href="#gleafF" transform="translate(244 158) scale(-1 1) rotate(10)"/>
            <use href="#roseF" transform="translate(170 64) scale(1.3)"/>
            <use href="#roseF" transform="translate(170 24) scale(.85)"/>
            <use href="#roseF" transform="translate(138 22) scale(.6)"/>
            <use href="#roseF" transform="translate(202 22) scale(.6)"/>
            <use href="#roseF" transform="translate(152 88) scale(.55)"/>
            <use href="#roseF" transform="translate(188 88) scale(.55)"/>
            <use href="#roseF" transform="translate(86 96) scale(.6)"/>
            <use href="#roseF" transform="translate(254 96) scale(.6)"/>
            <use href="#roseF" transform="translate(118 50) scale(.95)"/>
            <use href="#roseF" transform="translate(222 50) scale(.95)"/>
            <use href="#roseF" transform="translate(64 72) scale(1.1)"/>
            <use href="#roseF" transform="translate(276 72) scale(1.1)"/>
            <use href="#roseF" transform="translate(30 146) scale(.85)"/>
            <use href="#roseF" transform="translate(310 146) scale(.85)"/>
            <use href="#roseF" transform="translate(94 128) scale(.8)"/>
            <use href="#roseF" transform="translate(246 128) scale(.8)"/>
            <use href="#roseF" transform="translate(140 134) scale(.85)"/>
            <use href="#roseF" transform="translate(200 134) scale(.85)"/>
            <use href="#roseF" transform="translate(170 174) scale(1.0)"/>
            <use href="#roseF" transform="translate(108 188) scale(.62)"/>
            <use href="#roseF" transform="translate(232 188) scale(.62)"/>
            <use href="#roseF" transform="translate(170 220) scale(.72)"/>
            <use href="#roseF" transform="translate(138 208) scale(.5)"/>
            <use href="#roseF" transform="translate(202 208) scale(.5)"/>
            <use href="#roseF" transform="translate(52 198) scale(.55)"/>
            <use href="#roseF" transform="translate(288 198) scale(.55)"/>
            <use href="#budF" transform="translate(84 174) rotate(-12)"/>
            <use href="#budF" transform="translate(256 174) rotate(12)"/>
            <use href="#budF" transform="translate(156 100) rotate(-8)"/>
            <use href="#budF" transform="translate(184 100) rotate(8)"/>
            <use href="#bloomF" transform="translate(102 84)"/>
            <use href="#bloomF" transform="translate(238 84)"/>
            <use href="#bloomF" transform="translate(170 118)"/>
            <g fill="#c9a227"><circle cx="120" cy="232" r="2.4"/><circle cx="220" cy="232" r="2.4"/><circle cx="70" cy="228" r="2.4"/><circle cx="270" cy="228" r="2.4"/></g>
          </g>
          
          <use href="#flapShape" fill="none" stroke="#b98a1e" strokeWidth="2.6"/>
          <use href="#flapShape" fill="none" stroke="#c9a227" strokeWidth="1.5" opacity=".85" transform="translate(170 0) scale(.93 .9) translate(-170 0)"/>
          
          <g fill="#fdf6e0" stroke="#b98a1e" strokeWidth="1.2">
            <circle cx="10" cy="141" r="3"/><circle cx="44" cy="181" r="3"/><circle cx="79" cy="214" r="3"/>
            <circle cx="114" cy="239" r="3"/><circle cx="150" cy="256" r="3"/><circle cx="170" cy="246" r="3"/>
            <circle cx="190" cy="256" r="3"/><circle cx="226" cy="239" r="3"/><circle cx="261" cy="214" r="3"/>
            <circle cx="296" cy="181" r="3"/><circle cx="330" cy="141" r="3"/>
          </g>
          <g fill="#c9a227">
            <circle cx="34" cy="156" r="1.6"/><circle cx="68" cy="192" r="1.6"/><circle cx="102" cy="220" r="1.6"/>
            <circle cx="136" cy="242" r="1.6"/><circle cx="204" cy="242" r="1.6"/><circle cx="238" cy="220" r="1.6"/>
            <circle cx="272" cy="192" r="1.6"/><circle cx="306" cy="156" r="1.6"/>
          </g>
        </svg>
      </div>
      <div className="masha" aria-hidden="true">MashaAllah</div>
      <button className="seal" id="sealBtn" onClick={startOpening} aria-label="Open the invitation">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 3 C66 0 84 8 91 22 C99 37 97 55 93 68 C88 84 72 96 54 97 C36 98 17 90 9 74 C1 58 3 38 10 24 C18 9 34 5 50 3Z" fill="#8e1420"/>
          <circle cx="50" cy="50" r="37" fill="#a31621" stroke="#e8c96a" strokeWidth="1.6"/>
          <circle cx="50" cy="50" r="31" fill="none" stroke="#e8c96a" strokeWidth=".8" strokeDasharray="3 3"/>
          <g fill="#e8c96a">
            <path d="M50 26 C55 34 55 42 50 48 C45 42 45 34 50 26Z"/>
            <path d="M31 40 C39 42 44 47 45 54 C37 54 32 48 31 40Z"/>
            <path d="M69 40 C61 42 56 47 55 54 C63 54 68 48 69 40Z"/>
            <path d="M38 62 C45 58 55 58 62 62 C55 68 45 68 38 62Z"/>
          </g>
          <text x="50" y="82" textAnchor="middle" fontSize="9.5" fill="#e8c96a" fontFamily="Cormorant Garamond,serif" letterSpacing="2">{initials(n0, n1)}</text>
        </svg>
      </button>
    </div>
    <button className="env-open-btn" id="envOpenBtn" onClick={startOpening}>✦ &nbsp;Tap to Open&nbsp; ✦</button>
      </section>

      <section ref={(el) => {
        sceneRefs.current[1] = el;
      }} className={sceneClass(1, "scene palace-scene")} aria-label={`${n0} and ${n1}`}>

    <svg className="arch-top" viewBox="0 0 430 330" aria-hidden="true">
      
      <rect x="8" y="8" width="414" height="322" rx="14" fill="#f3dfae"/>
      <g stroke="#9a7414" fill="#fbf1d7">
        <path d="M60 322 V150 a26 40 0 0 1 52 0 V322 Z"/>
        <path d="M318 322 V150 a26 40 0 0 1 52 0 V322 Z"/>
        <path d="M128 322 V108 a87 96 0 0 1 174 0 V322 Z" fill="#fdf6e0"/>
      </g>
      <g fill="#c9a227">
        <path d="M86 96 a14 18 0 0 1 28 0 l-4 10 h-20 Z"/><circle cx="100" cy="76" r="5"/>
        <path d="M316 96 a14 18 0 0 1 28 0 l-4 10 h-20 Z"/><circle cx="330" cy="76" r="5"/>
        <path d="M192 26 a23 28 0 0 1 46 0 l-6 14 h-34 Z"/><circle cx="215" cy="0" r="0"/>
      </g>
      
      <g className="glow">
        <line x1="150" y1="60" x2="150" y2="86" stroke="#9a7414" strokeWidth="2"/>
        <path d="M140 86 h20 l4 14 -5 20 h-18 l-5 -20 Z" fill="#e8a020"/>
        <line x1="280" y1="60" x2="280" y2="86" stroke="#9a7414" strokeWidth="2"/>
        <path d="M270 86 h20 l4 14 -5 20 h-18 l-5 -20 Z" fill="#e8a020"/>
        <line x1="215" y1="44" x2="215" y2="74" stroke="#9a7414" strokeWidth="2"/>
        <path d="M203 74 h24 l5 16 -6 24 h-22 l-6 -24 Z" fill="#f0b233"/>
      </g>
      
      <path d="M60 120 Q215 190 370 120" fill="none" stroke="#a31621" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
      <path d="M70 148 Q215 208 360 148" fill="none" stroke="#e8a2ac" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
      
      <path d="M150 322 L196 252 H234 L280 322 Z" fill="#a31621"/>
      <path d="M168 322 L205 262 H225 L262 322 Z" fill="#c22b3a"/>
      
      <g>
        
        <circle cx="188" cy="168" r="11" fill="#eec39a"/>
        <path d="M172 158 a16 10 0 0 1 32 0 l3 6 h-38 Z" fill="#f3e3bd" stroke="#c9a227" strokeWidth="1.4"/>
        <circle cx="188" cy="152" r="3.4" fill="#a31621"/>
        <path d="M172 180 q16 -8 32 0 l5 62 h-42 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.6"/>
        <path d="M188 176 l0 62" stroke="#c9a227" strokeWidth="2"/>
        <path d="M174 184 q-14 26 -8 48" stroke="#7b1e2b" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <circle cx="188" cy="192" r="2.2" fill="#c9a227"/><circle cx="188" cy="204" r="2.2" fill="#c9a227"/><circle cx="188" cy="216" r="2.2" fill="#c9a227"/>
        
        <circle cx="240" cy="170" r="10.5" fill="#eec39a"/>
        <path d="M226 166 a14 12 0 0 1 28 0 l2 10 h-32 Z" fill="#7b1e2b"/>
        <circle cx="240" cy="158" r="3" fill="#e8c96a"/>
        <path d="M228 182 q12 -7 24 0 l14 60 h-52 Z" fill="#a31621"/>
        <path d="M228 182 q12 -7 24 0 l5 24 h-34 Z" fill="#c22b3a"/>
        <g fill="#e8c96a"><circle cx="234" cy="216" r="2"/><circle cx="246" cy="222" r="2"/><circle cx="240" cy="232" r="2"/><circle cx="228" cy="228" r="2"/><circle cx="252" cy="212" r="2"/></g>
        <path d="M252 178 q16 20 12 44" stroke="#e8a2ac" strokeWidth="4" fill="none" opacity=".8"/>
      </g>
      
      <g>
        <circle cx="52" cy="300" r="11" fill="#a31621"/><circle cx="70" cy="312" r="8" fill="#fff6da"/><circle cx="38" cy="314" r="7" fill="#e8a2ac"/>
        <circle cx="378" cy="300" r="11" fill="#a31621"/><circle cx="360" cy="312" r="8" fill="#fff6da"/><circle cx="392" cy="314" r="7" fill="#e8a2ac"/>
        <circle cx="120" cy="318" r="7" fill="#c22b3a"/><circle cx="310" cy="318" r="7" fill="#c22b3a"/>
      </g>
    </svg>
    <div className="plaque shimmer rise">
      <div>❦</div>
      <h2>{n0} &amp; {n1}</h2>
      <p>We are getting married</p>
    </div>
    <p className="serif rise">
      With the blessings of our families, we invite you to share in our joy.
    </p>
      </section>

      <section ref={(el) => {
        sceneRefs.current[2] = el;
      }} className={sceneClass(2, "scene event-scene")} aria-label={ev[0].name}>

    <div className="arch-wrap">
      <div className="arch-card shimmer">
        <div className="rise">✦ ❦ ✦</div>
        <h2 className="rise">{ev[0].name}</h2>
        <div className="detail-lines">
          <div className="dline rise"><span className="ic">▦</span><span><small>Date</small>{eventDateLabel(ev[0])}</span></div>
          <div className="dline rise"><span className="ic">◷</span><span><small>Time</small>{eventTimeLabel(ev[0])}</span></div>
          <div className="dline rise"><span className="ic">⌖</span><span><small>{ev[0].venueLabel ?? "Venue"}</small>{ev[0].venue}</span></div>
        </div>
        <a className="loc-btn rise" href={ev[0].mapUrl} target="_blank" rel="noopener">⌖ {ev[0].mapLabel ?? "Location"}</a>
      </div>
    </div>
    <div className="scene-art rise"><div className="mid-decor" aria-hidden="true"><svg viewBox="0 0 400 92">
<path d="M6 6 Q200 52 394 6" fill="none" stroke="#a31621" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<path d="M20 26 Q200 68 380 26" fill="none" stroke="#e07b1f" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<g className="glow">
<line x1="70" y1="14" x2="70" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M60 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="330" y1="14" x2="330" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M320 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="200" y1="30" x2="200" y2="48" stroke="#9a7414" strokeWidth="2"/><path d="M189 48 h22 l4 13 -5 19 h-20 l-5 -19 Z" fill="#f0b233"/>
<line x1="130" y1="24" x2="130" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M121 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
<line x1="270" y1="24" x2="270" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M261 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
</g>
<g fill="#a31621"><circle cx="34" cy="66" r="7"/><circle cx="366" cy="66" r="7"/></g>
<g fill="#fff6da"><circle cx="52" cy="76" r="5.5"/><circle cx="348" cy="76" r="5.5"/></g>
</svg></div>

      <svg viewBox="0 0 400 190" aria-label="Dholki celebration illustration">
        <ellipse cx="200" cy="172" rx="185" ry="14" fill="#d9b45c" opacity=".5"/>
        <g className="glow"><path d="M26 60 h16 l3 12 -4 16 h-14 l-4 -16 Z" fill="#e8a020"/><path d="M358 60 h16 l3 12 -4 16 h-14 l-4 -16 Z" fill="#e8a020"/></g>
        
        <g>
          <circle cx="88" cy="86" r="13" fill="#eec39a"/><path d="M70 102 q18 -10 36 0 l8 44 h-52 Z" fill="#1d7a5f"/>
          <circle cx="312" cy="86" r="13" fill="#eec39a"/><path d="M294 102 q18 -10 36 0 l8 44 h-52 Z" fill="#7b2d8b"/>
          <circle cx="140" cy="72" r="12" fill="#eec39a"/><path d="M124 88 q16 -9 32 0 l6 40 h-44 Z" fill="#e07b1f"/>
          <circle cx="262" cy="72" r="12" fill="#eec39a"/><path d="M246 88 q16 -9 32 0 l6 40 h-44 Z" fill="#c22b7a"/>
        </g>
        
        <circle cx="200" cy="66" r="14" fill="#eec39a"/>
        <path d="M182 62 a18 14 0 0 1 36 0 l3 12 h-42 Z" fill="#b8860b"/>
        <path d="M180 84 q20 -12 40 0 l12 58 h-64 Z" fill="#e3a008"/>
        <g transform="rotate(-8 200 122)">
          <rect x="162" y="104" width="76" height="36" rx="16" fill="#a31621"/>
          <rect x="162" y="104" width="76" height="36" rx="16" fill="none" stroke="#e8c96a" strokeWidth="2.4"/>
          <path d="M176 104 v36 M200 104 v36 M224 104 v36" stroke="#e8c96a" strokeWidth="1.6"/>
          <ellipse cx="162" cy="122" rx="7" ry="18" fill="#f7ead0"/><ellipse cx="238" cy="122" rx="7" ry="18" fill="#f7ead0"/>
        </g>
        <g fill="#c22b3a"><circle cx="60" cy="158" r="6"/><circle cx="96" cy="166" r="5"/><circle cx="340" cy="158" r="6"/><circle cx="304" cy="166" r="5"/></g>
        <g fill="#e8c96a"><circle cx="150" cy="160" r="4"/><circle cx="250" cy="160" r="4"/><circle cx="200" cy="168" r="4"/></g>
      </svg>
    </div>
      </section>

      <section ref={(el) => {
        sceneRefs.current[3] = el;
      }} className={sceneClass(3, "scene event-scene")} aria-label={ev[1].name}>

    <div className="arch-wrap">
      <div className="arch-card shimmer">
        <div className="rise">✦ ❦ ✦</div>
        <h2 className="rise">{ev[1].name}</h2>
        <div className="detail-lines">
          <div className="dline rise"><span className="ic">▦</span><span><small>Date</small>{eventDateLabel(ev[1])}</span></div>
          <div className="dline rise"><span className="ic">◷</span><span><small>Time</small>{eventTimeLabel(ev[1])}</span></div>
          <div className="dline rise"><span className="ic">⌖</span><span><small>{ev[1].venueLabel ?? "Venue"}</small>{ev[1].venue}</span></div>
        </div>
        <a className="loc-btn rise" href={ev[1].mapUrl} target="_blank" rel="noopener">⌖ {ev[1].mapLabel ?? "Location"}</a>
        <div className="map-row rise">
          <div className="map-box">
            <svg viewBox="0 0 210 84" aria-label="Stylised map">
              <rect width="210" height="84" fill="#efe3c2"/>
              <path d="M0 58 C50 48 80 66 120 54 C160 42 185 52 210 44" stroke="#cbb26a" strokeWidth="7" fill="none"/>
              <path d="M40 0 C48 30 36 56 52 84 M150 0 C142 28 160 54 148 84" stroke="#d8c68d" strokeWidth="5" fill="none"/>
              <circle cx="70" cy="26" r="9" fill="#b7c49a"/><circle cx="178" cy="66" r="11" fill="#b7c49a"/>
              <path d="M105 22 c-8 0 -12 6 -12 11 c0 8 12 19 12 19 s12 -11 12 -19 c0 -5 -4 -11 -12 -11Z" fill="#a31621"/>
              <circle cx="105" cy="33" r="4.4" fill="#fdf6e0"/>
              <text x="105" y="76" textAnchor="middle" fontSize="8.5" fill="#6d4c2a" fontFamily="Jost,sans-serif">Badshahi Mosque</text>
            </svg>
          </div>
          <div className="qr-box">
            <svg viewBox="0 0 62 62" aria-label="QR code graphic">
              <rect width="62" height="62" fill="#fff"/>
              <g fill="#43301a">
                <rect x="3" y="3" width="16" height="16"/><rect x="43" y="3" width="16" height="16"/><rect x="3" y="43" width="16" height="16"/>
                <rect x="24" y="5" width="5" height="5"/><rect x="32" y="12" width="5" height="5"/><rect x="24" y="24" width="6" height="6"/>
                <rect x="38" y="24" width="5" height="10"/><rect x="48" y="26" width="6" height="6"/><rect x="5" y="26" width="5" height="8"/>
                <rect x="14" y="30" width="5" height="5"/><rect x="26" y="38" width="8" height="5"/><rect x="42" y="40" width="5" height="5"/>
                <rect x="50" y="48" width="7" height="7"/><rect x="24" y="50" width="6" height="6"/><rect x="36" y="52" width="5" height="5"/>
              </g>
              <g fill="#fff"><rect x="7" y="7" width="8" height="8"/><rect x="47" y="7" width="8" height="8"/><rect x="7" y="47" width="8" height="8"/></g>
              <g fill="#43301a"><rect x="9.5" y="9.5" width="3" height="3"/><rect x="49.5" y="9.5" width="3" height="3"/><rect x="9.5" y="49.5" width="3" height="3"/></g>
            </svg>
          </div>
        </div>
        {ev[1].note ? <p className="arrive rise">{ev[1].note}</p> : null}
      </div>
    </div>
    <div className="scene-art rise"><div className="mid-decor" aria-hidden="true"><svg viewBox="0 0 400 92">
<path d="M6 6 Q200 52 394 6" fill="none" stroke="#a31621" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<path d="M20 26 Q200 68 380 26" fill="none" stroke="#e07b1f" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<g className="glow">
<line x1="70" y1="14" x2="70" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M60 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="330" y1="14" x2="330" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M320 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="200" y1="30" x2="200" y2="48" stroke="#9a7414" strokeWidth="2"/><path d="M189 48 h22 l4 13 -5 19 h-20 l-5 -19 Z" fill="#f0b233"/>
<line x1="130" y1="24" x2="130" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M121 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
<line x1="270" y1="24" x2="270" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M261 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
</g>
<g fill="#a31621"><circle cx="34" cy="66" r="7"/><circle cx="366" cy="66" r="7"/></g>
<g fill="#fff6da"><circle cx="52" cy="76" r="5.5"/><circle cx="348" cy="76" r="5.5"/></g>
</svg></div>

      <svg viewBox="0 0 400 170" aria-label="Nikah ceremony at the mosque illustration">
        <ellipse cx="200" cy="156" rx="185" ry="11" fill="#d9b45c" opacity=".5"/>
        
        <g>
          <rect x="118" y="66" width="164" height="66" fill="#e8d5a8" stroke="#c9a227" strokeWidth="1.6"/>
          <path d="M158 66 a42 40 0 0 1 84 0 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.8"/>
          <path d="M128 66 a24 24 0 0 1 30 0 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.4"/>
          <path d="M242 66 a24 24 0 0 1 30 0 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.4"/>
          <line x1="200" y1="14" x2="200" y2="28" stroke="#9a7414" strokeWidth="2.4"/><circle cx="200" cy="12" r="3.4" fill="#c9a227"/>
          <rect x="96" y="34" width="12" height="98" fill="#e8d5a8" stroke="#c9a227" strokeWidth="1.4"/>
          <rect x="292" y="34" width="12" height="98" fill="#e8d5a8" stroke="#c9a227" strokeWidth="1.4"/>
          <path d="M94 34 a8 10 0 0 1 16 0 Z" fill="#c9a227"/><path d="M290 34 a8 10 0 0 1 16 0 Z" fill="#c9a227"/>
          <path d="M186 132 v-26 a14 14 0 0 1 28 0 v26 Z" fill="#7b1e2b"/>
        </g>
        
        <g>
          <circle cx="152" cy="118" r="10" fill="#eec39a"/><path d="M138 112 a14 9 0 0 1 28 0 l2 5 h-32 Z" fill="#f7ead0" stroke="#c9a227"/>
          <path d="M136 130 q16 -8 32 0 l4 22 h-40 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.4"/>
          <circle cx="248" cy="118" r="10" fill="#eec39a"/><path d="M234 114 a14 11 0 0 1 28 0 l2 8 h-32 Z" fill="#7b1e2b"/>
          <path d="M232 130 q16 -8 32 0 l6 22 h-44 Z" fill="#a31621"/>
          <circle cx="200" cy="126" r="8.5" fill="#eec39a"/><path d="M190 122 a10 7 0 0 1 20 0 l1 4 h-22 Z" fill="#fff" stroke="#c9a227"/>
          <path d="M188 136 q12 -6 24 0 l3 16 h-30 Z" fill="#3a3a44"/>
          <rect x="192" y="138" width="16" height="11" rx="1.5" fill="#fbf1d7" stroke="#c9a227"/>
        </g>
        <g fill="#a31621"><circle cx="52" cy="146" r="8"/><circle cx="348" cy="146" r="8"/></g>
        <g fill="#fff6da"><circle cx="66" cy="152" r="6"/><circle cx="334" cy="152" r="6"/></g>
      </svg>
    </div>
      </section>

      <section ref={(el) => {
        sceneRefs.current[4] = el;
      }} className={sceneClass(4, "scene event-scene")} aria-label={ev[2].name}>

    <div className="arch-wrap">
      <div className="arch-card shimmer">
        <div className="rise">✦ ❦ ✦</div>
        <h2 className="rise">{ev[2].name}</h2>
        <div className="detail-lines">
          <div className="dline rise"><span className="ic">▦</span><span><small>Date</small>{eventDateLabel(ev[2])}</span></div>
          <div className="dline rise"><span className="ic">◷</span><span><small>Time</small>{eventTimeLabel(ev[2])}</span></div>
          <div className="dline rise"><span className="ic">⌖</span><span><small>{ev[2].venueLabel ?? "Venue"}</small>{ev[2].venue}</span></div>
        </div>
        <a className="loc-btn rise" href={ev[2].mapUrl} target="_blank" rel="noopener">⌖ {ev[2].mapLabel ?? "Location"}</a>
      </div>
    </div>
    <div className="scene-art rise"><div className="mid-decor" aria-hidden="true"><svg viewBox="0 0 400 92">
<path d="M6 6 Q200 52 394 6" fill="none" stroke="#a31621" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<path d="M20 26 Q200 68 380 26" fill="none" stroke="#e07b1f" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<g className="glow">
<line x1="70" y1="14" x2="70" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M60 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="330" y1="14" x2="330" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M320 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="200" y1="30" x2="200" y2="48" stroke="#9a7414" strokeWidth="2"/><path d="M189 48 h22 l4 13 -5 19 h-20 l-5 -19 Z" fill="#f0b233"/>
<line x1="130" y1="24" x2="130" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M121 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
<line x1="270" y1="24" x2="270" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M261 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
</g>
<g fill="#a31621"><circle cx="34" cy="66" r="7"/><circle cx="366" cy="66" r="7"/></g>
<g fill="#fff6da"><circle cx="52" cy="76" r="5.5"/><circle cx="348" cy="76" r="5.5"/></g>
</svg></div>

      <svg viewBox="0 0 400 190" aria-label="Mehndi ceremony illustration">
        <ellipse cx="200" cy="174" rx="185" ry="12" fill="#d9b45c" opacity=".5"/>
        <g className="glow">
          <line x1="70" y1="0" x2="70" y2="22" stroke="#9a7414" strokeWidth="2"/><path d="M60 22 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
          <line x1="330" y1="0" x2="330" y2="22" stroke="#9a7414" strokeWidth="2"/><path d="M320 22 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
          <line x1="200" y1="0" x2="200" y2="16" stroke="#9a7414" strokeWidth="2"/><path d="M189 16 h22 l4 13 -5 19 h-20 l-5 -19 Z" fill="#f0b233"/>
        </g>
        <path d="M20 34 Q200 84 380 34" fill="none" stroke="#e07b1f" strokeWidth="3" strokeDasharray="1 10" strokeLinecap="round"/>
        
        <line x1="128" y1="30" x2="150" y2="96" stroke="#9a7414" strokeWidth="2.4"/>
        <line x1="272" y1="30" x2="250" y2="96" stroke="#9a7414" strokeWidth="2.4"/>
        <rect x="142" y="94" width="116" height="13" rx="6" fill="#7b1e2b"/>
        <circle cx="200" cy="66" r="13.5" fill="#eec39a"/>
        <path d="M184 60 a16 12 0 0 1 32 0 Z" fill="#e3a008"/>
        <g fill="#fff6da"><circle cx="188" cy="52" r="3"/><circle cx="200" cy="48" r="3"/><circle cx="212" cy="52" r="3"/></g>
        <path d="M182 82 q18 -10 36 0 l10 52 h-56 Z" fill="#e07b1f"/>
        
        <path d="M184 92 q-22 8 -30 22" stroke="#eec39a" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <path d="M216 92 q22 8 30 22" stroke="#eec39a" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <circle cx="152" cy="117" r="5.5" fill="#eec39a"/><circle cx="248" cy="117" r="5.5" fill="#eec39a"/>
        <path d="M146 112 q6 -3 12 0 M242 112 q6 -3 12 0" stroke="#7b1e2b" strokeWidth="1.6" fill="none"/>
        
        <circle cx="118" cy="104" r="11" fill="#eec39a"/><path d="M102 118 q16 -9 32 0 l6 34 h-44 Z" fill="#1d7a5f"/>
        <circle cx="282" cy="104" r="11" fill="#eec39a"/><path d="M266 118 q16 -9 32 0 l6 34 h-44 Z" fill="#c22b7a"/>
        <g fill="#e3a008"><circle cx="60" cy="160" r="6"/><circle cx="340" cy="160" r="6"/><circle cx="90" cy="168" r="4.5"/><circle cx="310" cy="168" r="4.5"/></g>
        <g fill="#a31621"><circle cx="160" cy="162" r="5"/><circle cx="240" cy="162" r="5"/></g>
      </svg>
    </div>
      </section>

      <section ref={(el) => {
        sceneRefs.current[5] = el;
      }} className={sceneClass(5, "scene event-scene night")} aria-label={ev[3].name}>

    <div className="arch-wrap">
      <svg viewBox="0 0 352 34" aria-hidden="true">
        <path d="M316 4 a13 13 0 1 0 8 22 a10.5 10.5 0 1 1 -8 -22Z" fill="#eed88a"/>
        <g fill="#fdf6e0"><circle cx="30" cy="10" r="1.8"/><circle cx="70" cy="20" r="1.4"/><circle cx="120" cy="7" r="1.6"/><circle cx="255" cy="12" r="1.5"/><circle cx="205" cy="20" r="1.3"/><circle cx="46" cy="26" r="1.2"/></g>
      </svg>
      <div className="arch-card shimmer">
        <div className="rise">✦ ❦ ✦</div>
        <h2 className="rise">{ev[3].name}</h2>
        <div className="detail-lines">
          <div className="dline rise"><span className="ic">▦</span><span><small>Date</small>{eventDateLabel(ev[3])}</span></div>
          <div className="dline rise"><span className="ic">◷</span><span><small>Time</small>{eventTimeLabel(ev[3])}</span></div>
          <div className="dline rise"><span className="ic">⌖</span><span><small>{ev[3].venueLabel ?? "Venue"}</small>{ev[3].venue}</span></div>
        </div>
        <a className="loc-btn rise" href={ev[3].mapUrl} target="_blank" rel="noopener">⌖ {ev[3].mapLabel ?? "Location"}</a>
      </div>
    </div>
    <div className="scene-art rise"><div className="mid-decor" aria-hidden="true"><svg viewBox="0 0 400 92">
<path d="M6 6 Q200 52 394 6" fill="none" stroke="#a31621" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<path d="M20 26 Q200 68 380 26" fill="none" stroke="#e07b1f" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<g className="glow">
<line x1="70" y1="14" x2="70" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M60 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="330" y1="14" x2="330" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M320 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="200" y1="30" x2="200" y2="48" stroke="#9a7414" strokeWidth="2"/><path d="M189 48 h22 l4 13 -5 19 h-20 l-5 -19 Z" fill="#f0b233"/>
<line x1="130" y1="24" x2="130" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M121 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
<line x1="270" y1="24" x2="270" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M261 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
</g>
<g fill="#a31621"><circle cx="34" cy="66" r="7"/><circle cx="366" cy="66" r="7"/></g>
<g fill="#fff6da"><circle cx="52" cy="76" r="5.5"/><circle cx="348" cy="76" r="5.5"/></g>
</svg></div>

      <svg viewBox="0 0 400 200" aria-label="Baraat with flower-decorated vintage car illustration">
        <ellipse cx="200" cy="182" rx="188" ry="12" fill="#000" opacity=".35"/>
        <g className="glow">
          <path d="M30 26 h16 l3 12 -4 16 h-14 l-4 -16 Z" fill="#e8a020"/>
          <path d="M354 26 h16 l3 12 -4 16 h-14 l-4 -16 Z" fill="#e8a020"/>
        </g>
        
        <g>
          <circle cx="52" cy="104" r="11" fill="#eec39a"/><path d="M38 118 q14 -8 28 0 l5 34 h-38 Z" fill="#2c4a7c"/>
          <circle cx="348" cy="104" r="11" fill="#eec39a"/><path d="M334 118 q14 -8 28 0 l5 34 h-38 Z" fill="#7b2d8b"/>
          <circle cx="86" cy="92" r="10" fill="#eec39a"/><path d="M73 105 q13 -7 26 0 l4 30 h-34 Z" fill="#1d7a5f"/>
          <circle cx="314" cy="92" r="10" fill="#eec39a"/><path d="M301 105 q13 -7 26 0 l4 30 h-34 Z" fill="#c22b7a"/>
        </g>
        
        <circle cx="112" cy="126" r="9" fill="#eec39a"/><path d="M100 138 q12 -7 24 0 l4 24 h-32 Z" fill="#e07b1f"/>
        <ellipse cx="112" cy="152" rx="15" ry="9" fill="#a31621"/>
        
        <g>
          <path d="M128 118 q6 -26 34 -30 l10 -16 q4 -7 14 -7 h30 q10 0 14 7 l10 16 q28 4 34 30 l3 12 q1 8 -7 8 h-144 q-8 0 -7 -8 Z" fill="#fdf6e0" stroke="#c9a227" strokeWidth="2"/>
          <rect x="160" y="76" width="30" height="22" rx="3" fill="#bcd3e8" stroke="#9a7414"/>
          <rect x="210" y="76" width="30" height="22" rx="3" fill="#bcd3e8" stroke="#9a7414"/>
          
          <circle cx="200" cy="52" r="10" fill="#eec39a"/>
          <path d="M186 46 a14 9 0 0 1 28 0 l2 5 h-32 Z" fill="#f3e3bd" stroke="#c9a227" strokeWidth="1.3"/>
          <path d="M186 62 q14 -7 28 0 l3 14 h-34 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.3"/>
          
          <rect x="188" y="112" width="24" height="24" rx="4" fill="#d9d9d9" stroke="#9a7414"/>
          <circle cx="146" cy="120" r="10" fill="#ffe9a8" stroke="#c9a227" strokeWidth="2" className="glow"/>
          <circle cx="254" cy="120" r="10" fill="#ffe9a8" stroke="#c9a227" strokeWidth="2" className="glow"/>
          <circle cx="152" cy="152" r="15" fill="#43301a"/><circle cx="152" cy="152" r="7" fill="#e8c96a"/>
          <circle cx="248" cy="152" r="15" fill="#43301a"/><circle cx="248" cy="152" r="7" fill="#e8c96a"/>
          
          <path d="M126 116 Q200 142 274 116" fill="none" stroke="#e07b1f" strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round"/>
          <path d="M132 100 Q200 122 268 100" fill="none" stroke="#c22b3a" strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round"/>
          <g fill="#fff6da"><circle cx="150" cy="106" r="4"/><circle cx="250" cy="106" r="4"/></g>
          <g fill="#a31621"><circle cx="200" cy="126" r="5"/><circle cx="170" cy="118" r="4"/><circle cx="230" cy="118" r="4"/></g>
        </g>
        
        <path d="M10 8 Q200 44 390 8" fill="none" stroke="#e8c96a" strokeWidth="1.6"/>
        <g fill="#ffe9a8" className="glow"><circle cx="70" cy="20" r="3.4"/><circle cx="140" cy="28" r="3.4"/><circle cx="210" cy="30" r="3.4"/><circle cx="280" cy="26" r="3.4"/><circle cx="340" cy="18" r="3.4"/></g>
      </svg>
    </div>
      </section>

      <section ref={(el) => {
        sceneRefs.current[6] = el;
      }} className={sceneClass(6, "scene event-scene")} aria-label={ev[4].name}>

    <div className="arch-wrap">
      <div className="arch-card shimmer">
        <div className="rise">✦ ❦ ✦</div>
        <h2 className="rise">{ev[4].name}</h2>
        <div className="detail-lines">
          <div className="dline rise"><span className="ic">▦</span><span><small>Date</small>{eventDateLabel(ev[4])}</span></div>
          <div className="dline rise"><span className="ic">◷</span><span><small>Time</small>{eventTimeLabel(ev[4])}</span></div>
          <div className="dline rise"><span className="ic">⌖</span><span><small>{ev[4].venueLabel ?? "Venue"}</small>{ev[4].venue}</span></div>
        </div>
        <a className="loc-btn rise" href={ev[4].mapUrl} target="_blank" rel="noopener">⌖ {ev[4].mapLabel ?? "Location"}</a>
      </div>
    </div>
    <div className="scene-art rise"><div className="mid-decor" aria-hidden="true"><svg viewBox="0 0 400 92">
<path d="M6 6 Q200 52 394 6" fill="none" stroke="#a31621" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<path d="M20 26 Q200 68 380 26" fill="none" stroke="#e07b1f" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
<g className="glow">
<line x1="70" y1="14" x2="70" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M60 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="330" y1="14" x2="330" y2="34" stroke="#9a7414" strokeWidth="2"/><path d="M320 34 h20 l4 12 -5 18 h-18 l-5 -18 Z" fill="#e8a020"/>
<line x1="200" y1="30" x2="200" y2="48" stroke="#9a7414" strokeWidth="2"/><path d="M189 48 h22 l4 13 -5 19 h-20 l-5 -19 Z" fill="#f0b233"/>
<line x1="130" y1="24" x2="130" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M121 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
<line x1="270" y1="24" x2="270" y2="40" stroke="#9a7414" strokeWidth="2"/><path d="M261 40 h18 l3 10 -4 15 h-16 l-4 -15 Z" fill="#e8a020"/>
</g>
<g fill="#a31621"><circle cx="34" cy="66" r="7"/><circle cx="366" cy="66" r="7"/></g>
<g fill="#fff6da"><circle cx="52" cy="76" r="5.5"/><circle cx="348" cy="76" r="5.5"/></g>
</svg></div>

      <svg viewBox="0 0 400 190" aria-label="Walima stage with couple and guests illustration">
        <ellipse cx="200" cy="174" rx="185" ry="12" fill="#d9b45c" opacity=".5"/>
        <path d="M60 176 V58 a140 52 0 0 1 280 0 V176" fill="none" stroke="#c9a227" strokeWidth="2.4"/>
        <path d="M84 176 V66 a116 42 0 0 1 232 0 V176" fill="none" stroke="#c9a227" strokeWidth="1.2" strokeDasharray="2 5"/>
        <g fill="#fff6da"><circle cx="76" cy="120" r="7"/><circle cx="76" cy="86" r="6"/><circle cx="324" cy="120" r="7"/><circle cx="324" cy="86" r="6"/></g>
        <g fill="#e8a2ac"><circle cx="92" cy="150" r="6"/><circle cx="308" cy="150" r="6"/></g>
        <g className="glow"><path d="M112 44 h15 l3 11 -4 15 h-13 l-4 -15 Z" fill="#e8a020"/><path d="M273 44 h15 l3 11 -4 15 h-13 l-4 -15 Z" fill="#e8a020"/></g>
        
        <path d="M138 118 q0 -22 20 -22 h84 q20 0 20 22 v14 h-124 Z" fill="#7b1e2b"/>
        <path d="M132 130 h136 q8 0 8 9 v10 h-152 v-10 q0 -9 8 -9Z" fill="#a31621"/>
        <rect x="126" y="146" width="148" height="8" rx="4" fill="#c9a227"/>
        
        <circle cx="178" cy="96" r="11" fill="#eec39a"/>
        <path d="M164 108 q14 -8 28 0 l4 30 h-36 Z" fill="#f7ead0" stroke="#c9a227" strokeWidth="1.5"/>
        <circle cx="224" cy="96" r="11" fill="#eec39a"/>
        <path d="M210 92 a14 11 0 0 1 28 0 l2 8 h-32 Z" fill="#e8dcc2"/>
        <path d="M208 108 q16 -8 32 0 l8 32 h-48 Z" fill="#efe3c8" stroke="#c9a227" strokeWidth="1.4"/>
        <g fill="#c9a227"><circle cx="224" cy="118" r="2"/><circle cx="218" cy="128" r="2"/><circle cx="230" cy="128" r="2"/></g>
        
        <circle cx="200" cy="126" r="6" fill="#fff6da"/><circle cx="194" cy="122" r="4" fill="#e8a2ac"/><circle cx="206" cy="122" r="4" fill="#c22b3a"/>
        
        <g>
          <circle cx="66" cy="128" r="10" fill="#eec39a"/><path d="M52 141 q14 -8 28 0 l5 26 h-38 Z" fill="#2c4a7c"/>
          <circle cx="334" cy="128" r="10" fill="#eec39a"/><path d="M320 141 q14 -8 28 0 l5 26 h-38 Z" fill="#1d7a5f"/>
          <circle cx="104" cy="140" r="9" fill="#eec39a"/><path d="M92 152 q12 -7 24 0 l4 20 h-32 Z" fill="#e07b1f"/>
          <circle cx="296" cy="140" r="9" fill="#eec39a"/><path d="M284 152 q12 -7 24 0 l4 20 h-32 Z" fill="#7b2d8b"/>
        </g>
        <g fill="#a31621"><circle cx="140" cy="166" r="5.5"/><circle cx="260" cy="166" r="5.5"/></g>
        <g fill="#fff6da"><circle cx="172" cy="170" r="4.5"/><circle cx="228" cy="170" r="4.5"/></g>
      </svg>
    </div>
      </section>

      <section ref={(el) => {
        sceneRefs.current[7] = el;
      }} className={sceneClass(7, "scene thanks-scene")} aria-label="Thank you">

    <div className="thanks-card shimmer">
      <div className="rise">✦ ❦ ✦</div>
      <h2 className="rise">Thank you</h2>
      <p className="sub rise">for being part of our celebration.</p>
      <p className="sub rise"><strong>See you at the wedding!</strong></p>
      <div className="rise">─ ❦ ─</div>
      <h3 className="rise">Contact Details</h3>
      {(d.contactLines ?? []).map((c) => (
        <p key={c.label} className="contact-line rise">{c.label} <span>{c.value}</span></p>
      ))}
      <a className="wa-btn rise" href={`https://wa.me/${d.whatsapp ?? ""}`} target="_blank" rel="noopener">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/></svg>
        Chat on WhatsApp
      </a>
    </div>
    <button className="replay-btn rise" id="replayBtn" onClick={handleReplay}>↺ &nbsp;Replay</button>
    <p className="credit rise">Made by Melo — Melodiaries.com</p>
      {mode === "live" && <GoldLiveRsvp slug={rsvpSlug} />}
      {mode === "demo" && <DemoCta template={d.template} />}
      <BrandingFooter />
      </section>

        <p
          className="hint"
          style={{ opacity: current === 0 || current === LAST_SCENE ? 0 : 1 }}
        >
          Swipe or tap › to continue
        </p>

        <nav className="navbar" aria-label="Invitation pages">
          <button
            className="nav-arrow"
            aria-label="Previous page"
            disabled={current === 0}
            onClick={() => goTo(current - 1)}
          >
            ‹
          </button>
          <div className="dots">
            {Array.from({ length: TOTAL_SCENES }, (_, i) => (
              <button
                key={i}
                className={`dot${i === current ? " on" : ""}`}
                aria-label={`Go to page ${i + 1}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button
            className="nav-arrow"
            aria-label="Next page"
            disabled={current === LAST_SCENE}
            onClick={handleNext}
          >
            ›
          </button>
        </nav>
      </div>
    </>
  );
}
