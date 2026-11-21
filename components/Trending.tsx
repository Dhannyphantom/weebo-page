"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { fmt, hsh } from "@/lib/art";
import { CHARACTER_KICKERS, SHOW_KICKERS, WORDS } from "@/lib/copy";
import { vars } from "@/lib/css";
import { onScrollFrame, onceVisible, prefersReducedMotion, trackVisible } from "@/lib/observe";
import { scene } from "@/lib/scene";
import { useCatalog } from "./CatalogProvider";
import { Pill } from "./Pill";

const TOP = 4;

type Row = {
  key: string;
  name: string;
  img: string;
  href: string;
  cta: string;
  kick: string;
  chips: ReactNode;
  lab: string;
  val: string;
  pct: number;
};

function Exhibit({ row, index, gallery }: { row: Row; index: number; gallery: string }) {
  const ref = useRef<HTMLElement>(null);
  const gs = useRef<HTMLDivElement>(null);
  const svg = useMemo(() => scene(gallery, index), [gallery, index]);

  useEffect(() => {
    const offs: (() => void)[] = [];
    if (ref.current) offs.push(onceVisible(ref.current, () => ref.current?.classList.add("in"), { threshold: 0.3, rootMargin: "0px 0px -6% 0px" }));
    if (gs.current) offs.push(trackVisible(gs.current));
    return () => offs.forEach((f) => f());
  }, []);

  return (
    <article className="gx" ref={ref}>
      <a className="gi" data-c="Battle" href={row.href} aria-label={row.name}>
        <div className="gf">
          <img src={row.img} alt="" loading="lazy" decoding="async" draggable={false} referrerPolicy="no-referrer" data-k="g" data-n={row.name} />
        </div>
      </a>
      <div className="gd">
        <span className="gk" style={vars({ "--k": 0 })}>
          {row.kick}
        </span>
        <h3 style={vars({ "--k": 1 })}>{row.name}</h3>
        <div className="gm" style={vars({ "--k": 2 })}>
          {row.chips}
        </div>
        <div className="gb" style={vars({ "--k": 3, "--w": row.pct + "%" })}>
          <small>
            <span>{row.lab}</span>
            <span>{row.val}</span>
          </small>
          <div>
            <i />
          </div>
        </div>
        <Pill href={row.href} sm ghost c="Go" className="" style={vars({ "--k": 4 })}>
          {row.cta}
        </Pill>
      </div>
      <div className="gs" aria-hidden="true" ref={gs} dangerouslySetInnerHTML={{ __html: svg }} />
    </article>
  );
}

function Gallery({ id, rows }: { id: string; rows: Row[] }) {
  const root = useRef<HTMLDivElement>(null);

  /* gentle parallax on each exhibit image, driven by the shared scroll frame */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    return onScrollFrame(() => {
      root.current?.querySelectorAll<HTMLElement>(".gx").forEach((g) => {
        const r = g.getBoundingClientRect();
        if (r.bottom < -120 || r.top > innerHeight + 120) return;
        g.style.setProperty("--py", (((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -34).toFixed(1));
      });
    });
  }, []);

  return (
    <div className="gal" id={id} ref={root}>
      {rows.map((r, i) => (
        <Exhibit key={r.key} row={r} index={i} gallery={id} />
      ))}
    </div>
  );
}

export function Trending() {
  const { catalog, status } = useCatalog();

  const shows: Row[] = catalog.shows.slice(0, TOP).map((a, i) => {
    const h = hsh(a.title);
    const battles = 5200 - i * 820 + (h % 260);
    return {
      key: a.title,
      name: a.title,
      img: a.img,
      href: "#get",
      cta: "Start a battle in the app",
      kick: SHOW_KICKERS[i] ?? SHOW_KICKERS[0],
      chips: (
        <>
          <span className="hi">⚔ {fmt(battles)} battles</span>
          <span>{WORDS[h % WORDS.length]}?</span>
          {a.tag && <span>{a.tag}</span>}
        </>
      ),
      lab: "Votes this week",
      val: fmt(battles * 37),
      pct: 100 - i * 17,
    };
  });

  const chars: Row[] = catalog.characters.slice(0, TOP).map((c, i) => {
    const h = hsh(c.name);
    const fans = 2400 - i * 380 + (h % 120);
    const win = 78 - i * 5 + (h % 4);
    return {
      key: c.name,
      name: c.name,
      img: c.img,
      href: "#arena",
      cta: "Back them in the arena",
      kick: CHARACTER_KICKERS[i] ?? CHARACTER_KICKERS[0],
      chips: (
        <>
          <span className="hi">♥ {fmt(fans)} weebs</span>
          {c.series && <span className="sr">From {c.series}</span>}
        </>
      ),
      lab: "Arena win rate",
      val: win + "%",
      pct: win,
    };
  });

  if (status === "empty") return null;

  return (
    <section id="trend" style={{ paddingBottom: 20 }}>
      <div className="wrap">
        <h2 className="d rv">What the arena is watching.</h2>
        <p className="sub rv" style={vars({ "--d": ".1s" })}>
          The shows weebs argue about most, one per franchise. See what is heating up, then pick your next fight.
        </p>
        {shows.length ? (
          <Gallery id="gal1" rows={shows} />
        ) : (
          <div className="gal">
            <div className="gsk" />
            <div className="gsk" />
          </div>
        )}
        {chars.length > 0 && (
          <div id="mg">
            <h3 className="rh">Characters worth fighting over</h3>
            <Gallery id="gal2" rows={chars} />
          </div>
        )}
        <p className="gfn">Battle counts and win rates are illustrative.</p>
      </div>
    </section>
  );
}
