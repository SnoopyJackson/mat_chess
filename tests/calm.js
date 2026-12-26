// Takes the waving out of movements: draws limbs and bodies closer to the straight way, again and again from several starts,
// and keeps the calmest film that still goes through nobody. wave.js says what counts as waving, motion.js what is possible.
// Gi films (those with `keep`) also hold on to their grips and stay within what tests/gi-checks.js allows.
import { J, identity } from '../src/data/grapplemap.js';
import { alignTo, inspect, solve } from '../src/gi/pose.js';
import { applyTransform } from '../src/data/grapplemap.js';
import { axes } from '../src/gi/sites.js';
import { polish, run } from './gi-films.js';
import { motion } from './motion.js';
import { natural } from './natural.js';
import { jobs as cleaning, thinned } from './stand.js';
import { limbs, wave } from './wave.js';

export const facts = f => { const m = motion(f), w = wave(f); return { ...m, wave: w.score, worst: w.worst, n: f.length }; };
export const say = q => `wave ${q.wave}, ${q.depth} mm, step ${q.step}, spin ${q.spin}, air ${q.air}, ${q.n} fr${q.neck === undefined ? '' : `, neck ${q.neck}, detour ${q.detour}, grip ${q.grip}, bump ${q.bump}`}${q.through.length ? ', THROUGH ' + [...new Set(q.through)].join(' ') : ''}`;
export const key = x => x.id + (x.swap ? 's' : '');
const over = (v, ...most) => Math.max(0, v - Math.max(...most.map(x => x || 0)));
/** The same for any film; a gi film is also asked about its grips. */
export function look(x) {
  const q = facts(x.frames); if (!x.keep) return q; const a = natural(x.frames), t = x.frames.map((f, i) => inspect(f, { grips: i < x.letGo ? x.keep : [] })), top = k => Math.max(...t.map(v => v[k]));
  return { ...q, neck: a.neck, detour: a.detour, turns: a.turns, grip: top('grip'), bump: top('bump'), floor: top('floor') };
}
/** What a film costs. Going through somebody is out of the question, the rest is weighed against the waving. */
export const cost = (q, was) => (q.through.length ? 1e5 * q.through.length : 0) + q.wave + over(q.depth, 95, was?.depth) * 8 + over(q.step, 38) * 12 + over(q.spin, 45, was?.spin) * 3 + over(q.air, 8, was?.air) * 10 + over(q.bone, 5) * 200
  + (q.neck === undefined ? 0 : over(q.neck, 50) * 10 + over(q.detour, 340) * 2 + over(q.turns, 6) * 40 + over(q.grip, 20) * 30 + over(q.bump, 58) * 20 + over(q.floor, 6) * 50);
