"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  countdownTargetFor,
  datelineParts,
  dayOrdinal,
  eventDateLabel,
  eventTimeLabel,
  initials,
  monthYear,
  resolveData,
  type DesignProps,
} from "@/data/invite-types";
import { Countdown, Em, Lines, WeddingRsvp } from "../shared";

/** Cover open affordance (click + keyboard). In grid-preview mode the
 *  design sits inside the card's outer Link, so the cover renders fully
 *  inert: no click handler, no keyboard affordance, no button role. */
function coverOpenProps(
  preview: boolean | undefined,
  label: string,
  open: () => void,
  openOnKey: (e: KeyboardEvent) => void,
): {
  onClick?: () => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  role?: "button";
  tabIndex?: number;
  "aria-label"?: string;
} {
  if (preview) return {};
  return {
    onClick: open,
    onKeyDown: openOnKey,
    role: "button",
    tabIndex: 0,
    "aria-label": label,
  };
}

export function Design1({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
  return (

        <section className="design" aria-label="Design 1, Sheesh Mahal by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
          </div>

          <div className={opened ? "phone d1 opened" : "phone d1"} id="phone1">
            <div className="screen">
              <div className="scroll" id="scroll1" ref={scrollRef}>
                <div className="d1-inner">
                  <p className="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">{n0}<span className="amp">&amp;</span>{n1}</h3>
                  <p className="dateline">{d.dateline}</p>

                  <div className="orn"><i></i></div>

                  <h3 className="sec">The Letter</h3>
                  <p className="body-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec">Our Families</h3>
                  <div className="fam-grid">
                    <div className="fam">
                      <p className="role">The Groom</p>
                      <p className="who">{d.fullNames?.[0] ?? n0}<br />{d.familyRoles?.[0] ?? "son of"}<br />{d.parents?.[0] ?? ""}</p>
                    </div>
                    <div className="fam">
                      <p className="role">The Bride</p>
                      <p className="who">{d.fullNames?.[1] ?? n1}<br />{d.familyRoles?.[1] ?? "daughter of"}<br />{d.parents?.[1] ?? ""}</p>
                    </div>
                  </div>

                  <h3 className="sec">The Festivities</h3>

                  <div className="event">
                    <svg className="arch-ic" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 3 C30 10 38 14 38 24 L38 49 L6 49 L6 24 C6 14 14 10 22 3 Z" fill="none" stroke="#e9c979" strokeWidth="2"/><path d="M22 10 C27 15 32 18 32 25 L32 43 L12 43 L12 25 C12 18 17 15 22 10 Z" fill="rgba(233,201,121,.14)" stroke="#b98a2f" strokeWidth="1.2"/><circle cx="22" cy="30" r="3.4" fill="#e9c979"/></svg>
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                    {ev[0].note ? <p className="dress">{ev[0].note}</p> : null}
                  </div>

                  <div className="event">
                    <svg className="arch-ic" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 3 C30 10 38 14 38 24 L38 49 L6 49 L6 24 C6 14 14 10 22 3 Z" fill="none" stroke="#e9c979" strokeWidth="2"/><path d="M22 10 C27 15 32 18 32 25 L32 43 L12 43 L12 25 C12 18 17 15 22 10 Z" fill="rgba(233,201,121,.14)" stroke="#b98a2f" strokeWidth="1.2"/><circle cx="22" cy="30" r="3.4" fill="#e9c979"/></svg>
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>

                  <div className="event">
                    <svg className="arch-ic" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 3 C30 10 38 14 38 24 L38 49 L6 49 L6 24 C6 14 14 10 22 3 Z" fill="none" stroke="#e9c979" strokeWidth="2"/><path d="M22 10 C27 15 32 18 32 25 L32 43 L12 43 L12 25 C12 18 17 15 22 10 Z" fill="rgba(233,201,121,.14)" stroke="#b98a2f" strokeWidth="1.2"/><circle cx="22" cy="30" r="3.4" fill="#e9c979"/></svg>
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec">Counting the Days</h3>
                  <Countdown target={countdownTargetFor(d)} variant="row" />

                  <h3 className="sec">RSVP</h3>
                  <p className="body-txt">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f1" preview={preview} />

                  <h3 className="sec">A Dua for the Couple</h3>
                  <p className="dua-ar">بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ</p>
                  <p className="dua-en">&ldquo;May Allah bless you both, shower His blessings upon you, and unite you both in goodness.&rdquo;</p>

                  <p className="foot">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Doors overlay */}
              <div className="doors" id="doors1" {...(preview ? {} : { onClick: () => setManualOpened(true) })}>
                <div className="door left"></div>
                <div className="door right"></div>
                <div className="door-brand">
                  <p className="b1">{d.designer} · {d.title}</p>
                  <p className="b2">{n0} &amp; {n1}</p>
                </div>
                {preview ? (
                  <span className="medallion" id="medallion1" aria-hidden="true">
                    <svg viewBox="0 0 62 62" aria-hidden="true"><g fill="none" stroke="#5e430e" strokeWidth="1.6"><circle cx="31" cy="31" r="27" strokeOpacity=".55"/><circle cx="31" cy="31" r="19"/></g><g fill="#5e430e"><path d="M31 16 L34.5 27.5 L46 31 L34.5 34.5 L31 46 L27.5 34.5 L16 31 L27.5 27.5 Z"/><circle cx="31" cy="31" r="3.2" fill="#fdf3d0"/></g></svg>
                  </span>
                ) : (
                  <button className="medallion" id="medallion1" onClick={() => setManualOpened(true)} type="button" aria-label="Open the Sheesh Mahal invitation">
                    <svg viewBox="0 0 62 62" aria-hidden="true"><g fill="none" stroke="#5e430e" strokeWidth="1.6"><circle cx="31" cy="31" r="27" strokeOpacity=".55"/><circle cx="31" cy="31" r="19"/></g><g fill="#5e430e"><path d="M31 16 L34.5 27.5 L46 31 L34.5 34.5 L31 46 L27.5 34.5 L16 31 L27.5 27.5 Z"/><circle cx="31" cy="31" r="3.2" fill="#fdf3d0"/></g></svg>
                  </button>
                )}
                <p className="door-hint">Touch the medallion to enter</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design2({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 2, Royal Mughal by Ghazia Creatives">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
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
                      <p className="d18">{dayOrdinal(ev[0].date)}</p>
                      <p className="dmon">{monthYear(ev[0].date)}</p>
                    </div>
                  </div>

                  <h3 className="script couple">{n0}</h3>
                  <p className="daughter">{d.familyRoles?.[0] ?? "daughter of"} {d.parents?.[0] ?? ""}</p>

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
                  <Countdown target={countdownTargetFor(d)} variant="circles" />

                  <h3 className="sec">Our Timeline</h3>
                  <div className="timeline">
                    <div className="tl-item">
                      <h4>{ev[0].name}</h4>
                      <p className="tt">{eventTimeLabel(ev[0])}</p>
                      <p>{ev[0].description}</p>
                    </div>
                    <div className="tl-item">
                      <h4>{ev[1].name}</h4>
                      <p className="tt">{eventTimeLabel(ev[1])}</p>
                      <p>{ev[1].description}</p>
                    </div>
                    <div className="tl-item">
                      <h4>{ev[2].name}</h4>
                      <p className="tt">{eventTimeLabel(ev[2])}</p>
                      <p>{ev[2].description}</p>
                    </div>
                  </div>

                  <h3 className="sec">The Venue</h3>
                  <div className="venue-box">
                    <p className="vname">{d.venueName}</p>
                    <p><Lines lines={d.venueAddress} /></p>
                  </div>

                  <h3 className="sec">RSVP</h3>
                  <p style={{fontSize: "17.5px", fontStyle: "italic", color: "#5d4a28", margin: "0"}}>Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f2" preview={preview} />

                  <p className="foot">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Curtains overlay */}
              <div className="curtains" id="curtains2" {...coverOpenProps(preview, "Open the Royal Mughal invitation", () => setManualOpened(true), openOnKey)}>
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
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design3({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 3, Siyah-o-Zar by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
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
                    <h3 className="script names">{n0}<span className="amp">&amp;</span>{n1}</h3>
                    <p className="honour">request the honour of your presence at their wedding</p>
                    <p className="urdu">آپ کی آمد ہمارے لیے باعثِ مسرت ہوگی</p>
                  </div>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target={countdownTargetFor(d)} variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>{d.venueName}</b><Lines lines={d.venueAddress} /></p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f3" preview={preview} />

                  <p className="foot-note">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Veil: black palace doors */}
              <div className="open-veil" {...coverOpenProps(preview, "Open the Siyah-o-Zar invitation", () => setManualOpened(true), openOnKey)}>
                <div className="sz-door left"></div>
                <div className="sz-door right"></div>
                <div className="veil-brand">
                  <p className="b1">{d.designer} · {d.title}</p>
                  <p className="b2">{n0} &amp; {n1}</p>
                </div>
                <div className="sz-seal"><span>{initials(n0, n1)}</span></div>
                <p className="veil-hint">Tap the seal to enter</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design4({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 4, Motia Raat by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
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
                  <h3 className="script names">{n0}<span className="amp">&amp;</span>{n1}</h3>
                  <p className="dateline">{d.dateline}</p>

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
                  <p className="letter-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec-h">Counting the Nights</h3>
                  <Countdown target={countdownTargetFor(d)} variant="circles" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>{d.venueName}</b><Lines lines={d.venueAddress} /></p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f4" preview={preview} />

                  <p className="foot-note">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Veil: jasmine garland curtains */}
              <div className="open-veil" {...coverOpenProps(preview, "Open the Motia Raat invitation", () => setManualOpened(true), openOnKey)}>
                <div className="mr-curtain left"></div>
                <div className="mr-curtain right"></div>
                <div className="veil-brand">
                  <p className="b1">{d.designer} · {d.title}</p>
                  <p className="b2">{n0} &amp; {n1}</p>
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
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design5({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 5, Kashi Mahal by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
          </div>

          <div className={opened ? "phone d5 opened" : "phone d5"} id="phone5">
            <div className="screen">
              <div className="scroll" ref={scrollRef}>
                <div className="d5-inner">
                  <div className="tile-band" aria-hidden="true"></div>
                  <p className="caps together">Together with their families</p>
                  <h3 className="script names">{n0}<span className="amp">&amp;</span>{n1}</h3>
                  <p className="dateline">{d.dateline}</p>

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
                  <p className="letter-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target={countdownTargetFor(d)} variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>{d.venueName}</b><Lines lines={d.venueAddress} /></p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f5" preview={preview} />

                  <p className="foot-note">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Veil: brick arch gates */}
              <div className="open-veil" {...coverOpenProps(preview, "Open the Kashi Mahal invitation", () => setManualOpened(true), openOnKey)}>
                <div className="km-gate left"></div>
                <div className="km-gate right"></div>
                <div className="veil-brand">
                  <p className="b1">{d.designer} · {d.title}</p>
                  <p className="b2">{n0} &amp; {n1}</p>
                </div>
                <div className="km-medal"><span>{initials(n0, n1)}</span></div>
                <p className="veil-hint">Tap to enter the courtyard</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design6({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 6, Gulistan by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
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
                  <h3 className="script names">{n0}<span className="amp">&amp;</span>{n1}</h3>
                  <p className="invite-line">invite you to celebrate their wedding</p>
                  <p className="dateline">{d.dateline}</p>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target={countdownTargetFor(d)} variant="circles" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>{d.venueName}</b><Lines lines={d.venueAddress} /></p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f6" preview={preview} />

                  <p className="foot-note">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Veil: rose-covered panels */}
              <div className="open-veil" {...coverOpenProps(preview, "Open the Gulistan invitation", () => setManualOpened(true), openOnKey)}>
                <div className="gl-panel left"></div>
                <div className="gl-panel right"></div>
                <div className="veil-brand">
                  <p className="b1">{d.designer} · {d.title}</p>
                  <p className="b2">{n0} &amp; {n1}</p>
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
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design7({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;
  const dl = datelineParts(ev[1]?.date ?? "");

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 7, Noor Mahal by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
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
                  <h3 className="script names">{n0}<span className="weds">weds</span>{n1}</h3>
                  <p className="dateline">{dl.weekday} <b>{dl.day}</b> {dl.month} · {dl.year}</p>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target={countdownTargetFor(d)} variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>{d.venueName}</b><Lines lines={d.venueAddress} /></p>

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
                  <p className="rsvp-note">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f7" preview={preview} />

                  <p className="foot-note">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Veil: ivory cover that lifts */}
              <div className="open-veil" {...coverOpenProps(preview, "Open the Noor Mahal invitation", () => setManualOpened(true), openOnKey)}>
                <div className="nm-cover"></div>
                <div className="veil-brand">
                  <p className="b1">{d.designer} · {d.title}</p>
                  <p className="b2">{n0} weds {n1}</p>
                </div>
                <div className="nm-seal"><span>{initials(n0, n1)}</span></div>
                <p className="veil-hint">Tap the seal to open</p>
              </div>

              <div className="notch"></div>
            </div>
          </div>
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>

        
  );
}

export function Design8({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const scrollRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
    const openOnKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setManualOpened(true);
      }
    };
  return (

        <section className="design" aria-label="Design 8, Written in the Stars by Aqd Invites">
          <div className="design-label">
            <p className="no">{d.designNo}</p>
            <h2>{d.designer} - “{d.title}”</h2>
            <p>{d.source}</p>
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
                  <h3 className="script names">{n0}<span className="amp">&amp;</span>{n1}</h3>
                  <p className="dateline">{d.dateline}</p>

                  <div className="orn"><i></i></div>

                  <h3 className="sec-h">The Letter</h3>
                  <p className="letter-txt"><Em text={d.message ?? ""} em={d.messageEm} /></p>

                  <h3 className="sec-h">The Festivities</h3>
                  <div className="ev-card">
                    <h4>{ev[0].name}</h4>
                    <p className="when">{eventDateLabel(ev[0])}<br />{eventTimeLabel(ev[0])}</p>
                    <p className="where">{ev[0].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[1].name}</h4>
                    <p className="when">{eventDateLabel(ev[1])}<br />{eventTimeLabel(ev[1])}</p>
                    <p className="where">{ev[1].venue}</p>
                  </div>
                  <div className="ev-card">
                    <h4>{ev[2].name}</h4>
                    <p className="when">{eventDateLabel(ev[2])}<br />{eventTimeLabel(ev[2])}</p>
                    <p className="where">{ev[2].venue}</p>
                  </div>

                  <h3 className="sec-h">Counting the Days</h3>
                  <Countdown target={countdownTargetFor(d)} variant="row" />

                  <h3 className="sec-h">The Venue</h3>
                  <p className="venue-line"><b>{d.venueName}</b><Lines lines={d.venueAddress} /></p>

                  <h3 className="sec-h">RSVP</h3>
                  <p className="rsvp-note">Kindly respond by {d.rsvpDeadline}.</p>
                  <WeddingRsvp slug={rsvpSlug} uid="f8" preview={preview} />

                  <p className="foot-note">{d.designer} · {d.title}</p>
                </div>
              </div>

              {/* Veil: the great mandala */}
              <div className="open-veil ws-veil" {...coverOpenProps(preview, "Open the Written in the Stars invitation", () => setManualOpened(true), openOnKey)}>
                <div className="veil-brand">
                  <p className="b1">{d.designer}</p>
                  <p className="b2">{d.title}</p>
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
          {preview ? <span className="replay">↺ Replay opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay opening</button>}
        </section>
  );
}
