# Pizza Clicker

A pizza-themed incremental clicker game, mobile-first, in English and Hebrew.
Tap the giant 3D pizza, bake pizzas, buy kitchen "buildings" that bake automatically, unlock recipes (upgrades) and awards (achievements). The stage gets hotter (embers, fire, floating ingredients, night sky) as lifetime pizzas grow.

Product context is in `PRODUCT.md`. The visual direction is in `.impeccable/surfaces/src-app-tsx.md`.

## Tech stack

- **React 19 + TypeScript** (strict) with **Vite**
- **Tailwind CSS v4** for all styling (tokens in `src/index.css` under `@theme`; custom CSS only for keyframes and the label/wood/stage looks)
- **three.js** via **@react-three/fiber** for the 3D pizza (no drei)
- **Zustand** for state (`src/game/store.ts` for the game, `src/i18n/lang.ts` for the language)
- **localStorage** for saves (`pizzaclicker.save`) and the language (`pizzaclicker.lang`)
- **Vitest** for the pure game logic
- Fonts via `@fontsource`: Ultra (display) and Barlow Condensed (labels); Suez One and Assistant fill in the Hebrew letters

Commands: `npm run dev` (serves on the LAN with `--host`), `npm run typecheck`, `npm test`, `npm run build`. There is no lint script.

## Visual design language (keep it consistent)

The game is a **vintage produce-crate / tomato-can lithograph**. Everything looks printed, flat and outlined, not photoreal and not generic app UI.

- **Ink outline** (`--color-ink`, a warm near-black) around every shape; flat saturated colours: tomato red, gold, basil green, one blue, label paper.
- **Stage** is a tomato-red field with a turning sunburst and halftone dots, the pizza on a gold-rimmed tin tray. **Controls** are labels glued on a **wooden crate** panel. Cheese drips from the stage edge; the drips grow as awards are earned.
- **Lettering**: fat slab display font with an ink stroke for numbers and names (`.stroked`), condensed labels for details.
- **The 3D pizza follows the same print style**: toon shading in three steps and an inverted-hull ink outline on every piece (`Piece` in `PizzaScene.tsx`). Do not make it photoreal. It must read as a pizza at a glance: smooth golden crust ring, red sauce ring, melted cheese cut into 8 slices, large toppings.
- **Toppings** are garlic confit, onion, olives and goat cheese (no pepperoni, basil or mushroom). They sit one set per slice in two rings (`TOPPINGS` in `PizzaScene.tsx`) and are revealed as lifetime pizzas grow.
- **Camera** is nearly top-down with a tight near/far range (stops z-fighting flicker). Keep pieces at distinct heights.
- **Tap effect**: the pizza springs down and back (spring physics in `Pizza`), and about six random toppings (mozzarella, olive, garlic, onion, goat cheese) hop, tumble and bounce with a small shadow. A stamped "+N" floats up from the finger. Nothing flies toward the camera (heights are clamped).
- **Chef's Hands** you own circle the pizza and tap it (`OrbitHands.tsx`, visual only).
- **Heat tiers** (`heatTier()` in `engine.ts`, `HEAT_TIERS` = 10K, 1M, 100M, 10B, 1T lifetime pizzas): embers, flames, hotter field, floating ingredients, night sky. Based on lifetime pizzas so spending never cools it. Drawn by `StageEffects.tsx`, CSS-only.
- **Optional photo textures**: drop `cheese.jpg` and/or `crust.jpg` into `public/textures/` and they paint those layers (see the README there). Missing files are fine.
- Respect `prefers-reduced-motion` (idle spin, sunburst, hands, fire all switch off).

## Game design

### Layout
Mobile first: the pizza stage on top, one crate panel below, and a bottom tab bar (**Store**, **Recipes**, **Kitchen**). From the `lg:` breakpoint it is three columns (pizza | kitchen | store with a recipe icon strip) and no tab bar.

- **Stage**: name ribbon, per-second sticker, tray with the 3D pizza, counter, news ticker (Gazzetta), buff badge.
- **Store**: buy x1 / x10 / x100, building labels (price pill turns green when affordable, faded when not), one "?" label for the next locked building.
- **Recipes**: full cards on phones (all the same size), icon plates with a hover card on desktop.
- **Kitchen**: workers per building, lifetime ledger, 62 award rosettes (hover or tap to read), language switch, two-tap reset.

### Core loop
1. Tap the pizza: earns `clickGain()` (tap upgrades double it, plus 1% of per-second production).
2. Buildings bake pizzas per second. Price is `basePrice * 1.15^owned`.
3. Recipes (upgrades) unlock by owning N of a building (1, 5, 25, 50) or by lifetime pizzas; most double one building, some double the tap.
4. Awards unlock for milestones and show a toast.
5. A **flying pizza box** crosses the screen every 40 to 110 s (first after 25 s): random Hot Rush (x7 production, 30 s), Lucky tip, or Tap Frenzy (x777 taps, 10 s).
6. The game ticks every 100 ms using real elapsed time; autosave every 20 s and when the page is hidden; offline progress is capped at 4 h at half rate.
7. **Not built yet**: sound, ascension/prestige, selling buildings, PWA manifest.

