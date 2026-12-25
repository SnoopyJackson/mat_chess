// Takedowns GrappleMap does not have (body lock trip, kouchi and kosoto gari, foot sweeps, mat returns, single leg finishes...).
// Each one starts from a recorded standing position and lands in a recorded one. In between are a few key poses: a body leans,
// turns or falls as one piece, feet and hands are sent to a place, and the pose solver keeps bones, contact and mat true.
//   T = player 0, G = player 1. Directions as T sees them at the start: d = toward G, r = to T's right, y = up. Metres and degrees.
import { FRAME, J, PLAYER, applyTransform, identity } from '../src/data/grapplemap.js';
import { alignTo, blend, inspect, mirrored, solve, swapped } from '../src/gi/pose.js';
import { TAKEDOWNS } from './stand-moves.js';

const RAD = Math.PI / 180, WHO = { T: 0, G: 1 }, id = s => { const [p, j] = s.split('.'); if (J[j] == null) throw new Error('No joint ' + s); return WHO[p] * 23 + J[j]; };
const at = (f, s) => { const i = id(s) * 3; return [f[i], f[i + 1], f[i + 2]]; };
/** The two directions of a frame: from T's hips to G's, and T's right. */
export function compass(f) { const a = at(f, 'T.Core'), b = at(f, 'G.Core'), l = Math.hypot(b[0] - a[0], b[2] - a[2]), d = [(b[0] - a[0]) / l, 0, (b[2] - a[2]) / l], w = at(f, 'T.RHip').map((v, i) => v - at(f, 'T.LHip')[i]), r = [-d[2], 0, d[0]], s = Math.sign(r[0] * w[0] + r[2] * w[2]) || 1; return { d, r: r.map(v => v * s) }; }
/** Moves a body as one piece. lean: [degrees, toward]: tips it over that way (0 = d, 90 = r) about `pivot`; turn: degrees about its hips (+ = to its left seen from above when r is right); shift: [d, y, r]. */
export function piece(f, p, c, { lean, pivot, turn = 0, shift = [0, 0, 0] }) {
  const o = Float32Array.from(f), q = p === 'T' ? 0 : 23, rotate = (axis, deg, m) => { const s = Math.sin(deg * RAD), k = Math.cos(deg * RAD); for (let i = q; i < q + 23; i++) { const v = [0, 1, 2].map(n => o[i * 3 + n] - m[n]), x = axis[0] * v[0] + axis[1] * v[1] + axis[2] * v[2], w = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]]; for (let n = 0; n < 3; n++) o[i * 3 + n] = m[n] + v[n] * k + w[n] * s + axis[n] * x * (1 - k); } };
  const spot = s => (Array.isArray(s) ? s.map(k => at(o, k)).reduce((a, b) => a.map((v, i) => v + b[i])).map(v => v / s.length) : at(o, s));
  if (turn) rotate([0, 1, 0], turn, spot([p + '.LHip', p + '.RHip']));
  if (lean) { const [deg, to] = lean, way = [0, 1, 2].map(n => c.d[n] * Math.cos(to * RAD) + c.r[n] * Math.sin(to * RAD)); rotate([way[2], 0, -way[0]], deg, pivot ? spot(pivot) : spot([p + '.LAnkle', p + '.RAnkle'])); }
  for (let i = q; i < q + 23; i++) for (let n = 0; n < 3; n++) o[i * 3 + n] += c.d[n] * shift[0] + c.r[n] * shift[2] + (n === 1 ? shift[1] : 0);
  return o;
}
/** A place: [joint, d, y, r]. y with '=' in front is a height above the mat, otherwise it is measured from the joint like the others. */
const place = (f, c, [s, d, y, r]) => at(f, s).map((v, n) => (n === 1 ? (typeof y === 'string' ? +y.slice(1) : v + y) : v + c.d[n] * d + c.r[n] * r));
export const variant = (f, { mirror, swap } = {}) => { if (mirror) f = mirrored(f); return swap ? swapped(f) : f; };
/** The key poses of one takedown: [{ frame, n }], n = how many frames lead to it. */
export function keys(graph, m) {
  let f = variant(typeof m.start === 'object' ? m.start : graph.nodes[m.start].frame, m.as); const c = compass(f), out = [{ frame: f, n: 0 }]; let last = {};
  for (const k of m.keys) {
    let g;
    if (k.clip) { const [edge, i, v] = k.clip; g = variant(graph.edges[edge].frames[i], v); const t = last.edge === edge && !k.anew ? last.t : k.with ? hold(g, f, k.with) : alignTo(g, f); last = { edge, t }; g = applyTransform(t, g); if (k.only) { const o = (1 - WHO[k.only]) * PLAYER; for (let i = 0; i < PLAYER; i++) g[o + i] = f[o + i]; last = {}; } }
    else if (k.raw) { g = k.raw(); const t = last.edge === k.chain ? last.t : alignTo(g, f); last = { edge: k.chain, t }; g = applyTransform(t, g); }
    else if (k.pose != null) { g = variant(graph.nodes[k.pose].frame, k.v); g = applyTransform(k.with ? hold(g, f, k.with) : alignTo(g, f), g); }
    else if (k.land != null) { g = variant(graph.nodes[k.land].frame, k); const t = k.with ? hold(g, f, k.with) : alignTo(g, f); g = applyTransform(t, g); if (k.shift) for (let i = 0; i < 46; i++) for (let n = 0; n < 3; n++) g[i * 3 + n] += c.d[n] * k.shift[0] + c.r[n] * k.shift[1]; }
    else g = Float32Array.from(f);
    for (const p of ['T', 'G']) if (k[p]) g = piece(g, p, c, k[p]);
    if (k.both) g = ['T', 'G'].reduce((x, p) => piece(x, p, c, k.both), g);
    if (k.stand) { const h = ['L', 'R'].map(s => at(g, 'T.' + s + 'Hip')), w = [0, 1, 2].map(n => h[0][n] - h[1][n]), l = Math.hypot(w[0], w[2]), out2 = [w[0] / l, 0, w[2] / l], nose = at(g, 'T.LToe').map((v, n) => v - at(g, 'T.LHeel')[n]); k.put = null; k.fix = ['L', 'R'].flatMap((s, i) => { const e = i ? -1 : 1, kn = at(g, 'T.' + s + 'Knee'), z = [kn[0] - h[i][0], 0, kn[2] - h[i][2]], zl = Math.hypot(z[0], z[2]) || 1, fw = z.map(v => v / zl); return [['T.' + s + 'Ankle', [h[i][0] + out2[0] * .1 * e + fw[0] * .04, .1, h[i][2] + out2[2] * .1 * e + fw[2] * .04], .5], ['T.' + s + 'Knee', [h[i][0] + out2[0] * .08 * e + fw[0] * .26, (h[i][1] + .1) / 2, h[i][2] + out2[2] * .08 * e + fw[2] * .26], .4], ['T.' + s + 'Toe', [h[i][0] + out2[0] * .14 * e + fw[0] * .22, .04, h[i][2] + out2[2] * .14 * e + fw[2] * .22], .3]]; }); }
    if (k.land == null) { const put = Object.entries(k.put || {}).map(([j, to]) => [j, place(k.from === 'old' ? f : g, c, to), to[4] || .3]).concat(k.fix || []); g = solve(g, { folded: true, put, near: k.near, apart: k.apart, beside: k.beside, feet: k.feet }, { steps: k.steps || 700, hold: k.hold ?? .04, loose: k.loose ?? .2 }); }
    out.push({ frame: g, n: k.n || 3, name: k.name || '' }); f = g;
  }
  return out;
}
/** Lays a frame over another looking only at one player's joints. */
function hold(a, b, p) { const q = WHO[p] * PLAYER, x = Float32Array.from(a), y = Float32Array.from(b), o = (1 - WHO[p]) * PLAYER; for (let i = 0; i < PLAYER; i++) { x[o + i] = a[q + i]; y[o + i] = b[q + i]; } return alignTo(x, y); }
/** All frames of a takedown, before gi-films.js run() cleans and irons them. */
export function film(graph, m) {
  const k = keys(graph, m), out = [k[0].frame];
  for (let i = 1; i < k.length; i++) for (let s = 1; s <= k[i].n; s++) out.push(s === k[i].n ? k[i].frame : solve(blend(k[i - 1].frame, k[i].frame, s / k[i].n), { folded: true }, { steps: 90, hold: .12 }));
  const n = out.length - 1; let l = out;
  for (let pass = 0; pass < 2; pass++) l = l.map((f, i) => { if (!i || i === n) return f; const o = new Float32Array(FRAME); for (let j = 0; j < FRAME; j++) o[j] = f[j] * .5 + (l[i - 1][j] + l[i + 1][j]) * .25; return solve(o, { folded: true }, { steps: 40, hold: .25 }); });
  return l;
}
/** Recorded positions that look most like a pose: where could this takedown land? */
export function landings(graph, f, want = () => true, top = 8) {
  const list = []; for (const n of graph.nodes.filter(want)) for (const v of [{}, { mirror: true }, { swap: true }, { mirror: true, swap: true }]) { const g = variant(n.frame, v), h = applyTransform(alignTo(g, f), g); let d = 0; for (let i = 0; i < 46; i++) d += Math.hypot(h[i * 3] - f[i * 3], h[i * 3 + 1] - f[i * 3 + 1], h[i * 3 + 2] - f[i * 3 + 2]); list.push([+(d / 46).toFixed(3), n.id, n.name, v]); }
  return list.sort((a, b) => a[0] - b[0]).slice(0, top);
}
export const jobs = (list, ms = 12000, seed) => list.map(({ frames, id = 0 }) => ({ id, swap: false, a: frames[0], target: frames[frames.length - 1], keep: [], routes: [], clip: true, most: .2, direct: { frames, keep: [], align: identity(), letGo: Infinity }, ms, seed }));
export const middle = list => { let lo = [9, 9], hi = [-9, -9]; for (const f of list) for (let i = 0; i < FRAME; i += 3) for (const k of [0, 1]) { lo[k] = Math.min(lo[k], f[i + k * 2]); hi[k] = Math.max(hi[k], f[i + k * 2]); } const m = [0, 1].map(k => (lo[k] + hi[k]) / 2); return list.map(f => f.map((v, i) => v - (i % 3 === 0 ? m[0] : i % 3 === 2 ? m[1] : 0))); };
export { TAKEDOWNS, inspect };
/** Drops frames that lie on the way between their neighbours. Fast; measure the result with motions.js. */
export function thinned(list, most = 0.035, few = 8) {
  const f = [...list], gap = (a, m, b) => { let d = 0; for (let k = 0; k < FRAME; k += 3) d = Math.max(d, Math.hypot(...[0, 1, 2].map(n => m[k + n] - (a[k + n] + b[k + n]) / 2))); return d; };
  while (f.length > few) { let i = 1, low = 9; for (let k = 1; k < f.length - 1; k++) { let far = 0; for (let j = 0; j < FRAME; j += 3) far = Math.max(far, Math.hypot(...[0, 1, 2].map(n => f[k + 1][j + n] - f[k - 1][j + n]))); if (far > 0.38) continue; const g = gap(f[k - 1], f[k], f[k + 1]); if (g < low) { low = g; i = k; } } if (low > most) break; f.splice(i, 1); }
  return f;
}
/** The names these get in data/MatChess.txt. */
// The uchi mata is written with `properties: bottom`: in that position the thrower is player 1.
export const TITLES = { 'body lock takedown': 'outside trip\\nfrom the body lock', 'kouchi gari': 'kouchi gari\\n(small inside trip)', 'kosoto gari': 'kosoto gari\\n(small outside trip)', 'foot sweep': 'de ashi barai\\n(foot sweep)', 'low single': 'low single', 'run the pipe': 'run the pipe', 'tree top': 'tree top\\nfinish', 'uchi mata from the whizzer': 'uchi mata\\nfrom the whizzer', 'slide by': 'slide by', 'lift and return': 'mat return\\n(lift)', 'trip from behind': 'mat return\\n(trip from behind)', 'standing seoi nage': 'standing seoi nage', 'sasae': 'sasae\\n(blocked foot)' };
