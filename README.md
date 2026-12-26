# Mat Chess

A turn-based grappling game and a learning tool: more than 700 positions and thousands of ways between them, with and without the gi, all animated in 3D.

Play it in the browser: https://snoopyjackson.github.io/mat_chess/

- **Fight:** scored like IBJJF. Takedown, sweep and knee on belly 2, guard pass 3, mount and back 4, once you hold the
  position through the opponent's next turn. Near misses give advantages; passive play is penalised.
- **Tournaments:** eight fighters, single elimination, one gold, one silver, two bronze. Four events open up with your belt.
  Matches get longer with each belt, and only techniques legal at your belt can be used.
- **Belts:** one stripe per level, up to four. Four stripes plus a gold, or three medals of any colour, earn the next belt.
- **Train your mind:** in Learn, five questions a day with a reason for every answer: what to do in a position (58 situations, and you
  watch what each choice leads to), the steps of a technique in order, ideas, IBJJF points, and naming a move. Hints, a rule to
  remember, and a page to read next. Missed questions return the next day, known ones after longer gaps.
  "Play an exchange" strings situations together like a real roll: your answer leads to the next question. You can also practise one
  theme or only your mistakes. "Picture a move" is for visualization: watch, close your eyes until the gong, compare.
- **Move of the day:** a different technique every day in Learn, with a streak.
- **Learn:** no dice. Look up a guard, move or submission, watch it at any speed and angle, and see its grips, steps,
  follow-ups and counters. Your own notes stay in this browser.
  Every topic explains when to use it, each step and why, common problems, and a drill.
- **Courses:** pick a position (standing, a guard, a pass, a pin, the back, a submission) and learn every move from it: takedowns, sweeps,
  passes, submissions, back takes and escapes, for both players. 48 courses, with and without the gi. Each lesson plays in 3D and leads to the next, by hand or on
  autoplay. "Practise the names" shows a move and asks which one it is; what you miss returns the next day. Progress stays in this browser.
- **Library:** more than 700 cards, each with its own 3D picture: positions, techniques and 24 ideas such as posture, frames or
  points, for no-gi and gi. Search or filter them; a card opens its page in Learn, and Back returns to the same place.
- **Game plans:** in Learn, build your own tree of "my move, if they do this, my answer". Play it in 3D, spar from its
  start, and see its moves marked during matches. Saved in this browser.
- **Gi or no-gi:** one switch on the first page, for fighting and learning. Learn works the same way in both, searches both, and links the
  same technique with and without the gi.
- **Is it right?** Every position and movement has a "Looks right / Needs work" question and your own notes. "Checked" marks what comes from the
  original recordings or what you confirmed; everything else says "Not checked". "Review the moves" on the first
  page lists them all: filter by not checked, needs work or checked, by gi or no-gi and by kind, then go through the list one by one (arrow keys, 1 for right,
  2 for needs work) and save your answers as a file.
- **Gi matches:** switch to Gi, then choose an opponent. Same dice and IBJJF points on the gi graph, starting from
  collar and sleeve grips, with throws, sweeps, collar chokes such as bow and arrow, clock and loop, Ezekiel, anaconda, crucifix, armbars, kimuras, a kneebar and a toe hold. Progress in the gi is counted apart.
- **Learning in the gi:** 63 positions and 406 moves with a kimono: collar-sleeve, spider,
  lasso, De La Riva, K-guard, sit-up guard, lockdown, worm, squid and other lapel guards, passes and pins. Every grip is named and explained. You can drag the joints of
  a pose to correct it.
- **Music and sound:** four original synth tracks, sound effects, or your own audio files. The Music button is on every screen.
- **Atlas:** wander the whole network, or solve route puzzles.

## Play

Double-click `play.cmd`, or run:

    powershell -ExecutionPolicy Bypass -File serve.ps1 -Open

Then open http://localhost:8377/. Nothing to install. An internet connection is needed the first
time, because three.js and the fonts load from the web. Checks and simulated matches are at `/tests/` (about a minute and a half).

## How it fits together