/** list: [{ id, frames, pins }], for the gi also { swap, keep, align, letGo }. Gives for each { id, was, frames, q }, best first over all seeds and rounds. */
export async function calm(list, { ms = 15000, seeds = [1, 2], rounds = 2, size = 6, go = run, each = () => {} } = {}) {
  const best = new Map(list.map(x => { const q = look(x); return [key(x), { ...x, was: q, q, c: cost(q, q) }]; }));
  for (let r = 0; r < rounds; r++) {
    const jobs = list.flatMap(x => seeds.map(s => { const b = best.get(key(x)); return { id: x.id, swap: !!x.swap, iron: 1, ms, seed: s * 31 + r * 7 + 1, film: { frames: b.frames, keep: x.keep || [], align: x.align || identity(), letGo: b.letGo ?? Infinity, pins: x.pins } }; }));
    await go(jobs, size, d => {
      if (d.error) { each(d); return; } const b = best.get(key(d)), gi = !!b.keep;
      for (const most of gi ? (d.letGo < Infinity ? [0] : [0, .012]) : [0, .02, .035]) { const f = most ? thinned(d.frames, most, gi ? 14 : 8) : d.frames; if (f.length > (gi ? 90 : 60)) continue; const x = { ...b, frames: f, letGo: gi ? d.letGo : undefined }, q = look(x), c = cost(q, b.was); if (c < b.c) Object.assign(b, { frames: f, letGo: x.letGo, q, c }); }
      each(b);
    });
  }
  return [...best.values()];
}
const CHAIN = { Hand: ['Shoulder', 'chest', ['Elbow', 'Wrist', 'Hand', 'Fingers']], Ankle: ['Hip', 'hip', ['Knee', 'Ankle', 'Heel', 'Toe']] };
const DIRS = ['Left', 'Up', 'Front'], at = (f, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]];
/** A joint chain as seen from the body it hangs on: its root, that body's directions, and the joints in them. */
const seen = (f, [p, s, [root, k, list]]) => { const a = axes(f, p), r = at(f, p * 23 + J[s + root]), b = DIRS.map(d => a[k + d]); return { r, b, own: list.map(j => { const v = at(f, p * 23 + J[s + j]).map((x, i) => x - r[i]); return b.map(d => d[0] * v[0] + d[1] * v[1] + d[2] * v[2]); }) }; };
const place = (o, [p, s, [, , list]], { r, b }, own) => list.forEach((j, m) => { for (let c = 0; c < 3; c++) o[(p * 23 + J[s + j]) * 3 + c] = r[c] + b[0][c] * own[m][0] + b[1][c] * own[m][1] + b[2][c] * own[m][2]; });
/** The limbs that wave most, taken straight from where they start to where they end, as seen from the body they hang on. Now they may go through somebody: clean the film afterwards. */
export function straight(frames, { most = 3, least = 35, keep = [], letGo = Infinity } = {}) {
  const n = frames.length - 1, bad = limbs(frames).filter(x => x.extra >= least).sort((a, b) => b.extra + b.up * .8 - a.extra - a.up * .8).slice(0, most).map(x => { const [, p, s, e] = /(.)\.(.)(.*)/.exec(x.limb); return [p === 'G' ? 1 : 0, s, CHAIN[e]]; });
  if (!bad.length) return null; const ends = bad.map(l => [seen(frames[0], l).own, seen(frames[n], l).own]);
  return frames.map((f, i) => { if (!i || i === n) return f; const o = Float32Array.from(f), u = i / n; bad.forEach((l, q) => place(o, l, seen(f, l), ends[q][0].map((v, m) => v.map((x, d) => x + (ends[q][1][m][d] - x) * u)))); return solve(o, { grips: i < letGo ? keep : [], folded: true }, { steps: 160, hold: .15 }); });
}
/** A fresh start for films that calm() cannot help any more: waving limbs go straight, the film is cleaned and calmed again. Keeps the old one when that is better. `gi`: the gi graph, for gi films. */
export async function again(list, { ms = 12000, seeds = [1, 2, 3], rounds = 2, size = 6, go = run, gi = null, each = () => {}, ...o } = {}) {
  const fresh = list.map(x => ({ ...x, new: straight(x.frames, { ...o, keep: x.keep, letGo: x.letGo }) })).filter(x => x.new), best = new Map(), old = new Map(list.map(x => [key(x), look(x)]));
  const all = seeds.flatMap(seed => fresh.map(x => (x.keep ? { ...polish([{ ...x, frames: x.new }], gi, ms)[0], clip: true, most: .15, seed } : cleaning([{ frames: x.new, id: x.id }], ms, seed)[0])));
  await go(all, size, d => { each(d); if (d.error) return; const x = list.find(y => key(y) === key(d)), f = x.keep ? d.frames : thinned(d.frames, .06), y = { ...x, frames: f, letGo: x.keep ? d.letGo : undefined }, c = cost(look(y), old.get(key(x))), b = best.get(key(x)); if (!b || c < b.c) best.set(key(x), { ...y, c }); });
  const out = await calm([...best.values()].map(({ c, new: _, ...x }) => x), { ms, seeds, rounds, size, go, each });
  return list.map(x => { const was = old.get(key(x)), n = out.find(y => key(y) === key(x)); return n && cost(n.q, was) < cost(was, was) ? { ...n, was } : { ...x, was, q: was, same: true }; });
}
/** A gi film whose first or last pose has been redrawn since: the difference is spread over the part of the film next to it. Clean it afterwards. */
export function refit(gi, id, swap = false, reach = .5) {
  const raw = gi.saved[id + (swap ? 's' : '')], old = raw.frames(), n = old.length - 1, { a, target, keep } = gi.ends(id, swap), align = alignTo(target, old[n]), ends = [a, applyTransform(align, target)], held = raw.free ? [] : keep;
  const parts = [0, 1].flatMap(p => ['L', 'R'].flatMap(s => Object.values(CHAIN).map(c => [p, s, c]))), shift = [0, n].map((i, e) => parts.map(l => { const was = seen(old[i], l).own; return seen(ends[e], l).own.map((v, m) => v.map((x, d) => x - was[m][d])); })), ease = u => (u <= 0 ? 0 : u * u * (3 - 2 * u));
  const frames = old.map((f, i) => { if (!i || i === n) return ends[i ? 1 : 0]; const u = i / n, w = [ease(1 - u / reach), ease(1 - (1 - u) / reach)]; if (w[0] + w[1] < .001) return f; const o = Float32Array.from(f); parts.forEach((l, q) => { const s = seen(f, l); place(o, l, s, s.own.map((v, m) => v.map((x, d) => x + shift[0][q][m][d] * w[0] + shift[1][q][m][d] * w[1]))); }); return solve(o, { grips: i < raw.letGo ? held : [], folded: true }, { steps: 200, hold: .12 }); });
  return { id, swap, name: raw.free ? '(free)' : '', frames, keep: held, align, letGo: raw.letGo };
}
