import Link from "next/link";
import { APPEAL_HOURS, FAMILY, LAWS, MIN_AGE, PREVENTION, PROHIBITED, PROMISES, REPORT_APP, REPORT_OUTSIDE, RESPONSE, SAFETY_UPDATED } from "@/lib/safety";
import { site } from "@/lib/site";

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

/**
 * Public child safety standards page (CSAE). A plain server-rendered page: all text is in the HTML,
 * nothing waits for scripts or scroll reveals, no forms or editable fields. Required for Google Play.
 */
export function ChildSafety() {
  const mail = `mailto:${site.safetyEmail}?subject=${encodeURIComponent("Weebo child safety report")}`;
  return (
    <main className="legal page dx cs" id="top">
      <div className="lh">
        <b className="d">WEEBO</b>
        <Link href="/" className="x" data-c="Home">
          Back to Weebo
        </Link>
      </div>
      <div className="lw">
        <h1 className="d">Child safety standards</h1>
        <p className="meta">
          Our published standards against child sexual abuse and exploitation (CSAE). Last updated {SAFETY_UPDATED}.
        </p>

        <div className="dx-jump">
          <a href="#commitment">Our commitment</a>
          <a href="#prohibited">What is not allowed</a>
          <a href="#prevention">How we prevent harm</a>
          <a href="#report">Report a concern</a>
          <a href="#response">What we do</a>
          <a href="#laws">Legal compliance</a>
          <a href="#contact">Contact</a>
        </div>

        <section className="dx-card dx-hero" id="commitment" aria-labelledby="h-commit">
          <h2 id="h-commit">Our commitment</h2>
          <p className="dx-lead">
            Weebo is a place to argue about anime and manga. It is never a place to harm a child. These standards apply to every part of Weebo: profiles, photos and avatars, battle arguments and replies, and chat.
          </p>
          <div className="cs-grid">
            {PROMISES.map((p) => (
              <div className="cs-p" key={p.t}>
                <b>{p.t}</b>
                <span>{p.d}</span>
              </div>
            ))}
          </div>
          <p className="dx-note">
            These standards sit alongside our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>. If you ever see a child in danger, contact your local emergency services first.
          </p>
        </section>

        <section className="dx-card" id="prohibited" aria-labelledby="h-pro">
          <h2 id="h-pro">What is not allowed</h2>
          <p>The following is banned on Weebo with no exceptions, whatever the context, whether it is real, drawn, edited or generated, and whether it is posted publicly or sent privately.</p>
          <ul>
            {PROHIBITED.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>
            Anime and manga are art forms we love. Characters who are minors are still minors: sexual content of them is not allowed here, however it is drawn and however old the character is said to be.
          </p>
        </section>

        <section className="dx-card" id="prevention" aria-labelledby="h-prev">
          <h2 id="h-prev">How we prevent harm</h2>
          <p>Safety is part of how Weebo is built, not only how it is policed.</p>
          <Steps items={PREVENTION} />
        </section>

        <section className="dx-card" id="report" aria-labelledby="h-rep">
          <h2 id="h-rep">Report a concern</h2>
          <p>Anyone can report, whether or not they have a Weebo account. You do not need proof, and you do not need to be sure.</p>
          <div className="dx-cols">
            <div>
              <h3>Option 1 · In the app</h3>
              <Steps items={REPORT_APP} />
            </div>
            <div>
              <h3>Option 2 · By email</h3>
              <p>
                Write to <a href={mail}>{site.safetyEmail}</a>. Tell us the username, where you saw it (profile, battle, reply or chat) and what happened. Please do not attach or forward any sexual image of a child.
              </p>
              <h3>If a child is in immediate danger</h3>
              <p>Call your local emergency number now. Then report to us.</p>
            </div>
          </div>
          <h3>Report to a child protection organisation</h3>
          <p>You can report straight to these organisations at any time, including content that is not on Weebo.</p>
          <div className="cs-orgs">
            {REPORT_OUTSIDE.map((o) => (
              <a key={o.name} href={o.href} target="_blank" rel="noopener noreferrer" className="cs-org">
                <b>{o.name}</b>
                <small>{o.who}</small>
                <span>{o.note}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="dx-card" id="response" aria-labelledby="h-res">
          <h2 id="h-res">What we do when we find or are told about CSAE</h2>
          <Steps items={RESPONSE} />
          <p>
            Reports are confidential as far as the law allows. We never tell an account that you reported it. Reporting in good faith never gets you in trouble, even if it turns out there was no violation.
          </p>
        </section>

        <section className="dx-card" id="laws" aria-labelledby="h-law">
          <h2 id="h-law">Legal compliance</h2>
          <ul>
            {LAWS.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>

        <section className="dx-card" id="family" aria-labelledby="h-fam">
          <h2 id="h-fam">For parents, guardians and young people</h2>
          <ul>
            {FAMILY.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>
            Young people can always tell a trusted adult, block the person, and report. If something made you feel scared or uncomfortable, it is not your fault. The{" "}
            <a href="https://takeitdown.ncmec.org" target="_blank" rel="noopener noreferrer">Take It Down</a> service can help remove images of you taken before you were 18.
          </p>
        </section>

        <section className="dx-card" id="contact" aria-labelledby="h-con">
          <h2 id="h-con">Child safety contact</h2>
          <p>
            Questions about these standards, requests from law enforcement and reports from child protection organisations go to{" "}
            {site.safetyContact ? <>our designated contact, {site.safetyContact}, at </> : <>our child safety team at </>}
            <a href={mail}>{site.safetyEmail}</a>.
            {site.company ? <> Weebo is operated by {site.company}{site.address ? `, ${site.address}` : ""}.</> : null}
          </p>
          <p>
            Safety reports are read by people and answered as quickly as we can. If you are appealing a moderation decision, use the appeal option in the app, which a different moderator reviews, normally within {APPEAL_HOURS} hours.
          </p>
          <p className="dx-sm">
            Weebo is for people aged {MIN_AGE} and over. This page is published at {site.url}/child-safety and is available to everyone, everywhere.
          </p>
        </section>
      </div>
    </main>
  );
}