### Buildings (base price, base pizzas per second)
Chef's Hand 15 / 0.1, Nonna 100 / 1, Tomato Farm 1.1k / 8, Cheese Cave 12k / 47, Dough Factory 130k / 260, Pizza Bank 1.4M / 1.4k, Pizza Temple 20M / 7.8k, Wizard Oven 330M / 44k, Scooter Fleet 5.1B / 260k, Sauce Lab 75B / 1.6M, Pizza Portal 1T / 10M, Time Oven 14T / 65M. Values are a starting point; tune by playtesting.

## Architecture

```
src/
  main.tsx, App.tsx                 # app shell: tabs, game loop hook, html lang/dir
  index.css                         # design tokens, label/wood/stage looks, keyframes
  i18n/
    strings.ts                      # UI text, English + Hebrew (Hebrew typed against English keys)
    lang.ts                         # language store, translate(), useT(), localize()
  game/
    types.ts                        # BuildingDef, UpgradeDef, AchievementDef, GameState
    data/                           # buildings, upgrades, achievements, news (English + Hebrew together)
    engine.ts                       # pure logic: prices, pps, clickGain, upgrades, offline, heatTier
    engine.test.ts                  # Vitest
    store.ts                        # Zustand store, toasts (ToastBody), pushToast, persist
    save.ts                         # versioned localStorage save
  components/
    PizzaScene.tsx                  # the 3D pizza, tap spring, jumping toppings (R3F)
    PizzaStage.tsx                  # stage: tray, scene, floating +N, counter, news
    StageEffects.tsx, OrbitHands.tsx
    Hud.tsx                         # Header, Counter, NewsTicker, BuffBadge
    StorePanel.tsx, RecipesPanel.tsx, KitchenPanel.tsx
    Overlays.tsx                    # GoldenPizza, Toasts
    CheeseDrip.tsx, Tooltip.tsx, icons.tsx
  lib/format.ts                     # number formatting
public/textures/                    # optional cheese.jpg, crust.jpg
```

Rules:
- **Game logic is pure and UI-free** (`game/engine.ts`) and unit-tested. Components read the store and dispatch actions.
- Subscribe with **primitive selectors** (e.g. `s => s.pizzas >= cost`) so the 10 Hz tick does not re-render the whole UI.
- Only `PizzaScene.tsx` uses three.js. Pieces share unit geometries; per-frame effects use fixed pools (no allocation on tap).
- The pizza is built from primitives (no model files).
- Store big numbers as JS `number`; if the late game needs more, isolate it behind a `lib/bignum`.

## Responsive / mobile-first
- Write base Tailwind classes for phones (~360px), then add `sm:`/`md:`/`lg:`. Never design desktop first and shrink.
- Touch: tap targets at least 44x44px, pointer events for the pizza, `touch-action: manipulation`, no text selection, no hover-only information (phones get tap-to-read text; hover cards open only for a real mouse).
- Use `100dvh`, safe areas (`env(safe-area-inset-*)`), the viewport meta tag, and no pull-to-refresh bounce.
- The canvas fills its container, `dpr={[1, 2]}`; keep piece counts low (phones are the baseline).
- Test at 360x640, 390x844, 768x1024 and 1440x900 before calling UI work done.

## Conventions
- **Two languages (English, Hebrew) with RTL.** Never hardcode player-facing text in a component. UI strings go in `src/i18n/strings.ts` (add the English key; the Hebrew table is typed against it, so a missing translation fails the build) and are read with `useT()`. Game content (buildings, recipes, awards, news) keeps a `he` block next to the English in `src/game/data`, read with `localize(lang, item)`. Toasts are stored as data (`ToastBody`), never as text. Use logical Tailwind classes (`ms-`, `pe-`, `text-start`, `end-3`) instead of `ml-`, `pr-`, `text-left`, `right-3` so the layout flips for Hebrew; wrap numbers that must stay left-to-right in `dir="ltr"`.
- **Comments and docs are required.** Every exported function, hook, component and store action gets a JSDoc block (`/** ... */`) with a one-line summary, `@param` for each parameter and `@returns` when it returns a value (types stay in TypeScript, not in JSDoc). Add meaningful inline comments that explain *why* (game-balance reasons, non-obvious math, workarounds, performance trade-offs), never comments that just restate the code. Magic numbers get a named constant or a comment saying where the value comes from.
- TypeScript strict, no `any`. Prefer `type` over `interface`.
- Function components and hooks only; one main component per file, PascalCase filenames.
- Game data (names, prices, flavour text) lives in `src/game/data/`, never in components.
- Tests cover the engine: price growth, bulk cost, upgrades, offline cap, heat tiers.
- Save: key `pizzaclicker.save`, a `version` field, migrate on load.
- Shell tip on this Windows setup: the Bash tool's parser can choke on heredocs containing apostrophes; write the script to a file with the Write tool and run it instead.
