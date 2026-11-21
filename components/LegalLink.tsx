"use client";

import type { ReactNode } from "react";
import { openLegal, type LegalId } from "@/lib/legalStore";

/** A real /terms or /privacy URL for crawlers and store listings; a normal click opens the in-page sheet. */
export function LegalLink({ id, children }: { id: LegalId; children: ReactNode }) {
  return (
    <a
      href={"/" + id}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openLegal(id);
      }}
    >
      {children}
    </a>
  );
}
