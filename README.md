# ashsail-reach

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/yohanlie2/ashsail-reach/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/yohanlie2/ashsail-reach/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Ashsail Reach — an open world of ash and wind.** A volcanic desert crossed
on foot or by wind-sail cart, where the wind itself is your engine. It runs
in a desktop browser from static files, with no network requests and no
build step.

An ash storm is coming off Mount Cindervault. Speak with Keeper Sari at
Sable Oasis, then raise the six wind shrines scattered across the Reach:
over the Mirror Salt Flats, past the Buried Sun Temple and the Obsidian
Spires, beside the lava curtain of Ember Falls, and into Howling Canyon.

## How it plays

- **WASD / arrows** walk, or steer the sail cart. **SHIFT** sprints on foot
- **E** talks to people, boards and leaves the cart, and raises a shrine
- **M** opens the full chart: landmarks, shrines, and your dashed route
- The cart has no motor. **W** trims the sail and the wind does the rest:
  sail power peaks downwind and dies head-on, so choosing a route around
  the veering wind is the game. **SPACE** brakes
- Surfaces matter: salt flats are fast, dunes carry the cart, oasis grass
  slows it, and the lava river refuses everyone
- 8 named landmarks to discover, 14 ember shards to hunt, 5 people to meet,
  a compass, a minimap with your route, a wind dial, stamina and hull
- Sound is synthesised with WebAudio: ash wind that rises with your speed,
  shard chimes, shrine chords. **P** mutes, **R** restarts

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and ES modules
  under `game/src/` (`world.js` terrain, landmarks and wind maths,
  `quests.js` objectives and scoring, `render.js` the desert, cart, HUD,
  minimap and chart, `audio.js` synthesised sound, `main.js` input, the
  loop and screenshot staging)
- `screenshots/` — four real renders: sailing the dune road to the temple,
  the full chart, Keeper Sari at the oasis, and Ember Falls
- `tests/world.test.mjs` — unit tests for terrain, wind, quests and scoring
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — `node serve.ts`, then open http://localhost:8080 to play
