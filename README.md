# Signalwake

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/laylajenap/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/laylajenap/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A 2D space exploration game. You pilot a lone ship through a lost star
system, following a mysterious transmission. Fly between six sites, spend
fuel to scan anomalies, gather salvage, refuel at the depot, and upgrade
your reach until you can scan the Listening Gate — the source of the
signal. Win by scanning the Gate after 3 discoveries. Lose if your fuel
runs out.

## How to play

- **Fly:** WASD or arrow keys to thrust. Click anywhere (or on a site) to
  set an autopilot target — your ship flies there on its own.
- **Scan:** press **E** or **Space** near a site. Scanning costs fuel and
  charts the site: +1 discovery and a line in the discovery log.
- **Salvage:** fly through the golden drifting salvage to collect it.
  Scanning the Ember Asteroid Field also yields salvage.
- **Refuel:** press **E** at the Fuel Depot — 40 fuel for 10 salvage.
- **Win:** scan the Listening Gate once you have 3 discoveries.
- **Restart:** press **R** any time. **M** mutes the sound.

The HUD always shows FUEL, SALVAGE, DISCOVERIES x/4, the nearest site and
its distance, the current mission, and the discovery log. Sound effects
are synthesised with WebAudio — no audio files, no network requests. The
game runs fully offline from static files in a desktop browser.

## The six sites

| Site | What is there |
| --- | --- |
| Glass Moon | Turquoise planet split by glowing crystal canyons |
| Wreck Orchard | Dead ships orbiting a burnt-out star |
| Living Storm | Violet gas giant with luminous creatures in its clouds |
| Listening Gate | Giant golden ring framing a far galaxy — the final signal |
| Fuel Depot | Refuelling station (fuel costs salvage) |
| Ember Asteroid Field | Warm rocks rich in salvageable metal |

## Screenshots

`?shot=1` Glass Moon, `?shot=2` Wreck Orchard, `?shot=3` Living Storm,
`?shot=4` Listening Gate — deterministic staged states of the same game.

## Entry

Built for the make.fun bounty:

- [Best Space Exploration Game — bounty page](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
- [make.fun](https://make.fun)

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22+) to build the
submission into `out/` — `game/`, `screenshots/` and `dossier.json`.

<sub>Entered on [make.fun](https://make.fun/?ref=a2wmzbdd&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
