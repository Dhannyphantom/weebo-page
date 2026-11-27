"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { APP_STEPS, BACKUP_DAYS, DATA, EMAIL_STEPS, GRACE_DAYS, PARTIAL, REPLY_DAYS } from "@/lib/deletion";
import { site } from "@/lib/site";

type Kind = "account" | "data";

const Steps = ({ items }: { items: { t: string; d: string }[] }) => (
  <ol className="dx-steps">
    {items.map((s) => (
      <li key={s.t}>
        <b>{s.t}</b>
        <span>{s.d}</span>
      </li>
    ))}
  </ol>
);

/** Standalone page: delete the account, or only some data. Linked from the footer and the Privacy Policy. */
export function DeleteAccount() {
  const [kind, setKind] = useState<Kind>("account");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter the email address on your Weebo account.");
    if (kind === "data" && !all && picked.length === 0) return setError("Choose at least one type of data, or pick “All of my data”.");
    setError("");
    const names = all ? "All of my data (keep my account)" : PARTIAL.filter((d) => picked.includes(d.id)).map((d) => d.name).join(", ");
    const subject = kind === "account" ? "Weebo account deletion request" : "Weebo data deletion request";
    const lines = [
      kind === "account" ? "I want to delete my Weebo account and the data associated with it." : "I want you to delete some of my data. Please keep my account open.",
      "",
      `Account email: ${email.trim()}`,
      username.trim() && `Username: ${username.trim()}`,
      kind === "data" && `Data to delete: ${names}`,
      note.trim() && `Details: ${note.trim()}`,
      "",
      "I understand that some records may be kept as described at " + site.url + "/delete-account.",
    ].filter((l) => l !== false && l !== "");
    location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setSent(true);
  };

  return (
    <main className="legal page dx" id="top">
      <div className="lh">
        <b className="d">WEEBO</b>
        <Link href="/" className="x" data-c="Home">
          Back to Weebo
        </Link>
      </div>
      <div className="lw">
        <h1 className="d">Delete your account or data</h1>
        <p className="meta">You are in control of your data. Choose what you want to remove and we will do it.</p>

        <div className="dx-jump">
          <a href="#steps">How to delete your account</a>
          <a href="#data">What is deleted or kept</a>
          <a href="#request">Request deletion</a>
        </div>

        <section className="dx-card dx-hero" id="steps" aria-labelledby="h-steps">
          <h2 id="h-steps">How to delete your account</h2>
          <p className="dx-lead">The fastest way is inside the app. If you cannot sign in, email us instead.</p>
          <div className="dx-cols">
            <div>
              <h3>Option 1 · In the app</h3>
              <Steps items={APP_STEPS} />
            </div>
            <div>
              <h3>Option 2 · By email or the form below</h3>
              <Steps items={EMAIL_STEPS} />
            </div>
          </div>
          <p className="dx-note">
            Deleting your account is permanent once the {GRACE_DAYS}-day grace period ends. Active subscriptions bought through the App Store or Google Play are not cancelled by deleting your account, so cancel those in your store account first.
          </p>
        </section>

        <section className="dx-card" id="data" aria-labelledby="h-data">
          <h2 id="h-data">What we delete and what we keep</h2>
          <p>
            When your account is deleted we remove or anonymise the data marked <mark>Deleted</mark>. A small set of records marked <mark>Kept</mark> stays for the reasons shown, for no longer than needed. Anything we keep is limited to those purposes.
          </p>
          <div className="dx-tw">
            <table className="dx-t">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>What it includes</th>
                  <th>With account deletion</th>
                  <th>Delete without closing account</th>
                </tr>
              </thead>
              <tbody>
                {DATA.map((d) => (
                  <tr key={d.id}>
                    <td data-l="Data">
                      <b>{d.name}</b>
                    </td>
                    <td data-l="Includes">{d.what}</td>
                    <td data-l="With account deletion">
                      <span className={`dx-tag ${d.fate}`}>{d.fate === "deleted" ? "Deleted" : "Kept"}</span>
                      <span className="dx-sm">{d.note}</span>
                    </td>
                    <td data-l="Without closing account">{d.partial === "yes" ? "Yes" : d.partial === "partly" ? "Partly" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Retention periods</h3>
          <ul>
            <li>Grace period: {GRACE_DAYS} days after you request deletion, during which logging in restores the account.</li>
            <li>Backups: deleted data rolls off within about {BACKUP_DAYS} days.</li>
            <li>Records we keep (XP ledger, reports, moderation and security logs): only as long as needed to keep battles fair, prevent abuse, meet legal duties and resolve disputes, unless the law requires longer.</li>
            <li>Things other people already have, such as a reply quoted in their chat or a report someone else filed, are not in our power to remove from their side.</li>
          </ul>
          <p>
            See our <Link href="/privacy">Privacy Policy</Link> for the full picture.
          </p>
        </section>

        <section className="dx-card" id="request" aria-labelledby="h-req">
          <h2 id="h-req">Request deletion</h2>
          <p>Use this form to delete your whole account, or to remove some or all of your data and keep your account open. It opens an email to {site.email} so the request comes from you. We reply within {REPLY_DAYS} days.</p>
          <form onSubmit={submit} noValidate>
            <fieldset className="dx-f">
              <legend>What do you want to do?</legend>
              <label className={kind === "account" ? "dx-o on" : "dx-o"}>
                <input type="radio" name="kind" checked={kind === "account"} onChange={() => setKind("account")} />
                <span>
                  <b>Delete my account and data</b>
                  <small>Closes your account after the {GRACE_DAYS}-day grace period.</small>
                </span>
              </label>
              <label className={kind === "data" ? "dx-o on" : "dx-o"}>
                <input type="radio" name="kind" checked={kind === "data"} onChange={() => setKind("data")} />
                <span>
                  <b>Delete some or all of my data, keep my account</b>
                  <small>You keep using Weebo. Some features may stop working without the data.</small>
                </span>
              </label>
            </fieldset>

            {kind === "data" && (
              <fieldset className="dx-f">
                <legend>Which data?</legend>
                <label className="dx-c">
                  <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />
                  <span>All of my data that can be deleted while the account stays open</span>
                </label>
                {PARTIAL.map((d) => (
                  <label className="dx-c" key={d.id}>
                    <input type="checkbox" disabled={all} checked={all || picked.includes(d.id)} onChange={() => toggle(d.id)} />
                    <span>
                      {d.name} <small>{d.what}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}

            <label className="dx-i">
              <span>Email on your Weebo account</span>
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <label className="dx-i">
              <span>Username (optional)</span>
              <input type="text" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </label>
            <label className="dx-i">
              <span>Anything else we should know (optional)</span>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>

            {error && (
              <p className="dx-err" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="dx-b">
              {kind === "account" ? "Request account deletion" : "Request data deletion"}
            </button>
            {sent && (
              <p className="dx-ok" role="status">
                Your email app should have opened with the request filled in. Press send to finish. Nothing happens until you do. No email app? Write to <a href={`mailto:${site.email}`}>{site.email}</a> from your account address.
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
