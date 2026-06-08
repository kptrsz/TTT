# Tic Tac Toe

A polished React Native (Expo) tic-tac-toe game with a configurable board, custom
win conditions, single-player AI, and local pass-and-play multiplayer — built with
micro-animations and haptic feedback throughout.

## Screenshots

| Home | Setup | Gameplay |
| :--: | :--: | :--: |
| ![Home](docs/screenshots/01-home.png) | ![Setup](docs/screenshots/02-setup.png) | ![Gameplay](docs/screenshots/03-gameplay.png) |
| **Winning line** | **Winner** | **Premium teaser** |
| ![Win](docs/screenshots/04-win.png) | ![Winner](docs/screenshots/05-winner-modal.png) | ![Premium](docs/screenshots/06-premium.png) |

> Captured from the Expo web build. Regenerate with `node scripts/screenshots.js`
> (builds the web bundle first with `expo export --platform web`, then drives it with
> Playwright; set `CHROME_PATH` to a Chromium executable).

## Features (free MVP)

- **Single player** vs AI with **Easy / Medium / Hard** difficulty.
  - Hard is *unbeatable* on the classic 3×3 board (full minimax) and plays a strong
    threat/fork-based heuristic on larger boards.
- **Local multiplayer** — 2 players, pass & play on one device.
- **Configurable board size** from **3×3 up to 10×10**.
- **Configurable win length** — choose how many marks in a row are needed to win
  (3 up to the board size), in any direction.
- **Nice design & micro-animations**: spring symbol pop-in, animated turn indicator,
  pulsing winning line, button press feedback, screen transitions, and haptics.

## Premium

A subscription tier (monthly / yearly) unlocks the higher limits. Locked options
open a real paywall screen with subscribe + restore-purchases; the granted
entitlement is persisted locally and refreshed on launch.

- More than 2 players (3–5 way matches)
- Multiple symbols per player
- Giant boards larger than 10×10

The free/premium limits live in a single place
([`src/config/premium.ts`](src/config/premium.ts)) via `getLimits(isPremium)`. The
entitlement layer lives in [`src/premium/`](src/premium): a `PurchaseProvider`
abstraction (currently a mock that simulates the store) sits behind
`EntitlementContext`, so a real SDK — RevenueCat or `expo-in-app-purchases` — can
be dropped in without touching the screens.

## Getting started

```bash
npm install
npm start          # then scan the QR code with Expo Go (iOS/Android)
# or
npm run ios        # open in the iOS simulator (macOS)
npm run android    # open in an Android emulator
npm run web        # open in a browser
```

## Tests

The pure game logic and AI are unit-tested with Jest:

```bash
npm test
```

## Project structure

```
src/
  config/premium.ts      # free/premium tier limits + teaser copy
  premium/               # entitlement source of truth (context, IAP provider, storage)
  theme/theme.ts         # colors, spacing, typography, player colors
  game/
    types.ts             # domain types
    logic.ts             # board, moves, generalized N-in-a-row win detection (pure)
    ai.ts                # Easy/Medium/Hard move selection (minimax + heuristics)
    *.test.ts            # unit tests
  components/            # Board, Cell, GameSymbol, Stepper, modals, buttons, …
  screens/               # Home, Setup, Game
  navigation/            # native-stack navigator + route types
```

## Tech

Expo SDK 56 · React Native 0.85 · TypeScript · React Navigation 7 ·
react-native-reanimated 4 · expo-haptics.
