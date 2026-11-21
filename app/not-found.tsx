import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf" id="top">
      <h1 className="d" style={{ fontSize: "clamp(40px,8vw,96px)" }}>
        404
      </h1>
      <p>That page lost its battle. Head back and pick a side.</p>
      <Link href="/" className="pill" style={{ justifySelf: "center" }} data-c="Home">
        <i />
        <b>Back to Weebo</b>
      </Link>
    </main>
  );
}
