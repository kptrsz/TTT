# Tasks / Roadmap

Upcoming work for the Tic Tac Toe app, grouped by theme. Most items also exist as GitHub
issues (numbers in parentheses) — this file is the at-a-glance local tracker.

Legend: priority **P1** (next up) · **P2** (soon) · **P3** (later).

## Premium / monetization
Build the paid tier teased in the MVP (`src/config/premium.ts`, `LockedOption`, `PremiumModal`).

- [x] **Subscription & entitlement gating — paywall foundation** (#2) · **P1**
  - Entitlement source of truth in `src/premium/` (`EntitlementContext` + a swappable
    `PurchaseProvider` abstraction, persisted via AsyncStorage and refreshed on launch),
    a real `PaywallScreen` (monthly/yearly + restore) replacing the "coming soon" modal,
    and entitlement-aware limits (`getLimits(isPremium)`) replacing the hard caps in
    `src/config/premium.ts`. **Foundation for the items below.**
- [x] **RevenueCat in-app purchases** (part of #2) · **P1**
  - `RevenueCatPurchaseProvider` (`react-native-purchases`) wired behind the
    `PurchaseProvider` interface; live offerings + native purchase/restore reading the
    `premium` entitlement. Auto-selected when a public SDK key is set (`.env`), with the
    mock provider as the Expo Go / CI fallback. _Remaining: verify purchase + restore in
    the App Store / Play sandbox on a dev build._
- [ ] **Multiple symbols per player** (#3) · **P2** · _depends on #2_
  - Extend `GameConfig`/turn logic for >1 mark per player; keep win attribution correct.
- [ ] **3–5 player matches** (#4) · **P2** · _depends on #2_
  - Player-count control (2–5); engine is partly ready (`nextPlayer(current, playerCount)`,
    5 colors/symbols already in `theme.ts`). Define eliminated-player rules + multi-opponent AI.
- [ ] **Giant boards (>10×10) with pan/zoom** (#5) · **P3** · _depends on #2_
  - Raise the board cap for premium; virtualize the grid for performance; pinch-zoom + pan.

## Polish / follow-ups

- [ ] **Online multiplayer (real-time)** (#6) · **P2**
  - Backend + rooms/matchmaking; reuse the pure `src/game/logic.ts` for server-side validation;
    reconnect + turn timeouts.
- [ ] **Persist match history & player stats** (#7) · **P2**
  - Save results locally (AsyncStorage / `expo-sqlite`); a Stats screen with W/L/D, streaks,
    per-difficulty and per-board-size breakdowns.
- [ ] **Sound effects with a settings toggle** (#8) · **P3**
  - `expo-audio` cues for placement/win/draw/press; a persisted sound + haptics toggle.
- [ ] **Theme & symbol customization** (#9) · **P3**
  - Light/dark/system + selectable palettes and marks; premium palettes can gate on #2.
- [ ] **Accessibility pass** (#10) · **P2**
  - Screen-reader labels, don't-rely-on-color, reduce-motion fallbacks, tap-target/dynamic-type.
- [ ] **CI: type-check and tests on pull requests** · **P1**
  - `.github/workflows/ci.yml` on push/PR: `npm ci`, `npx tsc --noEmit`, `npm test` (Node 22,
    npm cache); optional `expo export` smoke check; README status badge.

## Done

- [x] **MVP** — single-player (Easy/Medium/Hard AI), local 2-player, configurable board
  (3×3–10×10) and win length, micro-animations + haptics, locked premium teasers, unit tests.
- [x] **Screenshots** — six captures embedded in the README + Playwright tooling.
