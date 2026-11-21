"use client";

import { useEffect, useRef, useState } from "react";
import { onceVisible, prefersReducedMotion } from "@/lib/observe";

/**
 * Counts up to `to`. With `run` it follows that flag (and resets to zero when it drops);
 * without it, it starts the first time it scrolls into view.
 */
export function Count({ to, suf = "%", dur = 1400, run, className }: { to: number; suf?: string; dur?: number; run?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const auto = run === undefined;
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!auto || !ref.current) return;
    return onceVisible(ref.current, () => setSeen(true), { threshold: 0.25 });
  }, [auto]);

  const go = auto ? seen : run;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!go) {
      el.textContent = "0" + suf;
      return;
    }
    if (prefersReducedMotion()) {
      el.textContent = to + suf;
      return;
    }
    const t0 = performance.now();
    let id = 0;
    const step = (n: number) => {
      const k = Math.min(1, (n - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [go, to, suf, dur]);

  return (
    <span ref={ref} className={className}>
      0{suf}
    </span>
  );
}
