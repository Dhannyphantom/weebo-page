/**
 * Tournament bracket: data model, layout and the pan / zoom canvas.
 * The geometry and gesture maths mirror the app's LadderBracket: fixed card sizes, rounded elbows,
 * centred when it fits, a little overscroll when it does not.
 */
import { esc, fb, has, hsh } from "./art";
import { scene } from "./scene";
import type { Char } from "./types";

/* ---------- model ---------- */
export type Entrant = { name: string; full: string; img?: string; seed: number; fav: number };
export type Match = {
  a: Entrant | null;
  b: Entrant | null;
  winner?: "A" | "B";
  status: "done" | "active" | "pending";
  /** share of the vote that went to side A, once decided */
  sa?: number;
};
export type Round = { name: string; m: Match[] };
export type TEvent = {
  name: string;
  live: boolean;
  endAt: number;
  rounds: Round[];
  champion: Entrant | null;
  /** index of the round currently being voted on */
  cur: number;
};

const FALLBACK_NAMES = ["Light", "L", "Naruto", "Sasuke", "Eren", "Levi", "Goku", "Vegeta", "Gojo", "Sukuna", "Lelouch", "Suzaku", "Luffy", "Zoro", "Itachi", "Kakashi"];

type Seedable = { name: string; img?: string; fav?: number };

/** Sixteen entrants: real catalogue favourites first, generated art for any gap. */
export const pickEntrants = (characters: Char[]): Seedable[] => {
  const extra = FALLBACK_NAMES.filter((n) => !characters.some((p) => has(p.name, n))).map((n, k) => ({
    name: n,
    img: fb(n),
    fav: 9000 - k * 500,
  }));
  return [...characters, ...extra].slice(0, 16);
};

export const buildEvent = (name: string, live: boolean, list: Seedable[], now: number): TEvent => {
  const ent: Entrant[] = list.map((c, k) => {
    const p = c.name.split(" ");
    return { name: p.length > 2 ? p[p.length - 1] : p[0], full: c.name, img: c.img, seed: k + 1, fav: c.fav || 9000 - k * 500 };
  });
  const done = (a: Entrant, b: Entrant, s: string): Match => {
    const h = hsh(a.name + b.name + s);
    const hi = a.fav >= b.fav ? a : b;
    const lw = hi === a ? b : a;
    const w = h % 4 === 0 ? lw : hi;
    const p = 54 + (h % 19);
    return { a, b, winner: w === a ? "A" : "B", status: "done", sa: w === a ? p : 100 - p };
  };
  const wn = (m: Match) => (m.winner === "A" ? m.a : m.b) as Entrant;
  const q = ([[0, 7], [3, 4], [1, 6], [2, 5]] as [number, number][]).map(([i, j], k) => done(ent[i], ent[j], "q" + k));
  const s0 = done(wn(q[0]), wn(q[1]), "s0");
  const s1: Match = live ? { a: wn(q[2]), b: wn(q[3]), status: "active" } : done(wn(q[2]), wn(q[3]), "s1");
  const f: Match = live ? { a: wn(s0), b: null, status: "pending" } : done(wn(s0), wn(s1), "f");
  return {
    name,
    live,
    endAt: now + (4 * 3600 + 12 * 60 + 8) * 1000,
    rounds: [
      { name: "Quarterfinals", m: q },
      { name: "Semifinals", m: [s0, s1] },
      { name: "Final", m: [f] },
    ],
    champion: live ? null : wn(f),
    cur: live ? 1 : 2,
  };
};

export const winOf = (m: Match) => (m.winner === "A" ? m.a : m.winner === "B" ? m.b : null);
export const cdt = (t: number) => `${(t / 3600) | 0}h ${String(((t % 3600) / 60) | 0).padStart(2, "0")}m ${String(t % 60).padStart(2, "0")}s`;
export const left = (endAt: number) => Math.max(0, Math.round((endAt - Date.now()) / 1000));

/* ---------- layout ---------- */
const BW = 160, BH = 80, BG = 14, BC = 44, BHD = 28, BR = 9;
const BSTEP = BW + BC, BPAD = 24, BMAX = 1.6, BGUT = 14;

