"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";
import { WORDS } from "@/lib/copy";
import { trackVisible } from "@/lib/observe";
import { useCatalog } from "./CatalogProvider";

export function Marquee() {
  const { catalog } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  const faces = catalog.characters.slice(0, 14);
  const words = [...WORDS, ...WORDS];

  useEffect(() => (ref.current ? trackVisible(ref.current) : undefined), []);

  return (
    <div className="mq" aria-hidden="true" ref={ref}>
      <div className="d">
        {words.map((w, i) => (
          <MarqueeItem key={i} word={w} face={faces.length ? faces[i % faces.length].img : undefined} />
        ))}
      </div>
    </div>
  );
}

function MarqueeItem({ word, face }: { word: string; face?: string }) {
  return (
    <>
      <span>{word}?</span>
      {face && <img className="mt" src={face} alt="" referrerPolicy="no-referrer" draggable={false} />}
    </>
  );
}
