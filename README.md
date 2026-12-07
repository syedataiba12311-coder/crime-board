# r/CaseFiles — The Daily Reddit Investigation

**One case. One community. One truth.**

`r/CaseFiles` is a daily detective deduction game built for Reddit on **Devvit Web** (React 19 + TypeScript + Tailwind CSS + Hono + Devvit Redis). Every day, the entire community investigates the same verified mystery, cross-checks suspect alibis against timestamped evidence, and submits an accusation backed by three decisive proof files.

---

## Core Gameplay

1. **Daily Case Briefing**: Everyone receives the same daily mystery via a deterministic UTC date-based rotation (`CASE #001` – `CASE #005`).
2. **Interactive Investigation**:
   - **Suspect Elimination Board**: Cross out cleared suspects as alibis check out, or lock in your prime suspect.
   - **Evidence Files (`e1`–`e7`)**: Inspect physical, digital, CCTV, and forensic records and pin the 3 decisive proof files.
   - **Interrogate Tab**: Press each suspect for access, motive, and verbatim statements.
   - **Timeline Tab**: Trace the incident window and jump straight from timestamps to linked files.
3. **Server-Side Scoring & Security**:
   - All case solutions stay strictly on the server (`src/server/cases.ts`) and are never bundled into the client.
   - **1,750 Max Score**: `1,000` pts for identifying the culprit + `250` pts for each of the 3 required proof files.
4. **Community Features (Devvit Redis)**:
   - Persistent **Detective Ranks** (`Junior Detective` → `Crime Analyst` → `Master Investigator` → `Legendary Detective`)
   - Consecutive **Daily Streaks**
   - **Community Detective Verdict** breakdown (% of players per suspect & solve rate)
   - **Global Leaderboard** & spoiler-free **Reddit Comment Summary** copy button

---

## Project Structure

- `src/shared/api.ts`: Shared TypeScript contracts between client and server.
- `src/server/cases.ts`: Verified 5-day case catalog, daily scheduler, and accusation evaluator (server-only solutions).
- `src/server/storage.ts`: Devvit Redis persistence for player stats, streaks, verdicts, and leaderboards.
- `src/server/routes/api.ts`: Hono endpoints (`GET /api/case/init`, `POST /api/case/submit`).
- `src/client/splash.tsx`: Dynamic inline Reddit feed card showing today's active mystery.
- `src/client/game.tsx`: Full interactive investigation board and post-verdict breakdown.

---

## Commands

Run from `crime-board/`:

- `npm run login`: Authenticate Devvit CLI with Reddit
- `npm run dev`: Run `devvit playtest` against your test subreddit
- `npm run test:types`: Type-check client, server, and shared code (`tsc --build`)
- `npm run lint`: Run ESLint across `src/**/*.{ts,tsx}`
- `npm run test:unit`: Run Node unit tests (`src/**/*.test.ts`)
- `npm run build`: Build client & server bundles (`vite build`)
- `npm run deploy`: Type-check, lint, and upload to Devvit
