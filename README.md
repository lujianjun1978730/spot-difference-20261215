# Twinlight Trail — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lujianjun1978730/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lujianjun1978730/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Six painted places, each shown twice — near-identical, except for a handful
of sneaky changes. A sail changes colour at **Dawn Harbor**, the owl leaves
the pine at the **Forest Cabin**, the cafe sign loses a letter on **Market
Street**, the sleeping cat vanishes from **The Little Bakery**, a comet
disappears over **Observatory Night**, and the dog wanders off from the
**Garden Party**. 56 differences in all: things missing, things extra,
colours swapped, signs and clocks altered, counts changed.

Click a difference in **either** picture and it is ringed with a tick on
**both**; the big counter in the HUD always says how many are left to find.
Beat the clock, protect your streak (each find in a row is worth more),
spend your three hints wisely — a hint pulses rings around a hiding place —
and open the magnifier lens to zoom in at 1.65x. Wrong clicks cost five
seconds and end your streak. Finish fast and clean for three stars, unlock
the next place on the trail map, and chase a best score that persists
between visits.

## How to play

- **Mouse** — click a difference in picture A or picture B.
- **H** hint · **L** magnifier lens · **P** pause · **M** mute · **?** help.
- **Keyboard only** — arrow keys / WASD move the ring, **Tab** switches
  picture, **Enter** guesses. On the trail map, **1–6** start a level.

Every scene is drawn in code on a canvas — the two pictures are the same
painting with each difference switched on or off, so they can never drift
apart anywhere else — and all sound is synthesized with WebAudio. The game
is static files with no network requests and no external assets; progress
(unlocked levels, stars, best scores) is kept in `localStorage`.

## Run it

```sh
node serve.ts          # serves game/ — open the printed address
```

Or serve `game/` with any static file server and open `game/index.html`.
Deterministic screenshot presets: `?shot=cover|market|lens|map&seed=7`
(mid-play states with markers found, several differences still hiding, and
the remaining counter in the HUD; the map preset shows the campaign).

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library, copied unchanged from the kit.

## Layout

- `game/index.html`, `game/styles.css` — the page shell
- `game/src/scenes.js` — the six scenes and their 56 differences
- `game/src/art.js` — shared canvas painting helpers
- `game/src/main.js` — game state, HUD, trail map, input, overlays
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot presets
- `screenshots/` — real renders of the game (cover first)
- `shots.json` — which preset each screenshot was taken from

MIT licensed; see `LICENSE`.
