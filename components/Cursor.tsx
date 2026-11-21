"use client";

import { useEffect } from "react";
import { V, finePointer, prefersReducedMotion } from "@/lib/observe";

const SPARK = "M12 0C12.9 7.2 16.8 11.1 24 12 16.8 12.9 12.9 16.8 12 24 11.1 16.8 7.2 12.9 0 12 7.2 11.1 11.1 7.2 12 0Z";

/**
 * Anime cursor: chromatic sparkle, lock-on ring with a label, petals while moving and a speed-line
 * burst on click. Only for fine pointers; touch devices keep their native behaviour.
 * The ring only keeps animating while it is catching up with the pointer.
 */
export function Cursor() {
  useEffect(() => {
    if (!finePointer()) return;
    const dot = document.getElementById("dot");
    const ring = document.getElementById("ring");
    const lbl = document.getElementById("lbl");
    if (!dot || !ring || !lbl) return;

    const rm = prefersReducedMotion();
    const ac = new AbortController();
    const sig = { signal: ac.signal };
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    let px = 0, py = 0, alive = 0, rq = 0, fq = 0;
    let ev: PointerEvent | null = null;
    let lastHit: Element | null = null;
    let shown = false;

    const petal = (cx: number, cy: number) => {
      const n = document.createElement("div");
      n.className = "fx pt";
      n.style.left = cx + "px";
      n.style.top = cy + "px";
      n.style.background = ["#FFB3D1", "#FF8FBF", "#FFD6E7"][(Math.random() * 3) | 0];
      document.body.appendChild(n);
      const anim = n.animate(
        [
          { opacity: 0.95, transform: "translate(-50%,-50%) rotate(0) scale(1)" },
          {
            opacity: 0,
            transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 60}px),calc(-50% + ${40 + Math.random() * 50}px)) rotate(${Math.random() * 360}deg) scale(.4)`,
          },
        ],
        { duration: 900 + Math.random() * 500, easing: "ease-out" },
      );
      anim.onfinish = () => n.remove();
    };

    const burst = (cx: number, cy: number) => {
      const n = document.createElement("div");
      const c = document.body.classList.contains("dark") ? "#C6FF3D" : "#14181F";
      n.className = "fx";
      n.style.left = cx + "px";
      n.style.top = cy + "px";
      let l = "";
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        const r2 = k % 2 ? 30 : 42;
        l += `<line x1="${50 + Math.cos(a) * 12}" y1="${50 + Math.sin(a) * 12}" x2="${50 + Math.cos(a) * r2}" y2="${50 + Math.sin(a) * r2}" stroke="${["#38C6FF", "#FF4F9A", c][k % 3]}" stroke-width="3" stroke-linecap="round"/>`;
      }
      n.innerHTML = `<svg viewBox="0 0 100 100" width="120" height="120">${l}</svg>`;
      document.body.appendChild(n);
      const anim = n.animate(
        [
          { opacity: 1, transform: "translate(-50%,-50%) scale(.3) rotate(0)" },
          { opacity: 0, transform: "translate(-50%,-50%) scale(1.5) rotate(25deg)" },
        ],
        { duration: 550, easing: "cubic-bezier(.2,.8,.3,1)" },
      );
      anim.onfinish = () => n.remove();
    };

    const follow = () => {
      rq = 0;
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.4) rq = requestAnimationFrame(follow);
    };

    const frame = () => {
      fq = 0;
      if (!ev) return;
      x = ev.clientX;
      y = ev.clientY;
      if (!shown) {
        shown = true;
        rx = x;
        ry = y;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (!rq) rq = requestAnimationFrame(follow);
      if (!rm && alive < 8 && Math.hypot(x - px, y - py) > 64) {
        px = x;
        py = y;
        alive++;
        setTimeout(() => alive--, 1300);
        petal(x, y);
      }
      const t = ev.target as Element | null;
      const h = t && t.closest ? t.closest("a,button,[data-c]") : null;
      if (h !== lastHit) {
        lastHit = h;
        document.body.classList.toggle("hov", !!h);
        lbl.textContent = h ? (h as HTMLElement).dataset.c || "" : "";
      }
      if (V.hero || V.flow) {
        const mx = ((x / innerWidth - 0.5) * 2).toFixed(2);
        const my = ((y / innerHeight - 0.5) * 2).toFixed(2);
        if (V.hero) {
          const s = document.getElementById("stage");
          s?.style.setProperty("--mx", mx);
          s?.style.setProperty("--my", my);
        }
        if (V.flow) {
          const p = document.getElementById("pw");
          p?.style.setProperty("--mx", mx);
          p?.style.setProperty("--my", my);
        }
      }
    };

    addEventListener(
      "pointermove",
      (e) => {
        ev = e;
        if (!fq) fq = requestAnimationFrame(frame);
      },
      { passive: true, signal: ac.signal },
    );
    if (!rm) addEventListener("pointerdown", (e) => e.pointerType === "mouse" && burst(e.clientX, e.clientY), sig);

    return () => {
      ac.abort();
      cancelAnimationFrame(rq);
      cancelAnimationFrame(fq);
      document.body.classList.remove("hov");
    };
  }, []);

  return (
    <>
      <div id="dot" style={{ opacity: 0 }} aria-hidden="true">
        <svg viewBox="-3 -3 30 30">
          <path d={SPARK} fill="#38C6FF" transform="translate(-1.8 -1.8)" />
          <path d={SPARK} fill="#FF4F9A" transform="translate(1.8 1.8)" />
          <path d={SPARK} fill="currentColor" />
        </svg>
      </div>
      <div id="ring" style={{ opacity: 0 }} aria-hidden="true">
        <span id="lbl" />
      </div>
    </>
  );
}
