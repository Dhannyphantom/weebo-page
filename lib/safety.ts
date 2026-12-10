import { site } from "./site";

/** Content for /child-safety. Keep in step with the Terms (sections 2 and 8) and Privacy Policy (section 10). */
export const SAFETY_UPDATED = "December 10, 2026";
export const MIN_AGE = 13;
export const APPEAL_HOURS = 48;

export const PROMISES = [
  { t: "Zero tolerance", d: "Child sexual abuse and exploitation (CSAE) has no place on Weebo. Content or behaviour that sexualises, endangers or exploits anyone under 18 is removed and the account is permanently closed." },
  { t: "Report to the authorities", d: "We report child sexual abuse material (CSAM) and other apparent CSAE to the National Center for Missing & Exploited Children (NCMEC) and to law enforcement, as the law requires." },
  { t: "People review every report", d: "Reports are reviewed by trained people, not left to automation alone. Reports that involve a child are put ahead of everything else in the queue." },
  { t: "Safer by default for teens", d: `Members aged 13 to 17 cannot turn on mature content and receive limited chat invitations. Weebo is not for anyone under ${MIN_AGE}.` },
];

export const PROHIBITED = [
  "Child sexual abuse material (CSAM) in any form: photos, videos, drawings, edited or computer-generated images, text, links or requests for it.",
  "Sexual or sexualised content that depicts, describes or targets a person under 18, including sexualised avatars, profile photos, usernames, bios and arguments.",
  "Grooming: building trust with a minor to prepare them for sexual contact, secrecy, or being moved to another app.",
  "Sextortion: threatening, pressuring or blackmailing anyone, especially a minor, to send or keep sending intimate content or money.",
  "Sexual conversation with, or sexual solicitation of, a person who is or appears to be a minor.",
  "Trafficking of children, or advertising or seeking a child for sexual purposes.",
  "Sharing, asking for or trading intimate images of anyone under 18, including images a minor made of themselves.",
  "Instructions, guides or encouragement that help others abuse or exploit children, and any attempt to evade our detection or enforcement of these rules.",
  "Using Weebo to find, contact or locate minors for any of the above, including creating accounts to pose as a child or as someone older than you are.",
];

export const PREVENTION = [
  { t: `Minimum age of ${MIN_AGE}`, d: `People enter a date of birth at sign-up so we can confirm they are ${MIN_AGE} or older and set their age group (13 to 17, or 18 and over). We keep the age group, not the birth date. If we learn that a child under ${MIN_AGE} has an account, we delete it.` },
  { t: "Mature content is off for teens", d: "Accounts in the 13 to 17 group cannot turn on mature content." },
  { t: "Limited chat for teens", d: "Chat invitations to members aged 13 to 17 are limited. Chat only opens between people who follow each other, and messages are visible only to the person you message." },
  { t: "Block and mute", d: "Anyone can block or mute any other member at any time, from their profile or from a chat." },
  { t: "Reporting built into the app", d: "Profiles, arguments, replies and messages can be reported from the app. Reports go to our moderation team." },
  { t: "Honest age, enforced", d: "Giving a false age is a breach of our Terms. We close accounts that do so, and accounts that pose as a different age to approach or exploit minors." },
];

export const REPORT_APP = [
  { t: "Open the content or profile", d: "Find the profile, argument, reply or chat message that worries you." },
  { t: "Choose Report", d: "Open the menu on the item and choose Report. Pick the reason that fits best, for example sexual content involving a minor or a child safety concern." },
  { t: "Add details if you can", d: "Tell us what you saw. You do not need proof. Please do not screenshot, save or forward any sexual image of a child. Reporting it is enough." },
  { t: "Block the account", d: "Blocking stops them from contacting you while we review. It does not replace a report." },
];

export const REPORT_OUTSIDE = [
  { name: "NCMEC CyberTipline", who: "United States and worldwide", href: "https://report.cybertip.org", note: "Report suspected child sexual exploitation online. Phone: 1-800-843-5678 (US)." },
  { name: "INHOPE", who: "Hotlines in over 50 countries", href: "https://www.inhope.org/EN/articles/report-illegal-content", note: "Find the hotline in your country to report illegal content." },
  { name: "Internet Watch Foundation", who: "United Kingdom and international", href: "https://report.iwf.org.uk", note: "Report child sexual abuse imagery anonymously." },
  { name: "Take It Down", who: "For images of you taken before you were 18", href: "https://takeitdown.ncmec.org", note: "Helps remove or stop the spread of nude or sexual images of you as a minor." },
];

export const RESPONSE = [
  { t: "We prioritise it", d: "Reports about a child's safety go to the front of the moderation queue." },
  { t: "We remove and restrict", d: "Violating content is removed and the account is restricted straight away while we review. Confirmed violations lead to a permanent ban." },
  { t: "We preserve evidence", d: "We keep the records the law and investigators need, such as the content, account details and logs, and keep them secure and separate from normal use." },
  { t: "We report", d: "We report apparent CSAM and other child exploitation to NCMEC and to the right law enforcement agency, and we cooperate with valid legal requests." },
  { t: "We prevent a return", d: "We use security and sign-in records to stop banned accounts from coming back and to find linked accounts." },
  { t: "You can appeal, once", d: `If your account was actioned and you think we got it wrong, you can appeal in the app. A different moderator reviews it, normally within ${APPEAL_HOURS} hours. We do not restore accounts where child safety rules were broken.` },
];

export const LAWS = [
  "We follow the child safety and child protection laws that apply to Weebo where we operate and where our members live, including reporting duties for CSAM.",
  "We cooperate with law enforcement and child protection organisations and answer valid legal requests.",
  "We keep content and records that must be preserved for investigations for as long as the law requires, and delete them afterwards.",
  "We review these standards regularly and update them when the law, our product or the risks change.",
];

export const FAMILY = [
  "Talk with your teen about who they follow and chat with. On Weebo, chat opens only between people who follow each other.",
  "Remind them that no one they meet through an app should ask them to keep secrets, move to another app, send photos or send money.",
  "Show them how to block, mute and report, and tell them they will never be in trouble for telling you.",
  "If your child has been targeted, keep the messages as they are, do not delete them, and report the account to us and to NCMEC or your local police.",
  `If you believe a child under ${MIN_AGE} is using Weebo, email ${site.email} and we will remove the account.`,
];
