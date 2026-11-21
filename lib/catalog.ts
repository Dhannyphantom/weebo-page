/**
 * Server-side catalogue loader.
 *
 * Reads Tenrai (Jikan v4 compatible) first, then Jikan, then AniList, exactly like the original
 * landing page did in the browser, but on the server with the Next.js data cache. The page is
 * rendered statically and revalidated every 12 hours, so visitors never wait on (or hammer) the
 * catalogue APIs. Every call is optional: if the APIs are unreachable the page still renders with
 * generated art.
 */
import { cache } from "react";
import type { Catalog, Char, Cover, Matchup, Person, Show } from "./types";
import { EMPTY_CATALOG } from "./types";

const PRIMARY = process.env.CATALOG_API_URL ?? "https://api.tenrai.org/v1";
const FALLBACK = process.env.CATALOG_FALLBACK_URL ?? "https://api.jikan.moe/v4";
const ANILIST = "https://graphql.anilist.co";

export const CATALOG_REVALIDATE = 60 * 60 * 12;
const BUDGET_MS = 40_000; // whole load must fit inside the static generation window
const SPACING_MS = 340; // stay under the public rate limits
const TIMEOUT_MS = 8_000;

/* ---------- raw API shapes (only the fields we read) ---------- */
type Img = {
  webp?: { large_image_url?: string; image_url?: string };
  jpg?: { large_image_url?: string; image_url?: string };
};
interface JAnime {
  title: string;
  title_english?: string | null;
  images?: Img;
  score?: number | null;
  year?: number | null;
  genres?: { name: string }[];
  type?: string;
  url?: string;
}
interface JChar {
  mal_id: number;
  name: string;
  images?: Img;
  favorites?: number;
  url?: string;
}
interface JPerson {
  name: string;
  images?: Img;
  url?: string;
}
interface JCharAnime {
  role: string;
  anime: { title: string; images?: Img };
}
interface ALMedia {
  title: { english?: string | null; romaji: string };
  coverImage: { extraLarge: string };
  averageScore?: number | null;
  seasonYear?: number | null;
  genres?: string[];
  siteUrl?: string;
}
interface ALChar {
  name: { full: string };
  image: { large: string };
  favourites: number;
  siteUrl: string;
}

type RawShow = Show & { raw: (string | null | undefined)[] };

/* ---------- transport: throttled, time-boxed, with a per-source circuit breaker ---------- */
let deadline = 0;
const slots = new Map<string, number>();
const strikes = new Map<string, number>();
const coolOff = new Map<string, number>();

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function gate(key: string, throttle: boolean) {
  if ((coolOff.get(key) ?? 0) > Date.now()) throw new Error("source cooling off");
  if (Date.now() > deadline) throw new Error("time budget spent");
  if (!throttle) return;
  const now = Date.now();
  const at = Math.max(now, slots.get(key) ?? 0);
  slots.set(key, at + SPACING_MS);
  if (at > now) await sleep(at - now);
}

function strike(key: string, hit: boolean) {
  if (!hit) {
    strikes.set(key, 0);
    return;
  }
  const n = (strikes.get(key) ?? 0) + 1;
  strikes.set(key, n);
  if (n >= 3) {
    coolOff.set(key, Date.now() + 60_000);
    strikes.set(key, 0);
  }
}