| Folder | What it does |
| --- | --- |
| `data/` | `GrappleMap.txt`, unmodified: replace it with a newer copy and the game picks up new techniques. `MatChess.txt`: our own additions in the same format. |
| `src/data/` | Reads the file, rebuilds the graph, and works out families, control, submissions and move types. |
| `src/game/` | Rules, dice odds, AI, career, drills and typed moves. No rendering, so it can be simulated. |
| `src/learn/` | Search, grips and step descriptions read from the 3D poses, the coaching (`topics.js`, `guide.js`, `concepts.js`), game plans (`plan.js`) the library's catalogue (`shelf.js`) and the courses (`courses.js`). |
| `src/audio/` | Synthesised instruments and effects (`synth.js`), the music itself (`tracks.js`), and playback. |
| `src/render/` | Bodies, kits, patterns, landscapes, paper effect, dice, camera and animation. `album.js` takes the library's pictures. |
| `src/gi/` | Gi mode, independent of the no-gi graph. `positions.js`, `moves.js` and `lessons.js` are the content; `sites.js` lists where cloth can be gripped; `pose.js` solves poses so grips are closed and bones keep their length; `kimono.js` builds the gi; `films.js` reads the movements from `data/gi-films.bin`; `worker.js` works out a rougher one in the background when a pose has been corrected by hand; `arena.js` turns the graph into match rules (who holds what, how hard, which submissions). |
| `src/ui/` | Menu, match, learning mode, courses, review, library, atlas and the map of all positions. |

`src/learn/courses.js` lists the courses and sorts every move into its section; a new position or move joins a course by itself, and the tests check that none is left out. `src/ui/courses.js` draws them, `src/ui/gallery.js` holds the small 3D pictures it shares with the library.
`src/ui/review.js` decides what counts as checked and holds the "Is it right?" question, `src/ui/checks.js` is the review screen; `src/learn/twins.js` pairs topics with gi positions. What is still to do is in `ROADMAP.md`.

`src/data/flow.js` adds two kinds of move that are not in GrappleMap: small shifts between positions that lie close together,
and combinations of several real transitions. They keep matches from stalling and are never shown in the learning mode.

On a phone the first tap on a move previews it and the second plays it. Picture resolution drops by itself on slow devices.
`serve.ps1` answers only on this computer, so to open the game on a phone it has to be hosted somewhere.

To change a gi position, edit its `grips` in `src/gi/positions.js`: `G.L>T.sleeveR` means the guard player's left hand holds the
top player's right sleeve. The pose is solved again on reload. `/tests/gi.html` draws contact sheets from the console.

The gi movements are worked out once and saved, because doing it well takes minutes. Where GrappleMap has real transitions between
two positions, the movement follows them; otherwise it is worked out from the two poses. Arms and legs that would go through a body
are led round it, and kept grips stay closed. After changing a position or move, make the file again with `tests/gi-films.js`: the
tests say so when it no longer fits. `ironed()` in that file takes swings and detours out of finished films. `tests/natural.js` measures what looks unnatural (necks and backs
bent too far, detours, jerks), with the original recordings as the yardstick.

The scoring rules are in `src/game/scoring.js`, the technique limits per belt in `src/game/legal.js`. They follow the IBJJF rule book,
its 2024 table of illegal techniques and the changes for 2027, simplified for turns: one opponent turn stands in for three seconds.
Ordinary matches allow every technique and only label the ones IBJJF would not. Brackets and belts are in `src/game/cup.js`, the move
of the day in `src/learn/daily.js`. The questions are in `src/learn/situations.js` (from the Mat IQ quiz, reworded for no-gi)
and `src/learn/rolls.js` (more situations, the exchanges and the points questions), their themes and hints in `src/learn/coach.js`, their
schedule in `src/learn/mind.js`. The tests check that every answer has its movement, that points agree with the scoring, and that the
right answer is not simply the longest. No coach has checked them.

GrappleMap's titles are working notes ("side ctrl w/ near open elbow"). `src/data/names.js` turns them into readable, unique names;
the original stays in `old` and `title`, and the search accepts both. The coaching notes were written for this app.

Opponents live in `src/game/opponents.js`, their look in `src/render/kits.js` and their landscapes in
`src/render/venues.js`.

The opponents marked `real` are real athletes, included as an unofficial tribute: styles are simplified, weights approximate
and kits invented. They have not approved or taken part in this. Get permission before publishing or selling it.

