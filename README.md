# Mat Chess

A turn-based grappling game, and a learning tool, built on the real network of positions and transitions in
[GrappleMap](https://github.com/Eelis/GrappleMap): 725 positions and 1,485 transitions, all animated in 3D.

Play it in the browser: https://snoopyjackson.github.io/mat_chess/

- **Fight:** scored like IBJJF. Takedown, sweep and knee on belly 2, guard pass 3, mount and back 4, once you hold the
  position through the opponent's next turn. Near misses give advantages; passive play is penalised.
- **Learn:** no dice. Look up a guard, move or submission, watch it at any speed and angle, and see its grips, steps,
  follow-ups and counters. Your own notes stay in this browser.
  Every topic explains when to use it, each step and why, common problems, and a drill.
- **Game plans:** in Learn, build your own tree of "my move, if they do this, my answer". Play it in 3D, spar from its
  start, and see its moves marked during matches. Saved in this browser.
- **Gi matches:** in the Fight tab choose Gi, then an opponent. Same dice and IBJJF points on the gi graph, starting from
  collar and sleeve grips, with three throws, collar chokes, a triangle and an armbar. Progress in the gi is counted apart.
- **Gi mode (first version, for review):** a separate graph of 33 positions and 154 moves with a kimono: collar-sleeve, spider,
  lasso, De La Riva, lapel and worm guard, passes and pins. Every grip is named and explained. You can mark a pose as right or
  wrong, drag its joints to correct it, and download your review. No coach has checked the poses yet.
- **Music and sound:** four original synth tracks, sound effects, or your own audio files. The Music button is on every screen.
- **Atlas:** wander the whole network, or solve route puzzles.

## Play

Double-click `play.cmd`, or run:

    powershell -ExecutionPolicy Bypass -File serve.ps1 -Open

Then open http://localhost:8377/. Nothing to install. An internet connection is needed the first
time, because three.js and the fonts load from the web. Checks and simulated matches are at `/tests/`.

## How it fits together

| Folder | What it does |
| --- | --- |
| `data/` | `GrappleMap.txt`, unmodified. Replace it with a newer copy and the game picks up new techniques. |
| `src/data/` | Reads the file, rebuilds the graph, and works out families, control, submissions and move types. |
| `src/game/` | Rules, dice odds, AI, career, drills and typed moves. No rendering, so it can be simulated. |
| `src/learn/` | Search, grips and step descriptions read from the 3D poses, the coaching (`topics.js`, `guide.js`) and game plans (`plan.js`). |
| `src/audio/` | Synthesised instruments and effects (`synth.js`), the music itself (`tracks.js`), and playback. |
| `src/render/` | Bodies, kits, patterns, landscapes, paper effect, dice, camera and animation. |
| `src/gi/` | Gi mode, independent of the no-gi graph. `positions.js`, `moves.js` and `lessons.js` are the content; `sites.js` lists where cloth can be gripped; `pose.js` solves poses so grips are closed and bones keep their length; `kimono.js` builds the gi; `worker.js` prepares the animations in the background; `arena.js` turns the graph into match rules (who holds what, how hard, which submissions). |
| `src/ui/` | Menu, match, learning mode, atlas and the map of all positions. |

`src/data/flow.js` adds two kinds of move that are not in GrappleMap: small shifts between nearly identical positions,
and combinations of several real transitions. They keep matches from stalling and are never shown in the learning mode.

On a phone the first tap on a move previews it and the second plays it. Picture resolution drops by itself on slow devices.
`serve.ps1` answers only on this computer, so to open the game on a phone it has to be hosted somewhere.

To change a gi position, edit its `grips` in `src/gi/positions.js`: `G.L>T.sleeveR` means the guard player's left hand holds the
top player's right sleeve. The pose is solved again on reload. `/tests/gi.html` draws contact sheets from the console.

The scoring rules are in `src/game/scoring.js`. The coaching notes were written by Claude for this app, not by GrappleMap.

Opponents live in `src/game/opponents.js`, their look in `src/render/kits.js` and their landscapes in
`src/render/venues.js`.

The opponents marked `real` are real athletes, included as an unofficial tribute: styles are simplified, weights approximate
and kits invented. They have not approved or taken part in this. Get permission before publishing or selling it.

Game plans store GrappleMap position numbers, so they may not survive swapping in a newer `GrappleMap.txt`.

`Mat Chess_ BJJ RPG.html` is the original single-file version, kept for reference.

GrappleMap's data is in the public domain (see `data/GrappleMap-LICENSE.txt`).

## Moves beyond GrappleMap

`src/data/basics.js` adds everyday no-gi techniques that GrappleMap does not connect (guard pulls, stand-ups, guard changes). `src/data/films.js` works out their animation, in a worker. Each position shows its best moves; the rest are in `node.extra`, reached by search or "Show more". `src/game/reach.js` finds positions several moves away. All of these additions, and the 11 newest gi positions, are written from general knowledge and have not been checked by a coach.
