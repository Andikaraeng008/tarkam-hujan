# TARKAM HUJAN — Final Antar-Kampung 5v5

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/Andikaraeng008/tarkam-hujan/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/Andikaraeng008/tarkam-hujan/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete 5v5 village soccer final — RT Lima against Kampung Seberang — on a
muddy pitch in dusk rain. Puddles brake a rolling ball, wet grass stretches
every slide tackle, tired sprinters slip in standing water, and the evening
wind bends lofted passes. Read the water before you pass, build a pass chain
to light the Semangat meter, and choose flat skimmers or rising strikes.
Ninety match minutes, golden goal if level, then a three-kick penalty
shootout under the umbrellas.

## Play

Serve `game/` with any static HTTP server (`node serve.ts`) and open it in
desktop Chrome. Vanilla JavaScript and Canvas 2D only: no libraries, assets,
fonts, or network requests. All sound is synthesised rain, kicks and crowd.

- WASD / arrows — move the gold-ringed player
- Space / J — flat pass · L — lofted pass (watch the wind arrow)
- Hold K — charge a shot: tap for flat, full for a rising strike
- Shift — sprint (stamina; empty legs slip in puddles)
- X — sliding tackle (travels far on wet grass — time it)
- Q — switch player · mouse click — pass toward a teammate
- 1/2/3 — Kampung / Kabupaten / Provinsi difficulty · P pause · H help · M mute

## Structure

- `game/src/config.js` — pitch, puddles, wet-weather tuning
- `game/src/physics.js` — puddle drag, wind-bent loft, wet slides
- `game/src/tactics.js` — pressing, shape, pass lanes that avoid water
- `game/src/match.js` — rules, chain, stamina, golden goal, penalties
- `game/src/pitch.js` — dusk sky, umbrella crowd, chalk, rain
- `game/src/players.js` — kits, numbers, stamina bars, ball trail
- `game/src/render.js` — scoreboard, clock, Semangat, screens
- `game/src/audio.js` / `input.js` / `random.js` / `shots.js` / `main.js`

Hand in with `MAKEFUN_OUTPUT_DIR=out node main.ts`; screenshots are real
renders staged through `?shot=cover|title|goal|fulltime&seed=1`.

Deterministic 120 Hz simulation with a seeded RNG: the same seed replays the
same rain, slips and crowd. No network requests at play time.
