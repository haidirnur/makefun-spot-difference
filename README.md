# Twinlight Atelier — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=16t6wrwd)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/haidirnur/makefun-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=16t6wrwd)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/haidirnur/makefun-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=16t6wrwd)

Every painting in the Twinlight Atelier has a twin — and someone has quietly
repainted a few details. Study both pictures side by side, click each
difference on either panel, and clear all five hand-painted scenes before
the light fades.

## The game

- **Five original scenes**, all drawn in canvas vector shapes (no images,
  no fonts, no network): Harbor Market, Mountain Cabin, Garden Festival,
  Bakery Street at Dusk, and Oasis Camp — 7 to 10 differences each,
  42 in total.
- **Real coded differences**: recoloured awnings and lanterns, vanished
  cats and kites, extra barrels and crates, drifted clouds and moons,
  a cake that lost a tier, a campfire that burned out, a cactus in bloom.
- **Pressure you can feel**: a burning timer bar, hearts for wrong clicks,
  streak bonuses for finds in a row, and a limited hint ring that circles
  a hiding place for a few seconds at a score cost.
- **Three difficulties** (Relaxed / Classic / Expert) changing time, hints,
  hearts, click-ring size and score multiplier; best score kept locally.
- **Keyboard and mouse**: click either panel, or move the dashed ring with
  arrow keys / WASD, switch panels with Tab, mark with Enter. H hint,
  P pause, M mute. Screen-reader status announces every find.
- **Synthesised sound**: WebAudio chimes that climb with your streak,
  wrong-click buzz, hint shimmer and a victory fanfare. No audio files.

## Play it

```sh
node serve.ts          # serves game/ — open the printed address
```

Or open `game/index.html` through any static file server. It plays fully
offline in desktop Chrome.

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's vendored `buildDossier`.

## Layout

- `game/index.html` — page, HUD, overlays
- `game/src/logic.js` — pure rules: scoring, hearts, hints, timer (testable)
- `game/src/scenes.js` — the five scenes and their 42 differences as data
- `game/src/paint.js` — canvas painters for every prop and marker
- `game/src/audio.js` — WebAudio synth
- `game/src/main.js` — input, HUD wiring, frame loop, screenshot staging
- `screenshots/` — four real browser renders; the first is the cover
- `vendor/makefun-game.ts` — the kit library, unchanged

Built for the [make.fun best spot the difference game bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=16t6wrwd).
MIT licensed — see `LICENSE`.
