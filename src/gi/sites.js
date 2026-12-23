// Where the kimono can be gripped. Each site is worked out from the pose, so it moves with the body.
//   G = the guard player (GrappleMap's player 1), T = the passer or top player (player 0).
// Left and right always mean the left and right of the person WEARING the gi.
import { J, PLAYER } from '../data/grapplemap.js';
import { add, cross, mix, mul, norm, sub } from '../data/anatomy.js';

export const WHO = { T: 0, G: 1 };
export const joint = (f, p, j) => { const i = p * PLAYER + j * 3; return [f[i], f[i + 1], f[i + 2]]; };

/** Directions of one body: left, up and front at the chest and at the hips. */
export function axes(f, p) {
  const q = j => joint(f, p, j), chestLeft = norm(sub(q(J.LShoulder), q(J.RShoulder))), hipLeft = norm(sub(q(J.LHip), q(J.RHip)));
  const pelvis = mix(q(J.LHip), q(J.RHip), 0.5), chestUp = norm(sub(q(J.Neck), q(J.Core))), hipUp = norm(sub(q(J.Core), pelvis));
  return { chestLeft, hipLeft, chestUp, hipUp, chestFront: norm(cross(chestLeft, chestUp)), hipFront: norm(cross(hipLeft, hipUp)), pelvis };
}

// name -> { label, reach, at(f, p, axes) => [point, weights] }. `reach` is how far the centre of a
// closed fist sits from the point; weights say which joints carry the site when it is pulled.
const S = {}, both = (key, label, make) => { for (const s of ['L', 'R']) S[key + s] = { ...make(s, s === 'L' ? 1 : -1), label: `${s === 'L' ? 'left' : 'right'} ${label}` }; };
const limb = (a, b, t) => s => (f, p) => [mix(joint(f, p, J[s + a]), joint(f, p, J[s + b]), t), [[J[s + a], 1 - t], [J[s + b], t]]];
both('sleeve', 'sleeve cuff', s => ({ reach: 0.062, at: limb('Elbow', 'Wrist', 0.8)(s) }));
both('elbow', 'sleeve at the elbow', s => ({ reach: 0.075, at: limb('Shoulder', 'Elbow', 0.92)(s) }));
both('knee', 'trouser leg at the knee', s => ({ reach: 0.095, at: limb('Knee', 'Ankle', 0.1)(s) }));
both('cuff', 'trouser cuff', s => ({ reach: 0.075, at: limb('Knee', 'Ankle', 0.84)(s) }));
both('lapel', 'lapel at the chest', (s, k) => ({ reach: 0.035, at: (f, p, a) => [add(add(mix(joint(f, p, J.Core), joint(f, p, J.Neck), 0.5), mul(a.chestFront, 0.125)), mul(a.chestLeft, 0.05 * k)), [[J.Core, 0.4], [J.Neck, 0.6]]] }));
both('collar', 'collar beside the neck', (s, k) => ({ reach: 0.035, at: (f, p, a) => [add(add(add(joint(f, p, J.Neck), mul(a.chestLeft, 0.078 * k)), mul(a.chestFront, 0.035)), mul(a.chestUp, -0.005)), [[J.Neck, 1]]] }));
both('belt', 'side of the belt', (s, k) => ({ reach: 0.04, at: (f, p, a) => [add(add(a.pelvis, mul(a.hipUp, 0.1)), mul(a.hipLeft, 0.155 * k)), [[J.LHip, 0.35], [J.RHip, 0.35], [J.Core, 0.3]]] }));
S.nape = { label: 'collar behind the neck', reach: 0.035, at: (f, p, a) => [add(joint(f, p, J.Neck), mul(a.chestFront, -0.085)), [[J.Neck, 1]]] };
S.beltback = { label: 'back of the belt', reach: 0.04, at: (f, p, a) => [add(add(a.pelvis, mul(a.hipUp, 0.1)), mul(a.hipFront, -0.12)), [[J.LHip, 0.35], [J.RHip, 0.35], [J.Core, 0.3]]] };
// Body, not cloth: places a foot or hand can press or hook.
both('biceps', 'biceps', s => ({ reach: 0.075, body: true, at: limb('Shoulder', 'Elbow', 0.72)(s) }));
both('hip', 'hip', (s, k) => ({ reach: 0.03, body: true, at: (f, p, a) => [add(add(mix(a.pelvis, joint(f, p, J[s + 'Hip']), 0.9), mul(a.hipFront, 0.095)), mul(a.hipUp, 0.04)), [[J[s + 'Hip'], 1]]] }));
both('ankle', 'ankle', s => ({ reach: 0.065, body: true, at: (f, p) => [joint(f, p, J[s + 'Ankle']), [[J[s + 'Ankle'], 1]]] }));
export const SITES = S;
export const site = (f, p, name, a = axes(f, p)) => S[name].at(f, p, a);

/** A grip is written "G.L>T.sleeveR": the guard player's left hand holds the passer's right sleeve. */
export function readGrip(text) {
  const m = /^([TG])\.([LR])>([TG])\.(\w+)$/.exec(text); if (!m || !(S[m[4]] || m[4].startsWith('tail'))) throw new Error('Bad grip: ' + text);
  return { text, p: WHO[m[1]], hand: m[2], on: WHO[m[3]], site: m[4] };
}
/** Plain words for a grip, seen by player `me`. */
export function sayGrip(g, me) {
  const mine = g.p === me, own = g.on === g.p, hand = g.hand === 'L' ? 'left' : 'right', what = g.site.startsWith('tail') ? 'loose lapel tail' : S[g.site].label;
  return `${mine ? 'Your' : 'Their'} ${hand} hand holds ${own ? (mine ? 'your own' : 'their own') : mine ? 'their' : 'your'} ${what}`;
}
