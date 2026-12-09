"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { eventDateLabel, resolveData, type DesignProps } from "@/data/invite-types";
import { BrandingFooter, DemoCta, Lines } from "./shared";

const SCENE_COUNT = 6;
// auto-advance dwell per scene (ms); 0 = wait for tap — same as the export
const DWELL = [5200, 7000, 7600, 7600, 0, 0];

type Attendance = "yes" | "no" | "maybe";

const MEDALLION = "/assets/barat/medallion.webp";
const COUPLE_SCENE = "/assets/barat/couple-scene.webp";
const CARD_SCENE = "/assets/barat/card-scene.webp";

function CornerArt() {
  return (
    <>
      <svg className="corner tl" viewBox="0 0 60 60" aria-hidden="true">
        <use href="#cornerArt" />
      </svg>
      <svg className="corner tr" viewBox="0 0 60 60" aria-hidden="true">
        <use href="#cornerArt" />
      </svg>
      <svg className="corner bl" viewBox="0 0 60 60" aria-hidden="true">
        <use href="#cornerArt" />
      </svg>
      <svg className="corner br" viewBox="0 0 60 60" aria-hidden="true">
        <use href="#cornerArt" />
      </svg>
      <svg className="card-spray" viewBox="0 0 96 96" aria-hidden="true">
        <use href="#sprayCard" />
      </svg>
    </>
  );
}

