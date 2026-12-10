/**
 * Central site configuration. Everything optional is driven by environment variables
 * (see .env.example) so nothing placeholder-ish ever has to ship in the UI.
 */
const clean = (v?: string) => (v && v.trim() ? v.trim() : undefined);

export const site = {
  name: "Weebo",
  title: "Weebo · Put your taste on the line",
  description:
    "Weebo is the anime and manga battle arena. Pick a side, stake your XP, find the weebs who think like you.",
  url: clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://weebo.app",
  email: "help@weebo.app",
  /** Child safety contact shown on /child-safety and in Google Play. Falls back to the help address. */
  safetyEmail: clean(process.env.NEXT_PUBLIC_SAFETY_EMAIL) ?? "help@weebo.app",
  /** Optional named person or role responsible for child safety compliance. */
  safetyContact: clean(process.env.NEXT_PUBLIC_SAFETY_CONTACT),
  /** Store listings. Until they are set, the download buttons open an early-access email. */
  appStoreUrl: clean(process.env.NEXT_PUBLIC_APP_STORE_URL),
  playStoreUrl: clean(process.env.NEXT_PUBLIC_PLAY_STORE_URL),
  /** Optional operator details used in the legal pages. */
  company: clean(process.env.NEXT_PUBLIC_COMPANY_NAME),
  address: clean(process.env.NEXT_PUBLIC_COMPANY_ADDRESS),
  governingLaw: clean(process.env.NEXT_PUBLIC_GOVERNING_LAW),
  disputeVenue: clean(process.env.NEXT_PUBLIC_DISPUTE_VENUE),
} as const;

const early = `mailto:${site.email}?subject=${encodeURIComponent("Weebo early access")}`;

export const storeLinks = {
  appStore: site.appStoreUrl ?? early,
  googlePlay: site.playStoreUrl ?? early,
  /** True when real store URLs are configured. */
  live: Boolean(site.appStoreUrl && site.playStoreUrl),
};
