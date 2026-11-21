"use client";
/* Catalogue art comes from arbitrary hosts and must be requested without a referrer, so plain <img> is intentional here. */
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { fb, poolImage, type PoolKey } from "@/lib/art";
import type { Cover } from "@/lib/types";
import { useCatalog } from "./CatalogProvider";

/** A catalogue image that fades in when loaded and falls back to generated art, so a slot is never blank. */
export function Ph({ k, n = 0, className = "", style }: { k: PoolKey; n?: number; className?: string; style?: CSSProperties }) {
  const { catalog } = useCatalog();
  const url = poolImage(catalog, k, n);
  const [late, setLate] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (url) return;
    const t = setTimeout(() => setLate(true), 6000);
    return () => clearTimeout(t);
  }, [url]);

  const src = url ?? (late ? fb(k + n) : undefined);

  useEffect(() => {
    const i = ref.current;
    if (i && src && i.complete && i.naturalWidth) i.classList.add("on");
  }, [src]);

  return (
    <img
      ref={ref}
      className={className ? `ph ${className}` : "ph"}
      src={src}
      alt=""
      draggable={false}
      referrerPolicy="no-referrer"
      data-k={k}
      data-n={n}
      style={style}
      onLoad={(e) => e.currentTarget.classList.add("on")}
    />
  );
}

/** First name of one of the curated fighters, with a readable default until the catalogue arrives. */
export function Nm({ k, n, pre = "", children }: { k: "xa" | "xb"; n: number; pre?: string; children: string }) {
  const { catalog } = useCatalog();
  const m = catalog.matchups;
  const x = m[n % Math.max(1, m.length)];
  const name = x ? x[k === "xa" ? "a" : "b"].name.split(" ")[0] : children;
  return <>{pre + name}</>;
}

/** Full-bleed art that fades over the generated placeholder once it has loaded. Must sit right before its <svg>. */
export function ArtImg({ src }: { src?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const i = ref.current;
    if (i && i.complete && i.naturalWidth) i.classList.add("on");
  }, [src]);
  if (!src) return null;
  return (
    <img
      key={src}
      ref={ref}
      className="art"
      src={src}
      alt=""
      draggable={false}
      referrerPolicy="no-referrer"
      onLoad={(e) => e.currentTarget.classList.add("on")}
    />
  );
}

/** Small "series cover" chip on a character card. */
export function CoverChip({ cover }: { cover?: Cover }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const i = ref.current;
    if (i && i.complete && i.naturalWidth) i.parentElement?.classList.add("on");
  }, [cover?.img]);
  if (!cover) return null;
  return (
    <div className="cv" key={cover.img}>
      <img
        ref={ref}
        src={cover.img}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={(e) => e.currentTarget.parentElement?.classList.add("on")}
      />
      <span>{cover.title}</span>
    </div>
  );
}
