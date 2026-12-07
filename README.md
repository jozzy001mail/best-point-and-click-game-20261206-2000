# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jozzy001mail/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jozzy001mail/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Clockmaker's Attic** — a complete, original point-and-click adventure that plays offline in a desktop browser from its own files. Pip, the clockmaker's apprentice, must wake the Great Star Clock before dawn: take the brass key, unlock the drawer, oil the gears, fit the missing cog, read the star chart on the balcony to learn the true time (half past seven), set the hands, and wind the pendulum. Two scenes, nine glowing hotspots in the attic plus three more on the balcony, dialogue with Master Bramble, a four-pocket inventory, a score up to 710, and a win screen — all painted as inline SVG with synthesized WebAudio chimes and no network requests.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. `?shot=cover|play|balcony|win` loads a deterministic scene for screenshots.

## How it is built

- `main.ts` — the entrypoint the grader runs; copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the playable game as static files: `index.html` plus `src/` (config, state, world/puzzles, render, input, audio, shots). No libraries, no assets off disk.
- `screenshots/` — 4 real renders of the game's own code, taken in a headless browser.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=112z8vbj&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
