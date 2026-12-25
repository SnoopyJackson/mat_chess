// Makes data/gi-films.bin: every gi movement, worked out once and saved. Run by hand after changing a gi
// position or move: jobs() -> run() -> polish() -> run() -> bytes(), then save the bytes. A movement follows real GrappleMap transitions between the two
// seeds where there are any (gi-routes.js); the kept grips stay closed, and limbs that would go through a
// body are led round it (gi-films-worker.js).
import { applyTransform } from '../src/data/grapplemap.js';
import { alignTo, swapped } from '../src/gi/pose.js';
import { swapText } from '../src/gi/graph.js';
import { pack } from '../src/gi/films.js';
import { router } from './gi-routes.js';
import { work } from '../src/data/sense.js';
import { anchor } from './exits.js';

const ODD = /lockdown|alcatraz|k-control|capoeira|truck|twister|chest pass|head drive|octopus|crucif|leg lever|flying|kick-up|ankle pick|x-?pass|aldo|suspended|safe haven/i;
// Read by eye: here the real routes reach the right place by another technique, so the move is worked out from its two poses instead.
const OWN = new Set(`standing>closed s, standing>butterfly s, standing>half s, standing>dlr, standing>dlr s, standing>turtle, standing>turtle s, standback>standing, turtle>standback, closed>crosschoke, dlrlapel>toreando, worm>toreando, slx>ontop, kneecut>side, triangle>armbar, armbar>triangle, armbar>closed, single>closed, half>halfflat G, half>back, half>xguard, halfflat>mount, halfflat>back, butterfly>halfflat, xguard>slx, xguard>ontop, xguard>halfflat, turtle>northsouth, turtle>half, turtle>standing, turtle>single, toreando>northsouth, side>northsouth, northsouth>side, northsouth>collarsleeve, side>topbar, kob>topbar, mount>topbar, mountchoke>topbar, topbar>turtle, back>turtle, kimuratop>topbar, kneeshield>side, fifty>toreando, doubleunder>closed, back>bodytriangle, bodytriangle>back, bodytriangle>closed`.split(', '));
const AVOID = { 'Scissor sweep': /pendulum|hip bump/, 'Hip bump sweep': /^(?!.*hip bump)/, 'turtle>back': /plant feet/ };
export const own = (m, swap) => [`${m.from}>${m.to}`, `${m.from}>${m.to} ${m.by}`].some(k => OWN.has(k + (swap ? ' s' : '')));
export async function jobs(graph, gi, ms = 9000, want = () => true) {
  const way = router(graph), list = [];
  for (const m of gi.moves.filter(want)) for (const swap of m.from === 'standing' ? [false, true] : [false]) {
    const A = gi.position(m.from), B = gi.position(m.to), a = swap ? swapped(A.frame) : A.frame, target = m.flip ? swapped(B.frame) : B.frame, after = m.flip ? B.grips.map(swapText) : B.grips, keep = m.clip ? m.clip.hold : A.grips.filter(g => after.includes(g) && !/tail/.test(g));
    let routes = []; if (!m.clip && !own(m, swap) && A.seed !== B.seed && typeof A.seed === 'number' && typeof B.seed === 'number') { routes = way(m, { max: 11, count: m.name === 'Hip bump sweep' ? 60 : 8, most: 7, swap: swap ? 1 : 0 }).filter(r => (!ODD.test(r.words) || (m.name === 'Out the back door' && /chest pass/.test(r.words))) && !(AVOID[m.name] || AVOID[`${m.from}>${m.to}`])?.test(r.words)).slice(0, 3).map(r => ({ words: r.words, cost: r.cost, steps: r.steps, frames: r.frames })); }
    list.push({ id: m.id, swap, a, target, keep, clip: !!m.clip, routes, direct: gi.make(m.id, swap), ms });
  }
  return list;
}
export function run(list, size = 6, each = () => {}) {
  return new Promise(done => { const queue = [...list], out = []; let left = queue.length; const next = w => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate(); };
    for (let i = 0; i < size; i++) { const w = new Worker(new URL('gi-films-worker.js', import.meta.url), { type: 'module' }); w.onerror = e => { each({ error: e.message }); }; w.onmessage = ({ data }) => { out.push(data); each(data); if (!--left) done(out); next(w); }; next(w); } });
}
/** The bytes of data/gi-films.bin. A film that had to let its grips go says so. */
export const bytes = made => pack([...made].sort((a, b) => a.id - b.id || a.swap - b.swap).map(d => ({ ...d, free: /\(free\)$/.test(d.name) })));
/** A second look at films that press too deep: same films, led a little further apart. */
export const polish = (made, gi, ms) => made.map(d => ({ id: d.id, swap: d.swap, keep: d.keep, clip: !!gi.moves[d.id].clip, routes: [], polish: 1, ms, direct: { frames: d.frames, keep: d.keep, align: d.align, letGo: d.letGo }, was: d.name }));
/** Films that swing about: the same films, ironed. See natural.js for what counts. */
export const ironed = (made, ms = 8000) => made.map(d => ({ id: d.id, swap: d.swap, name: d.name, iron: 1, ms, film: { frames: d.frames, keep: d.keep, align: d.align, letGo: d.letGo } }));
/** Start from a hand-picked guide instead: frames that begin near the first pose, which `polish` then cleans up. */
export function guided(gi, id, frames, name) {
  const { a, target, keep } = gi.ends(id), t = alignTo(frames[0], a), way = frames.map(f => applyTransform(t, f)), align = alignTo(target, way[way.length - 1]); way[0] = a; way[way.length - 1] = applyTransform(align, target);
  return { id, swap: false, name, frames: way, keep, align, letGo: Infinity };
}
/** One film after another, or backwards. */
export const chain = (...lists) => lists.reduce((x, y) => { const t = alignTo(y[0], x[x.length - 1]); return [...x, ...y.slice(1).map(f => applyTransform(t, f))]; });
/** The films as they are saved now, to polish some and save them all again. */
export const current = gi => Object.keys(gi.saved).map(k => { const id = parseInt(k, 10), swap = k.endsWith('s'), f = gi.film(id, swap); return { id, swap, name: gi.saved[k].free ? '(free)' : '', frames: f.frames, keep: f.keep, align: f.align, letGo: f.letGo }; });
/** The one lying there stays put and the one doing the move goes round: films drift the other way because poses are laid over each other by their middle. */
export const grounded = (made, gi) => made.map(d => {
  const p = (gi.moves[d.id].by === 'G' ? 1 : 0) ^ (d.swap ? 1 : 0), was = work(d.frames, p).share; if (was >= 0.5) return d;
  const { target } = gi.ends(d.id, d.swap), frames = anchor(d.frames, 1 - p); if (work(frames, p).share < was + 0.04) return d;
  const align = alignTo(target, frames[frames.length - 1]); return { ...d, frames, align };
});
