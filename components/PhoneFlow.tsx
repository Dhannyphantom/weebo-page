"use client";

import { useEffect, useRef, useState } from "react";
import { CHIPS, STEPS } from "@/lib/copy";
import { vars } from "@/lib/css";
import { onScrollFrame, trackVisible, V } from "@/lib/observe";
import { Count } from "./Count";
import { Nm, Ph } from "./Ph";

const TABS = [
  { label: "Home", d: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>' },
  { label: "Battle", d: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>' },
  { label: "Likes", d: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>' },
  { label: "League", d: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>' },
  { label: "Profile", d: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>' },
];

function TabBar({ active }: { active: number }) {
  return (
    <div className="tb">
      {TABS.map((t, k) => (
        <i key={t.label} className={k === active ? "on" : undefined}>
          <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: t.d }} />
          {k === active ? t.label : null}
        </i>
      ))}
    </div>
  );
}

export function PhoneFlow() {
  const section = useRef<HTMLElement>(null);
  const pw = useRef<HTMLDivElement>(null);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const [cur, setCur] = useState(0);
  const [voted, setVoted] = useState(false);

  /* scroll drives the active step, the progress line of each step and the phone's tilt */
  useEffect(() => {
    const sec = section.current;
    if (!sec) return;
    let last = -1;
    const stop = trackVisible(sec, "flow");
    const off = onScrollFrame(() => {
      if (V.flow === false) return;
      const r = sec.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)));
      const f = p * STEPS.length;
      const i = Math.floor(f);
      steps.current.forEach((l, k) => l?.style.setProperty("--f", String(k < i ? 1 : k === i ? f - i : 0)));
      if (i !== last) {
        last = i;
        setCur(i);
      }
      pw.current?.style.setProperty("--ry", (p - 0.5) * -16 + "deg");
    });
    return () => {
      stop();
      off();
    };
  }, []);

  /* on the vote screen the tap lands after a beat and the result counts up */
  useEffect(() => {
    if (cur !== 1) return;
    const t = setTimeout(() => setVoted(true), 2000);
    return () => {
      clearTimeout(t);
      setVoted(false);
    };
  }, [cur]);

  const s = (k: number, extra = "") => `s${cur === k ? " on" : ""}${extra}`;

  return (
    <section id="flow" ref={section}>
      <div className="fs">
        <div className="wrap fg">
          <div className="ft">
            <h2 className="d">From first tap to top of the league.</h2>
            <ol className="steps">
              {STEPS.map((st, k) => (
                <li key={st.title} ref={(el) => void (steps.current[k] = el)} className={cur === k ? "on" : undefined}>
                  <b>{st.title}</b>
                  <p>{st.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="pw" id="pw" ref={pw}>
            {CHIPS.map((c, k) => (
              <div key={c} className={`chip c${k + 1}${cur === k ? " on" : ""}`}>
                {c}
              </div>
            ))}
            <div className="pf">
              <div className="pn" aria-hidden="true">
                <span className="nt" />
                <span className="sb">9:41</span>
                <div className="scr">
                  {/* 1 · home */}
                  <div className={s(0)}>
                    <div className="row st" style={vars({ "--i": 0 })}>
                      <span className="d lg">WEEBO</span>
                      <span className="xp">500 XP</span>
                    </div>
                    <div className="row st" style={vars({ "--i": 1 })}>
                      <Ph k="p" n={0} className="av" />
                      <div>
                        <b>Hey, weeb</b>
                        <small>Level 4</small>
                      </div>
                    </div>
                    <div className="hc st" style={vars({ "--i": 2 })}>
                      <div className="im">
                        <Ph k="xa" n={1} />
                      </div>
                      <div className="im">
                        <Ph k="xb" n={1} />
                      </div>
                      <span className="vsb d">VS</span>
                      <div className="cp">
                        <small>ARENA, 100 XP</small>
                        <b>
                          <Nm k="xa" n={1}>Naruto</Nm> vs <Nm k="xb" n={1}>Sasuke</Nm>
                        </b>
                      </div>
                    </div>
                    <div className="q st" style={vars({ "--i": 3 })}>
                      {["Create", "Wallet", "League", "Taste"].map((q) => (
                        <div key={q}>
                          <i />
                          {q}
                        </div>
                      ))}
                    </div>
                    <div className="gl st" style={vars({ "--i": 4 })}>
                      <b>Quick battles</b>
                      <small>Pick in seconds, see results after you vote</small>
                    </div>
                    <div className="gl row st" style={vars({ "--i": 5 })}>
                      <div>
                        <b>Taste match</b>
                        <small>94% with mika.k</small>
                      </div>
                      <span className="xp">94%</span>
                    </div>
                    <TabBar active={0} />
                  </div>

                  {/* 2 · vote */}
                  <div className={s(1, voted ? " vt" : "")}>
                    <div className="d tt st" style={vars({ "--i": 0 })}>
                      BETTER
                      <br />
                      VILLAIN?
                    </div>
                    <div className="duel st" style={vars({ "--i": 1 })}>
                      <div className="sd">
                        <div className="im">
                          <Ph k="xa" n={0} />
                          <span className="tp" />
                          <div className="ov">
                            <Count className="d" to={62} run={voted} />
                            <em>your pick</em>
                          </div>
                        </div>
                        <b>
                          <Nm k="xa" n={0}>Light</Nm>
                        </b>
                      </div>
                      <span className="vsb d">VS</span>
                      <div className="sd">
                        <div className="im">
                          <Ph k="xb" n={0} />
                          <div className="ov">
                            <Count className="d" to={38} run={voted} />
                          </div>
                        </div>
                        <b>
                          <Nm k="xb" n={0}>L</Nm>
                        </b>
                      </div>
                    </div>
                    <div className="gl hn st" style={vars({ "--i": 2 })}>
                      <span className="b1">
                        <small>1,284 weebs have voted</small>
                      </span>
                      <span className="b2">
                        <b>Vote locked, 100 XP in escrow</b>
                      </span>
                    </div>
                    <TabBar active={1} />
                  </div>

                  {/* 3 · arguments */}
                  <div className={s(2)}>
                    <div className="gl st" style={vars({ "--i": 0 })}>
                      <b>Vote locked in</b>
                      <small>100 XP held in escrow until voting closes in 23h</small>
                      <div className="bar2">
                        <i />
                      </div>
                    </div>
                    <b className="sec st" style={vars({ "--i": 1 })}>
                      ARGUMENTS
                    </b>
                    <div className="gl arg st" style={vars({ "--i": 2 })}>
                      <Ph k="p" n={1} className="av" />
                      <div>
                        <b>mika.k</b>
                        <em>
                          <Nm k="xa" n={0} pre="Team ">Light</Nm>
                        </em>
                        <p>Charisma beats cruelty. Every time.</p>
                        <span className="rt">▲ 24</span>
                      </div>
                    </div>
                    <div className="gl arg st" style={vars({ "--i": 3 })}>
                      <Ph k="p" n={2} className="av" />
                      <div>
                        <b>tobi_88</b>
                        <em>
                          <Nm k="xb" n={0} pre="Team ">L</Nm>
                        </em>
                        <p>Cruelty is the charisma.</p>
                        <span className="rt">▲ 31</span>
                      </div>
                    </div>
                    <div className="gl arg st" style={vars({ "--i": 4 })}>
                      <Ph k="p" n={6} className="av" />
                      <div>
                        <b>dami.k</b>
                        <em>
                          <Nm k="xb" n={0} pre="Team ">L</Nm>
                        </em>
                        <p>L never loses a mind game.</p>
                        <span className="rt">▲ 12</span>
                      </div>
                    </div>
                    <div className="btn st" style={vars({ "--i": 5 })}>
                      Add your argument
                    </div>
                    <TabBar active={1} />
                  </div>

                  {/* 4 · league */}
                  <div className={s(3)}>
                    <div className="cr st" style={vars({ "--i": 0 })}>
                      <svg viewBox="0 0 100 100">
                        <defs>
                          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#FFE58A" />
                            <stop offset="1" stopColor="#C9772F" />
                          </linearGradient>
                        </defs>
                        <path d="M50 6L88 28V72L50 94L12 72V28Z" fill="url(#cg)" />
                        <path d="M50 22L74 36V64L50 78L26 64V36Z" fill="#8F5410" opacity=".55" />
                        <path d="M50 32L55 46H70L58 55L62 69L50 60L38 69L42 55L30 46H45Z" fill="#fff" />
                      </svg>
                      <b className="d" style={{ fontSize: 16 }}>
                        KAGE LEAGUE
                      </b>
                      <small>Season 12, 9 days left</small>
                    </div>
                    <span className="zn st" style={vars({ "--i": 1 })}>
                      PROMOTION ZONE ▲
                    </span>
                    {[
                      { n: 1, p: 1, who: "mika.k", xp: "1,820 XP", me: false },
                      { n: 2, p: 2, who: "tobi_88", xp: "1,540 XP", me: false },
                      { n: 3, p: 5, who: "You", xp: "1,240 XP", me: true },
                      { n: 4, p: 6, who: "dami.k", xp: "1,190 XP", me: false },
                    ].map((r, k) => (
                      <div key={r.who} className={`lr${r.me ? " me" : ""} st`} style={vars({ "--i": k + 2 })}>
                        <span className="d">{r.n}</span>
                        <Ph k="p" n={r.p} className="av" />
                        <b>{r.who}</b>
                        <span>{r.xp}</span>
                      </div>
                    ))}
                    <TabBar active={3} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
