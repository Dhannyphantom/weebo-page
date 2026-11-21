/** All marketing copy that is shared between components lives here. */

export const WORDS = [
  "Better villain",
  "Stronger in a fight",
  "More iconic",
  "Best plot armor",
  "Better finale",
  "More rewatchable",
  "Better written",
];

export const NAV = [
  { id: "trend", label: "Trending" },
  { id: "events", label: "Events" },
  { id: "flow", label: "The app" },
  { id: "arena", label: "Try a vote" },
  { id: "why", label: "Why Weebo" },
  { id: "league", label: "Leagues" },
] as const;

/** Every exhibit gets its own title, so nothing reads as a numbered ranking. */
export const SHOW_KICKERS = ["Most fought over", "Fiercest debates", "Crowd favorite", "Cult following"];
export const CHARACTER_KICKERS = ["Most backed", "Rival magnet", "Fan darling", "Dark horse"];

export const HERO_TAGS = ["Blind voting", "XP escrow", "Taste match", "30-day leagues"];

export const STEPS = [
  { title: "Find a fight", body: "Your feed serves the hottest battle first, ranked by votes, reactions and arguments." },
  { title: "Pick a side, blind", body: "Percentages stay sealed until you commit. No peeking, no bandwagon." },
  { title: "Back it. Argue it.", body: "Your stake waits in escrow, and the debate unlocks the moment you vote." },
  { title: "Climb the league", body: "Thirty weebs, thirty days. Earn XP, hit the promotion zone, move up a tier." },
];

export const CHIPS = [
  "Trending now, 1.2k votes",
  "Vote locked, 100 XP in escrow",
  "+1 rating on your take",
  "You are in the promotion zone",
];

export const TIERS = [
  { name: "Genin", h: 44 },
  { name: "Chunin", h: 56 },
  { name: "Jonin", h: 68 },
  { name: "Kage", h: 82 },
  { name: "Yonko", h: 100 },
];

export const EVENT_DEFS = [
  { name: "Arena Cup", live: true },
  { name: "Legends Cup", live: false },
];
