"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { fb } from "@/lib/art";
import {
  buildEvent,
  cdt,
  createViewport,
  layoutBracket,
  left,
  pickEntrants,
  winOf,
  type Entrant,
  type Match,
  type TEvent,
  type Viewport,
} from "@/lib/bracket";
import { EVENT_DEFS } from "@/lib/copy";
import { V, lockScroll, onceVisible, prefersReducedMotion, trackVisible } from "@/lib/observe";
import { vars } from "@/lib/css";
import { storeLinks } from "@/lib/site";
import { useCatalog } from "./CatalogProvider";
import { Icon } from "./Icon";
import { Pill } from "./Pill";

const Avi = ({ s }: { s: Entrant | null }) =>
  s ? <img src={s.img || fb(s.name)} alt="" referrerPolicy="no-referrer" draggable={false} data-k="ev" data-n={s.name} /> : null;

function Countdown({ endAt }: { endAt: number }) {
  const [t, setT] = useState(() => left(endAt));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => !document.hidden && setT(left(endAt)), 1000);
    return () => clearInterval(id);
  }, [endAt]);
  return <b>{cdt(t)}</b>;
}

function Readout({ E, r, i }: { E: TEvent; r: number; i: number }) {
  const m: Match = E.rounds[r].m[i];
  const done = m.status === "done";
  const w = winOf(m);
  const share = m.sa ?? 50;
  return (
    <>
      <small className="sec">
        {E.rounds[r].name.toUpperCase()}
        {E.rounds[r].m.length > 1 ? " · MATCH " + (i + 1) : ""}
      </small>
      {[m.a, m.b].map((x, k) => {
        const won = m.winner === (k ? "B" : "A");
        return (
          <div key={k} className={`evr${won ? " w" : ""}${m.winner && !won ? " l" : ""}`}>
            <span className="bav">
              <Avi s={x} />
            </span>
            <b>{x ? x.full : "To be decided"}</b>
            {x && <small>#{x.seed}</small>}
            <em>{done ? (k ? 100 - share : share) + "%" : "--"}</em>
          </div>
        );
      })}
      <div className={`evbar${done ? "" : " sealed"}`}>
        <i style={{ width: `${done ? share : 50}%` }} />
        <b />
      </div>
      <p className="evn">
        {done && w ? (
          <>
            <Icon name="check" size={14} />
            <span>{w.full} advanced. The split is the final vote.</span>
          </>
        ) : m.status === "active" ? (
          <>
            <Icon name="lock" size={14} />
            <span>
              Voting closes in <Countdown endAt={E.endAt} />. Percentages unlock after your vote.
            </span>
          </>
        ) : (
          <span>Waiting for earlier rounds.</span>
        )}
      </p>
      <Pill href={storeLinks.appStore} sm c="Go" external={storeLinks.live}>
        {m.status === "active" ? "Vote in the app" : done ? "Back the next one in the app" : "Get the app"}
      </Pill>
    </>
  );
}

const lineOf = (E: TEvent, r: number, i: number) => {
  const m = E.rounds[r].m[i];
  const w = winOf(m);
  const res = w ? `${w.full} advanced with ${Math.max(m.sa ?? 50, 100 - (m.sa ?? 50))}%` : m.status === "active" ? "voting live" : "waiting for earlier rounds";
  return `${E.rounds[r].name}: ${m.a ? m.a.full : "TBD"} vs ${m.b ? m.b.full : "TBD"} · ${res}`;
};

export function Events() {
  const { catalog } = useCatalog();
  /* Built in the browser only: the live countdown depends on the current time. */
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [t0] = useState(() => Date.now());
  const events = useMemo<TEvent[]>(() => {
    if (!mounted) return [];
    const all = pickEntrants(catalog.characters);
    return [buildEvent(EVENT_DEFS[0].name, true, all.slice(0, 8), t0), buildEvent(EVENT_DEFS[1].name, false, all.slice(8, 16), t0)];
  }, [mounted, catalog.characters, t0]);
  const [k, setK] = useState(0);
  const [sel, setSel] = useState({ r: 1, i: 1 });
  const [open, setOpen] = useState(false);

  const inlineRef = useRef<HTMLDivElement>(null);
  const fullRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const inlineVp = useRef<Viewport | null>(null);
  const fullVp = useRef<Viewport | null>(null);
  const seen = useRef(false);

  const E: TEvent | undefined = events[k];

  /* the two pan / zoom canvases */
  useEffect(() => {
    const host = inlineRef.current;
    const big = fullRef.current;
    if (!host || !big) return;
    const rm = prefersReducedMotion();
    const pick = (r: number, i: number) => setSel({ r, i });
    inlineVp.current = createViewport(host, { full: false, sceneId: "evb", reducedMotion: rm, onPick: pick, onExpand: () => setOpen(true) });
    fullVp.current = createViewport(big, { full: true, sceneId: "evf", reducedMotion: rm, onPick: pick });
    const off = trackVisible(host, "events");
    return () => {
      inlineVp.current?.destroy();
      fullVp.current?.destroy();
      inlineVp.current = fullVp.current = null;
      off();
    };
  }, []);

  /* draw the inline bracket; the first time wait until it is on screen */
  useEffect(() => {
    const host = inlineRef.current;
    if (!E || !host || !inlineVp.current) return;
    inlineVp.current.set(layoutBracket(E, "i"));
    if (!seen.current) {
      seen.current = true;
      return onceVisible(host, () => host.classList.add("in"));
    }
    host.classList.remove("in");
    void host.offsetWidth;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => host.classList.add("in")));
    return () => cancelAnimationFrame(id);
  }, [E]);

  /* full-screen bracket */
  useEffect(() => {
    const host = fullRef.current;
    if (!open || !E || !host || !fullVp.current) return;
    const opener = document.activeElement as HTMLElement | null;
    fullVp.current.set(layoutBracket(E, "f"));
    document.body.classList.add("dark");
    lockScroll(true);
    closeRef.current?.focus();
    const id = requestAnimationFrame(() => host.classList.add("in"));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(id);
      host.classList.remove("in");
      removeEventListener("keydown", onKey);
      lockScroll(false);
      dispatchEvent(new Event("scroll"));
      opener?.focus?.();
    };
  }, [open, E]);

  /* highlight the selected match in whichever bracket is drawn */
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".bm").forEach((b) => b.classList.toggle("sel", +(b.dataset.r ?? -1) === sel.r && +(b.dataset.i ?? -1) === sel.i));
  }, [sel, E, open]);

  /* tick the countdowns drawn inside the bracket */
  useEffect(() => {
    if (!E || prefersReducedMotion()) return;
    const id = setInterval(() => {
      if (document.hidden || !(V.events || open)) return;
      document.querySelectorAll<HTMLElement>("[data-end]").forEach((x) => (x.textContent = cdt(left(+(x.dataset.end ?? 0)))));
    }, 1000);
    return () => clearInterval(id);
  }, [E, open]);

  const choose = (j: number) => {
    if (j === k) return;
    setK(j);
    setSel(EVENT_DEFS[j].live ? { r: 1, i: 1 } : { r: 2, i: 0 });
  };

  const def = EVENT_DEFS[k];

  return (
    <>
      <section id="events" style={{ paddingTop: 60, paddingBottom: 40 }}>
        <div className="wrap">
          <h2 className="d rv">Brackets with a crown at the end.</h2>
          <p className="sub rv" style={vars({ "--d": ".1s" })}>
            Events turn the arena into a tournament. Fan favorites are seeded, matched up and voted through round by round until one name takes the crown.
          </p>
          <div className="evg">
            <div className="evi">
              <span className="gk">Events · {def.live ? "Live now" : "Finished"}</span>
              <h3>{def.name}</h3>
              <div className="gm">
                <span className="hi">⚔ 8 entrants</span>
                <span>3 rounds</span>
                <span>Blind voting</span>
              </div>
              <div className="evtabs">
                {EVENT_DEFS.map((d, j) => (
                  <button key={d.name} className={`evt${j === k ? " on" : ""}`} data-c="Open" aria-pressed={j === k} onClick={() => choose(j)}>
                    {d.name} · {d.live ? "Live" : "Finished"}
                  </button>
                ))}
              </div>
              <div className="evm" key={`${k}-${sel.r}-${sel.i}`} aria-live="polite">
                {E && <Readout E={E} r={sel.r} i={sel.i} />}
              </div>
            </div>
            <div className="evv" ref={inlineRef}>
              <div className="evsk" />
            </div>
          </div>
          <p className="gfn">Example bracket built from fan-favorite characters. Drag to pan; pinch or Ctrl + scroll to zoom.</p>
        </div>
      </section>

      <div className={`evo${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-label="Event bracket" aria-hidden={!open}>
        <div className="evoh">
          <button className="evb" ref={closeRef} aria-label="Close full screen" data-c="Close" onClick={() => setOpen(false)}>
            <Icon name="x" size={15} />
          </button>
          <b className="d">WEEBO</b>
          <span>{def.name}</span>
        </div>
        <div className="evv evfull" ref={fullRef}>
          <div className="evsk" />
        </div>
        <div className="evs">{E ? lineOf(E, sel.r, sel.i) : ""}</div>
      </div>
    </>
  );
}
