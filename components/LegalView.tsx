"use client";

import { useEffect, useRef, useState } from "react";
import type { LegalDoc } from "@/lib/legal";

/** Title, table of contents and the document itself. Used inside the sheet and on the standalone pages. */
export function LegalView({ doc, standalone = false }: { doc: LegalDoc; standalone?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const secs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const scroller = standalone ? null : (wrap.current?.closest(".legal") as HTMLElement | null);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { root: scroller, threshold: 0.1 });
    secs.current.forEach((s) => s && io.observe(s));
    const spy = () => {
      let c = 0;
      secs.current.forEach((x, i) => {
        if (x && x.getBoundingClientRect().top < 180) c = i;
      });
      setActive(c);
    };
    const target: EventTarget = scroller ?? window;
    target.addEventListener("scroll", spy, { passive: true });
    const t = setTimeout(spy, 0);
    return () => {
      clearTimeout(t);
      io.disconnect();
      target.removeEventListener("scroll", spy);
    };
  }, [standalone]);

  return (
    <div ref={wrap}>
      <h1 className="d">{doc.title}</h1>
      <p className="meta">Last updated {doc.updated}. Effective on that date.</p>
      <div className="ll">
        <div className="toc">
          {doc.sections.map((s, i) => (
            <a
              key={s.h}
              href={"#" + doc.id}
              className={i === active ? "on" : undefined}
              onClick={(e) => {
                e.preventDefault();
                secs.current[i]?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {s.h.replace(/^\d+\.\s*/, "")}
            </a>
          ))}
        </div>
        <div className="doc">
          {doc.sections.map((s, i) => (
            <section key={s.h} ref={(el) => void (secs.current[i] = el)}>
              <h2>{s.h}</h2>
              {s.blocks.map((b, k) =>
                "p" in b ? (
                  <p key={k}>{b.p}</p>
                ) : (
                  <ul key={k}>
                    {b.ul.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                ),
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
