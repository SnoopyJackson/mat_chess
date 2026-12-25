// Throws GrappleMap does not have. Two kinds: a real throw whose legs do something else (harai goshi, tai otoshi), and
// throws in which both bodies turn over (tomoe nage, sumi gaeshi), worked out as two tumbling bodies.
//   T = player 0 throws, G = player 1 is thrown. make(graph) -> { name: { from, to, frames } }, still to be cleaned by gi-films.js run().
import { FRAME, J, PLAYER, applyTransform } from '../src/data/grapplemap.js';
import { alignTo, solve } from '../src/gi/pose.js';
import { pair } from './compose.js';

const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), len = a => Math.hypot(...a), unit = a => a.map(v => v / len(a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], RAD = Math.PI / 180;
const at = (b, j) => [b[j * 3], b[j * 3 + 1], b[j * 3 + 2]], mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
/** A body as it is seen from its own hips: x to its left, y along the spine, z to its front. Also where it stood and how it leaned. */
export function shape(b) {
  const hip = mid(at(b, J.LHip), at(b, J.RHip)), up = sub(at(b, J.Neck), hip), X = unit(sub(at(b, J.LHip), at(b, J.RHip))), k = dot(up, X), Y = unit(up.map((v, i) => v - X[i] * k)), Z = cross(X, Y), own = [];
  for (let j = 0; j < 23; j++) { const d = sub(at(b, j), hip); own.push([dot(d, X), dot(d, Y), dot(d, Z)]); }
  return { own, hip, yaw: Math.atan2(-X[2], X[0]) / RAD, pitch: Math.atan2(-Z[1], Y[1]) / RAD };
}
/** Puts a shape back: `yaw` where it faces (degrees, 0 = +z), `pitch` how far it has turned over forward, `side` lean to its left. */
export function set({ own }, { yaw = 0, pitch = 0, hip }) {
  const F = [Math.sin(yaw * RAD), 0, Math.cos(yaw * RAD)], X = [F[2], 0, -F[0]], c = Math.cos(pitch * RAD), s = Math.sin(pitch * RAD), Y = [F[0] * s, c, F[2] * s], Z = [F[0] * c, -s, F[2] * c], o = new Float32Array(PLAYER);
  own.forEach((p, j) => { for (let k = 0; k < 3; k++) o[j * 3 + k] = hip[k] + X[k] * p[0] + Y[k] * p[1] + Z[k] * p[2]; }); return o;
}
export const mixed = (a, b, t) => ({ own: a.own.map((p, j) => p.map((v, k) => v + (b.own[j][k] - v) * t)) });
const bent = (s, change) => ({ own: s.own.map((p, j) => { const n = Object.keys(J).find(k => J[k] === j && change[k]); return n ? change[n] : p; }) });
const near0 = a => ((a + 540) % 360) - 180, turn = (a, b, base, t) => lerp(near0(a - base), near0(b - base), t);
const lerp = (a, b, t) => a + (b - a) * t;

/** keys: [time, { shape, pitch, hip }, { shape, pitch, hip }, facts]. The frames in between, each one repaired. */
export function tumble(keys, n, yaws) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * keys[keys.length - 1][0]; let k = 0; while (k < keys.length - 2 && keys[k + 1][0] < t) k++; const [t0, ...A] = keys[k], [t1, ...B] = keys[k + 1], u = Math.min(1, (t - t0) / (t1 - t0));
    const f = pair(...[0, 1].map(p => set(mixed(A[p].shape, B[p].shape, u), { yaw: yaws[p] + turn(A[p].yaw ?? yaws[p], B[p].yaw ?? yaws[p], yaws[p], u), pitch: lerp(A[p].pitch, B[p].pitch, u), hip: A[p].hip.map((v, q) => lerp(v, B[p].hip[q], u)) })));
    out.push(solve(f, { folded: true, ...(u < 0.5 ? A[2] : B[2]) }, { steps: 500, hold: 0.05, loose: 0.3 }));
  }
  return out;
}
const middle = list => { let lo = [9, 9], hi = [-9, -9]; for (const f of list) for (let i = 0; i < FRAME; i += 3) for (const k of [0, 1]) { lo[k] = Math.min(lo[k], f[i + k * 2]); hi[k] = Math.max(hi[k], f[i + k * 2]); } const m = [0, 1].map(k => (lo[k] + hi[k]) / 2); return list.map(f => f.map((v, i) => v - (i % 3 === 0 ? m[0] : i % 3 === 2 ? m[1] : 0))); };