export const IC = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  crown: '<path d="m2 7 5 4 5-7 5 7 5-4-2 11H4z"/><path d="M4 21h16"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
} as const;
export type IconName = keyof typeof IC;
export const ico = (n: IconName, s = 12, c = "currentColor") =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const elbow = (y0: number, y1: number) => {
  if (Math.abs(y0 - y1) < 0.5) return `M0 ${y0}H${BC}`;
  const d = y1 > y0 ? 1 : -1;
  const r = Math.min(BR, Math.abs(y1 - y0) / 2);
  const m = BC / 2;
  return `M0 ${y0}H${m - r}Q${m} ${y0} ${m} ${y0 + d * r}V${y1 - d * r}Q${m} ${y1} ${m + r} ${y1}H${BC}`;
};

const avi = (s: Entrant | null) =>
  s ? `<img src="${esc(s.img || fb(s.name))}" alt="" referrerpolicy="no-referrer" draggable="false" data-k="ev" data-n="${esc(s.name)}">` : "";

export type Layout = {
  html: string;
  cw: number;
  ch: number;
  fx: number;
  fy: number;
  hit: (x: number, y: number) => [number, number] | null;
};

export const layoutBracket = (E: TEvent, p: string): Layout => {
  const counts = E.rounds.map((r) => r.m.length);
  const cy: number[][] = counts.map(() => []);
  const cols = counts.length;
  counts.forEach((n, ri) => {
    for (let i = 0; i < n; i++) cy[ri][i] = ri ? (cy[ri - 1][2 * i] + cy[ri - 1][2 * i + 1]) / 2 : BHD + i * (BH + BG) + BH / 2;
  });
  const last = cols - 1;
  const champ = cy[last][0];
  const H = Math.max(...cy.flat()) + BH / 2 + 8;
  const cw = cols * BSTEP + BW;
  const idx = E.champion ? last : E.cur;
  const fy = cy[idx].reduce((a, b) => a + b) / cy[idx].length;

  let h = "";
  const gaps: [string, string][] = [];
  for (let ri = 1; ri < cols; ri++) {
    let d = "";
    let w = "";
    E.rounds[ri].m.forEach((_, i) =>
      [2 * i, 2 * i + 1].forEach((fi) => {
        const e = elbow(cy[ri - 1][fi], cy[ri][i]);
        d += e;
        if (E.rounds[ri - 1].m[fi].winner) w += e;
      }),
    );
    gaps.push([d, w]);
  }
  const fe = elbow(cy[last][0], champ);
  gaps.push([fe, E.champion ? fe : ""]);
  gaps.forEach(([d, w], g) => {
    const id = `bg${p}${g}`;
    h += `<svg class="bc" width="${BC}" height="${H}" style="left:${(g + 1) * BSTEP - BC}px;--cd:${(0.35 + g * 0.3).toFixed(2)}s" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${BC}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient></defs><path d="${d}" stroke="url(#${id})" stroke-width="1.5"/>${w ? `<path d="${w}" stroke="#C6FF3D" stroke-width="1.8" opacity=".8"/>` : ""}</svg>`;
  });

  E.rounds.forEach((r, ri) => {
    const cur = !E.champion && ri === E.cur;
    h += `<div class="bh${cur ? " cur" : ""}" style="left:${ri * BSTEP}px">${esc(r.name)}${cur ? " <u>· Live</u>" : ""}</div>`;
    r.m.forEach((m, i) => {
      const row = (s: Entrant | null, w: boolean, l: boolean) =>
        `<div class="br${w ? " won" : ""}${l ? " lost" : ""}"><span class="bav">${avi(s)}</span><span class="bn">${s ? esc(s.name) : "To be decided"}</span>${s ? `<span class="bs">#${s.seed}</span>` : ""}${w ? ico("check", 11) : ""}</div>`;
      const foot = m.winner
        ? "Won " + Math.max(m.sa ?? 50, 100 - (m.sa ?? 50)) + "%"
        : m.status === "active"
          ? `Voting live · <span data-end="${E.endAt}">${cdt(left(E.endAt))}</span>`
          : m.a && m.b
            ? "Waiting for the round"
            : "Waiting for earlier rounds";
      h += `<div class="bm${m.status === "active" ? " live" : ""}" tabindex="0" role="button" data-r="${ri}" data-i="${i}" aria-label="${esc(r.name)}: ${esc(m.a ? m.a.full : "to be decided")} versus ${esc(m.b ? m.b.full : "to be decided")}" style="left:${ri * BSTEP}px;top:${cy[ri][i] - BH / 2}px;--rd:${ri};--i:${i}">${row(m.a, m.winner === "A", m.winner === "B")}<div class="bsep"></div>${row(m.b, m.winner === "B", m.winner === "A")}<div class="bf">${foot}</div></div>`;
    });
  });
  h += `<div class="bh${E.champion ? " gold" : ""}" style="left:${cols * BSTEP}px">Winner</div>`;
  h += E.champion
    ? `<div class="bch got" style="left:${cols * BSTEP}px;top:${champ - BH / 2}px;--rd:${cols}"><span class="bca">${avi(E.champion)}</span><div><div class="bcl">${ico("crown", 11, "#FFC83D")} CHAMPION</div><b>${esc(E.champion.name)}</b></div></div>`
    : `<div class="bch" style="left:${cols * BSTEP}px;top:${champ - BH / 2}px;--rd:${cols}">${ico("trophy", 20, "rgba(255,255,255,.6)")}<span class="bcl">CHAMPION</span><small>Decided in the final</small></div>`;

  return {
    html: h,
    cw,
    ch: H,
    fx: idx * BSTEP,
    fy,
    hit: (x, y) => {
      const ri = Math.floor(x / BSTEP);
      if (ri < 0 || ri >= cols || x - ri * BSTEP > BW) return null;
      const i = cy[ri].findIndex((c) => Math.abs(y - c) <= BH / 2);
      return i < 0 ? null : [ri, i];
    },
  };
};

