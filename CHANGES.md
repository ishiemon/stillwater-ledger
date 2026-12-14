# CHANGES — Stillwater Ledger

Built in one session on 2026-12-14 for best-fishing-game-20261213-1200, from the kit starter layout (main.ts / serve.ts / vendor/makefun-game.ts kept as handed out; every game file written for this entry).

- game/src/config.js: the day clock (180 s), cast and fight tuning, 5 depth zones, 12 species with weights, prices, rarities, colours and body plans, 3 dock-shop upgrades.
- game/src/world.js: the full rules — charge and cast, lure sink and zone choice, shadow-fish approach and nibbles, the 0.85 s bite window, the tension fight (reel / ease / surge / slack), the catch ledger, the shop, dusk.
- game/src/render.js: dawn-to-dusk sky, layered zone water, dock and angler with a rod that bends with tension, per-species fish drawing (7 body plans), tension gauge, catch log, dock shop and dusk panels.
- game/src/input.js: mouse aim/charge/strike/reel, water clicks for depth, Tab log & shop, 1/2/3 buying, R restart.
- game/src/shots.js: four deterministic screenshot scenes (cover, fight, log, dusk).
- game/src/main.js: fixed-step loop and the ?shot= entry.
- tests/test-world.mjs: headless full-day simulation over 6 seeds.
- Screenshots: 4 JPEGs at 1280x800 rendered from the game's own code in headless Chrome, each under 256 KiB.