export function make(graph) {
  const { nodes, edges } = graph, hip = edges.find(e => e.title === 'hip throw' && nodes[e.from].id === 90), led = facts => hip.frames.map((f, i) => (facts[i] ? solve(f, { folded: true, put: facts[i] }, { steps: 900, hold: 0.04, loose: 0.3 }) : f)), out = {};
  // The hip throw, but the outside leg swings back across the thighs and lifts them off.
  out['harai goshi'] = { from: 90, to: hip.to, frames: led({
    2: [['T.RKnee', [.55, .5, .35], .3], ['T.RAnkle', [.6, .2, .6], .3]],
    3: [['T.RKnee', [.62, .55, .5], .4], ['T.RAnkle', [.62, .5, .92], .4], ['T.LAnkle', [.18, .09, .3], .3], ['G.RKnee', [.42, .78, .72], .3], ['G.RAnkle', [.3, .55, 1.08], .3]],
    4: [['T.RKnee', [.74, .7, .42], .4], ['T.RAnkle', [.86, .8, .83], .4], ['T.LAnkle', [.24, .09, .28], .3], ['G.RKnee', [.8, .85, .62], .3], ['G.RAnkle', [1, 1.05, .95], .3]] }) };
  // Here the hips stay out of it: the leg is stretched across low and they fall over the shin.
  out['tai otoshi'] = { from: 90, to: hip.to, frames: led({
    2: [['T.RKnee', [.5, .4, .55], .4], ['T.RAnkle', [.62, .09, .78], .4], ['T.LAnkle', [.02, .09, .25], .3]],
    3: [['T.RKnee', [.55, .38, .52], .4], ['T.RAnkle', [.66, .09, .8], .4], ['T.LAnkle', [.06, .09, .22], .3], ['T.LKnee', [.12, .42, .06], .3], ['G.RKnee', [.42, .58, .8], .2], ['G.RAnkle', [.4, .3, 1.06], .3]],
    4: [['T.RKnee', [.62, .36, .42], .4], ['T.RAnkle', [.7, .09, .76], .4], ['T.LAnkle', [.14, .09, .2], .3], ['G.RKnee', [.88, .72, .6], .2], ['G.RAnkle', [1, .75, .98], .2]] }) };

  const start = nodes[90].frame, mount = nodes[150].frame, S = [0, 1].map(p => shape(start.slice(p * PLAYER, (p + 1) * PLAYER))), M = [0, 1].map(p => shape(mount.slice(p * PLAYER, (p + 1) * PLAYER)));
  const here = p => [S[p].hip[0] - .1, S[p].hip[1], S[p].hip[2]];
  const leg = (s, x, k, a) => ({ [s + 'Knee']: k, [s + 'Ankle']: a, [s + 'Heel']: [a[0], a[1] - .02, a[2] - .08], [s + 'Toe']: [a[0], a[1] + .16, a[2]] });
  const lying = up => bent(M[1], { ...leg('R', -1, up[0], up[1]), ...leg('L', 1, [.2, .1, .42], [.24, -.3, .5]), LHand: [.25, .5, .5], RHand: [-.25, .5, .5], LWrist: [.25, .48, .42], RWrist: [-.25, .48, .42], LElbow: [.3, .35, .22], RElbow: [-.3, .35, .22] });
  const tucked = bent(M[1], { ...leg('R', -1, [-.16, .22, .36], [-.14, -.12, .55]), ...leg('L', 1, [.16, .22, .36], [.14, -.12, .55]), Head: [0, .74, .1] }), flying = mixed(S[1], M[1], 0.35);
  const over = (kick, reach, near, foot) => middle(tumble([
    [0, { shape: S[0], ...S[0], hip: here(0) }, { shape: S[1], ...S[1], hip: here(1) }, {}],
    [1, { shape: lying([[-.13, .12, .38], [-.12, -.02, .56]]), pitch: -25, hip: [0, .34, .3] }, { shape: S[1], pitch: 50, hip: [0, .92, .82] }, {}],
    [2, { shape: lying(kick[0]), pitch: -75, hip: [0, .16, .42] }, { shape: S[1], pitch: 80, hip: [0, .92, .5 - near] }, foot],
    [3, { shape: lying(kick[1]), pitch: -92, hip: [0, .16, .4] }, { shape: flying, pitch: 125, hip: [0, reach, .1 - near] }, foot],
    [4, { shape: lying(kick[1]), pitch: -105, hip: [0, .2, .36] }, { shape: flying, pitch: 180, hip: [0, reach - .05, -.42 - near] }, {}],
    [5, { shape: tucked, pitch: -135, hip: [0, .42, .16] }, { shape: M[1], pitch: 235, hip: [0, .52, -1.12] }, {}],
    [6, { shape: tucked, pitch: -205, hip: [0, .74, -.45] }, { shape: M[1], pitch: 268, hip: [0, .12, -1.42] }, {}],
    [7, { shape: M[0], pitch: -285, hip: [0, .55, -1.12] }, { shape: M[1], pitch: 270, hip: [0, .12, -1.42] }, {}],
  ], 19, [0, 180]));
  out['tomoe nage'] = { from: 90, to: 150, frames: over([[[-.12, .1, .4], [-.1, .1, .78]], [[-.1, .02, .43], [-.06, .06, .85]]], 1.12, 0, { feet: ['T.R>G.hipL'] }) };
  out['sumi gaeshi'] = { from: 90, to: 150, frames: over([[[-.14, .1, .4], [-.1, -.15, .72]], [[-.14, .08, .42], [-.1, .02, .8]]], .98, .05, { near: [['T.RAnkle', 'G.LKnee', .2]] }) };
  for (const r of Object.values(out)) { const a = nodes[r.from].frame, b = nodes[r.to].frame, l = r.frames, t = alignTo(l[0], a); r.frames = l.map(f => applyTransform(t, f)); r.frames[0] = a; r.frames[l.length - 1] = applyTransform(alignTo(b, r.frames[l.length - 1]), b); r.frames = middle(r.frames); }
  return out;
}
