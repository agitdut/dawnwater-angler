# Dawnwater Angler

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/agitdut/dawnwater-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/agitdut/dawnwater-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A quiet, complete fishing game for the browser. One lake, three spots —
Reed Shallows, Deep Channel, Moonlit Pier — and a clock that turns dawn
into dusk into night while you fish. Ten original species feed at
different depths and hours: amber perch in the morning reeds, stone
catfish on the deep bed, moon koi under the pier lantern, and a gilded
arowana almost nobody has seen.

The catch is a read, not a mash. Nibbles dip the bobber a little; the
real bite plunges it with a splash, and striking early spooks the fish.
On the hook, hold to reel and ease off while the fish surges — keep the
line tension in the green or it snaps, let it go slack and the fish is
gone. Every catch is weighed, priced, and counted in the creel; the
angler's log remembers each species and your best, and the tackle shop
turns a day's fish into better rods, stronger line, flashier lures, and
fat worms. At 20:30 the day is tallied, and dawn comes again.

Controls: hold **Space** or the mouse to charge a cast, release to cast;
**W/S** or the wheel sets bait depth; **1/2/3** change spots; **L** log,
**B** shop, **H** help, **M** sound.

## Play it

With Node 22.18+ installed, run `node serve.ts` and open
http://localhost:8080. The game itself is static files under `game/` with
no network requests and no assets — every fish, ripple, and sound is
drawn or synthesized in code.

## Layout

- `game/src/species.js` — species, spots, gear, and the day's phases
- `game/src/state.js` — casting, reading a bite, the fight, shop, clock
- `game/src/art.js` — sky, water, dock, angler, and the fish themselves
- `game/src/scene.js` — composing one frame
- `game/src/panels.js` — HUD, catch card, log, shop, day tally
- `game/src/audio.js` — synthesized sound cues
- `game/src/main.js` — input and the frame loop
- `main.ts` — hands in `game/`, `screenshots/`, and `dossier.json`

Build the submission output with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
