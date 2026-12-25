// The path of a pulled-out lapel. It leaves the front of the jacket on side `side` and passes these points.
import { J } from '../data/grapplemap.js';
import { add, mix, mul, norm, sub, cross, dot } from '../data/anatomy.js';
import { WHO, axes, joint, readGrip } from './sites.js';

/** `turned`: the two players have changed bodies, as they do in a match. */
export function wrapOf(kind, grips, turned = false) {
  if (!kind) return null;
  const holder = grips.map(g => (typeof g === 'string' ? readGrip(g) : g)).find(g => g.site.startsWith('tail'));
  const on = turned ? WHO.G : WHO.T, side = 'R', out = -1, me = 1 - on;
  return { on, side, kind, points(f) {
    const T = j => joint(f, on, J[j]), G = j => joint(f, me, J[j]), hip = T(side + 'Hip'), knee = T(side + 'Knee'), ankle = T(side + 'Ankle'), A = axes(f, on);
    const leg = norm(sub(ankle, hip)), front = norm(sub(A.hipFront, mul(leg, dot(A.hipFront, leg)))), outward = mul(norm(sub(A.hipLeft, mul(leg, dot(A.hipLeft, leg)))), out), inside = mul(outward, -1);
    const thigh = mix(hip, knee, 0.55), low = mix(knee, ankle, 0.22), hand = holder ? joint(f, holder.p, J[holder.hand + 'Hand']) : null;
    const r = (c, a, b, d) => add(c, mul(norm(add(mul(front, a), mul(outward, b))), d));
    const s = kind === 'squid' ? 'R' : 'L'; // the shin inside the loop: worm guard the left one, which hooks from outside, squid guard the right one, with its foot on the hip
    const pts = kind === 'worm' || kind === 'squid'
      ? (() => {
        const c = mix(G(s + 'Knee'), G(s + 'Ankle'), 0.55), d = norm(sub(G(s + 'Ankle'), G(s + 'Knee'))), flat = v => norm(sub(v, mul(d, dot(v, d)))), belt = add(A.pelvis, mul(A.hipUp, 0.1));
        const away = flat(sub(c, mix(hip, knee, 0.8))), over = flat(sub(belt, c)), at = (a, b) => add(c, mul(norm(add(mul(away, a), mul(over, b))), 0.1));
        return [r(mix(hip, knee, 0.3), 1, 0.6, 0.14), at(0.5, 1), at(1, 0.1), at(0.8, -1), r(low, -0.6, 0.8, 0.115), r(low, -0.9, -0.5, 0.105)];
      })()
      : [r(thigh, 0.7, 0.8, 0.12), r(mix(thigh, low, 0.6), -0.2, 1, 0.115), r(low, -1, 0.3, 0.11), r(low, -0.5, -1, 0.1)];
    if (hand) { const last = pts[pts.length - 1], d = norm(sub(hand, last)); pts.push(mix(last, hand, 0.6), hand, add(add(hand, mul(d, 0.05)), [0, -0.06, 0])); }
    return pts;
  } };
}
