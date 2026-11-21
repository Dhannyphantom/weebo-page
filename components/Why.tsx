"use client";

import { useState } from "react";
import { vars } from "@/lib/css";
import { Count } from "./Count";
import { Ph } from "./Ph";

export function Why() {
  const [revealed, setRevealed] = useState(false);
  return (
    <section id="why" style={{ paddingTop: 40 }}>
      <div className="wrap">
        <h2 className="d rv">Taste, with something at stake.</h2>
        <div className="bento">
          <div className="bx dk s4 rv" data-tilt="">
            <h3>Back your pick with XP. It waits in escrow until voting closes.</h3>
            <p>Win and your stake comes back with your share of the pot. It is play XP, never bought or sold.</p>
            <div className="esc">
              <i />
            </div>
            <Ph k="a" n={3} className="peek" />
          </div>
          <div className="bx lm s2 rv" style={vars({ "--d": ".1s" })} data-tilt="">
            <h3>Spoilers stay blurred.</h3>
            <p>Hover or tap to reveal, or leave them sealed.</p>
            <button type="button" className="blur" data-rev={revealed ? "" : undefined} aria-pressed={revealed} aria-label="Reveal spoiler tiles" onClick={() => setRevealed((r) => !r)}>
              {[5, 6, 7].map((n) => (
                <span key={n}>
                  <Ph k="a" n={n} />
                </span>
              ))}
            </button>
          </div>
          <div className="bx s3 rv" data-tilt="">
            <h3>Find your anime twin.</h3>
            <p>Matches come from favorites, vibes and how you voted.</p>
            <div className="match">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle className="t" cx="50" cy="50" r="42" fill="none" strokeWidth="7" />
                <circle className="v" cx="50" cy="50" r="42" fill="none" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 50 50)" />
              </svg>
              <Count className="d" to={94} />
              <div className="pair">
                <Ph k="p" n={7} />
                <Ph k="p" n={8} />
              </div>
            </div>
          </div>
          <div className="bx s3 rv" style={vars({ "--d": ".1s" })} data-tilt="">
            <h3>Argue it out.</h3>
            <p>Arena battles open a debate once you vote. Rate the sharpest takes, reply in threads.</p>
            <div className="deb">
              <div>
                <Ph k="p" n={9} />
                <p>Charisma beats cruelty. Every time.</p>
              </div>
              <div className="r">
                <Ph k="p" n={10} />
                <p>Cruelty is the charisma.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
