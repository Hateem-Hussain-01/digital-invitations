"use client";

import { useRef, useState } from "react";
import {
  countdownTargetFor,
  eventTimeLabel,
  formatLongDate,
  resolveData,
  type DesignProps,
} from "@/data/invite-types";
import { BdayCountdown, BirthdayRsvp, Em, Lines } from "../shared";

export function Bday1({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design bday" aria-label="Birthday design 1, First Birthday Pastel">
          <div className="design-label">
            <span className="tag">{d.tag}</span>
            <h2>{d.labelTitle ?? d.title}</h2>
            <p>{d.bestFor}</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-pastel opened" : "screen t-pastel"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">{d.kicker}</p>
              <h3 className="inv-name">{n0}</h3>
              <p className="inv-sub">{d.sub}</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">{formatLongDate(ev[0].date)}</p>
                <p>{eventTimeLabel(ev[0])}</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>{d.message}</p>
              <p className="cd-title">{d.countdownTitle}</p>
              <BdayCountdown target={countdownTargetFor(d)} />
              <div className="venue">
                <b>{ev[0].venue}</b>
                <Lines lines={ev[0].address} />
                <br />{preview ? <span className="dir-static">Get Directions</span> : <a href={ev[0].mapUrl} target="_blank" rel="noopener">Get Directions</a>}
              </div>
              <BirthdayRsvp slug={rsvpSlug} defaultCount={d.defaultCount ?? "2 Persons"} preview={preview} />
              {preview ? <span className="replay">↺ Replay Opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>}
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
                <div className="big-one">{d.age}</div>
                <h3>{d.coverTitle}</h3>
                <p>{d.coverSub}</p>
                <svg width="150" height="26" viewBox="0 0 150 26" aria-hidden="true" style={{marginTop: "14px"}}>
                  <g fill="#ffffff" opacity=".9"><ellipse cx="30" cy="17" rx="26" ry="9"/><ellipse cx="48" cy="12" rx="16" ry="8"/><ellipse cx="105" cy="17" rx="26" ry="9"/><ellipse cx="122" cy="12" rx="15" ry="8"/></g>
                </svg>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              {preview ? <span className="open-btn" aria-hidden="true"></span> : <button className="open-btn" type="button" aria-label={`Open ${n0}'s first birthday invitation`} onClick={() => setManualOpened(true)}></button>}
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

export function Bday2({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design bday" aria-label="Birthday design 2, Dinosaur Dig">
          <div className="design-label">
            <span className="tag">{d.tag}</span>
            <h2>{d.labelTitle ?? d.title}</h2>
            <p>{d.bestFor}</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-dino opened" : "screen t-dino"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">{d.kicker}</p>
              <h3 className="inv-name">{n0}</h3>
              <p className="inv-sub">{d.sub}</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">{formatLongDate(ev[0].date)}</p>
                <p>{eventTimeLabel(ev[0])}</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>{d.message}</p>
              <p className="cd-title">{d.countdownTitle}</p>
              <BdayCountdown target={countdownTargetFor(d)} />
              <div className="venue">
                <b>{ev[0].venue}</b>
                <Lines lines={ev[0].address} />
                <br />{preview ? <span className="dir-static">Get Directions</span> : <a href={ev[0].mapUrl} target="_blank" rel="noopener">Get Directions</a>}
              </div>
              <BirthdayRsvp slug={rsvpSlug} defaultCount={d.defaultCount ?? "2 Persons"} preview={preview} />
              {preview ? <span className="replay">↺ Replay Opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>}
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
                <h3><Em text={d.coverTitle ?? ""} em={d.coverEm} /></h3>
                <p>{d.coverSub}</p>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              {preview ? <span className="open-btn" aria-hidden="true"></span> : <button className="open-btn" type="button" aria-label={`Open ${n0}'s dinosaur birthday invitation`} onClick={() => setManualOpened(true)}></button>}
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

export function Bday3({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design bday" aria-label="Birthday design 3, Trip Around the Sun space theme">
          <div className="design-label">
            <span className="tag">{d.tag}</span>
            <h2>{d.labelTitle ?? d.title}</h2>
            <p>{d.bestFor}</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-space opened" : "screen t-space"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">{d.kicker}</p>
              <h3 className="inv-name">{n0}</h3>
              <p className="inv-sub">{d.sub}</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">{formatLongDate(ev[0].date)}</p>
                <p>{eventTimeLabel(ev[0])}</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>{d.message}</p>
              <p className="cd-title">{d.countdownTitle}</p>
              <BdayCountdown target={countdownTargetFor(d)} />
              <div className="venue">
                <b>{ev[0].venue}</b>
                <Lines lines={ev[0].address} />
                <br />{preview ? <span className="dir-static">Get Directions</span> : <a href={ev[0].mapUrl} target="_blank" rel="noopener">Get Directions</a>}
              </div>
              <BirthdayRsvp slug={rsvpSlug} defaultCount={d.defaultCount ?? "2 Persons"} preview={preview} />
              {preview ? <span className="replay">↺ Replay Opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>}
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
                <h3><Em text={d.coverTitle ?? ""} em={d.coverEm} /></h3>
                <p>{d.coverSub}</p>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Launch</span>
              </div>
              {preview ? <span className="open-btn" aria-hidden="true"></span> : <button className="open-btn" type="button" aria-label={`Open ${n0}'s space birthday invitation`} onClick={() => setManualOpened(true)}></button>}
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

export function Bday4({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design bday" aria-label="Birthday design 4, Gold Milestone 50th">
          <div className="design-label">
            <span className="tag">{d.tag}</span>
            <h2>{d.labelTitle ?? d.title}</h2>
            <p>{d.bestFor}</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-gold opened" : "screen t-gold"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">{d.kicker}</p>
              <h3 className="inv-name">{n0}</h3>
              <p className="inv-sub">{d.sub}</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">{formatLongDate(ev[0].date)}</p>
                <p>{eventTimeLabel(ev[0])}</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>{d.message}</p>
              <p className="cd-title">{d.countdownTitle}</p>
              <BdayCountdown target={countdownTargetFor(d)} />
              <div className="venue">
                <b>{ev[0].venue}</b>
                <Lines lines={ev[0].address} />
                <br />{preview ? <span className="dir-static">Get Directions</span> : <a href={ev[0].mapUrl} target="_blank" rel="noopener">Get Directions</a>}
              </div>
              <BirthdayRsvp slug={rsvpSlug} defaultCount={d.defaultCount ?? "2 Persons"} preview={preview} />
              {preview ? <span className="replay">↺ Replay Opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>}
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
                <div className="fifty">{d.age}</div>
                <h3>{d.coverTitle}</h3>
                <p>{d.coverSub}</p>
                <svg width="190" height="26" viewBox="0 0 190 26" aria-hidden="true" style={{marginTop: "12px"}}><g stroke="#d4af37" strokeWidth="1.6"><line x1="0" y1="13" x2="72" y2="13"/><line x1="118" y1="13" x2="190" y2="13"/></g><rect x="88" y="6" width="14" height="14" transform="rotate(45 95 13)" fill="none" stroke="#d4af37" strokeWidth="1.6"/></svg>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              {preview ? <span className="open-btn" aria-hidden="true"></span> : <button className="open-btn" type="button" aria-label={`Open ${n0}'s 50th birthday invitation`} onClick={() => setManualOpened(true)}></button>}
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

export function Bday5({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design bday" aria-label="Birthday design 5, Neon Disco 21st">
          <div className="design-label">
            <span className="tag">{d.tag}</span>
            <h2>{d.labelTitle ?? d.title}</h2>
            <p>{d.bestFor}</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-neon opened" : "screen t-neon"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">{d.kicker}</p>
              <h3 className="inv-name">{n0}</h3>
              <p className="inv-sub">{d.sub}</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">{formatLongDate(ev[0].date)}</p>
                <p>{eventTimeLabel(ev[0])}</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>{d.message}</p>
              <p className="cd-title">{d.countdownTitle}</p>
              <BdayCountdown target={countdownTargetFor(d)} />
              <div className="venue">
                <b>{ev[0].venue}</b>
                <Lines lines={ev[0].address} />
                <br />{preview ? <span className="dir-static">Get Directions</span> : <a href={ev[0].mapUrl} target="_blank" rel="noopener">Get Directions</a>}
              </div>
              <BirthdayRsvp slug={rsvpSlug} defaultCount={d.defaultCount ?? "2 Persons"} preview={preview} />
              {preview ? <span className="replay">↺ Replay Opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>}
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
                <p>{d.coverSub}</p>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              {preview ? <span className="open-btn" aria-hidden="true"></span> : <button className="open-btn" type="button" aria-label={`Open ${n0}'s 21st birthday invitation`} onClick={() => setManualOpened(true)}></button>}
            </div>
            <div className="notch"></div>
          </div></div>
        </section>

        
  );
}

export function Bday6({ data, mode, rsvpSlug, previewHover, preview }: DesignProps) {
  const d = resolveData(data);
  const n0 = d.names[0] ?? "";
  const n1 = d.names[1] ?? "";
  const ev = d.events;

  const [manualOpened, setManualOpened] = useState(false);
  const opened = previewHover === true ? true : manualOpened;
  const inviteRef = useRef<HTMLDivElement>(null);
  const replay = () => {
    setManualOpened(false);
    if (inviteRef.current) inviteRef.current.scrollTop = 0;
  };
  return (

        <section className="design bday" aria-label="Birthday design 6, Berry Sweet Sixteen">
          <div className="design-label">
            <span className="tag">{d.tag}</span>
            <h2>{d.labelTitle ?? d.title}</h2>
            <p>{d.bestFor}</p>
          </div>
          <div className="phone"><div className={opened ? "screen t-berry opened" : "screen t-berry"}>
            <div className="invite" ref={inviteRef}>
              <p className="kicker">{d.kicker}</p>
              <h3 className="inv-name">{n0}</h3>
              <p className="inv-sub">{d.sub}</p>
              <div className="divider"><i></i></div>
              <div className="meta">
                <p className="when">{formatLongDate(ev[0].date)}</p>
                <p>{eventTimeLabel(ev[0])}</p>
              </div>
              <p className="details" style={{marginTop: "14px"}}>{d.message}</p>
              <p className="cd-title">{d.countdownTitle}</p>
              <BdayCountdown target={countdownTargetFor(d)} />
              <div className="venue">
                <b>{ev[0].venue}</b>
                <Lines lines={ev[0].address} />
                <br />{preview ? <span className="dir-static">Get Directions</span> : <a href={ev[0].mapUrl} target="_blank" rel="noopener">Get Directions</a>}
              </div>
              <BirthdayRsvp slug={rsvpSlug} defaultCount={d.defaultCount ?? "2 Persons"} preview={preview} />
              {preview ? <span className="replay">↺ Replay Opening</span> : <button className="replay" type="button" onClick={replay}>↺ Replay Opening</button>}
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
                <p>{d.coverSub}</p>
                <svg width="130" height="20" viewBox="0 0 130 20" aria-hidden="true" style={{marginTop: "10px"}}>
                  <g><circle cx="18" cy="10" r="4" fill="#f6c6cd"/><circle cx="14" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="22" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="14" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="22" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="18" cy="10" r="2.2" fill="#e8a13c"/>
                  <circle cx="65" cy="10" r="4" fill="#f6c6cd"/><circle cx="61" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="69" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="61" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="69" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="65" cy="10" r="2.2" fill="#e8a13c"/>
                  <circle cx="112" cy="10" r="4" fill="#f6c6cd"/><circle cx="108" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="116" cy="7" r="3.4" fill="#f6c6cd"/><circle cx="108" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="116" cy="13" r="3.4" fill="#f6c6cd"/><circle cx="112" cy="10" r="2.2" fill="#e8a13c"/></g>
                </svg>
                <span className="tap-hint"><span className="pulse-dot"></span>Tap to Open</span>
              </div>
              {preview ? <span className="open-btn" aria-hidden="true"></span> : <button className="open-btn" type="button" aria-label={`Open ${n0}'s berry sweet sixteen invitation`} onClick={() => setManualOpened(true)}></button>}
            </div>
            <div className="notch"></div>
          </div></div>
        </section>
  );
}
