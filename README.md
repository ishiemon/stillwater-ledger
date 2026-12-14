[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ishiemon/stillwater-ledger/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ishiemon/stillwater-ledger/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Stillwater Ledger

> **Read the ripple, fight 12 species on one line — 12 species, 5 depth zones, 3 dock-shop upgrades, 1 golden koi, a 180-second dawn-to-dusk day.**

An original, offline fishing game built for make.fun's "Make the best fishing game" bounty, $100 in USDC. Pure Canvas 2D and ES modules under `game/src/`, zero libraries, zero build step, zero network requests, and a deterministic fixed-step simulation (120 steps a second) driven by a seeded random source, so a seed always makes the same lake.

## How a day plays

1. **Cast** — hold the mouse (or Space) to charge, let go to throw. The dashed guide shows where the lure will land; farther casts sink toward deeper water.
2. **Settle** — click higher or lower in the water to hold the lure in one of five depth zones: Reed Edge, Sunlit Shelf, Weed Bed, The Drop-Off, Deep Hollow. Each zone stocks its own species.
3. **Read the water** — a shadow fish closes in and nibbles (watch the ripples multiply). Strike too early and it spooks; strike inside the BITE! window and the fight starts.
4. **Fight** — hold to reel, ease off when the fish runs. Keep the tension needle out of the red or the line snaps; leave it slack too long and the fish shakes free. Bigger fish fight harder and run further.
5. **The ledger** — every landed fish is written into the catch log with its weight and the price the dock pays for it. Tab opens the log and the dock shop together.
6. **Spend the day** — the purse buys three upgrades: Cedar Flex Rod (tension rises 25% slower), Braided Line 20lb (the line holds to 118), Golden Spinner Lure (rare species bite twice as often).
7. **Dusk** — after 180 seconds the day closes: the results panel totals the catch, the escapes, the broken lines, and the best fish of the day. Press R to fish another day.

## The twelve species

Bluegill, Yellow Perch, Black Crappie, Largemouth Bass, Rainbow Trout, Channel Catfish, Walleye, Northern Pike, Mirror Carp, Lake Sturgeon, Muskellunge — and the Golden Koi, at $50 a kilo, which haunts both the reed edge at dawn and the deep hollow. Each species is drawn in its own body plan and colours, weighs what its kind weighs, and is priced by the kilo at the dock.

## Controls

| Action | Input |
| --- | --- |
| Aim / charge a cast | Move mouse, hold mouse or Space |
| Throw | Release |
| Set lure depth | Click in the water |
| Strike at a bite | Click or Space |
| Reel / ease off | Hold / release mouse or Space |
| Catch log & dock shop | Tab (1 / 2 / 3 buy, Esc closes) |
| Fish another day | R on the dusk screen |

## Run it

```
node serve.ts            # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: writes game/, screenshots/, dossier.json to out/
```

Screenshots are real renders of the game's own screens, staged deterministically through `game/src/shots.js` (`?shot=cover|fight|log|dusk&seed=…`): the title at dawn, a northern pike mid-fight with the tension gauge up, the catch log beside the dock shop, and the dusk results.

## Layout

- `game/src/config.js` — the lake's numbers: zones, species, upgrades, the clock
- `game/src/world.js` — the rules: cast, sink, wait, bite, fight, the ledger
- `game/src/render.js` — sky, water, fish, and the ledger panels
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — the four screenshot scenes
- `game/src/main.js` — the loop
- `tests/test-world.mjs` — a headless full-day simulation check (6 seeds, 33 catches, 0 errors at last run)
