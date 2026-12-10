import Link from "next/link";
import { vars } from "@/lib/css";
import { site, storeLinks } from "@/lib/site";
import { LegalLink } from "./LegalLink";
import { Ph } from "./Ph";
import { Pill } from "./Pill";

const FAN = [
  { n: 8, r: -14, y: 14 },
  { n: 9, r: -7, y: 4 },
  { n: 10, r: 0, y: -8 },
  { n: 11, r: 7, y: 4 },
  { n: 12, r: 14, y: 14 },
];

export function Final() {
  return (
    <section id="get" className="final nightsec">
      <div className="wrap">
        <div className="fan rv">
          {FAN.map((f) => (
            <Ph key={f.n} k="a" n={f.n} style={vars({ "--r": f.r + "deg", "--y": f.y + "px" })} />
          ))}
        </div>
        <h2 className="d rv">Your favorites won’t defend themselves.</h2>
        <p className="sub rv" style={vars({ "--d": ".1s", marginInline: "auto" })}>
          Pick a side, stake your XP and find the weebs who think like you.
        </p>
        <div className="cta rv" style={vars({ "--d": ".15s" })}>
          <Pill href={storeLinks.appStore} mag c="Get" external={storeLinks.live}>
            App Store
          </Pill>
          <Pill href={storeLinks.googlePlay} ghost mag c="Get" external={storeLinks.live}>
            Google Play
          </Pill>
        </div>
      </div>
      <div className="wrap">
        <footer>
          <span>
            © {new Date().getFullYear()} Weebo. For weebs aged 13 and up. Anime and character data comes from the MyAnimeList catalogue via Tenrai. Profile photos on the demo screens show public figures from that catalogue and are for illustration only.
          </span>
          <div className="fl">
            <LegalLink id="terms">Terms</LegalLink>
            <LegalLink id="privacy">Privacy</LegalLink>
            <Link href="/child-safety">Child safety</Link>
            <Link href="/delete-account">Delete account</Link>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </footer>
      </div>
    </section>
  );
}