async function jk<T>(base: string, path: string): Promise<T> {
  await gate(base, true);
  try {
    const res = await fetch(base + path, {
      headers: { accept: "application/json" },
      next: { revalidate: CATALOG_REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    const json = (await res.json()) as { data: T };
    strike(base, false);
    return json.data;
  } catch (e) {
    strike(base, true);
    throw e;
  }
}

async function anilist<T>(query: string): Promise<T> {
  await gate(ANILIST, false);
  try {
    const res = await fetch(ANILIST, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ query }),
      next: { revalidate: CATALOG_REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`anilist ${res.status}`);
    const json = (await res.json()) as { data: { Page: T } };
    strike(ANILIST, false);
    return json.data.Page;
  } catch (e) {
    strike(ANILIST, true);
    throw e;
  }
}

/** Try each source in turn; the first one that returns at least `min` rows wins. */
async function first<T>(sources: (() => Promise<T[]>)[], min = 2): Promise<T[]> {
  for (const run of sources) {
    try {
      const r = await run();
      if (r && r.length >= min) return r;
    } catch {
      /* fall through to the next source */
    }
  }
  throw new Error("no source answered");
}

/* ---------- mapping ---------- */
const pic = (i?: Img) =>
  i?.webp?.large_image_url || i?.jpg?.large_image_url || i?.webp?.image_url || i?.jpg?.image_url;
const ok = (u?: string | null): u is string => Boolean(u) && !/questionmark/.test(u as string);

const mapT = (a: JAnime): RawShow => ({
  title: a.title_english || a.title,
  img: pic(a.images) ?? "",
  score: a.score ?? null,
  year: a.year ?? null,
  tag: a.genres?.[0]?.name || a.type,
  url: a.url,
  raw: [a.title, a.title_english],
});
const mapC = (c: JChar): Char => ({
  id: c.mal_id,
  name: c.name.split(", ").reverse().join(" "),
  img: pic(c.images) ?? "",
  fav: c.favorites ?? 0,
  url: c.url,
});
const mapP = (p: JPerson): Person => ({ name: p.name, img: pic(p.images) ?? "", url: p.url });
const aT = (m: ALMedia): RawShow => ({
  raw: [m.title.romaji, m.title.english],
  title: m.title.english || m.title.romaji,
  img: m.coverImage.extraLarge,
  score: m.averageScore ? +(m.averageScore / 10).toFixed(2) : null,
  year: m.seasonYear ?? null,
  tag: m.genres?.[0],
  url: m.siteUrl,
});

const AL_ANIME = `{Page(perPage:20){media(type:ANIME,format:TV,sort:POPULARITY_DESC,isAdult:false){title{english romaji}coverImage{extraLarge}averageScore seasonYear genres siteUrl}}}`;
const AL_CHARS = `{Page(perPage:24){characters(sort:FAVOURITES_DESC){name{full}image{large}favourites siteUrl}}}`;

/* ---------- one entry per franchise: drop sequels, seasons, arcs and parts of a show already listed ---------- */
const base = (t: string) =>
  String(t)
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .split(/:\s| - /)[0]
    .replace(/\b(\d+(st|nd|rd|th)|second|third|final|season|part|cour|shippu+den|kai|ova|tv)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/(\s(\d+|i{2,3}|iv|vi{0,3}|ix))+\s*$/, "")
    .trim();

const uniq = (list: RawShow[]): RawShow[] => {
  const seen: string[] = [];
  const out: RawShow[] = [];
  for (const a of list) {
    const k = (a.raw.length ? a.raw : [a.title]).filter((x): x is string => Boolean(x)).map(base).filter(Boolean);
    if (k.some((x) => seen.some((y) => x === y || (y.length > 3 && x.startsWith(y + " ")) || (x.length > 3 && y.startsWith(x + " "))))) continue;
    seen.push(...k);
    out.push(a);
  }
  return out;
};

const stripRaw = ({ raw: _raw, ...show }: RawShow): Show => {
  void _raw;
  return show;
};

/* ---------- loaders ---------- */
const AN = "/top/anime?type=tv&filter=bypopularity&limit=25&sfw";

const loadShows = () =>
  first<RawShow>([
    async () => {
      let l = uniq((await jk<JAnime[]>(PRIMARY, AN)).map(mapT));
      if (l.length < 12) l = uniq(l.concat((await jk<JAnime[]>(PRIMARY, AN + "&page=2")).map(mapT)));
      return l.slice(0, 16);
    },
    async () => uniq((await jk<JAnime[]>(FALLBACK, AN)).map(mapT)).slice(0, 16),
    async () => uniq((await anilist<{ media: ALMedia[] }>(AL_ANIME)).media.map(aT)).slice(0, 16),
  ]);

const loadChars = (page: number) => {
  const p = `/top/characters?limit=25&page=${page}`;
  return first<Char>([
    () => jk<JChar[]>(PRIMARY, p).then((d) => d.map(mapC)),
    () => jk<JChar[]>(FALLBACK, p).then((d) => d.map(mapC)),
    ...(page === 1
      ? [
          () =>
            anilist<{ characters: ALChar[] }>(AL_CHARS).then((r) =>
              r.characters.map((c) => ({ name: c.name.full, img: c.image.large, fav: c.favourites, url: c.siteUrl })),
            ),
        ]
      : []),
  ]);
};

const loadPeople = () =>
  first<Person>([
    () => jk<JPerson[]>(PRIMARY, "/top/people?limit=25").then((d) => d.map(mapP)),
    () => jk<JPerson[]>(FALLBACK, "/top/people?limit=25").then((d) => d.map(mapP)),
  ]);

/* ---------- name matching for the curated rivalries ---------- */
const RIVALS: [string, string][] = [
  ["Light Yagami", "L"],
  ["Naruto Uzumaki", "Sasuke Uchiha"],
  ["Eren Yeager", "Levi"],
  ["Goku", "Vegeta"],
  ["Satoru Gojo", "Ryomen Sukuna"],
  ["Lelouch", "Suzaku"],
];
const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ");
const eq = (x: string, w: string) => x === w || (w.length > 3 && x.startsWith(w) && x.length - w.length < 2);
const has = (name: string, s: string) => {
  const t = nz(name);
  return nz(s).every((w) => t.some((x) => eq(x, w)));
};

const find = async (s: string): Promise<Char | undefined> => {
  const q = `/characters?q=${encodeURIComponent(s)}&order_by=favorites&sort=desc&limit=6`;
  try {
    const d = await first<Char>(
      [() => jk<JChar[]>(PRIMARY, q).then((r) => r.map(mapC)), () => jk<JChar[]>(FALLBACK, q).then((r) => r.map(mapC))],
      1,
    );
    return d.find((x) => ok(x.img) && has(x.name, s));
  } catch {
    return undefined;
  }
};

/** Series a character is best known from, used for the cover chip on cards. */
const coverOf = async (c: Char): Promise<Cover | undefined> => {
  if (!c.id) return undefined;
  const path = `/characters/${c.id}/anime`;
  try {
    const r = await first<{ title: string; img: string | undefined; role: string }>(
      [
        () => jk<JCharAnime[]>(PRIMARY, path).then((d) => d.map((e) => ({ title: e.anime.title, img: pic(e.anime.images), role: e.role }))),
        () => jk<JCharAnime[]>(FALLBACK, path).then((d) => d.map((e) => ({ title: e.anime.title, img: pic(e.anime.images), role: e.role }))),
      ],
      1,
    );
    const hit = r.find((e) => e.role === "Main" && ok(e.img)) || r.find((e) => ok(e.img));
    return hit && hit.img ? { title: hit.title, img: hit.img } : undefined;
  } catch {
    return undefined;
  }
};

/** How many entries each gallery shows; those characters also get a series chip. */
export const FEATURED = 4;

async function load(): Promise<Catalog> {
  deadline = Date.now() + BUDGET_MS;

  const [showsR, charsR, peopleR] = await Promise.allSettled([loadShows(), loadChars(1), loadPeople()]);
  const shows = showsR.status === "fulfilled" ? showsR.value.map(stripRaw).filter((s) => ok(s.img)) : [];
  let characters = charsR.status === "fulfilled" ? charsR.value.filter((c) => ok(c.img)) : [];
  const people = peopleR.status === "fulfilled" ? peopleR.value.filter((p) => ok(p.img)) : [];

  /* curated rivalries, resolved from the top characters first, then by search */
  const pick = (s: string) => characters.find((x) => has(x.name, s));
  if (characters.length && RIVALS.flat().some((s) => !pick(s))) {
    try {
      characters = characters.concat((await loadChars(2)).filter((c) => ok(c.img)));
    } catch {
      /* page 2 is a nice-to-have */
    }
  }
  const matchups: Matchup[] = [];
  if (characters.length) {
    for (const [an, bn] of RIVALS) {
      const a = pick(an) ?? (await find(an));
      const b = pick(bn) ?? (await find(bn));
      if (a && b && a !== b) matchups.push({ a, b });
    }
    for (let i = 0; matchups.length < 4 && characters[2 * i + 1]; i++) {
      if (!matchups.some((m) => m.a === characters[2 * i])) matchups.push({ a: characters[2 * i], b: characters[2 * i + 1] });
    }
  }

  /* series covers: the hero pair first, then the arena pairs, then the featured characters */
  const order = [matchups[1], matchups[0], ...matchups.slice(2)].filter((m): m is Matchup => Boolean(m));
  for (const m of order) {
    const c = await coverOf(m.a);
    if (c) m.cover = c;
  }
  for (const c of characters.slice(0, FEATURED)) {
    const v = await coverOf(c);
    if (v) c.series = v.title;
  }

  return { shows, characters, people, matchups };
}

/** Never throws. De-duplicated per render pass. */
export const getCatalog = cache(async (): Promise<Catalog> => {
  try {
    return await load();
  } catch {
    return EMPTY_CATALOG;
  }
});
