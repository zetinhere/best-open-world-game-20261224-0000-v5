# NORTHLIGHT — The Aurora Sled Run

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/zetinhere/best-open-world-game-20261224-0000-v5/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/zetinhere/best-open-world-game-20261224-0000-v5/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An open-world winter adventure built for the
[make.fun best open world game](https://make.fun/c/best-open-world-game-20261224-0000)
competition. Pure canvas + synthesized WebAudio — no libraries, no network.
The source is split by job under `game/src/` (world, quests, sprites,
render, ui, audio, main).

The aurora over Frostmere fjord has gone dark. You are the musher of
Hearthholm village, and the Long Night will not light itself. Cross the
whole living fjord — red-roofed village and market, the frozen Mirrorice
Lake, pine forests, reindeer meadow, stone circle, ice cave, frozen
waterfall, hot springs, ice harbour and lighthouse — on foot or behind a
six-dog sled team:

1. Talk to Elder Maren in Hearthholm
2. Gather six ember crystals from the oldest ice
3. Light the four aurora braziers around the fjord (green fire!)
4. Visit Keeper Finn at the lighthouse for the sky lanterns
5. Climb to the Summit Shrine and release them (hold E)

Along the way: 8 named villagers with dialogue, 24 hidden silver bells,
reindeer herds, foxes, ravens, chimney smoke, falling snow, a gold route
guide, compass, minimap and a full labelled map (M). Every brazier you
light makes the aurora curtains overhead burn brighter, and after the
ending the fjord stays lit for free-roam.

## Controls

| Input | Action |
|---|---|
| WASD / arrows | walk · steer the sled |
| Shift | run |
| E | talk / use (hold at the shrine) |
| F | mount / leave the dog sled |
| M | full map of Frostmere |
| P / Esc | pause |
| Mouse click | set a waypoint / advance dialogue |

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Hand-in (what the grader runs): `MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's vendored `vendor/makefun-game.ts`.

MIT licensed. Original world, art, names and music — every sound is
synthesized in `game/src/audio.js`, every sprite painted in
`game/src/sprites.js`.
