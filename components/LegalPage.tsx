import Link from "next/link";
import type { LegalDoc } from "@/lib/legal";
import { LegalView } from "./LegalView";

/** Standalone /terms and /privacy pages (the footer opens the same text as an in-page sheet). */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <main className="legal page" id="top">
      <div className="lh">
        <b className="d">WEEBO</b>
        <Link href="/" className="x" data-c="Home">
          Back to Weebo
        </Link>
      </div>
      <div className="lw">
        <LegalView doc={doc} standalone />
      </div>
    </main>
  );
}
