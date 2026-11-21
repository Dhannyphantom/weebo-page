"use client";

import { useEffect, useRef } from "react";
import { HERO_TAGS } from "@/lib/copy";
import { trackVisible } from "@/lib/observe";
import { vars } from "@/lib/css";
import { storeLinks } from "@/lib/site";
import { useCatalog } from "./CatalogProvider";
import { ArtImg, CoverChip } from "./Ph";
import { Pill } from "./Pill";

const LINES = ["Which side", "are you on?"];

export function Hero() {
  const { catalog } = useCatalog();
  const ref = useRef<HTMLElement>(null);
  const x = catalog.matchups[1] ?? catalog.matchups[0];

  useEffect(() => (ref.current ? trackVisible(ref.current, "hero") : undefined), []);

  return (
    <header className="hero wrap" ref={ref}>
      <div>
        <span className="eyb">The battle app for anime fans</span>
        <h1 className="d" aria-label="Which side are you on?">
          {LINES.map((t, r) => (
            <span className="ln" key={r} aria-hidden="true">
              {[...t].map((c, i) => (
                <span className="ch" key={i} style={vars({ "--i": r * 4 + i })}>
                  {c === " " ? "\u00a0" : c}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="lede">Vote on anime and manga matchups. Win XP. Find fans who think like you.</p>
        <div className="cta">
          <Pill href={storeLinks.appStore} mag c="Go" external={storeLinks.live}>
            Download Weebo
          </Pill>
          <Pill href="#arena" ghost mag c="Try">
            Try a vote
          </Pill>
        </div>
        <div className="tags">
          {HERO_TAGS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
      <div className="stage" id="stage" aria-hidden="true">
        <div className="cd a">
          <ArtImg src={x?.a.img} />
          <svg viewBox="0 0 300 430">
            <circle cx="150" cy="170" r="92" fill="#fff" opacity=".12" />
            <circle cx="150" cy="170" r="58" fill="#4aa3ff" opacity=".9" />
            <path d="M0 330 Q90 250 150 300 T300 270 V430 H0Z" fill="#0b0f1b" opacity=".6" />
            <path d="M40 60 L260 330" stroke="#fff" strokeWidth="2" opacity=".5" />
          </svg>
          <CoverChip cover={x?.cover} />
        </div>
        <div className="cd b">
          <ArtImg src={x?.b.img} />
          <svg viewBox="0 0 300 430">
            <circle cx="150" cy="150" r="110" fill="#fff" opacity=".18" />
            <path d="M60 330 L150 90 L240 330Z" fill="#14181F" opacity=".78" />
            <circle cx="150" cy="150" r="26" fill="#C6FF3D" />
            <path d="M0 360 H300 V430 H0Z" fill="#14181F" opacity=".35" />
          </svg>
          <CoverChip cover={x?.cover} />
        </div>
        <div className="ring" />
        <div className="vs d">VS</div>
      </div>
      <div className="scroll" aria-hidden="true">
        <u />
        Scroll
      </div>
    </header>
  );
}
