"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/lib/copy";
import { lockScroll, onScrollFrame } from "@/lib/observe";
import { storeLinks } from "@/lib/site";
import { useCatalog } from "./CatalogProvider";
import { Pill } from "./Pill";

const Logo = () => (
  <svg width="26" height="26" viewBox="0 0 100 100" aria-hidden="true">
    <g fill="none" strokeWidth="13">
      <path d="M17 29L33 73L50 43L67 73L83 29" stroke="#38C6FF" transform="translate(-3 -3)" />
      <path d="M17 29L33 73L50 43L67 73L83 29" stroke="#FF4F9A" transform="translate(3 3)" />
      <path d="M17 29L33 73L50 43L67 73L83 29" stroke="#C6FF3D" />
    </g>
  </svg>
);

export function Nav() {
  const { status } = useCatalog();
  const links = NAV.filter((l) => l.id !== "trend" || status !== "empty");
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  /* hide on scroll down, highlight the section in view */
  useEffect(() => {
    let ly = 0;
    return onScrollFrame(() => {
      const y = scrollY;
      setHidden(y > ly && y > 500 && !document.body.classList.contains("mn"));
      ly = y;
      let a = -1;
      links.forEach((l, i) => {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) a = i;
      });
      setActive(a);
    });
  }, [links.length]); // eslint-disable-line react-hooks/exhaustive-deps

  /* mobile menu */
  useEffect(() => {
    document.body.classList.toggle("mn", open);
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => innerWidth > 860 && setOpen(false);
    addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    return () => {
      lockScroll(false);
      removeEventListener("keydown", onKey);
      removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <nav id="nav" className={hidden ? "hide" : undefined} aria-label="Main">
        <a href="#top" className="logo d" data-c="Top">
          <Logo />
          WEEBO
        </a>
        <div className="links">
          {links.map((l, i) => (
            <a key={l.id} href={"#" + l.id} className={i === active ? "on" : undefined}>
              {l.label}
            </a>
          ))}
        </div>
        <Pill href={storeLinks.appStore} sm mag c="Go" external={storeLinks.live}>
          Get the app
        </Pill>
        <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
        </button>
      </nav>
      <div id="menu" aria-hidden={!open}>
        <div className="mw">
          {links.map((l, i) => (
            <a key={l.id} className="d" style={{ "--k": i } as React.CSSProperties} href={"#" + l.id} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={storeLinks.appStore} className="pill" style={{ "--k": links.length } as React.CSSProperties} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <i />
            <b>Get the app</b>
          </a>
        </div>
      </div>
    </>
  );
}
