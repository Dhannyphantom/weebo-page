"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/observe";

/**
 * Intro curtain. It lifts as soon as the fonts are ready and the logo has finished drawing,
 * instead of waiting for every image on the page like a plain window "load" would.
 * If scripts never run, a CSS fail-safe lifts it anyway.
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  // Coming back to the page from a legal page: the intro already played, so skip it.
  useLayoutEffect(() => {
    if (document.body.classList.contains("go") && ref.current) ref.current.style.display = "none";
  }, []);

  useEffect(() => {
    if (document.body.classList.contains("go")) return;
    const rm = prefersReducedMotion();
    let t1 = 0;
    let t2 = 0;
    let cancelled = false;

    const lift = () => {
      ref.current?.classList.add("out");
      document.body.classList.add("go");
      t2 = window.setTimeout(() => document.body.classList.add("settled"), rm ? 0 : 2800);
    };

    const fonts: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();
    const cap = new Promise((r) => setTimeout(r, 2500));
    Promise.race([fonts, cap]).then(() => {
      if (cancelled) return;
      const drawn = rm ? 0 : 1900 - Math.min(performance.now(), 900);
      t1 = window.setTimeout(lift, Math.max(0, drawn));
    });

    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div id="load" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <g>
          <path className="w b" d="M17 29L33 73L50 43L67 73L83 29" />
          <path className="w p" d="M17 29L33 73L50 43L67 73L83 29" />
          <path className="w l" d="M17 29L33 73L50 43L67 73L83 29" />
        </g>
      </svg>
    </div>
  );
}
