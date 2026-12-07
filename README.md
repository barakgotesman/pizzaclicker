# Pizza Clicker

A pizza-themed incremental clicker game, mobile-first, in English and Hebrew (with RTL).
Tap the giant 3D pizza, bake pizzas, hire kitchen helpers that bake for you, unlock recipes and awards, and watch the stage get hotter as your lifetime pizzas grow.

![Desktop view](docs/desktop.jpg)

<p align="center">
  <img src="docs/mobile.png" alt="Phone view" width="260">
</p>

## Features

- **Tappable 3D pizza** built from primitives with toon shading and an ink outline (three.js via react-three-fiber). It springs when tapped and toppings hop off it.
- **12 buildings**, from Chef's Hand to Time Oven. Price grows 15% per building owned.
- **Buy x1 / x10 / x100 / Max.** Max buys everything you can afford, and the price pill shows how many.
- **Recipes (upgrades)** that unlock by owning buildings or by lifetime pizzas.
- **62 awards**, with a toast when you earn one.
- **Flying pizza box** every 40 to 110 seconds: Hot Rush, Lucky tip or Tap Frenzy.
- **Heat tiers**: embers, flames, a hotter field, floating ingredients and a night sky as lifetime pizzas grow.
- **Offline progress** (capped at 4 hours, half rate) and autosave to `localStorage`.
- **English and Hebrew**, with logical Tailwind classes so the layout flips for RTL.
- Respects `prefers-reduced-motion`.

Not built yet: sound, ascension/prestige, selling buildings, PWA manifest.

## Tech stack

React 19, TypeScript (strict), Vite, Tailwind CSS v4, three.js with @react-three/fiber, Zustand, Vitest.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173, also served on your LAN (open it on your phone)
```

| Command             | What it does                      |
| ------------------- | --------------------------------- |
| `npm run dev`       | Dev server on the LAN (`--host`)  |
| `npm run build`     | Typecheck, then production build  |
| `npm run preview`   | Serve the production build        |
| `npm run typecheck` | TypeScript check only             |
| `npm test`          | Run the engine tests (Vitest)     |

## Project layout

```
src/
  game/          pure game logic (engine.ts), data, Zustand store, save
  components/    UI: 3D pizza, stage, store, recipes, kitchen, overlays
  i18n/          English and Hebrew strings and the language store
  lib/format.ts  number formatting
public/textures/ optional cheese.jpg and crust.jpg photo textures
```

Game logic stays UI-free and unit-tested. See `CLAUDE.md` for the full architecture and conventions, `PRODUCT.md` for the product context.

## Optional textures

Drop `cheese.jpg` and/or `crust.jpg` into `public/textures/` to paint those layers of the pizza. Missing files are fine (see the README in that folder).

## Saves

Progress is stored in `localStorage` under `pizzaclicker.save` (versioned) and the language under `pizzaclicker.lang`. The Kitchen tab has a two-tap reset.
