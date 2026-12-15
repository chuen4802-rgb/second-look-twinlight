# second-look-twinlight

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chuen4802-rgb/second-look-twinlight/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chuen4802-rgb/second-look-twinlight/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Second Look — The Twinlight Gallery** is a spot-the-difference game set in a
quiet picture gallery. Six paintings hang twice: the **Original** on the left,
**The Twin** on the right. Somewhere between the two, a handful of details
have quietly changed — a gull gone, a lantern repainted, a clock ten minutes
later, an owl asleep. A big counter in the header always says how many are
still hiding; every find rings gold on both paintings and joins your
collection list by name ("the third lantern", "a pale book spine").

## The paintings

1. **Harbor at Dawn** — lighthouse, sailboat, buoy and harbour crates (9 differences)
2. **The Market Square** — lanterns, loaves and one odd apple (8)
3. **Observatory Hill** — a comet, an owl, and patient stars (9)
4. **Garden Tea Party** — cherries, steam and a wandering bee (9)
5. **The Night Train** — eleven fifty-five, or is it five past? (9)
6. **Lighthouse Library** — the last room, the quietest changes (10)

Every scene is painted in code with Canvas 2D — no image files, no fonts, no
network requests. Differences mix disappearances, colour changes, counts,
moves and resizes, and they get smaller and slyer as the gallery goes on.
Finishing a painting unlocks the next; stars, best scores and unlocks are
kept in `localStorage`.

## How it plays

- **Click either painting** to claim a difference. Found ones ring gold on
  both frames; a misclick costs 8 seconds, breaks your combo and shakes a
  red cross at you.
- **The loupe**: hold the mouse still (or press **L**) and a magnified pair
  floats up showing the *same spot* of both paintings side by side — the
  honest way to compare a book spine.
- **Hints** (**H**) breathe a teal halo over the neighbourhood of a remaining
  difference, never the exact spot. Limited per painting, with a cooldown,
  and they cost score.
- **Combo scoring**: chained finds multiply (up to ×4), with floating score
  text; finishing banks a time bonus. Settlement awards 1–3 stars from
  misclicks, hints and time to spare.
- **Three difficulties**: Relaxed (no clock), Classic, and Expert (less time,
  tighter click radius, fewer hints, richer score).
- **Keyboard**: arrows move a crosshair mirrored on both paintings, Enter
  guesses, H hint, L loupe, P/Esc pause, R restart, M mute, 1–6 jump scenes.
- **Sound**: fully synthesised WebAudio — find chimes that climb with your
  combo, a dull misclick thud, hint bell, last-ten-seconds ticks, a win
  melody and a barely-there gallery room tone. No audio files.

The last ten seconds turn the clock red and pulsing. Run out of time and the
gallery lights dim — but the painting is always there to retry.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Node 22+, no dependencies, no build step. Or open `game/index.html` through
any static server. Screenshot states live at `?shot=cover|play|hint|win`
(see `shots.json`).

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` into the output
directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Without `MAKEFUN_OUTPUT_DIR` it writes to `/output`, as the grader expects.

## Source layout

- `game/index.html` — page shell, 1280×720 canvas, responsive scaling
- `game/src/config.js` — layout, palette, difficulties, rules
- `game/src/draw.js` — shared painting primitives (clouds, lanterns, cats…)
- `game/src/scenes.js` — the six paintings and every registered difference
- `game/src/state.js` — rules: scoring, combo, hints, clock, unlocks, saves
- `game/src/render.js` — gallery wall, frames, markers, menus, loupe, settlement
- `game/src/input.js` — mouse, keyboard, hold-for-loupe
- `game/src/audio.js` — synthesised WebAudio cues and room tone
- `game/src/effects.js` — sparkles, floating text, hint pulse, misclick crosses
- `game/src/shots.js` — deterministic `?shot=` screenshot states
- `game/src/main.js` — boot and main loop
- `main.ts` / `serve.ts` — hand-in program and local static server
- `vendor/makefun-game.ts` — vendored make.fun dossier library

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
