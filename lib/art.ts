import type { Catalog } from "./types";

export const esc = (t: unknown) =>
  String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

/** Small deterministic string hash, used for stable "random" numbers on server and client alike. */
export const hsh = (t: string) => {
  let x = 0;
  for (const c of String(t)) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return x;
};

export const fmt = (n: number) => (n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n));

/** Generated character art: a slot is never blank, even when an image fails to load. */
export const fb = (seed: string) => {
  let h = 0;
  for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = h % 360;
  const b = (a + 50) % 360;
  return (
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 430"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${a},60%,22%)"/><stop offset="1" stop-color="hsl(${b},70%,55%)"/></linearGradient></defs><rect width="300" height="430" fill="url(#g)"/><circle cx="${90 + (h % 120)}" cy="${120 + (h % 60)}" r="${70 + (h % 30)}" fill="#fff" opacity=".14"/><circle cx="150" cy="175" r="50" fill="hsl(${a},40%,86%)"/><path d="M36 430Q56 272 150 262T264 430Z" fill="hsl(${b},45%,18%)"/><path d="M${20 + (h % 80)} 40L${240 + (h % 40)} 380" stroke="#fff" stroke-width="2" opacity=".35"/><circle cx="150" cy="152" r="9" fill="#C6FF3D"/></svg>`,
    )
  );
};

/* name matching */
const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ");
const eq = (x: string, w: string) => x === w || (w.length > 3 && x.startsWith(w) && x.length - w.length < 2);
export const has = (name: string, s: string) => {
  const t = nz(name);
  return nz(s).every((w) => t.some((x) => eq(x, w)));
};

/** Image pools: a anime covers, c top characters, p people faces, xa/xb the two fighters of matchup n. */
export type PoolKey = "a" | "c" | "p" | "xa" | "xb" | "g" | "ev";

export const poolImage = (cat: Catalog, k: PoolKey, n: number): string | undefined => {
  if (k === "xa" || k === "xb") {
    const x = cat.matchups[n % Math.max(1, cat.matchups.length)];
    return x ? x[k === "xa" ? "a" : "b"].img : undefined;
  }
  const list = k === "a" ? cat.shows : k === "c" ? cat.characters : k === "p" ? cat.people : [];
  return list.length ? list[n % list.length].img : undefined;
};
