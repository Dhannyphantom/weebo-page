"use client";

import { useState } from "react";
import { vars } from "@/lib/css";
import { useCatalog } from "./CatalogProvider";
import { Count } from "./Count";
import { ArtImg, CoverChip } from "./Ph";

const IDLE = "Who is more iconic? Percentages unlock after your vote.";

export function Arena() {
  const { catalog } = useCatalog();
  const X = catalog.matchups;
  const [ci, setCi] = useState(0);
  const [pick, setPick] = useState<0 | 1 | null>(null);
  const [bar, setBar] = useState(50);

  const x = X.length ? X[Math.min(ci, X.length - 1)] : undefined;
  const fa = x?.a.fav || 1;
  const fb = x?.b.fav || 1;
  const pa = x ? Math.round((100 * fa) / (fa + fb)) : 62;
  const pcts = [pa, 100 - pa];
  const names = [x?.a.name ?? "Light", x?.b.name ?? "L"];
  const voted = pick !== null;

  const vote = (k: 0 | 1) => {
    if (voted) return;
    setPick(k);
    setTimeout(() => setBar(pa), 100);
  };

  const next = () => {
    setPick(null);
    setBar(50);
    if (X.length > 1) {
      let i = ci;
      while (i === ci) i = (Math.random() * X.length) | 0;
      setCi(i);
    }
  };

  return (
    <section id="arena">
      <div className="wrap">
        <h2 className="d rv">Pick first. Peek later.</h2>
        <p className="sub rv" style={vars({ "--d": ".1s" })}>
          Results stay sealed until you vote. Tap a side to try it.
        </p>
        <div className="rv" id="ar" style={vars({ "--d": ".15s" })}>
          <div className={`arena${voted ? " voted" : ""}`}>
            <button className={`side l${pick === 0 ? " pick" : ""}`} data-c="Vote" aria-label={"Vote " + names[0]} onClick={() => vote(0)}>
              <ArtImg src={x?.a.img} />
              <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
                <circle cx="150" cy="140" r="96" fill="#fff" opacity=".15" />
                <circle cx="150" cy="140" r="52" fill="#cfd6e6" />
                <path d="M20 400 Q100 250 150 270 T290 400Z" fill="#1b2748" opacity=".85" />
              </svg>
              <CoverChip cover={x?.cover} />
              <span className="nm d">{names[0]}</span>
              <span className="tap">Tap to vote</span>
              <span className="res">
                <Count className="d" to={pcts[0]} run={voted} dur={1300} />
                <small>your pick</small>
              </span>
            </button>
            <button className={`side r${pick === 1 ? " pick" : ""}`} data-c="Vote" aria-label={"Vote " + names[1]} onClick={() => vote(1)}>
              <ArtImg src={x?.b.img} />
              <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
                <circle cx="190" cy="120" r="80" fill="#fff" opacity=".22" />
                <path d="M80 400 L150 120 L230 400Z" fill="#e0301e" opacity=".9" />
                <path d="M0 320 L300 220" stroke="#161b26" strokeWidth="10" opacity=".6" />
              </svg>
              <CoverChip cover={x?.cover} />
              <span className="nm d">{names[1]}</span>
              <span className="tap">Tap to vote</span>
              <span className="res">
                <Count className="d" to={pcts[1]} run={voted} dur={1300} />
                <small>your pick</small>
              </span>
            </button>
            <div className="vs d">VS</div>
          </div>
        </div>
        <div className="bar">
          <i style={{ width: bar + "%" }} />
          <b />
        </div>
        <div className="note" id="note">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: voted ? "rotate(360deg)" : undefined }}
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span aria-live="polite">
            {!voted
              ? IDLE
              : X.length
                ? "Vote locked. 50 XP held in escrow. The split is each character’s share of MyAnimeList favorites."
                : "Vote locked. 50 XP held in escrow until voting closes."}
          </span>
        </div>
        <button className={`pill sm ghost`} id="again" data-c="Next" onClick={next} style={voted && X.length ? { opacity: 1, visibility: "visible", transform: "none" } : undefined}>
          <i />
          <b>Next matchup</b>
        </button>
      </div>
    </section>
  );
}