A gi position with a name as its `seed` starts from `src/gi/seeds.js`, made by `tests/gi-seeds.js`. `await (await import('/tests/bench.js')).open(app)` in the console
loads all these tools without touching saved progress.

`src/data/sense.js` measures who does the work in a movement. It decides whose move it is and whether it can be played backwards: a throw or a sweep cannot.

Game plans store GrappleMap position numbers, so they may not survive swapping in a newer `GrappleMap.txt`.

`Mat Chess_ BJJ RPG.html` is the original single-file version, kept for reference.

GrappleMap's data is in the public domain (see `data/GrappleMap-LICENSE.txt`).

## Moves beyond GrappleMap

`src/data/basics.js` adds everyday no-gi techniques that GrappleMap does not connect (guard pulls, stand-ups, guard changes). They are explained under "Added techniques" below. Each position shows its best moves; the rest are in `node.extra`, reached by search or "Show more". `src/game/reach.js` finds positions several moves away. All of these additions, and the 25 newest gi positions, have not been checked by a coach.

## Added positions

Ten positions were drawn again after the owner's review, with footage of people doing them open next to it: K-guard, false reap, tarikoplata, belly-down armbar, Choi bar, headquarters, half butterfly, reverse X-guard, deep De La Riva and mermaid (`tests/review-poses.js`). Every movement in and out of them, and six more marked ones, was made again (`tests/review-moves.js`). `tests/detour.js` looks for the pose in between when a leg would cut through somebody on the straight way.

In a second round every added position and movement was gone through again, with and without the gi, next to footage or a written description where there was one. Drawn again: Suloev stretch, dead orchard, Mir lock and shotgun armbar. Made again: baby bolo, kiss of the dragon, throw-by, the rollover from the dogfight (Plan B), and in the gi also the Meregali sweep, O-soto-gari and the hip throw. `tests/wave.js` measures how much arms and legs wave about, `tests/calm.js` takes that out of finished films. Look at a film again afterwards: smoothing can take the technique out with the waving, and `pins` hold the poses that must stay. No coach has checked any of this.

`data/MatChess.txt` holds fourteen positions GrappleMap does not have, with the movements in and out of them: americana (side control and mount),
Ezekiel choke, body triangle, rear naked choke with body triangle, straight ankle lock, Peruvian necktie, buggy choke, K-guard, matrix,
kiss of the dragon, gift wrap, false reap and backside 50/50. It also holds four throws (harai goshi, tai otoshi, tomoe nage, sumi gaeshi) and about
seventy ways on from places where a player had too little to do. `tests/finishes.js` makes the positions and the ways in and out:
each pose is a GrappleMap position plus a list of what is different, solved so bones keep their length and nothing overlaps. To make it again, from the console:
`await polish(graph); write(graph)`. That text has the positions and their own moves only, so add the changed entries to the file by hand instead of replacing it. `tests/throws.js` makes the throws and `tests/exits.js` finds ways on. New positions go after the last position and new moves at the end, or saved game plans point to the wrong place. The file is read last, so GrappleMap's own numbers stay the same. No coach has checked these poses.

`src/data/aliases.js` lists other names for the same technique (saddle for honey hole, mat return for broomstick), used by every search.

## Added takedowns

No-gi, at the end of `data/MatChess.txt`: outside trip from the body lock, kouchi gari, kosoto gari, de ashi barai, sasae, low single, run the pipe, tree top,
uchi mata from the whizzer, slide by, two mat returns (lift, trip from behind) and a standing seoi nage. `tests/stand-moves.js` lists the key poses of each and
`tests/stand.js` turns them into films: a body leans, turns or falls as one piece, feet and hands go to a place, and the pose solver does the rest. Real recorded falls are used where they fit.
`tests/gi-films-worker.js` cleans them; `pins` are poses it may not smooth away (a lift has to lift).

In the gi: double leg, collar drag, collar ankle pick, kouchi gari, kosoto gari, de ashi barai, sasae, ippon and morote seoi-nage, arm drag to the back, and the new
position "Standing back control" with a mat return, a trip to the back and the ways out. No coach has checked any of these.

## Added passes, sweeps and finishes