/* ---------- pan / zoom canvas ---------- */
export type ViewportOptions = {
  full: boolean;
  sceneId: string;
  reducedMotion: boolean;
  onPick: (round: number, index: number) => void;
  onExpand?: () => void;
};

export type Viewport = { set: (b: Layout) => void; destroy: () => void };

export const createViewport = (host: HTMLElement, o: ViewportOptions): Viewport => {
  const { full, reducedMotion: rm } = o;
  const ac = new AbortController();
  const opt = { signal: ac.signal };

  const sc = document.createElement("div");
  sc.className = "evsc";
  sc.setAttribute("aria-hidden", "true");
  sc.innerHTML = scene(o.sceneId, full ? 11 : 7, "#fff");
  host.insertBefore(sc, host.firstChild);

  const L = document.createElement("div");
  L.className = "evl";
  host.appendChild(L);

  const bt = document.createElement("div");
  bt.className = "evbt";
  bt.innerHTML = `${full ? "" : `<button class="evb" data-x aria-label="Open the bracket full screen" data-c="Expand">${ico("expand", 15)}</button>`}<button class="evb" data-t aria-label="Fit the whole bracket or jump to the live round" data-c="Fit">${ico("target", 15)}</button>`;
  host.appendChild(bt);

  let layout: Layout | null = null;
  let s = 1, ox = 0, oy = 0, cw = 1, ch = 1, vw = 0, vh = 0, fx = 0, fy = 0, mn = 0.3, fit = 1;
  let raf = 0, placed = false, pq = 0;

  const lo = (k: number, c: number, v: number) => {
    const q = c * k;
    return q + 2 * BPAD <= v ? (v - q) / 2 : v - q - BPAD;
  };
  const hi = (k: number, c: number, v: number) => {
    const q = c * k;
    return q + 2 * BPAD <= v ? (v - q) / 2 : BPAD;
  };
  const paint = () => {
    if (pq) return;
    pq = requestAnimationFrame(() => {
      pq = 0;
      L.style.transform = `translate(${ox}px,${oy}px) scale(${s})`;
    });
  };
  const cl = () => {
    ox = clamp(ox, lo(s, cw, vw), hi(s, cw, vw));
    oy = clamp(oy, lo(s, ch, vh), hi(s, ch, vh));
  };
  const place = () => {
    s = full ? clamp(fit * 0.9, 1, 1.5) : 1;
    ox = clamp(BGUT - fx * s, lo(s, cw, vw), hi(s, cw, vw));
    oy = clamp(vh / 2 - fy * s, lo(s, ch, vh), hi(s, ch, vh));
  };
  const measure = () => {
    vw = host.clientWidth;
    vh = host.clientHeight;
    if (!vw || !vh) return;
    fit = Math.min((vw - 2 * BPAD) / cw, (vh - 2 * BPAD) / ch);
    mn = Math.min(0.9, Math.max(0.3, fit));
    if (!placed) {
      place();
      placed = true;
    } else {
      s = clamp(s, mn, BMAX);
      cl();
    }
    paint();
  };

  const set = (b: Layout) => {
    layout = b;
    cw = b.cw;
    ch = b.ch;
    fx = b.fx;
    fy = b.fy;
    L.style.width = cw + "px";
    L.style.height = ch + "px";
    L.innerHTML = b.html;
    host.classList.add("ready");
    if (!full) host.style.minHeight = Math.round(Math.min(ch + 16, innerHeight * 0.6)) + "px";
    placed = false;
    cancelAnimationFrame(raf);
    measure();
  };

  /* animated jump between "whole bracket" and "live round" */
  const go = (ts: number, tx: number, ty: number) => {
    cancelAnimationFrame(raf);
    const s0 = s, x0 = ox, y0 = oy, t0 = performance.now(), D = rm ? 1 : 280;
    const f = (n: number) => {
      const k = Math.min(1, (n - t0) / D);
      const e = 1 - Math.pow(1 - k, 3);
      s = s0 + (ts - s0) * e;
      ox = x0 + (tx - x0) * e;
      oy = y0 + (ty - y0) * e;
      paint();
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  };
  const toggle = () => {
    const whole = fit < 1 ? mn : 1;
    const live = fit < 1 ? 1 : Math.min(BMAX, 1.4);
    const w = s > whole + 0.03;
    const ts = w ? whole : live;
    go(ts, w ? lo(ts, cw, vw) : clamp(BGUT - fx * ts, lo(ts, cw, vw), hi(ts, cw, vw)), w ? lo(ts, ch, vh) : clamp(vh / 2 - fy * ts, lo(ts, ch, vh), hi(ts, ch, vh)));
  };
  bt.querySelector<HTMLElement>("[data-t]")?.addEventListener("click", toggle, opt);
  if (o.onExpand) bt.querySelector<HTMLElement>("[data-x]")?.addEventListener("click", o.onExpand, opt);

  const zoomAt = (cx: number, cy: number, f: number) => {
    const r = host.getBoundingClientRect();
    const mx = cx - r.left, my = cy - r.top;
    const ns = clamp(s * f, mn, BMAX);
    const qx = (mx - ox) / s, qy = (my - oy) / s;
    s = ns;
    ox = clamp(mx - qx * ns, lo(ns, cw, vw), hi(ns, cw, vw));
    oy = clamp(my - qy * ns, lo(ns, ch, vh), hi(ns, ch, vh));
    paint();
  };
  host.addEventListener(
    "wheel",
    (e) => {
      if (!full && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      cancelAnimationFrame(raf);
      zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)));
    },
    { passive: false, signal: ac.signal },
  );

  const fling = (vx: number, vy: number) => {
    let t = performance.now();
    const f = (n: number) => {
      const dt = Math.min(40, n - t);
      t = n;
      const k = Math.pow(0.996, dt);
      vx *= k;
      vy *= k;
      const x0 = lo(s, cw, vw), x1 = hi(s, cw, vw), y0 = lo(s, ch, vh), y1 = hi(s, ch, vh);
      ox = clamp(ox + vx * dt, x0, x1);
      oy = clamp(oy + vy * dt, y0, y1);
      if (ox === x0 || ox === x1) vx = 0;
      if (oy === y0 || oy === y1) vy = 0;
      paint();
      if (Math.hypot(vx, vy) > 0.02) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  };

  type Drag = { x: number; y: number; ox: number; oy: number; t: number; lx: number; ly: number; lt: number; vx: number; vy: number };
  const P = new Map<number, { x: number; y: number }>();
  let dr: Drag | null = null;
  let pn: { d: number; s: number; qx: number; qy: number } | null = null;
  let tp = false;
  const newDr = (x: number, y: number): Drag => {
    const n = performance.now();
    return { x, y, ox, oy, t: n, lx: x, ly: y, lt: n, vx: 0, vy: 0 };
  };
  const mid = () => {
    const [a, b] = [...P.values()];
    const r = host.getBoundingClientRect();
    return { a, b, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top };
  };

  host.addEventListener(
    "pointerdown",
    (e) => {
      if ((e.target as Element).closest(".evbt") || (e.pointerType === "mouse" && e.button)) return;
      try {
        host.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      cancelAnimationFrame(raf);
      if (P.size === 1) {
        dr = newDr(e.clientX, e.clientY);
        tp = true;
      } else if (P.size === 2) {
        const { a, b, mx, my } = mid();
        pn = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s, qx: (mx - ox) / s, qy: (my - oy) / s };
        dr = null;
        tp = false;
      }
    },
    opt,
  );
  host.addEventListener(
    "pointermove",
    (e) => {
      if (!full) document.body.classList.add("dark");
      const p = P.get(e.pointerId);
      if (!p) return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (pn && P.size >= 2) {
        const { a, b, mx, my } = mid();
        const ns = clamp((pn.s * Math.hypot(a.x - b.x, a.y - b.y)) / pn.d, mn, BMAX);
        s = ns;
        ox = clamp(mx - pn.qx * ns, lo(ns, cw, vw), hi(ns, cw, vw));
        oy = clamp(my - pn.qy * ns, lo(ns, ch, vh), hi(ns, ch, vh));
        paint();
        return;
      }
      if (!dr) return;
      const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
      if (Math.hypot(dx, dy) > 7) tp = false;
      const n = performance.now(), dt = n - dr.lt;
      if (dt > 0) {
        dr.vx = 0.7 * dr.vx + (0.3 * (e.clientX - dr.lx)) / dt;
        dr.vy = 0.7 * dr.vy + (0.3 * (e.clientY - dr.ly)) / dt;
      }
      dr.lx = e.clientX;
      dr.ly = e.clientY;
      dr.lt = n;
      ox = clamp(dr.ox + dx, lo(s, cw, vw), hi(s, cw, vw));
      oy = clamp(dr.oy + dy, lo(s, ch, vh), hi(s, ch, vh));
      paint();
    },
    opt,
  );
  const end = (e: PointerEvent) => {
    if (!P.delete(e.pointerId)) return;
    if (pn) {
      if (P.size < 2) {
        pn = null;
        dr = null;
        if (P.size === 1) {
          const [p] = [...P.values()];
          dr = newDr(p.x, p.y);
        }
      }
      return;
    }
    if (!dr || P.size) return;
    const d = dr;
    dr = null;
    if (e.type !== "pointerup") return;
    if (tp && performance.now() - d.t < 500) {
      const r = host.getBoundingClientRect();
      const h = layout?.hit((e.clientX - r.left - ox) / s, (e.clientY - r.top - oy) / s);
      if (h) o.onPick(h[0], h[1]);
      return;
    }
    if (performance.now() - d.lt < 60 && Math.hypot(d.vx, d.vy) > 0.05) fling(d.vx, d.vy);
  };
  host.addEventListener("pointerup", end, opt);
  host.addEventListener("pointercancel", end, opt);
  host.addEventListener(
    "pointerleave",
    () => {
      const night = document.querySelector(".nightwrap");
      if (!full && night && night.getBoundingClientRect().top >= 60) document.body.classList.remove("dark");
    },
    opt,
  );
  host.addEventListener("scroll", () => {
    host.scrollLeft = 0;
    host.scrollTop = 0;
  }, opt);
  host.addEventListener(
    "keydown",
    (e) => {
      const t = e.target as HTMLElement;
      if (t.classList?.contains("bm") && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        o.onPick(+(t.dataset.r ?? 0), +(t.dataset.i ?? 0));
      }
    },
    opt,
  );

  const ro = new ResizeObserver(measure);
  ro.observe(host);

  return {
    set,
    destroy: () => {
      ac.abort();
      ro.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pq);
      sc.remove();
      L.remove();
      bt.remove();
      host.classList.remove("ready");
      host.style.minHeight = "";
    },
  };
};
