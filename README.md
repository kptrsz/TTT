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
abstraction sits behind `EntitlementContext`, so the screens never touch the IAP
backend directly.

### In-app purchases (RevenueCat)

Purchases are powered by [RevenueCat](https://www.revenuecat.com/)
(`react-native-purchases`). The app picks its provider automatically:

- **`RevenueCatPurchaseProvider`** when a public SDK key is configured — fetches
  live offerings, runs the native purchase/restore flow, and reads the `premium`
  entitlement from RevenueCat.
- **`MockPurchaseProvider`** otherwise — simulates the store and persists the
  entitlement locally, so the paywall stays fully functional in **Expo Go**,
  local dev, and CI (where no native module / key is available).

To enable real purchases, build a [development or EAS build](https://docs.expo.dev/develop/development-builds/introduction/)
(RevenueCat does not run in Expo Go) and set the keys from `.env.example`:

```bash
cp .env.example .env
# EXPO_PUBLIC_REVENUECAT_IOS_KEY=...
# EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=...
```

Configure matching subscription products + a `premium` entitlement in the
RevenueCat dashboard; the paywall renders whatever the "current" offering
returns.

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
  premium/               # entitlement source of truth
    EntitlementContext.tsx # app-wide isPremium + purchase/restore
    purchases.ts         # PurchaseProvider interface + mock + provider selection
    revenueCatProvider.ts  # RevenueCat-backed provider (lazy native import)
    products.ts          # subscription catalog + entitlement id
    storage.ts           # AsyncStorage / in-memory key-value abstraction
    config.ts            # RevenueCat key resolution
  theme/theme.ts         # colors, spacing, typography, player colors
  game/
    types.ts             # domain types
    logic.ts             # board, moves, generalized N-in-a-row win detection (pure)
    ai.ts                # Easy/Medium/Hard move selection (minimax + heuristics)
    *.test.ts            # unit tests
  components/            # Board, Cell, GameSymbol, Stepper, modals, buttons, …
  screens/               # Home, Setup, Game, Paywall
  navigation/            # native-stack navigator + route types
```

## Tech

Expo SDK 56 · React Native 0.85 · TypeScript · React Navigation 7 ·
react-native-reanimated 4 · expo-haptics · RevenueCat (react-native-purchases) ·
AsyncStorage.
