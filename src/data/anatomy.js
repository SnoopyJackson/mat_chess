// Small geometric questions asked of a frame: who faces whom, whose hands are where.
import { J, PLAYER } from './grapplemap.js';

export const at = (f, p, j) => { const i = p * PLAYER + j * 3; return [f[i], f[i + 1], f[i + 2]]; };
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const norm = a => mul(a, 1 / (len(a) || 1));
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const dist = (a, b) => len(sub(a, b));

/** Direction the chest points. */
export function chest(f, p) {
  const left = sub(at(f, p, J.LShoulder), at(f, p, J.RShoulder));
  return norm(cross(left, sub(at(f, p, J.Neck), at(f, p, J.Core))));
}

/** Distance from a point to the segment a-b. */
export function toSegment(q, a, b) {
  const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), d) / (dot(d, d) || 1)));
  return dist(q, add(a, mul(d, t)));
}

/** How far player p is behind the other one: 1 = chest glued to their back. */
export function behind(f, p) {
  const me = mix(at(f, p, J.Core), at(f, p, J.Neck), 0.5), them = mix(at(f, 1 - p, J.Core), at(f, 1 - p, J.Neck), 0.5);
  const v = sub(me, them), d = len(v);
  if (d > 0.75) return 0;
  const onBack = -dot(norm(v), chest(f, 1 - p)), facing = -dot(norm(v), chest(f, p));
  return onBack > 0.45 && facing > 0.2 ? Math.min(1, (onBack + facing) / 1.6) : 0;
}

/** Is player p following the other from further back: facing them, while they face away? The crab ride at arm's length. */
export function trails(f, p) {
  const me = mix(at(f, p, J.Core), at(f, p, J.Neck), 0.5), them = mix(at(f, 1 - p, J.Core), at(f, 1 - p, J.Neck), 0.5), v = sub(them, me);
  return len(v) > 0.75 && dot(norm(v), chest(f, p)) > 0.6 && dot(norm(v), chest(f, 1 - p)) > -0.3;
}

const nearest = (f, p, joints, target) => Math.min(...joints.map(j => dist(at(f, p, j), target)));
const HANDS = [J.LWrist, J.RWrist, J.LHand, J.RHand];

// Each reach answers: how close is player p to having this kind of hold on the other player?
export const REACH = {
  armsOnNeck(f, p) { // the closest wrist or elbow crook to the opponent's neck
    const n = at(f, 1 - p, J.Neck), arm = (s, e, w) => toSegment(n, at(f, p, e), at(f, p, w));
    return Math.min(arm(J.LShoulder, J.LElbow, J.LWrist), arm(J.RShoulder, J.RElbow, J.RWrist));
  },
  legsOnNeck(f, p) { // both legs have to be near for a triangle
    const n = at(f, 1 - p, J.Neck);
    return (toSegment(n, at(f, p, J.LKnee), at(f, p, J.LAnkle)) + toSegment(n, at(f, p, J.RKnee), at(f, p, J.RAnkle))) / 2;
  },
  handsOnArm(f, p) {
    return Math.min(...[J.LWrist, J.RWrist].map(w => { const t = at(f, 1 - p, w); return (nearest(f, p, [J.LWrist, J.LHand], t) + nearest(f, p, [J.RWrist, J.RHand], t)) / 2; }));
  },
  hipsOnElbow(f, p) {
    const h = mix(at(f, p, J.LHip), at(f, p, J.RHip), 0.5);
    return nearest(f, 1 - p, [J.LElbow, J.RElbow], h);
  },
  legsOnShoulder(f, p) {
    return Math.min(...[J.LShoulder, J.RShoulder].map(s => { const t = at(f, 1 - p, s); return Math.min(toSegment(t, at(f, p, J.LKnee), at(f, p, J.LAnkle)), toSegment(t, at(f, p, J.RKnee), at(f, p, J.RAnkle))); }));
  },
  handsOnFoot(f, p) {
    return Math.min(...[J.LToe, J.RToe, J.LHeel, J.RHeel, J.LAnkle, J.RAnkle].map(j => nearest(f, p, HANDS, at(f, 1 - p, j))));
  },
  hipsOnKnee(f, p) {
    const h = mix(at(f, p, J.LHip), at(f, p, J.RHip), 0.5);
    return nearest(f, 1 - p, [J.LKnee, J.RKnee], h);
  },
  legsOnLeg(f, p) {
    return Math.min(...[J.LKnee, J.RKnee].map(k => { const t = at(f, 1 - p, k); return (toSegment(t, at(f, p, J.LKnee), at(f, p, J.LAnkle)) + toSegment(t, at(f, p, J.RKnee), at(f, p, J.RAnkle))) / 2; }));
  },
};

/** Total distance (metres) player p's main joints travel over a sequence: the real cost of a move. */
export function effort(frames, p) {
  const joints = [J.LAnkle, J.RAnkle, J.LKnee, J.RKnee, J.LHip, J.RHip, J.LShoulder, J.RShoulder, J.LWrist, J.RWrist, J.Head];
  let s = 0;
  for (let i = 1; i < frames.length; i++) for (const j of joints) s += dist(at(frames[i], p, j), at(frames[i - 1], p, j));
  return s / joints.length;
}
