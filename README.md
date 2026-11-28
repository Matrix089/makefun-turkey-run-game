[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Matrix089/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Matrix089/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — A Turkey's Great Escape

A turkey escape game for [make.fun's turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01).
You are a turkey on Thanksgiving morning. The farmer is coming for you, the
ovens are already hot, and the carving knives are out. Run 1200 metres from
the farmyard, through the barnyard and past the kitchen yard, and you are
free. Let the farmer catch you, and dinner is served — and it is you.

## How to play

- **Space / Up / W / click** — jump (press again mid-air for a double jump)
- **Down / S** — slide under the low barn gates
- **P / Esc** — pause
- **Enter / R** — start, or run again after the end screen

Jump the ovens, the spinning carving knives, the fences and the hay bales.
Slide under the barn gates. Grab corn for points and to pull away from the
farmer; every clean dodge buys a little room too. You have 3 lives, and the
farmer gains on you every second — stumbling into anything hands him a big
chunk of ground. Reach 1200 m and you escape.

## What is in here

- `game/` — the whole game as plain static files: `index.html` plus ES
  modules under `game/src/`. No build step, no network request, no library.
- `game/src/tuning.js` — every number and colour in one place.
- `game/src/engine.js` — the world: running, jumping, sliding, spawning,
  collisions, the farmer's chase, stages, scoring.
- `game/src/painter.js` — all the art, drawn with canvas shapes.
- `game/src/controls.js` — keyboard and pointer input.
- `game/src/audio.js` — original bleeps from the Web Audio oscillator.
- `game/src/rng.js` — a seeded random source, so `?seed=N` replays a farm.
- `game/src/shots.js` — the `?shot=start|play|end` screenshot scenes.
- `game/src/boot.js` — the loop and the title / play / pause / over screens.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored make.fun library.
- `screenshots/` — real renders of the game in a browser.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot scenes (deterministic with a seed):

- `http://localhost:8080/?shot=start&seed=1` — title screen
- `http://localhost:8080/?shot=play&seed=1` — mid-run, with the HUD
- `http://localhost:8080/?shot=end&seed=1` — the end screen

## License

MIT — see [LICENSE](LICENSE). Art, sounds, music and names are original,
made for this entry.
