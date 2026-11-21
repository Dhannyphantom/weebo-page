import { TIERS } from "@/lib/copy";
import { vars } from "@/lib/css";
import { Ph } from "./Ph";

export function League() {
  return (
    <section id="league" className="nightsec" style={{ paddingTop: 90 }}>
      <div className="wrap">
        <h2 className="d rv">Climb a league of thirty.</h2>
        <p className="sub rv" style={vars({ "--d": ".1s" })}>
          Every thirty days you join a cohort of thirty weebs. The top finishers move up a tier. Earn XP and the board moves with you.
        </p>
        <div className="lad" id="lad">
          {TIERS.map((t, i) => (
            <div key={t.name} style={vars({ "--h": t.h + "%", "--i": i })}>
              <Ph k="p" n={11 + i} />
              {t.name}
              <span className="d">{i + 1}</span>
            </div>
          ))}
        </div>
        <div className="fair">
          <p className="rv">Rankings follow fixed, published rules. No AI decides them.</p>
          <p className="rv" style={vars({ "--d": ".1s" })}>
            Weebo+ sells insight and style, never XP, votes or an edge.
          </p>
          <p className="rv" style={vars({ "--d": ".2s" })}>
            Report, block or mute anyone, anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
