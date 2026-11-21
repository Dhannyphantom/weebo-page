/** Small shared helpers: one IntersectionObserver per option set, one scroll loop, one scroll lock. */

/* ---------- visibility ---------- */
type Cb = (entry: IntersectionObserverEntry) => void;
const watchers = new Map<string, { io: IntersectionObserver; cbs: Map<Element, Cb> }>();

const watcher = (opts: IntersectionObserverInit) => {
  const key = `${opts.threshold ?? 0}|${opts.rootMargin ?? ""}`;
  let w = watchers.get(key);
  if (!w) {
    const cbs = new Map<Element, Cb>();
    const io = new IntersectionObserver((es) => es.forEach((e) => cbs.get(e.target)?.(e)), opts);
    w = { io, cbs };
    watchers.set(key, w);
  }
  return w;
};

/** Calls back once, the first time the element is on screen. */
export const onceVisible = (el: Element, cb: () => void, opts: IntersectionObserverInit = { threshold: 0.25 }) => {
  const w = watcher(opts);
  w.cbs.set(el, (e) => {
    if (!e.isIntersecting) return;
    w.io.unobserve(el);
    w.cbs.delete(el);
    cb();
  });
  w.io.observe(el);
  return () => {
    w.io.unobserve(el);
    w.cbs.delete(el);
  };
};

/** Which blocks are currently on screen (read by the cursor to decide what to parallax). */
export const V: Record<string, boolean> = {};

/**
 * Pauses every infinite CSS animation inside a block while it is off screen (via the `off` class)
 * and records its visibility under `key`.
 */
export const trackVisible = (el: Element, key?: string) => {
  const w = watcher({ rootMargin: "120px" });
  w.cbs.set(el, (e) => {
    el.classList.toggle("off", !e.isIntersecting);
    if (key) V[key] = e.isIntersecting;
  });
  w.io.observe(el);
  return () => {
    w.io.unobserve(el);
    w.cbs.delete(el);
    if (key) delete V[key];
  };
};

/* ---------- one scroll loop ---------- */
const subs = new Set<() => void>();
let queued = 0;
let bound = false;
const frame = () => {
  queued = 0;
  subs.forEach((f) => f());
};
const kick = () => {
  if (!queued) queued = requestAnimationFrame(frame);
};

/** Subscribes to scroll and resize, batched into a single animation frame for the whole page. */
export const onScrollFrame = (fn: () => void) => {
  subs.add(fn);
  if (!bound) {
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    bound = true;
  }
  fn();
  return () => {
    subs.delete(fn);
    if (!subs.size && bound) {
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
      bound = false;
    }
  };
};

/* ---------- scroll lock shared by the menu, the legal sheets and the full-screen bracket ---------- */
let locks = 0;
export const lockScroll = (on: boolean) => {
  locks = Math.max(0, locks + (on ? 1 : -1));
  document.documentElement.style.overflow = locks ? "hidden" : "";
};

export const prefersReducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => typeof matchMedia !== "undefined" && matchMedia("(hover:hover) and (pointer:fine)").matches;
