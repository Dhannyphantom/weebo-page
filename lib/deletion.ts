import { site } from "./site";

/** Content for /delete-account. Keep in step with the Privacy Policy (sections 8 and 9). */
export const GRACE_DAYS = 14;
export const REPLY_DAYS = 30;
export const BACKUP_DAYS = 90;

export const APP_STEPS = [
  { t: "Open Weebo and go to Settings", d: "Sign in on the device you normally use." },
  { t: "Choose Delete account", d: "Read what will be removed, then confirm with your password or sign-in method." },
  { t: "Keep your account for 14 days", d: `Your account is switched off right away, but logging in during the ${GRACE_DAYS}-day grace period restores it if you change your mind.` },
  { t: "We delete your data", d: `After the grace period we delete or anonymise your data as listed below. Backups roll off within about ${BACKUP_DAYS} days.` },
];

export const EMAIL_STEPS = [
  { t: "Email us from your account address", d: `Write to ${site.email}, or use the form below. Using the email on your account lets us verify you quickly.` },
  { t: "Say what you want removed", d: "Your whole account, or only certain types of data. Include your username." },
  { t: "We confirm it is you", d: "If we cannot match the request to your account we may ask one or two extra questions." },
  { t: `We reply within ${REPLY_DAYS} days`, d: "Usually sooner. We tell you what was deleted and what we are legally or operationally required to keep." },
];

export type DataRow = { id: string; name: string; what: string; fate: "deleted" | "kept"; note: string; partial: "yes" | "partly" | "no" };

export const DATA: DataRow[] = [
  { id: "profile", name: "Profile", what: "Username, name, bio, headline, links, profile photo or avatar, favorites, vibes, badges", fate: "deleted", note: `Deleted after the ${GRACE_DAYS}-day grace period.`, partial: "yes" },
  { id: "location", name: "Location", what: "Country, state and city you chose or that we detected", fate: "deleted", note: "Can be cleared on its own. Deleted with the account.", partial: "yes" },
  { id: "messages", name: "Chat messages", what: "Messages you sent to other weebs, and chat invites", fate: "deleted", note: "Deleted or anonymised. Copies already received by others may remain in their view until their account or chat is removed.", partial: "yes" },
  { id: "debate", name: "Arguments and replies", what: "Battle debate posts, replies and ratings", fate: "deleted", note: "Deleted or anonymised so that battle threads stay readable.", partial: "yes" },
  { id: "activity", name: "Activity", what: "Follows, clubs, custom criteria and challenges, rankings and league history", fate: "deleted", note: "Deleted or anonymised.", partial: "partly" },
  { id: "device", name: "Device and session data", what: "Install ID (hashed), device name, OS, app version, IP address, sign-in records, push token", fate: "deleted", note: "Push token and sessions are removed with the account. Some security logs are kept, see below.", partial: "partly" },
  { id: "analytics", name: "Usage and diagnostics", what: "App usage events, crash and performance reports", fate: "deleted", note: "Kept only as long as needed to fix problems and understand usage, or aggregated so it no longer identifies you.", partial: "yes" },
  { id: "support", name: "Support emails", what: "Emails you sent to help@weebo.app and our replies", fate: "deleted", note: "Deleted on request unless tied to a report, appeal or legal matter.", partial: "yes" },
  { id: "ledger", name: "XP ledger and settlement records", what: "Stakes, escrow and settlement history of battles", fate: "kept", note: "Kept as long as needed to keep battles fair, prevent abuse and resolve disputes. Not kept longer than that unless the law requires.", partial: "no" },
  { id: "moderation", name: "Reports, moderation and copyright records", what: "Reports about you or made by you, appeals, copyright notices and decisions", fate: "kept", note: "Kept to enforce our rules, meet legal duties and defend legal claims.", partial: "no" },
  { id: "security", name: "Security logs", what: "Sign-in, fraud and multi-account detection records", fate: "kept", note: "Kept only as long as needed to protect the Service and other people.", partial: "no" },
  { id: "backups", name: "Backups", what: "Encrypted copies made for disaster recovery", fate: "kept", note: `Deleted data rolls out of backups within about ${BACKUP_DAYS} days. We do not restore it afterwards.`, partial: "no" },
];

/** Categories a person can ask us to remove without closing the account. */
export const PARTIAL = DATA.filter((d) => d.partial !== "no");
