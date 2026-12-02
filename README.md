# Solbloom — best-gardening-game-20261201-2200

[![bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/nrmnsdr95/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/nrmnsdr95/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Solbloom** is an original painterly 2.5D Victorian glasshouse gardening game built with pure HTML5 Canvas 2D, native ES Modules, and procedural Web Audio — zero external assets, zero build step, and zero network requests.

## Overview & Controls

Tend 24 fertile plots across four raised cedar beds inside a sunlit botanical conservatory spanning four 12-day seasons (**Spring**, **Summer**, **Autumn**, **Winter**):

- **Move Gardener**: `WASD` or Arrow keys (or click directly on plots & stations)
- **Watering Can (`1`)**: Pour water onto soil plots (retains moisture across days); refill to 100% at the **Rain Cistern**
- **Sow Heirloom Seeds (`2`–`8`)**: Plant seasonal and perennial botanicals (`Sunbell Tulip`, `Velvet Turnip`, `Moonleaf Tea`, `Amber Squash`, `Starlight Saffron`, `Gilded Figberry`, `Frostmint`)
- **Harvest Shears (`E`)**: Snip ripe blooms and produce into your Harvest Basket; perennials regrow cleanly
- **Compost Scoop (`F`)**: Apply rich humus from the **Oak Compost Bin** to boost soil fertility & star quality
- **Sell & Commissions**: Click the **Market Bench** or Harvest Basket sell button to earn Florins (`g`) and complete seasonal commissions; Market Days pay +35%
- **End Day (`Space` / `N`)**: Advance to dawn, apply weather & morning dew, evolve crop stages, and attract pollinators
- **Botanical Almanac (`Tab` / `B`)**: Toggle the docked Season Chart, Companion Guide & Conservatory Upgrades

## Architecture (`game/src/`)

- `game/index.html` — Responsive conservatory viewport shell and zero-network entry
- `game/src/config.js` — Heirloom crop catalog, 4-season rules, weather table, palette & upgrade tiers
- `game/src/rng.js` — Deterministic Mulberry32 PRNG utilities
- `game/src/calendar.js` — 48-day annual cycle, multi-day weather forecast, Market Days & dawn transitions
- `game/src/soil.js` — 4 raised cedar beds (24 plots), moisture retention, humus fertility & companion synergy
- `game/src/crops.js` — 4-stage botanical growth, off-season penalties, star quality & perennial regrowth
- `game/src/garden.js` — Conservatory architecture & stations (Rain Cistern, Compost Bin, Market Bench, Almanac)
- `game/src/gardener.js` — Player movement, plot targeting, tool actions & animated Brass Watering Can state
- `game/src/pollinators.js` — Bees, butterflies, sunbeam motes, falling blossoms/leaves & conservatory rain
- `game/src/market.js` — Florin ledger, Seed Market, Harvest Basket sales, seasonal commissions & upgrades
- `game/src/audio.js` — Procedural Web Audio synthesizer for water pour, seed sow, shears, cistern & dawn chime
- `game/src/renderer.js` — Painterly 2.5D glasshouse renderer, multi-stage botanicals & active watering VFX
- `game/src/hud.js` — Diegetic HUD: Watering Can gauge, Season Calendar card, Seed & Harvest Inventory & Almanac
- `game/src/shots.js` — Deterministic `?shot=` stage builder on top of the live simulation
- `game/src/main.js` — Fixed-timestep simulation loop, input dispatch & DPR-aware canvas setup
