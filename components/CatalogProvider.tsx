"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Catalog } from "@/lib/types";
import { EMPTY_CATALOG } from "@/lib/types";

type Status = "ready" | "loading" | "empty";
type Ctx = { catalog: Catalog; status: Status };

const CatalogContext = createContext<Ctx>({ catalog: EMPTY_CATALOG, status: "empty" });
export const useCatalog = () => useContext(CatalogContext);

const hasData = (c: Catalog) => c.shows.length > 0 || c.characters.length > 0;

/**
 * Holds the catalogue the server loaded. If the page happened to be generated while the catalogue
 * APIs were unreachable, it asks the server once more from the browser and fills the page in.
 */
export function CatalogProvider({ initial, children }: { initial: Catalog; children: ReactNode }) {
  const [catalog, setCatalog] = useState(initial);
  const [failed, setFailed] = useState(false);
  const needsFetch = !hasData(initial);

  useEffect(() => {
    if (!needsFetch) return;
    const ac = new AbortController();
    fetch("/api/catalog", { signal: ac.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Catalog>) : Promise.reject(new Error("catalog"))))
      .then((c) => (hasData(c) ? setCatalog(c) : setFailed(true)))
      .catch(() => {
        if (!ac.signal.aborted) setFailed(true);
      });
    return () => ac.abort();
  }, [needsFetch]);

  const value = useMemo<Ctx>(
    () => ({ catalog, status: hasData(catalog) ? "ready" : needsFetch && !failed ? "loading" : "empty" }),
    [catalog, failed, needsFetch],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
