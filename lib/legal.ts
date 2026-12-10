import { site } from "./site";

export type LegalBlock = { p: string } | { ul: string[] };
export type LegalSection = { h: string; blocks: LegalBlock[] };
export type LegalDoc = {
  id: "terms" | "privacy";
  title: string;
  updated: string;
  sections: LegalSection[];
};

/**
 * Operator details are optional. Until NEXT_PUBLIC_COMPANY_NAME (and friends) are set,
 * the documents read naturally without them instead of showing blanks.
 * See .env.example.
 */
const operator = site.company
  ? site.address
    ? `${site.company}, ${site.address}`
    : site.company
  : "the Weebo team";

const tokens: Record<string, string> = {
  operator,
  controller: site.company ? operator : "The Weebo team",
  law: site.governingLaw ?? "the jurisdiction where Weebo's operator is established",
  venue: site.disputeVenue ?? "the competent courts of that jurisdiction",
  writeTo: site.company && site.address ? `, or write to ${site.company}, ${site.address}` : "",
};

const fill = (s: string) => s.replace(/\{\{(\w+)\}\}/g, (_, k: string) => tokens[k] ?? "");

const RAW: Record<"terms" | "privacy", LegalDoc> = {
  "terms": {
    "id": "terms",
    "title": "Terms of Service",
    "updated": "December 10, 2026",
    "sections": [
      {
        "h": "1. Agreement",
        "blocks": [
          {
            "p": "These Terms of Service (\"Terms\") govern your use of Weebo, the anime and manga battle app and the website at weebo.app (together, the \"Service\"), operated by {{operator}} (\"Weebo\", \"we\", \"us\")."
          },
          {
            "p": "By creating an account or using the Service you agree to these Terms, our Privacy Policy, our Community Guidelines and our Copyright policy. If you do not agree, do not use Weebo."
          }
        ]
      },
      {
        "h": "2. Who can use Weebo",
        "blocks": [
          {
            "ul": [
              "You must be at least 13 years old, and old enough to agree to these Terms where you live. If you are under the age of majority, a parent or guardian should review them with you.",
              "Accounts of people aged 13 to 17 cannot turn on mature content, and chat invitations are limited. We may add further protections for young users.",
              "We use a date-of-birth check at sign-up. Giving a false age is a breach of these Terms and we may close the account.",
              "You may hold one account. Accounts may not be sold, shared or transferred."
            ]
          }
        ]
      },
      {
        "h": "3. Your account",
        "blocks": [
          {
            "p": "You must give accurate information and keep your password and sign-in methods secure. You are responsible for activity on your account. Tell us at help@weebo.app if you think it has been compromised. You can review and sign out of active sessions in Settings."
          },
          {
            "p": "You can delete your account at any time in Settings. Deletion takes effect after a 14-day grace period, during which logging in restores the account."
          }
        ]
      },
      {
        "h": "4. How Weebo works",
        "blocks": [
          {
            "ul": [
              "Quick and Arena battles pit two sides (one to three characters each in Arena) against each other on a criterion such as \"Better villain\". Results stay hidden until you vote.",
              "Arena battles open a debate after you vote, where you can post arguments, rate them and reply. Spoilers should be flagged.",
              "You can follow people. People who follow each other become \"weebs\" and can chat.",
              "Taste Match, rankings, leagues and events are calculated by fixed, published rules. No AI decides ranks or battle outcomes.",
              "Battle results reflect the votes of members. We do not guarantee any particular outcome, and a result is not a statement about the quality of any work."
            ]
          }
        ]
      },
      {
        "h": "5. Battle XP and escrow",
        "blocks": [
          {
            "p": "Battle XP is a virtual, in-app points system for play. It has no cash value, cannot be bought, sold, traded, gifted or withdrawn, and is not money, property or a financial product."
          },
          {
            "ul": [
              "You receive a welcome amount of XP and can earn more through battles, badges, referrals and leagues.",
              "When you vote in an Arena battle, your stake moves into escrow. Escrow cannot be spent elsewhere until the battle settles.",
              "The server settles every battle when voting closes. Winners share the stakes as the published rules describe, after any house share. Draws, voided or failed battles return stakes.",
              "Creating a challenge costs a creation fee, returned only if you cancel before the first vote or the battle fails. Boosts are not refundable.",
              "You can spend available XP on cosmetics. Unlocked cosmetics are yours while your account is in good standing.",
              "XP held in escrow is frozen during a suspension and is forfeited if you delete your account.",
              "Where we find a bug, abuse or error, we may correct balances, results or rankings. The server record is authoritative."
            ]
          }
        ]
      },
      {
        "h": "6. Weebo+ and payments",
        "blocks": [
          {
            "ul": [
              "Weebo+ is an optional subscription sold through the Apple App Store or Google Play, with offers managed by RevenueCat. The price, billing period and any 7-day free trial are shown before you subscribe.",
              "Subscriptions renew automatically unless cancelled at least 24 hours before the period ends. Manage or cancel in your store account. Refunds are handled by the store under its policies.",
              "If Weebo+ ends, Weebo+ themes, badges and covers stop being applied. Your choices return if you rejoin.",
              "Weebo+ sells insight and style only. We never sell XP, votes, ranks or battle advantages.",
              "Sponsored events carry a one-off fee paid through a third-party payment processor. Sponsored events are reviewed before going live. The fee is refunded if the event is not approved, or if you cancel before it starts.",
              "You are responsible for any taxes that apply to your purchases."
            ]
          }
        ]
      },
      {
        "h": "7. Your content",
        "blocks": [
          {
            "p": "You keep ownership of what you post, including your profile, photos, arguments, replies, hot takes, chat messages and cover proposals (\"Your Content\")."
          },
          {
            "p": "You grant Weebo a worldwide, non-exclusive, royalty-free licence to host, store, reproduce, display, format and distribute Your Content as needed to run, secure, promote and improve the Service, including in share cards you create. The licence ends when you delete the content, except for copies in backups for a limited time and content others have already shared or replied to."
          },
          {
            "p": "You promise that you own or have the rights to Your Content, that it does not break the law or anyone's rights, and that you only upload art you have the right to use."
          }
        ]
      },
      {
        "h": "8. Community rules",
        "blocks": [
          {
            "p": "You agree not to:"
          },
          {
            "ul": [
              "harass, threaten, hate on or impersonate others, or post sexual, graphic or unsafe content;",
              "post spam, scams, malware or misleading links;",
              "publish private information about others;",
              "manipulate votes, ratings or rankings, run bots, use multiple accounts to gain bonuses, or trade or farm XP;",
              "exploit bugs instead of reporting them, or interfere with the Service or its security."
            ]
          },
          {
            "p": "Reports are reviewed by people. We may hide or remove content, warn, limit features, suspend or terminate accounts. You can appeal a decision in the app and a different moderator will review it, normally within 48 hours. You can block or mute anyone at any time. Our standards against child sexual abuse and exploitation are published at weebo.app/child-safety."
          }
        ]
      },
      {
        "h": "9. Third-party content and copyright",
        "blocks": [
          {
            "p": "Titles, character names, images, scores and other catalogue data shown in Weebo come from the public MyAnimeList catalogue through the Tenrai API and remain the property of their owners. Weebo uses them to identify works for commentary and discussion, shows its own original summaries, and is not affiliated with, sponsored by or endorsed by MyAnimeList, Tenrai, any studio, publisher or rights holder. We cannot guarantee the accuracy of third-party data."
          },
          {
            "p": "We respond to copyright notices. A notice should identify the work, identify the Weebo content with a link or ID, give your contact details, state a good-faith belief that the use is unauthorised, state under penalty of perjury that the notice is accurate and that you are the owner or authorised agent, and include a signature. Notices go through the in-app form or help@weebo.app. The uploader can send a counter-notice. We remove repeat infringers."
          }
        ]
      },
      {
        "h": "10. Referrals and promotions",
        "blocks": [
          {
            "p": "Invite codes reward both people only after the invited person completes a required number of votes, and are capped. We may refuse or reverse rewards for abuse, self-referral or fake accounts. We may run promotions with extra terms, which apply alongside these Terms."
          }
        ]
      },
      {
        "h": "11. Communications",
        "blocks": [
          {
            "p": "We send service messages by email and push notification, such as verification codes, results, rewards and safety notices. You can limit push categories in Settings. Some service and safety messages cannot be turned off."
          }
        ]
      },
      {
        "h": "12. Suspension and termination",
        "blocks": [
          {
            "p": "You can stop using Weebo at any time. We may suspend or end your access if you break these Terms, create risk or legal exposure, or where required by law. We will try to explain why unless the law or safety prevents it. Sections that by nature should continue (ownership, disclaimers, liability, indemnity, disputes) survive termination."
          }
        ]
      },
      {
        "h": "13. Disclaimers",
        "blocks": [
          {
            "p": "Weebo is provided \"as is\" and \"as available\". To the extent the law allows, we disclaim all warranties, including merchantability, fitness for a particular purpose and non-infringement. We do not promise that the Service will be uninterrupted, error-free or secure, or that content, rankings or third-party data are accurate."
          }
        ]
      },
      {
        "h": "14. Limitation of liability",
        "blocks": [
          {
            "p": "To the extent the law allows, Weebo and its owners, staff and suppliers are not liable for indirect, incidental, special, consequential or punitive damages, or for lost XP, data, profits or goodwill. Our total liability for any claim is limited to the greater of the amount you paid us in the 12 months before the claim and US$50. Nothing limits liability that cannot be limited by law, and your statutory consumer rights are unaffected."
          }
        ]
      },
      {
        "h": "15. Indemnity",
        "blocks": [
          {
            "p": "You will defend and compensate us against third-party claims, losses and reasonable costs arising from Your Content, your breach of these Terms, or your violation of law or another person's rights, to the extent the law allows."
          }
        ]
      },
      {
        "h": "16. Governing law and disputes",
        "blocks": [
          {
            "p": "These Terms are governed by the laws of {{law}}, without regard to conflict-of-law rules. Before filing a claim, contact help@weebo.app so we can try to resolve it informally within 30 days. Disputes that remain unresolved go to {{venue}}. If you are a consumer, you keep any mandatory rights to bring claims in your home jurisdiction."
          }
        ]
      },
      {
        "h": "17. Changes to these Terms",
        "blocks": [
          {
            "p": "We may update these Terms. For material changes we will give at least 30 days' notice in the app or by email. If you keep using Weebo after the change takes effect, you accept the update. If you do not agree, stop using Weebo and delete your account."
          }
        ]
      },
      {
        "h": "18. General",
        "blocks": [
          {
            "p": "These Terms and the policies they refer to are the entire agreement between you and us about the Service. If a provision is unenforceable, the rest stays in force. Our failure to enforce a right is not a waiver. You may not assign these Terms; we may assign them in a merger, acquisition or sale of assets."
          }
        ]
      },
      {
        "h": "19. Contact",
        "blocks": [
          {
            "p": "Questions, notices and takedown requests: help@weebo.app{{writeTo}}."
          }
        ]
      }
    ]
  },
  "privacy": {
    "id": "privacy",
    "title": "Privacy Policy",
    "updated": "December 10, 2026",
    "sections": [
      {
        "h": "1. Who we are",
        "blocks": [
          {
            "p": "{{controller}} (\"Weebo\", \"we\") is the controller of personal data processed through the Weebo app and the weebo.app website. This policy explains what we collect, why, who we share it with and your choices. Contact, including for data protection enquiries: help@weebo.app."
          }
        ]
      },
      {
        "h": "2. What we collect",
        "blocks": [
          {
            "p": "Information you give us:"
          },
          {
            "ul": [
              "Account: email address, password (stored only as a salted hash), username, optional full name (private), bio, headline, links, profile photo or avatar choice.",
              "Age: you enter a date of birth so we can confirm you are 13 or older and set your age group (13 to 17 or 18+). We keep the age group, not the birth date.",
              "Location: a country, state and city you choose, or that we detect from your connection, shown only at the level you pick. We do not collect precise GPS location.",
              "Taste and activity: favorites, vibes, votes, stakes, arguments, replies, ratings, follows, clubs, badges, rankings, XP ledger, custom battle criteria and challenges.",
              "Messages and reports: chat messages with other weebs, reports, appeals, copyright notices and support emails. If you invite a friend by email, we use that address to send one invite."
            ]
          },
          {
            "p": "Collected automatically:"
          },
          {
            "ul": [
              "Device and technical data: a random per-install ID (stored hashed, used to detect several accounts on one device), device name, operating system, app version, IP address, session and sign-in records, push notification token, language and time zone.",
              "Usage and diagnostics: screens and actions in the app, crash and performance reports, and votes queued while you are offline."
            ]
          },
          {
            "p": "From others: Google sign-in details (email, name, ID token), subscription status from the App Store, Google Play and RevenueCat, payment status from our payment processor for sponsored events, and the inviter's code if you join through a referral."
          },
          {
            "p": "We do not collect your contacts, payment card numbers (the stores and processors handle those) or any data from your MyAnimeList account."
          }
        ]
      },
      {
        "h": "3. How we use it",
        "blocks": [
          {
            "ul": [
              "To run the Service: create and secure your account, show battles, record votes, hold and settle escrow, produce rankings and leagues, and deliver chat and notifications.",
              "To personalise: taste matches and suggested titles come from your favorites, vibes and votes, using fixed rules. Ranks and settlements are not decided by AI.",
              "To keep Weebo safe: detect fraud, vote manipulation and multi-accounting, enforce our rules and review reports. Moderation decisions are reviewed by people.",
              "To improve Weebo: understand usage, fix crashes and test features.",
              "To communicate: verification codes, results, rewards, safety and legal notices, and optional invites or updates.",
              "To meet legal duties and defend legal claims."
            ]
          }
        ]
      },
      {
        "h": "4. Legal bases",
        "blocks": [
          {
            "p": "Where the GDPR, UK GDPR or the Nigeria Data Protection Act 2023 applies, we rely on: contract (running your account and the Service), legitimate interests (security, fraud prevention, analytics, improving Weebo, balanced against your rights), consent (push notifications, photo access, optional location details, which you can withdraw), and legal obligation."
          }
        ]
      },
      {
        "h": "5. What others can see",
        "blocks": [
          {
            "ul": [
              "Your public profile: username, avatar or photo, level, headline, bio, links, favorites, stats, badges, Weebo+ theme and badge, and location only at the level you choose, including hidden.",
              "Your activity can be seen by people who follow you or who you are mutual with. Anonymous voting hides your votes from activity. You only see another person's pick in a battle you also voted in.",
              "Arguments and replies are visible in the battle. Chat messages are visible only to the person you message."
            ]
          },
          {
            "p": "Change these in Settings under Privacy and Content and maturity."
          }
        ]
      },
      {
        "h": "6. Who we share data with",
        "blocks": [
          {
            "p": "We do not sell your personal data and we do not share it for cross-context behavioural advertising. We share it with service providers who work for us under contract:"
          },
          {
            "ul": [
              "hosting, database and file storage, including Cloudflare R2 for photos;",
              "email delivery and push notifications through Apple, Google and Expo;",
              "sign-in providers (Google, and Apple when available);",
              "App Store, Google Play and RevenueCat for subscriptions, and a payment processor for sponsored event fees;",
              "PostHog for product analytics and Sentry for crash reporting;",
              "the Tenrai API for anime and manga catalogue data. It receives ordinary request data such as IP address, not your account data."
            ]
          },
          {
            "p": "We also disclose data to authorities where required by law, to protect people or the Service, and to a successor in a merger or sale of assets. Sponsored cards in the app are labelled and chosen without giving sponsors your personal data. We may share aggregated or de-identified statistics."
          }
        ]
      },
      {
        "h": "7. This website",
        "blocks": [
          {
            "p": "This landing page serves its own fonts, so no font provider sees your visit. Anime and character data is fetched by our servers from the Tenrai API, not by your browser. Cover art and character images load straight from the MyAnimeList image network, which therefore sees your IP address and browser details. We do not set advertising cookies on this page and we do not store information about you in your browser. If we add analytics here, we will update this policy first."
          }
        ]
      },
      {
        "h": "8. How long we keep data",
        "blocks": [
          {
            "ul": [
              "Account data is kept while your account is active. After you request deletion, a 14-day grace period applies, then we delete or anonymise your profile, photos, messages and activity.",
              "We may keep XP ledger and settlement records, reports, moderation and copyright records, and security logs for as long as needed to keep battles fair, prevent abuse, meet legal duties and resolve disputes, and for no longer than those purposes require unless the law requires longer.",
              "Backups roll off within about 90 days.",
              "Diagnostic and analytics data is kept only as long as needed to fix problems and understand usage, or is aggregated."
            ]
          }
        ]
      },
      {
        "h": "9. Your rights and controls",
        "blocks": [
          {
            "p": "In the app you can edit your profile, set privacy and notification options, view and end sessions, change your password and email, download your data as JSON or CSV, and delete your account. You can also ask us to delete your account, or only some of your data, at weebo.app/delete-account."
          },
          {
            "p": "Depending on where you live you may also have the right to access, correct, delete, port, restrict or object to processing of your data, to withdraw consent, and to complain to a regulator (for example the Nigeria Data Protection Commission, an EU data protection authority or the UK ICO). California residents can ask to know, delete and correct their data and to opt out of sale or sharing. We do not sell or share data for cross-context ads, and we do not discriminate for using these rights."
          },
          {
            "p": "Email help@weebo.app to use a right. We may need to verify your identity and will reply within 30 days, or sooner where the law requires."
          }
        ]
      },
      {
        "h": "10. Children",
        "blocks": [
          {
            "p": "Weebo is not for children under 13 and we do not knowingly collect their data. If we learn that a child under 13 has an account, we delete it. Parents or guardians who believe this has happened can contact help@weebo.app. Our published standards against child sexual abuse and exploitation are at weebo.app/child-safety. For members aged 13 to 17, mature content stays hidden, chat invites are limited, and we encourage them to involve a parent or guardian in decisions about their data."
          }
        ]
      },
      {
        "h": "11. Security",
        "blocks": [
          {
            "p": "We use encrypted connections, salted password hashing, short-lived access tokens kept in your device's secure storage, access controls, rate limiting and monitoring. No system is perfectly secure. If a breach affects your data, we will notify you and the authorities as the law requires."
          }
        ]
      },
      {
        "h": "12. International transfers",
        "blocks": [
          {
            "p": "We and our providers may process data in countries other than yours, including countries with different data protection laws. Where required, we use safeguards such as standard contractual clauses or equivalent contracts."
          }
        ]
      },
      {
        "h": "13. Permissions",
        "blocks": [
          {
            "p": "The app asks for permission before sending push notifications and before reading photos you choose to upload. You can change or withdraw these in your device settings. The app works without them, with fewer features."
          }
        ]
      },
      {
        "h": "14. Changes to this policy",
        "blocks": [
          {
            "p": "We may update this policy. We will post the new version here with a new date, and for material changes give at least 30 days' notice in the app or by email."
          }
        ]
      },
      {
        "h": "15. Contact",
        "blocks": [
          {
            "p": "Questions or requests: help@weebo.app{{writeTo}}."
          }
        ]
      }
    ]
  }
};

const resolve = (doc: LegalDoc): LegalDoc => ({
  ...doc,
  sections: doc.sections.map((s) => ({
    ...s,
    blocks: s.blocks.map((b) => ("p" in b ? { p: fill(b.p) } : { ul: b.ul.map(fill) })),
  })),
});

export const LEGAL: Record<"terms" | "privacy", LegalDoc> = {
  terms: resolve(RAW.terms),
  privacy: resolve(RAW.privacy),
};
