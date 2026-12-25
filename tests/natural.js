// How natural does a movement look? Measured against the original recordings: what they never do, ours should not do either.
import { J, FRAME } from '../src/data/grapplemap.js';

const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = v => Math.hypot(...v), DEG = 57.3;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = len(v) || 1; return v.map(x => x / l); };
const MAIN = ['Head', 'Core', 'LHip', 'RHip', 'LKnee', 'RKnee', 'LAnkle', 'RAnkle', 'LShoulder', 'RShoulder', 'LElbow', 'RElbow', 'LHand', 'RHand'];
/**
 * One pose of one person, in degrees. knee: how far a bent knee points away from where the foot points. neck: how far the head
 * is bent from the line of the back. twist: chest turned against the hips. split: angle between the thighs.
 */
export function posture(f, p) {
  const at = j => { const o = (p * 23 + J[j]) * 3; return [f[o], f[o + 1], f[o + 2]]; }, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * DEG;
  let knee = 0, elbow = 0; const hips = sub(at('RHip'), at('LHip')), chest = sub(at('RShoulder'), at('LShoulder')), mid = (a, b) => at(a).map((v, i) => (v + at(b)[i]) / 2), pelvis = mid('LHip', 'RHip'), breast = mid('LShoulder', 'RShoulder'), spine = sub(breast, pelvis);
  for (const s of ['L', 'R']) {
    const thigh = sub(at(s + 'Knee'), at(s + 'Hip')), shin = sub(at(s + 'Ankle'), at(s + 'Knee')), bend = ang(thigh, shin), foot = sub(at(s + 'Toe'), at(s + 'Heel'));
    if (bend > 45) { const out = unit(sub(unit(thigh), unit(shin))), axis = unit(sub(at(s + 'Ankle'), at(s + 'Hip'))), flat = sub(foot, axis.map(v => v * dot(foot, axis))); if (len(flat) > 0.6 * len(foot)) knee = Math.max(knee, ang(out, flat)); }
    elbow = Math.max(elbow, ang(sub(at(s + 'Elbow'), at(s + 'Shoulder')), sub(at(s + 'Wrist'), at(s + 'Elbow'))));
  }
  const turn = v => sub(v, unit(spine).map(x => x * dot(v, unit(spine))));
  return { knee, elbow, neck: ang(spine, sub(at('Head'), breast)), twist: ang(turn(hips), turn(chest)), split: ang(sub(at('LKnee'), at('LHip')), sub(at('RKnee'), at('RHip'))) };
}
/** A whole movement. jump: longest step of a joint in cm. jerk: sharpest change of pace in cm. detour: how much further the joints travel than they have to, in cm. slip: cm a foot slides while it carries a standing body. */
export function natural(frames) {
  const n = frames.length - 1, at = (i, p, j) => { const o = (p * 23 + J[j]) * 3, f = frames[i]; return [f[o], f[o + 1], f[o + 2]]; }, out = { knee: 0, elbow: 0, neck: 0, twist: 0, split: 0, jump: 0, jerk: 0, detour: 0, slip: 0, n };
  for (let i = 1; i < n; i++) for (const p of [0, 1]) { const a = posture(frames[0], p), b = posture(frames[n], p), x = posture(frames[i], p); for (const k in x) out[k] = Math.max(out[k], x[k] - Math.max(a[k], b[k])); }
  for (const p of [0, 1]) for (const j of MAIN) {
    let way = 0, back = 0; for (let i = 0; i < n; i++) { const v = sub(at(i + 1, p, j), at(i, p, j)), l = len(v); way += l; if (l * 100 > out.jump) { out.jump = l * 100; out.where = 'TG'[p] + '.' + j; out.when = i; } if (i) { const u = sub(at(i, p, j), at(i - 1, p, j)); out.jerk = Math.max(out.jerk, len(sub(v, u)) * 100); if (dot(u, v) < 0 && l > 0.03 && len(u) > 0.03) back++; } }
    const more = (way - len(sub(at(n, p, j), at(0, p, j)))) * 100; if (more > out.detour) { out.detour = more; out.who = 'TG'[p] + '.' + j; } out.turns = Math.max(out.turns || 0, back);
  }
  for (const k in out) if (typeof out[k] === 'number') out[k] = Math.round(out[k]);
  return out;
}
export const LIMITS = ['knee', 'elbow', 'neck', 'twist', 'split', 'jump', 'jerk', 'detour', 'turns'];
