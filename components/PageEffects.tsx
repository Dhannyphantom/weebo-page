"use client";

import { useEffect, useRef } from "react";
import { fb } from "@/lib/art";
import { onScrollFrame, onceVisible, finePointer, prefersReducedMotion } from "@/lib/observe";

/**
 * Page-wide behaviour that does not belong to one section:
 *  - scroll progress bar and the dawn -> night colour switch (one shared scroll frame)
 *  - reveal-on-scroll for `.rv`, `.lad` and `.esc` blocks
 *  - magnetic buttons and tilting cards on fine pointers
 *  - generated art for any catalogue image that fails to load
 */
export function PageEffects() {
  const prog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = prog.current;
    const night = document.querySelector(".nightwrap");
    const off = onScrollFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (el) el.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      if (night) document.body.classList.toggle("dark", night.getBoundingClientRect().top < 60);
    });
    return off;
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    const rm = prefersReducedMotion();

    const offs = [...document.querySelectorAll(".rv,.lad,.esc")].map((el) => onceVisible(el, () => el.classList.add("in")));

    addEventListener(
      "error",
      (e) => {
        const i = e.target;
        if (!(i instanceof HTMLImageElement) || i.dataset.fb) return;
        i.dataset.fb = "1";
        i.src = fb((i.dataset.k ?? "") + (i.dataset.n ?? "") || i.alt || i.src);
        i.classList.add("on");
      },
      { capture: true, signal: ac.signal },
    );

    if (!rm && finePointer()) {
      document.querySelectorAll<HTMLElement>("[data-mag]").forEach((m) => {
        m.addEventListener(
          "pointermove",
          (e) => {
            const b = m.getBoundingClientRect();
            m.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.25}px,${(e.clientY - b.top - b.height / 2) * 0.35}px)`;
          },
          { signal: ac.signal },
        );
        m.addEventListener(
          "pointerleave",
          () => {
            m.style.transition = "transform .6s cubic-bezier(.2,.8,.3,1)";
            m.style.transform = "";
            setTimeout(() => (m.style.transition = ""), 600);
          },
          { signal: ac.signal },
        );
      });
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((t) => {
        t.addEventListener(
          "pointermove",
          (e) => {
            const b = t.getBoundingClientRect();
            const px = (e.clientX - b.left) / b.width - 0.5;
            const py = (e.clientY - b.top) / b.height - 0.5;
            t.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
          },
          { signal: ac.signal },
        );
        t.addEventListener("pointerleave", () => (t.style.transform = ""), { signal: ac.signal });
      });
    }

    return () => {
      ac.abort();
      offs.forEach((f) => f());
    };
  }, []);

  return <div id="prog" ref={prog} aria-hidden="true" />;
}
