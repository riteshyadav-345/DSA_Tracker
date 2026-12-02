# DSA Practice Tracker

A DSA learning and interview preparation workspace built around deliberate practice, revision, and learning from recurring mistakes.

**Live website:** [DSA Practice Tracker](https://ritx-dsa-practice.pointytruffle16.chatgpt.site/)

## Features

- 579 curated DSA problems in 20 topics, with direct LeetCode and GeeksforGeeks practice links.
- Pattern, topic, difficulty, status and platform filters.
- Personalized dashboard, goals, streaks, heatmap and topic progress.
- Spaced-repetition revision queue, confidence ratings, bookmarks and timed practice.
- Mistake log, personal notes and complexity analysis.
- Public guest browsing; authenticated users have separate database records.

## Tech stack

TypeScript, React, Vinext/Vite, Cloudflare Workers, Cloudflare D1, Drizzle ORM, Zod and CSS.

## Run locally

Use Node.js 22.13 or later and npm.

```bash
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_dry_toad.sql
npm run dev
```

Open the local address printed by the dev server. Apply the migration only to a fresh local database. Local loopback development supports the starter's simulated sign-in; use the Sign in button to test personal progress.

Run the automated checks:

```bash
node --import tsx --test tests/*.test.ts
npx tsc --noEmit
```

## Project structure

- `app/` – pages, styles, and the authenticated tracker API
- `lib/catalog.ts`, `lib/catalog-expansion.ts` – curated practice catalog
- `lib/tracker.ts`, `lib/practice.ts`, `lib/tracker-access.ts` – state validation, learning logic and access isolation
- `components/` – dashboard and interface components
- `db/`, `drizzle/` – database schema and migrations
- `tests/` – catalog, practice and access-control tests

## Deployment

This is a full-stack application, not a static GitHub Pages website. Its production deployment uses Cloudflare Workers/D1 and the original hosting service's authenticated request context. Static GitHub Pages cannot run that backend or provide the same user account synchronization.

See [runtime documentation](docs/runtime.md) for details. A new deployment must configure its own database binding and trusted identity layer; the manifest in this repository deliberately contains no existing deployment project ID. Never trust client-supplied identity headers on a public deployment.

No user records, credentials, local database contents or deployment artifacts are included in this repository. The original hosted application remains independently deployed.

