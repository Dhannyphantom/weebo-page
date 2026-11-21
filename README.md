# Weebo landing

Marketing site for Weebo, the anime and manga battle app. Next.js 16 (App Router, Turbopack), React 19, TypeScript.

## Run it

```bash
npm install
cp .env.example .env.local   # optional, see below
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run lint && npm run typecheck
```

Node 20.9 or newer.

## How it works

- `app/page.tsx` loads the catalogue on the server (`lib/catalog.ts`: Tenrai, then Jikan, then AniList) and the page is
  statically generated and refreshed every 12 hours. If the APIs are down the page still renders with generated art; if
  the page was built while they were down, the browser asks `/api/catalog` once and fills in.
- `components/` one file per section. `PageEffects` (progress bar, reveals, magnetic buttons), `Cursor`, `Loader` and
  `Nav` are page-wide. `lib/observe.ts` holds the single shared scroll loop, visibility tracking and scroll lock.
- `lib/bracket.ts` is the tournament model, layout and pan / zoom canvas. `lib/scene.ts` draws the line scenes.
- Copy that is shared lives in `lib/copy.ts`; Terms and Privacy text in `lib/legal.ts`.
- `/terms` and `/privacy` are real pages (for store listings); the footer opens the same text as an in-page sheet.

## Before launch

Set these in `.env.local` (all optional, nothing placeholder-ish shows when they are empty):

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | metadata, sitemap, social card |
| `NEXT_PUBLIC_APP_STORE_URL`, `NEXT_PUBLIC_PLAY_STORE_URL` | download buttons (until set they open an early-access email) |
| `NEXT_PUBLIC_COMPANY_NAME`, `NEXT_PUBLIC_COMPANY_ADDRESS`, `NEXT_PUBLIC_GOVERNING_LAW`, `NEXT_PUBLIC_DISPUTE_VENUE` | operator details in Terms and Privacy |
| `CATALOG_API_URL`, `CATALOG_FALLBACK_URL` | override the catalogue APIs |

The battle counts, vote totals and win rates on the page are illustrative and labelled as such; swap them for real stats
when the app exposes them.