No-gi, at the end of `data/MatChess.txt`: headquarters with the knee cut, leg drag and long step out of it, hip switch, Tozi pass, body lock pass from standing, scissor
and John Wayne sweeps, high-elbow guillotine, rear triangle, belly-down armbar, tarikoplata, baratoplata, choi bar, gogoplata (from guard and from mount), Estima and Aoki locks,
banana split and Suloev stretch, each with a way out. The poses are described in `tests/more-poses.js`, the movements in `tests/more-moves.js`; `tests/worked.js` makes, cleans and shows them.
The biceps slicer and the anaconda were already recorded ("arm crush", "gator roll") and are now counted as finishes.

In the gi: pendulum, balloon and sickle sweeps, anaconda, crucifix, body triangle, Ezekiel with the sleeve, kneebar and toe hold, with ways in and out. The pendulum follows a recorded
movement; `tests/gi-sweeps.js` makes the balloon and the sickle. No coach has checked any of these.

## Added guards

No-gi, at the end of `data/MatChess.txt`: half butterfly, low knee shield ("93 guard"), shin on shin and reverse X-guard, with ways in and out for both players, and more moves from single leg X, 50/50,
octopus and clamp guard. The poses are described in `tests/guard-poses.js`, the movements in `tests/guard-moves.js`. Reverse De La Riva and the seated two-on-one, already recorded, have their own pages in Learn.

In the gi: closed guard with an overhook and the collar, lockdown, knee shield with the lapel, squid guard, sit-up guard and K-guard, and more moves from the De La Riva with a collar grip, worm guard, 50/50,
shin on shin and lasso. Written sources describe the lapel in the squid guard in different ways, so check that one first. No coach has checked any of these.

## Added sweeps

No-gi, at the end of `data/MatChess.txt`: high guard, Williams guard (shoulder pin) and deep De La Riva, with ways in and out, and these sweeps: overhead (balloon) from open and butterfly guard, tripod and sickle, tripod from reverse
De La Riva, double ankle, old school, knee tap and Plan B from the dogfight, kimura, triangle and omoplata sweeps, stand-ups from X-guard, K-guard and single leg X, and the waiter to the back.
The poses are described in `tests/sweep-poses.js`, the movements in `tests/sweep-moves.js`.

In the gi: high guard, octopus and deep De La Riva, and the same sweeps with their grips (`tests/sweep-gi.js` holds the guides). The De La Riva, X-guard, 50/50 and half guard sweeps made earlier were cleaned again. No coach has checked any of these.

## Added ways out and modern techniques

Playing a hundred matches showed where one player had nothing sensible to do. No-gi: 88 ways out and follow-ups for people caught in submissions, on the back or by the leg, and these techniques: dead orchard, Mir lock, shotgun armbar,
Von Flue choke, ninja choke, can opener, shoulder crunch, mermaid guard and sweep, baby bolo, crab ride to leg drag, truck and saddle sweeps, rolling octopus, overhead sweep from X-guard, sit-out to the back, float pass, cartwheel pass,
tani otoshi, throw-by and flying guillotine. The poses are described in `tests/gap-poses.js`, the movements in `tests/gap-moves.js` and `tests/more-ways.js`. A clean defence now leads out of a submission without the gi too, as it already did in the gi.

In the gi: a second and third choice wherever there was only one, and baby bolo, Meregali, mermaid, Shaolin and shoulder crunch sweeps, leg weave, crazy dog, float and cartwheel passes, tani otoshi, sode tsurikomi goshi,
Peterson roll, sit-out and the matrix (`tests/gap-gi.js` holds the guides). `tests/heal.js` repairs the worst moment of a film. `tests/games.js` plays matches and writes down what happened. No coach has checked any of these.

## Added techniques


A technique in `src/data/basics.js` is only a name, where it may start and which GrappleMap positions it may end in.
How it is done is never invented: `tests/ways.js` searches GrappleMap for real transitions that lead there one after
the other, and joins them with at most two small adjustments. An adjustment (`glide` in `src/data/films.js`) is allowed
only if `tests/motion.js` finds that no limb goes through a body on the way. If no such way exists, the technique is
not offered from that position. The answers are saved in `src/data/ways.js`. After changing the techniques, make that
file again with `write(graph)` from `tests/ways.js`.
