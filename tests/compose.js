// Builds a starting pose for a position GrappleMap has nothing close to: one body from one position, the other body
// from another, each turned and moved as one piece, after which the pose solver joins them up.
import { FRAME, J, PLAYER } from '../src/data/grapplemap.js';
import { solve } from '../src/gi/pose.js';

/** One body out of a frame: turned so that its hips-to-neck line points to `head` (degrees, 0 = +x, 90 = +z) with the middle of its hips at x, z, and raised by y. Somebody sitting or standing up is turned by where the hips face instead (`face`). */
export function body(frame, p, { head = 0, face = null, x = 0, z = 0, y = 0, mirror = false } = {}) {
  let o = Float32Array.from(frame.subarray(p * PLAYER, (p + 1) * PLAYER)); if (mirror) { const q = new Float32Array(PLAYER); for (let j = 0; j < 23; j++) { const t = (j < 20 ? j ^ 1 : j) * 3; q[t] = -o[j * 3]; q[t + 1] = o[j * 3 + 1]; q[t + 2] = o[j * 3 + 2]; } o = q; }
  const m = k => (o[J.LHip * 3 + k] + o[J.RHip * 3 + k]) / 2, mx = m(0), mz = m(2), now = Math.atan2(o[J.Neck * 3 + 2] - mz, o[J.Neck * 3] - mx), h = o[J.LHip * 3 + 2] - o[J.RHip * 3 + 2], w0 = o[J.LHip * 3] - o[J.RHip * 3], a = (face == null ? head * Math.PI / 180 - now : face * Math.PI / 180 - Math.atan2(w0, -h)), c = Math.cos(a), s = Math.sin(a);
  for (let j = 0; j < 23; j++) { const u = o[j * 3] - mx, w = o[j * 3 + 2] - mz; o[j * 3] = x + c * u - s * w; o[j * 3 + 1] += y; o[j * 3 + 2] = z + s * u + c * w; }
  return o;
}
/** Two bodies as one frame: a = player 0 (T), b = player 1 (G). */
export function pair(a, b) { const f = new Float32Array(FRAME); f.set(a, 0); f.set(b, PLAYER); return f; }
/** stages: facts for the solver, one after another, so that a limb can be led round before it closes. */
export const settle = (f, stages) => stages.reduce((g, s) => solve(g, { folded: true, ...s, put: typeof s.put === 'function' ? s.put(g) : s.put }, { steps: s.steps || 900, hold: s.hold ?? 0.02, loose: s.loose || 0 }), f);
