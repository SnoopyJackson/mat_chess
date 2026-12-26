// Positions and finishes of the third round: headquarters, high-elbow guillotine, tarikoplata, Estima lock, Suloev stretch...
// Each starts from a recorded position. Places are written from a body, not in the room:
//   [joint, other joint, left, up, front, pull]   along the other joint's own body (chest for arms and head, hips for legs; '~' in front of the name: the other way round).
//   T = player 0, G = player 1.
import { FRAME, J, applyTransform } from '../src/data/grapplemap.js';
import { alignTo, inspect, mirrored, solve, swapped } from '../src/gi/pose.js';
import { WHO, axes, joint } from '../src/gi/sites.js';
import { compass, piece, variant } from './stand.js';
import { MORE } from './more-poses.js';

const LOWER = /Hip|Knee|Ankle|Heel|Toe/;
export function spot(f, [, ref, l, u, w]) {
  const flip = ref[0] === '~', s = flip ? ref.slice(1) : ref, [p, j] = s.split('.'), a = axes(f, WHO[p]), hips = LOWER.test(j) !== flip, o = joint(f, WHO[p], J[j]), X = hips ? a.hipLeft : a.chestLeft, Y = hips ? a.hipUp : a.chestUp, Z = hips ? a.hipFront : a.chestFront;
  return [0, 1, 2].map(n => o[n] + X[n] * l + Y[n] * u + Z[n] * w);
}
/** Where a joint is, as seen from a player's neck (chest directions) or hips. */
export function seen(f, s, ref) { const [p, j] = ref.split('.'), a = axes(f, WHO[p]), hips = LOWER.test(j), o = joint(f, WHO[p], J[j]), [q, k] = s.split('.'), v = joint(f, WHO[q], J[k]).map((x, i) => x - o[i]); return (hips ? [a.hipLeft, a.hipUp, a.hipFront] : [a.chestLeft, a.chestUp, a.chestFront]).map(d => +(d[0] * v[0] + d[1] * v[1] + d[2] * v[2]).toFixed(2)); }
/** Two bodies from nothing: the main joints in metres, x and z on the mat, y up. The solver gives them their exact bones. */
export function scene(s) {
  const f = new Float32Array(FRAME);
  for (const [w, o] of [['T', 0], ['G', 23]]) {
    const q = s[w], set = (j, v) => { for (let n = 0; n < 3; n++) f[(o + J[j]) * 3 + n] = v[n]; }, mid = (a, b, t = .5) => a.map((v, n) => v + (b[n] - v) * t), dir = (a, b) => { const v = b.map((x, n) => x - a[n]), l = Math.hypot(...v) || 1; return v.map(x => x / l); };
    const hips = mid(q.LHip, q.RHip), up = dir(hips, q.Neck), left = dir(q.RHip, q.LHip), front = [left[1] * up[2] - left[2] * up[1], left[2] * up[0] - left[0] * up[2], left[0] * up[1] - left[1] * up[0]];
    for (const [j, v] of Object.entries(q)) set(j, v); if (!q.Core) set('Core', mid(hips, q.Neck, .42).map((v, n) => v - front[n] * .02));
    for (const [k, e] of [['L', 1], ['R', -1]]) {
      const sh = q[k + 'Shoulder'] || q.Neck.map((v, n) => v + left[n] * .165 * e - up[n] * .04), wr = q[k + 'Wrist'], d = dir(q[k + 'Elbow'], wr), an = q[k + 'Ankle'], toe = q[k + 'Toe'] || an.map((v, n) => v + front[n] * .14 + (n === 1 ? -.06 : 0));
      set(k + 'Shoulder', sh); set(k + 'Hand', wr.map((v, n) => v + d[n] * .08)); set(k + 'Fingers', wr.map((v, n) => v + d[n] * .15)); set(k + 'Toe', toe); const t = dir(toe, an); set(k + 'Heel', an.map((v, n) => v + t[n] * .05 - dir(an, q[k + 'Knee'])[n] * .07));
    }
  }
  return f;
}
/** The one below goes round to the other side of the standing one: seen in a mirror that stands across a joint, `off` metres further forward. */
function round(f, { at, off = 0 }) {
  const o = Float32Array.from(f), a = axes(f, 0), q = joint(f, 0, J[at]), l = Math.hypot(a.hipFront[0], a.hipFront[2]), w = [a.hipFront[0] / l, 0, a.hipFront[2] / l], side = (x, i) => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]];
  for (let i = 0; i < 23; i++) { const v = side(f, 23 + twin[i]), d = (v[0] - q[0]) * w[0] + (v[2] - q[2]) * w[2] - off; for (let n = 0; n < 3; n++) o[(23 + i) * 3 + n] = v[n] - 2 * d * w[n]; } return o;
}
const twin = Object.fromEntries(Object.entries(J).map(([k, i]) => [i, /^[LR][A-Z]/.test(k) ? J[(k[0] === 'L' ? 'R' : 'L') + k.slice(1)] : i]));
/** Places as a scene is drawn: metres from the hips of `by`, x along the mat toward that player's head, y up, z to the side: [joint, x, y, z, pull]. */
const laid = (f, list, by) => { const h = joint(f, WHO[by], J.LHip).map((v, n) => (v + joint(f, WHO[by], J.RHip)[n]) / 2), n = joint(f, WHO[by], J.Neck), l = Math.hypot(n[0] - h[0], n[2] - h[2]) || 1, c = (n[0] - h[0]) / l, s = (n[2] - h[2]) / l; return list.map(([j, x, y, z, w = .4]) => [j, [h[0] + x * c - z * s, y, h[2] + x * s + z * c], w]); };
const made = new Map();
export const forget = () => made.clear();
export function pose(graph, name, list = MORE) {
  if (typeof name !== 'string') return graph.nodes[name].frame; if (made.has(name)) return made.get(name); const r = list[name]; if (!r) throw new Error('No pose ' + name);
  let f = r.scene ? solve(scene(r.scene), { folded: true }, { steps: 1200, hold: .05, loose: .4 }) : pose(graph, r.from, list); if (r.mirror) f = mirrored(f); if (r.swap) f = swapped(f); const c = compass(f);
  for (const s of r.stages) {
    if (s.round) f = round(f, s.round);
    for (const p of ['T', 'G']) if (s[p] || s.both) f = piece(f, p, c, s[p] || s.both);
    f = solve(f, { folded: true, put: [...(s.put || []).map(e => [e[0], spot(f, e), e[5] || .3]), ...(s.room || []), ...laid(f, s.lay || [], s.by || 'G')], near: s.near, apart: s.apart, beside: s.beside }, { steps: s.steps || 900, hold: s.hold ?? .02, loose: s.loose ?? .2 });
  }
  if (r.flipped) f = mirrored(f); // drawn on one side, kept on the other: the gi grips count on it
  made.set(name, f); return f;
}
export const truth = f => { const t = inspect(f, {}); return { bump: t.bump, where: t.where, bone: t.bone, floor: t.floor }; };
/* ---------- movements ---------- */
/** The recorded positions plus ours, found by name. */
export function shelf(graph, list) { const nodes = [...graph.nodes]; for (const k of Object.keys(list)) nodes[k] = { frame: pose(graph, k, list), id: k }; return { nodes, edges: graph.edges }; }
/** Written keys to keys that stand.js knows: recorded transitions frame by frame, gi films as they are. */
const V = [{}, { mirror: true }, { swap: true }, { mirror: true, swap: true }];
export const far = (a, b) => { const g = applyTransform(alignTo(a, b), a); let d = 0; for (let i = 0; i < 46; i++) d += Math.hypot(g[i * 3] - b[i * 3], g[i * 3 + 1] - b[i * 3 + 1], g[i * 3 + 2] - b[i * 3 + 2]); return d / 46; };
/** The same position can be recorded mirrored or with the players the other way round: which way fits best? */
export const best = (f, to, flip) => V.filter(v => flip == null || !!v.swap === flip).map(v => [far(variant(f, v), to), v]).sort((a, b) => a[0] - b[0])[0];
export function spelled(s, m, gi) {
  let now = s.nodes[m.start].frame; if (m.as) now = variant(now, m.as);
  return { ...m, keys: m.keys.flatMap(k => {
    if (k.all != null) { const e = s.edges[k.all].frames, back = k.back, list = back ? [...e].reverse() : e, [, v] = best(list[0], now); now = variant(list[list.length - 1], v); return list.map((x, i) => ({ raw: () => variant(x, v), chain: k.all, n: i ? 1 : 2 })).filter((x, i) => i && (!k.is.length || k.is.includes(i))).map((x, i) => (i || !k.n ? x : { ...x, n: k.n })); }
    if (k.gi != null) { const w = gi.film(k.gi).frames, m = w.length - 1, f = k.cut ? w.slice(Math.round(k.cut[0] * m), Math.round(k.cut[1] * m) + 1) : w; now = f[f.length - 1]; return f.slice(1, -1).map((x, i) => ({ raw: () => x, chain: "gi", n: i ? 1 : k.n || 3 })); }
    if (k.land != null || k.pose != null) { const f = s.nodes[k.land ?? k.pose].frame, v = k.mirror || k.swap || k.v ? k.v || { mirror: k.mirror, swap: k.swap } : best(f, now, k.flip)[1]; now = variant(f, v); return [k.land != null ? { ...k, ...v } : { ...k, v }]; }
    return [k];
  }) };
}
