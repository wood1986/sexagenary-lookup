# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Chinese Sexagenary Lookup Tool (天干地支) — a React 19 PWA that lets users look up sexagenary cycle data for dates. Zero backend; all calendar data is pre-computed into `app/public/calendar.json` and queried client-side via IndexedDB in a Web Worker.

## Commands

- **Install:** `yarn` — a `postinstall` hook also regenerates `app/public/calendar.json` (via `data/buildDatabase.sh`) and the PWA icon assets (via `pwa-assets-generator`), so both are always fresh after checkout/install.
- **Dev server:** `yarn dev` — runs `wrangler pages dev -- vite`, which starts the Vite dev server and wraps it with a local Cloudflare Pages runtime (serving `functions/`) so the add-to-calendar `.ics` route can be exercised locally. The app is served through Wrangler's proxy at `http://localhost:8788` (Vite itself still runs at `http://localhost:5173`).
- **Build:** `yarn build` (generates PWA assets → TypeScript check → Vite build)
- **Lint:** `yarn lint` (ESLint on `**/*.{ts,tsx}`)
- **Deploy:** `yarn deploy` (CloudFlare Pages via Wrangler)
- **Regenerate calendar data manually:** `sh data/buildDatabase.sh` (outputs `app/public/calendar.json`); this also runs automatically on `yarn`/`yarn install`. `buildDatabase.ts` takes the output path as its first CLI argument and only bumps the embedded `version` (a `Date.now()` timestamp) when the generated content actually changed, so re-running with the same input is a no-op.

### Cloudflare Pages Functions

- `functions/` holds the Pages Function that serves generated `.ics` calendar files (add-to-calendar feature).
- `wrangler.toml` (project root) pins `compatibility_date` so `wrangler pages dev` runs without prompting.

## Architecture

### Vite config

The Vite root is `app/`, not the project root. The app is an SPA with no SSR.

### Key directories

- `app/src/components/` — React components (App, Result, Calendar, Day, Bookmark, FilterSection, Settings)
- `app/src/providers/` — Context providers (DbWorkerProvider, TimeCorrectionProvider)
- `app/src/utils/` — Calendar export helpers and IndexedDB operations
- `common/` — Shared sexagenary constants (heavenly stems, earthly branches, 60 combinations)
- `data/` — Scripts to pre-compute sexagenary calendar data from solar term tables

### Data flow

1. `DbWorkerProvider` spawns `DbWorker.ts` (Web Worker)
2. Worker fetches `/calendar.json` and populates IndexedDB
3. Components call `postMessage()` with typed messages (`DbMessageType`) to query data
4. Results are passed as Promises and resolved via React 19 `use()` hook with Suspense boundaries

### Routing & URL state

React Router v7 with two routes: `/` (main lookup) and `/settings`. Query and bookmark state is stored in URL search params: `q` for the active query (e.g. `q=甲子日-*子時`) and `f` for bookmarked queries (e.g. `f=甲子日-*子時`). Both use sexagenary option syntax. When `q=f`, it queries all bookmarked filters together, consolidating and sorting the results.

### Filter system

`filterOptions.ts` parses filter strings using regex. Supports months (月), days (日), hours (時) with wildcard syntax like `甲*` (all with stem 甲) or `*子` (all with branch 子).

### Styling

MUI 9 with Emotion. Light/dark theme via system preference. Five-element color coding in Day component (木=green, 火=red, 土=brown, 金=amber, 水=blue). Shared sx styles in `commonSx.ts`.

### Performance patterns

- Web Worker offloads all DB operations from main thread
- Virtual scrolling in Calendar (32-item chunks with infinite scroll)
- Vite code splitting separates vendor and React bundles

## Conventions

- **Package manager:** Yarn 4 (with node-modules linker)
- **Commits:** Conventional commits enforced via commitlint + Husky
- **Pre-commit:** lint-staged runs ESLint with auto-fix on staged `.ts`/`.tsx` files
- **TypeScript:** Strict mode enabled, no unused locals/parameters
- **React:** Functional components only, hooks for all state/effects
- **Temporal API:** Used for all date/time operations (via `temporal-polyfill`)