export function BaratInvitation({ data, mode, rsvpSlug }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;
  const [current, setCurrent] = useState(0);
  const [opening, setOpening] = useState(false);
  const [reduced, setReduced] = useState(false);

  // RSVP form state
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<Attendance | "">("");
  const [guestCount, setGuestCount] = useState("1");
  const [showValidation, setShowValidation] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    name: string;
    attendance: Attendance;
    count: number;
  } | null>(null);

  const currentRef = useRef(0);
  const openingRef = useRef(false);
  const reducedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const thanksTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    setReduced(mq.matches);
  }, []);

  const goTo = useCallback((n: number) => {
    const clamped = Math.max(0, Math.min(SCENE_COUNT - 1, n));
    currentRef.current = clamped;
    setCurrent(clamped);
  }, []);

  // dwell timer + card scroll reset whenever the scene changes
  useEffect(() => {
    currentRef.current = current;
    const card = stageRef.current?.querySelector(
      `.scene[data-scene="${current}"] .card`,
    ) as HTMLElement | null;
    if (card) card.scrollTop = 0;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    const d = DWELL[current];
    if (d && !reduced) {
      timerRef.current = window.setTimeout(() => goTo(current + 1), d);
    }
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [current, reduced, goTo]);

  // cover: artwork zoom-open, then cross-dissolve
  const openCover = useCallback(() => {
    if (openingRef.current || currentRef.current !== 0) return;
    openingRef.current = true;
    setOpening(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    window.setTimeout(
      () => {
        openingRef.current = false;
        setOpening(false);
        goTo(1);
      },
      reducedRef.current ? 60 : 1050,
    );
  }, [goTo]);

  // keyboard arrows
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input, select, textarea")) return;
      if (e.key === "ArrowRight") {
        if (currentRef.current === 0) openCover();
        else goTo(currentRef.current + 1);
      }
      if (e.key === "ArrowLeft") goTo(currentRef.current - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goTo, openCover]);

  useEffect(
    () => () => {
      if (thanksTimerRef.current !== null)
        window.clearTimeout(thanksTimerRef.current);
    },
    [],
  );

  // advance on tap anywhere that isn't a control
  const onStageClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("button, a, input, select, textarea, label, form, nav"))
      return;
    if (currentRef.current === 0) {
      openCover();
      return;
    }
    if (currentRef.current < SCENE_COUNT - 1)
      goTo(currentRef.current + 1);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const name = guestName.trim();
    if (!name || !attendance) {
      setShowValidation(true);
      return;
    }
    setShowValidation(false);
    setServerError(null);
    setSubmitting(true);
    // 0 guests when not attending, per the RSVP contract
    const count = attendance === "no" ? 0 : parseInt(guestCount, 10) || 0;
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitation_slug: rsvpSlug,
          guest_name: name,
          attendance,
          guest_count: count,
        }),
      });
      let data: { error?: string; message?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        // non-JSON error body — fall back to the status text below
      }
      if (!res.ok) {
        throw new Error(
          data?.error ||
            data?.message ||
            `RSVP failed (${res.status}). Please try again.`,
        );
      }
      setSubmitted({ name, attendance, count });
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      thanksTimerRef.current = window.setTimeout(() => goTo(5), 3400);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const errorText = serverError
    ? serverError
    : showValidation
      ? "Please add your name and choose whether you will attend."
      : null;

  const sceneClass = (i: number) =>
    `scene${i === 0 ? " scene-cover" : ""}${i === current ? " active" : ""}${
      i === 0 && opening ? " opening" : ""
    }`;

  return (
    <>
      {/* ======== Reusable SVG artwork: card florals + butterflies ======== */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          {/* one petal */}
          <path id="petal" d="M0,-26 C10,-16 12,-4 0,10 C-12,-4 -10,-16 0,-26 Z" />
          {/* gold leaf */}
          <path id="gleaf" d="M0,0 C14,-4 22,-14 24,-30 C10,-26 2,-16 0,0 Z" />
          {/* white rose */}
          <g id="roseWhite">
            <g fill="#fdf8ee">
              <use href="#petal" transform="rotate(0)" />
              <use href="#petal" transform="rotate(45)" />
              <use href="#petal" transform="rotate(90)" />
              <use href="#petal" transform="rotate(135)" />
              <use href="#petal" transform="rotate(180)" />
              <use href="#petal" transform="rotate(225)" />
              <use href="#petal" transform="rotate(270)" />
              <use href="#petal" transform="rotate(315)" />
            </g>
            <g fill="#f3e6cf" transform="scale(.62)">
              <use href="#petal" transform="rotate(22)" />
              <use href="#petal" transform="rotate(112)" />
              <use href="#petal" transform="rotate(202)" />
              <use href="#petal" transform="rotate(292)" />
            </g>
            <circle r="7.5" fill="#e9d5ae" />
            <path
              d="M-5,-2 a5.5,5.5 0 1,1 7,5 a4,4 0 1,0 -5,-4"
              fill="none"
              stroke="#d9bc82"
              strokeWidth="1.6"
            />
          </g>
          {/* red rose */}
          <g id="roseRed">
            <g fill="#c01624">
              <use href="#petal" transform="rotate(0)" />
              <use href="#petal" transform="rotate(60)" />
              <use href="#petal" transform="rotate(120)" />
              <use href="#petal" transform="rotate(180)" />
              <use href="#petal" transform="rotate(240)" />
              <use href="#petal" transform="rotate(300)" />
            </g>
            <g fill="#e03340" transform="scale(.6)">
              <use href="#petal" transform="rotate(30)" />
              <use href="#petal" transform="rotate(150)" />
              <use href="#petal" transform="rotate(270)" />
            </g>
            <circle r="6" fill="#8f0a1a" />
            <path
              d="M-4,-1 a4.5,4.5 0 1,1 6,4 a3.2,3.2 0 1,0 -4,-3"
              fill="none"
              stroke="#f0767f"
              strokeWidth="1.4"
            />
          </g>
          {/* pink rose */}
          <g id="rosePink">
            <g fill="#f2a0ae">
              <use href="#petal" transform="rotate(0)" />
              <use href="#petal" transform="rotate(60)" />
              <use href="#petal" transform="rotate(120)" />
              <use href="#petal" transform="rotate(180)" />
              <use href="#petal" transform="rotate(240)" />
              <use href="#petal" transform="rotate(300)" />
            </g>
            <g fill="#fbd3da" transform="scale(.6)">
              <use href="#petal" transform="rotate(30)" />
              <use href="#petal" transform="rotate(150)" />
              <use href="#petal" transform="rotate(270)" />
            </g>
            <circle r="6" fill="#e77f92" />
          </g>
          {/* small gold flower */}
          <g id="goldBloom">
            <g fill="#d4af37">
              <use href="#petal" transform="scale(.72) rotate(0)" />
              <use href="#petal" transform="scale(.72) rotate(72)" />
              <use href="#petal" transform="scale(.72) rotate(144)" />
              <use href="#petal" transform="scale(.72) rotate(216)" />
              <use href="#petal" transform="scale(.72) rotate(288)" />
            </g>
            <circle r="4.5" fill="#f3d97b" />
          </g>
          {/* corner flourish for the cream cards */}
          <g id="cornerArt">
            <use href="#roseRed" transform="translate(16,16) scale(.52)" />
            <use href="#rosePink" transform="translate(40,8) scale(.4)" />
            <use href="#goldBloom" transform="translate(8,42) scale(.55)" />
            <path
              d="M2,58 C14,44 26,34 44,28"
              fill="none"
              stroke="#c49a2d"
              strokeWidth="1.6"
            />
            <use
              href="#gleaf"
              transform="translate(26,32) scale(.42) rotate(38)"
              fill="#c49a2d"
            />
          </g>
          {/* floral spray on the card's bottom-right corner */}
          <g id="sprayCard">
            <use
              href="#gleaf"
              transform="translate(52,64) rotate(128) scale(1.15)"
              fill="#7d8f3f"
            />
            <use
              href="#gleaf"
              transform="translate(20,70) rotate(168) scale(-1,1)"
              fill="#93a24e"
            />
            <use href="#rosePink" transform="translate(34,38) scale(1.05)" />
            <use href="#roseWhite" transform="translate(62,50) scale(.85)" />
            <use href="#roseRed" transform="translate(70,22) scale(.62)" />
            <use href="#rosePink" transform="translate(14,58) scale(.6)" />
            <use href="#goldBloom" transform="translate(48,74) scale(.55)" />
          </g>
          {/* butterfly */}
          <g id="bflyArt">
            <g className="wing-l">
              <ellipse
                cx="-11"
                cy="-5"
                rx="11"
                ry="7"
                transform="rotate(-24)"
                fill="#f6a8b8"
                opacity=".92"
              />
              <ellipse
                cx="-9"
                cy="6"
                rx="8"
                ry="5.5"
                transform="rotate(18)"
                fill="#ef7d92"
                opacity=".85"
              />
              <circle cx="-13" cy="-6" r="2.2" fill="#fff" opacity=".75" />
              <circle cx="-8" cy="5" r="1.6" fill="#fff" opacity=".7" />
            </g>
            <g className="wing-r">
              <ellipse
                cx="11"
                cy="-5"
                rx="11"
                ry="7"
                transform="rotate(24)"
                fill="#f6a8b8"
                opacity=".92"
              />
              <ellipse
                cx="9"
                cy="6"
                rx="8"
                ry="5.5"
                transform="rotate(-18)"
                fill="#ef7d92"
                opacity=".85"
              />
              <circle cx="13" cy="-6" r="2.2" fill="#fff" opacity=".75" />
              <circle cx="8" cy="5" r="1.6" fill="#fff" opacity=".7" />
            </g>
            <ellipse cx="0" cy="0" rx="2.1" ry="8" fill="#7c1220" />
            <path
              d="M-1,-7 C-5,-12 -8,-13 -10,-13 M1,-7 C5,-12 8,-13 10,-13"
              stroke="#7c1220"
              strokeWidth="1.1"
              fill="none"
            />
          </g>
        </defs>
      </svg>

      <main
        className="stage"
        ref={stageRef}
        onClick={onStageClick}
        aria-label={`Baraat invitation for ${n0} and ${n1}`}
      >
        {/* ============ SCENE 1 · COVER ============ */}
        <section className={sceneClass(0)} data-scene="0" aria-label="Cover">
          <img className="scene-bg" src={MEDALLION} alt="" />
          <div className="foot-scrim"></div>
          <div className="gold-frame"></div>
          <div
            className="medallion-open"
            role="button"
            tabIndex={0}
            aria-label="Tap to open the invitation"
            onClick={(e) => {
              e.stopPropagation();
              openCover();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openCover();
              }
            }}
          ></div>
          <div className="cover-foot">
            <p className="tap-hint line d2">Tap to open</p>
            <p className="cover-names line d3">{n0} &amp; {n1}</p>
          </div>
        </section>

        {/* ============ SCENE 2 · THE BARAT ============ */}
        <section className={sceneClass(1)} data-scene="1" aria-label="The Baraat">
          <img className="scene-bg" src={COUPLE_SCENE} alt="" />
          <div className="barat-head">
            <h1 className="swap swap-a">The Baraat</h1>
            <p className="swap swap-b">{n0} &amp; {n1}</p>
          </div>
        </section>

        {/* ============ SCENE 3 · NAMES CARD ============ */}
        <section className={sceneClass(2)} data-scene="2" aria-label="Invitation">
          <img className="scene-bg" src={CARD_SCENE} alt="" />
          <div className="card-zone">
            <div className="card">
              <CornerArt />
              <p className="bismillah line d1" lang="ar" dir="rtl">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="invite-line line d2">
                <b>{d.hostName}</b>
                <br />
                cordially invite you to celebrate the
                <br />
                Baarat Ceremony of Their Beloved Daughter
              </p>
              <div className="rule line d3"></div>
              <p className="name-script line d3">{d.fullNames?.[1] ?? n1}</p>
              <p className="with-line line d4">— with —</p>
              <p className="name-script line d4">{d.fullNames?.[0] ?? n0}</p>
              <p className="invite-line line d5">Son of {d.parents?.[0] ?? ""}</p>
            </div>
          </div>
        </section>

        {/* ============ SCENE 4 · SAVE THE DATE ============ */}
        <section
          className={sceneClass(3)}
          data-scene="3"
          aria-label="Save the date"
        >
          <img className="scene-bg" src={CARD_SCENE} alt="" />
          <div className="card-zone">
            <div className="card">
              <CornerArt />
              <p className="bismillah line d1" lang="ar" dir="rtl">
                إِنْ شَاءَ ٱللَّٰهُ
              </p>
              <p className="small line d1">(Save the date)</p>
              <div className="detail-row line d2">
                <span className="ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <rect x="3.5" y="5" width="17" height="16" rx="2" />
                    <path d="M3.5 10h17M8 3v4M16 3v4" />
                  </svg>
                </span>
                <span className="date-big">{eventDateLabel(ev[0])}</span>
              </div>
              <div className="detail-row line d3">
                <span className="ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8.5" />
                    <path d="M12 7.5V12l3 2" />
                  </svg>
                </span>
                <span>
                  <Lines lines={d.schedule} />
                </span>
              </div>
              <div className="detail-row line d4">
                <span className="ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 21h16M6 21V10L12 4.5 18 10v11" />
                    <path d="M10 21v-5.5h4V21" />
                  </svg>
                </span>
                <span>
                  <span className="venue-name">{ev[0].venue}</span>
                  <br />
                  <span className="venue-addr">
                    <Lines lines={ev[0].address} />
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ============ SCENE 5 · RSVP ============ */}
        <section className={sceneClass(4)} data-scene="4" aria-label="RSVP">
          <img className="scene-bg" src={CARD_SCENE} alt="" />
          <div className="card-zone">
            <div className="card">
              <CornerArt />
              <p className="bismillah line d1" lang="ar" dir="rtl">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <h2 className="rsvp-title line d2">RSVP</h2>
              <p className="rsvp-sub line d2">
                Kindly respond by {d.rsvpDeadline}
              </p>
              {!submitted && (
                <form
                  className="rsvp-form line d3"
                  noValidate
                  onSubmit={onSubmit}
                >
                  <label htmlFor="guestName">Your name</label>
                  <input
                    type="text"
                    id="guestName"
                    name="guestName"
                    autoComplete="name"
                    placeholder="e.g. Muhammad Ali"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                  <label>Will you be attending?</label>
                  <div
                    className="choice-row"
                    role="radiogroup"
                    aria-label="Will you be attending?"
                  >
                    <label className="choice">
                      <input
                        type="radio"
                        name="attending"
                        value="yes"
                        checked={attendance === "yes"}
                        onChange={() => setAttendance("yes")}
                      />
                      <span>Joyfully Accepts</span>
                    </label>
                    <label className="choice">
                      <input
                        type="radio"
                        name="attending"
                        value="no"
                        checked={attendance === "no"}
                        onChange={() => setAttendance("no")}
                      />
                      <span>Regretfully Declines</span>
                    </label>
                  </div>
                  <label htmlFor="guestCount">Number of guests</label>
                  <select
                    id="guestCount"
                    name="guestCount"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                  >
                    <option value="1">1 guest</option>
                    <option value="2">2 guests</option>
                    <option value="3">3 guests</option>
                    <option value="4">4 guests</option>
                    <option value="5">5 guests</option>
                    <option value="6">6 guests</option>
                  </select>
                  {errorText && (
                    <p className="rsvp-error" style={{ display: "block" }}>
                      {errorText}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="submit-btn"
                    disabled={submitting}
                  >
                    {submitting ? "Sending…" : "Send RSVP"}
                  </button>
                </form>
              )}
              {submitted && (
                <div
                  className="rsvp-done"
                  role="status"
                  style={{ display: "block" }}
                >
                  <div className="tick">✓</div>
                  <p className="big">Thank You for Your Response!</p>
                  {submitted.attendance === "no" ? (
                    <p>
                      Thank you, {submitted.name}. You will be missed —
                      <br />
                      thank you for letting us know.
                    </p>
                  ) : (
                    <p>
                      Thank you, {submitted.name}! Your response has been
                      received.
                      <br />
                      We look forward to celebrating with you —{" "}
                      {submitted.count} guest(s), {eventDateLabel(ev[0])}.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ============ SCENE 6 · THANK YOU ============ */}
        <section
          className={sceneClass(5)}
          data-scene="5"
          aria-label="Thank you"
        >
          <img className="scene-bg" src={MEDALLION} alt="" />
          <div className="foot-scrim"></div>
          <div className="gold-frame"></div>
          <div className="thanks-foot">
            <h2 className="thankyou-title line d2">Thank You</h2>
            <p className="thankyou-sub line d3">
              {n0} &amp; {n1} · {eventDateLabel(ev[0])}
            </p>
            <button
              className="replay-btn line d4"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(0);
              }}
            >
              ↺ &nbsp;Replay
            </button>
            {mode === "demo" && <DemoCta template={d.template} />}
            <BrandingFooter />
          </div>
        </section>

        {/* butterflies drift above every scene */}
        <div className="butterflies" aria-hidden="true">
          <div className="bfly bfly-1">
            <svg viewBox="-26 -18 52 36">
              <use href="#bflyArt" />
            </svg>
          </div>
          <div className="bfly bfly-2">
            <svg viewBox="-26 -18 52 36">
              <use href="#bflyArt" />
            </svg>
          </div>
          <div className="bfly bfly-3">
            <svg viewBox="-26 -18 52 36">
              <use href="#bflyArt" />
            </svg>
          </div>
        </div>

        {current !== 0 && current !== 4 && current !== 5 && (
          <p className="scene-hint">Tap to continue</p>
        )}

        <nav className="dots" aria-label="Invitation scenes">
          {Array.from({ length: SCENE_COUNT }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to scene ${i + 1}`}
              className={i === current ? "on" : undefined}
              onClick={(e) => {
                e.stopPropagation();
                goTo(i);
              }}
            >
              <i />
            </button>
          ))}
        </nav>
      </main>
    </>
  );
}
