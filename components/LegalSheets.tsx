"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { LEGAL } from "@/lib/legal";
import { closeLegal, getLegal, subscribeLegal, syncLegalFromHash, type LegalId } from "@/lib/legalStore";
import { lockScroll } from "@/lib/observe";
import { LegalView } from "./LegalView";

function Sheet({ id, open }: { id: LegalId; open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const doc = LEGAL[id];

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const behind = ["top", "nav", "menu"].map((i) => document.getElementById(i));
    if (ref.current) ref.current.scrollTop = 0;
    behind.forEach((el) => el?.setAttribute("inert", ""));
    document.body.classList.add("lg");
    lockScroll(true);
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeLegal();
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      behind.forEach((el) => el?.removeAttribute("inert"));
      document.body.classList.remove("lg");
      lockScroll(false);
      opener?.focus?.();
    };
  }, [open]);

  return (
    <div className={`legal${open ? " open" : ""}`} id={"lg-" + id} ref={ref} role="dialog" aria-modal="true" aria-label={doc.title} aria-hidden={!open}>
      <div className="lh">
        <b className="d">WEEBO</b>
        <button className="x" ref={closeBtn} data-c="Close" onClick={closeLegal}>
          Close
        </button>
      </div>
      <div className="lw">
        <LegalView doc={doc} />
      </div>
    </div>
  );
}

/** Terms and Privacy as slide-up sheets; opened from the footer or from a #terms / #privacy link. */
export function LegalSheets() {
  const current = useSyncExternalStore(subscribeLegal, getLegal, () => null);

  useEffect(() => {
    syncLegalFromHash();
    addEventListener("hashchange", syncLegalFromHash);
    return () => removeEventListener("hashchange", syncLegalFromHash);
  }, []);

  return (
    <>
      <Sheet id="terms" open={current === "terms"} />
      <Sheet id="privacy" open={current === "privacy"} />
    </>
  );
}
