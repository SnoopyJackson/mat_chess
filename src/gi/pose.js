// Builds poses that hold together. You give it a starting pose and a list of facts ("this fist is on
// that sleeve", "this foot is on that hip"); it moves the joints until the facts are true while bones
// keep their length, bodies stay solid and nobody sinks into the mat.
import { FRAME, J, PLAYER } from '../data/grapplemap.js';
import { SITES, WHO, axes, joint, readGrip, site } from './sites.js';

// GrappleMap's own skeleton, in metres.
const BONES = [], bone = (a, b, d) => { for (const s of ['L', 'R']) BONES.push([J[s + a] ?? J[a], J[s + b] ?? J[b], d]); };
bone('Toe', 'Heel', .23); bone('Toe', 'Ankle', .18); bone('Heel', 'Ankle', .09); bone('Ankle', 'Knee', .43); bone('Knee', 'Hip', .43); bone('Hip', 'Core', .27);
bone('Shoulder', 'Core', .37); bone('Shoulder', 'Neck', .175); bone('Shoulder', 'Elbow', .29); bone('Elbow', 'Wrist', .26); bone('Wrist', 'Hand', .08); bone('Hand', 'Fingers', .08);
BONES.push([J.LHip, J.RHip, .23], [J.LShoulder, J.RShoulder, .33], [J.Neck, J.Head, .165]);
export { BONES };
// [a, b, least, most]: how far joints can fold and stretch.
const LIMITS = [[J.Core, J.Neck, .35, .425], [J.Core, J.Head, .43, .59], [J.LShoulder, J.Head, .2, .33], [J.RShoulder, J.Head, .2, .33]];
for (const s of ['L', 'R']) LIMITS.push([J[s + 'Hip'], J[s + 'Ankle'], .24, .857], [J[s + 'Shoulder'], J[s + 'Wrist'], .15, .547], [J[s + 'Hip'], J[s + 'Shoulder'], .44, .6], [J[s + 'Wrist'], J[s + 'Fingers'], .1, .157], [J[s + 'Knee'], J[s + 'Toe'], .3, .6], [J[s + 'Hand'], J[s + 'Elbow'], .27, .34], [J[s + 'Knee'], J[s + 'Shoulder'], .17, 2]);
LIMITS.push([J.LHip, J.RShoulder, .47, .67], [J.RHip, J.LShoulder, .47, .67]);
// Solid parts: [joint, joint, radius]
export const SOLID = [[J.Head, J.Head, .1], [J.Neck, J.Neck, .06], [J.Core, J.Core, .115], [J.LHip, J.RHip, .1], [J.LShoulder, J.RShoulder, .08], [J.Core, J.Neck, .11]];
for (const s of ['L', 'R']) SOLID.push([J[s + 'Hip'], J[s + 'Knee'], .072], [J[s + 'Knee'], J[s + 'Ankle'], .05], [J[s + 'Heel'], J[s + 'Toe'], .035], [J[s + 'Shoulder'], J[s + 'Elbow'], .046], [J[s + 'Elbow'], J[s + 'Wrist'], .036]);
const FLOOR = new Float64Array(23).fill(.05); for (const [j, v] of [[J.LToe, .025], [J.RToe, .025], [J.LHeel, .03], [J.RHeel, .03], [J.LHip, .1], [J.RHip, .1], [J.Core, .1], [J.Head, .1], [J.Neck, .08], [J.LShoulder, .07], [J.RShoulder, .07], [J.LFingers, .02], [J.RFingers, .02], [J.LHand, .025], [J.RHand, .025], [J.LWrist, .03], [J.RWrist, .03]]) FLOOR[j] = v;
const SOFT = 0.86; // flesh and cloth give a little

export const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Closest points of two segments, as parameters along each. */
export function closest(p1, q1, p2, q2) {
  const d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]], d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]], r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]], c01 = v => Math.max(0, Math.min(1, v));
  const a = d1[0] ** 2 + d1[1] ** 2 + d1[2] ** 2, e = d2[0] ** 2 + d2[1] ** 2 + d2[2] ** 2, f = d2[0] * r[0] + d2[1] * r[1] + d2[2] * r[2];
  if (a < 1e-9 && e < 1e-9) return [0, 0]; if (a < 1e-9) return [0, c01(f / e)];
  const c = d1[0] * r[0] + d1[1] * r[1] + d1[2] * r[2]; if (e < 1e-9) return [c01(-c / a), 0];
  const b = d1[0] * d2[0] + d1[1] * d2[1] + d1[2] * d2[2], den = a * e - b * b; let s = den > 1e-9 ? c01((b * f - c * e) / den) : 0.5, t = (b * s + f) / e;
  if (t < 0) { t = 0; s = c01(-c / a); } else if (t > 1) { t = 1; s = c01((b - c) / a); } return [s, t];
}

/**
 * facts:
 *   grips   ["G.L>T.sleeveR", ...]        fists closed on cloth
 *   feet    ["G.R>T.hipL", ...]           sole pressed on a place
 *   near    [["G.LToe", "T.RKnee", .1, at?]]    joint within a distance of a joint
 *   apart   [["G.LKnee", "T.RElbow", .3]] joint at least this far from a joint
 *   put     [["G.Head", [x, y, z], w]]    joint pulled to a place
 *   beside  [["G.LKnee", "T.RElbow", "T.left", -.08]]  at least this far along one of a body's directions
 * hold     how strongly everything else stays where it started (0..1)
 */
export function solve(start, facts, { steps = 900, hold = 0.02, firm = [], loose = 0 } = {}) {
  const x = Float64Array.from(start), from = Float64Array.from(start), id = s => { const [p, j] = s.split('.'); if (J[j] == null) throw new Error('No joint ' + s); return WHO[p] * 23 + J[j]; };
  const P = i => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]], push = (i, v, k) => { x[i * 3] += v[0] * k; x[i * 3 + 1] += v[1] * k; x[i * 3 + 2] += v[2] * k; };
  /** Bring two points to a distance: kind 0 exactly, 1 at least, -1 at most. */
  const link = (i, j, d, kind, k) => { const v = [x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]], l = Math.hypot(...v) || 1e-6; if ((kind === 1 && l >= d) || (kind === -1 && l <= d)) return; const m = (l - d) / l * 0.5 * k; push(i, v, m); push(j, v, -m); };
  const grips = (facts.grips || []).map(readGrip).filter(g => SITES[g.site]), feet = (facts.feet || []).map(readGrip);
  const near = (facts.near || []).map(([a, b, d]) => [id(a), id(b), d]), apart = (facts.apart || []).map(([a, b, d]) => [id(a), id(b), d]), put = (facts.put || []).map(([a, to, w = 0.1]) => [id(a), to, w]);
  const beside = (facts.beside || []).map(([a, b, dir, d]) => { const [p, k] = dir.split('.'); return [id(a), id(b), WHO[p], k, d]; });
  const firmSet = new Set(firm.map(id));
  /** Pull a joint (or pair) onto a site; the cloth is pulled back a little too. */
  const onto = (list, g, d, k, soft = 0.3) => {
    const [s, w] = site(x, g.on, g.site), c = [0, 0, 0]; for (const [i, q] of list) for (let n = 0; n < 3; n++) c[n] += x[i * 3 + n] * q;
    const v = [s[0] - c[0], s[1] - c[1], s[2] - c[2]], l = Math.hypot(...v) || 1e-6, m = (l - d) / l * k; for (const [i] of list) push(i, v, m * (1 - soft)); for (const [j, q] of w) push(g.on * 23 + j, v, -m * soft * q);
  };
  const same = new Set(); for (const g of [...grips, ...feet]) same.add(`${g.p}${g.hand}`);
  for (let step = 0; step < steps; step++) {
    const u = step / steps, ease = u < 0.75 ? 1 - u / 0.75 : 0;
    for (let i = 0; i < 46; i++) { const k = hold * (firmSet.has(i) ? 6 : 1) * ease; for (let n = 0; n < 3; n++) x[i * 3 + n] += (from[i * 3 + n] - x[i * 3 + n]) * Math.min(1, k); }
    for (const [i, to, w] of put) for (let n = 0; n < 3; n++) x[i * 3 + n] += (to[n] - x[i * 3 + n]) * w * Math.max(ease, 0.0);
    for (const g of grips) { const b = g.p * 23, r = SITES[g.site].reach; onto([[b + J[g.hand + 'Hand'], 1]], g, r, 0.6); onto([[b + J[g.hand + 'Fingers'], 1]], g, r, 0.35); const w = b + J[g.hand + 'Wrist'], [s] = site(x, g.on, g.site), v = [x[w * 3] - s[0], x[w * 3 + 1] - s[1], x[w * 3 + 2] - s[2]], l = Math.hypot(...v) || 1e-6; if (l < r + 0.03) push(w, v, (r + 0.03 - l) / l * 0.4); }
    for (const g of feet) { const b = g.p * 23, r = SITES[g.site].reach, h = g.hand; onto([[b + J[h + 'Toe'], .6], [b + J[h + 'Heel'], .4]], g, r + 0.02, 0.5); const w = b + J[h + 'Ankle'], [s] = site(x, g.on, g.site), v = [x[w * 3] - s[0], x[w * 3 + 1] - s[1], x[w * 3 + 2] - s[2]], l = Math.hypot(...v) || 1e-6; if (l < r + 0.09) push(w, v, (r + 0.09 - l) / l * 0.4); }
    for (const [a, b, d] of near) link(a, b, d, -1, 0.6); for (const [a, b, d] of apart) link(a, b, d, 1, 0.6);
    if (beside.length) { const A = [axes(x, 0), axes(x, 1)]; for (const [a, b, p, k, d] of beside) { const dir = { left: A[p].chestLeft, front: A[p].chestFront, up: A[p].chestUp, hipleft: A[p].hipLeft, hipfront: A[p].hipFront, hipup: A[p].hipUp }[k], s = Math.sign(d) || 1, v = P(a).map((q, n) => q - x[b * 3 + n]), now = (v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]) * s, need = Math.abs(d) - now; if (need > 0) { push(a, dir, need * 0.3 * s); push(b, dir, -need * 0.3 * s); } } }
    if (facts.lasso) lasso(x, push, u);
    if (step % 2 === 0 && u >= loose) for (const pair of PAIRS) collide(x, pair, push, 0.5, grips);
    for (let k = 0; k < 3; k++) for (const p of [0, 23]) { for (const [a, b, d] of BONES) link(p + a, p + b, d, 0, 1); for (const [a, b, lo, hi] of LIMITS) { link(p + a, p + b, lo, 1, 0.7); link(p + a, p + b, hi, -1, 0.7); } for (const s of ['L', 'R']) hinge(x, p, s, push, facts.folded); }
    for (let i = 0; i < 46; i++) if (x[i * 3 + 1] < FLOOR[i % 23]) x[i * 3 + 1] = FLOOR[i % 23];
  }
  return Float32Array.from(x);
}
/** Lasso: the left leg winds round the partner's right arm. Thigh below the forearm, knee outside the
 *  elbow, shin across the front of the biceps, foot tucked inside behind the arm. */
function lasso(x, push, u) {
  const P = i => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]], sh = P(J.RShoulder), el = P(J.RElbow), n = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const A = axes(x, 0), arm = n(el.map((v, k) => v - sh[k])), out = A.chestLeft.map(v => -v), d = out[0] * arm[0] + out[1] * arm[1] + out[2] * arm[2], o = n(out.map((v, k) => v - arm[k] * d));
  let g = [23 + J.LHip].map(P)[0]; const toward = n(g.map((v, k) => v - sh[k])), e = toward[0] * arm[0] + toward[1] * arm[1] + toward[2] * arm[2]; const face = [o[1] * arm[2] - o[2] * arm[1], o[2] * arm[0] - o[0] * arm[2], o[0] * arm[1] - o[1] * arm[0]], sgn = Math.sign(face[0] * A.chestUp[0] + face[1] * A.chestUp[1] + face[2] * A.chestUp[2]) || 1, fr = face.map(v => v * sgn);
  const spot = (t, a, b, c) => sh.map((v, k) => v + (el[k] - v) * t + o[k] * a + fr[k] * b + arm[k] * c), pull = (i, to, w) => { const c = P(i); push(i, to.map((v, k) => v - c[k]), w); };
  const w = u < 0.75 ? 0.25 : 0.05; pull(23 + J.LKnee, spot(1, 0.15, 0.08, 0.05), w); pull(23 + J.LAnkle, spot(0.45, -0.12, 0.06, 0), w); pull(23 + J.LToe, spot(0.25, -0.09, -0.12, 0), w);
}
/** Knees only bend one way: they stay on the toe side of the leg. */
function hinge(x, p, s, push, folded) {
  const h = p + J[s + 'Hip'], k = p + J[s + 'Knee'], a = p + J[s + 'Ankle'], t = p + J[s + 'Toe'], e = p + J[s + 'Heel'], f = [0, 1, 2].map(n => x[t * 3 + n] - x[e * 3 + n]), l = Math.hypot(...f) || 1;
  if (folded && Math.hypot(x[h * 3] - x[a * 3], x[h * 3 + 1] - x[a * 3 + 1], x[h * 3 + 2] - x[a * 3 + 2]) < 0.38) return; // sitting on the heel with the foot stretched: the toes say nothing here
  let d = 0; for (let n = 0; n < 3; n++) d += (x[k * 3 + n] - (x[h * 3 + n] + x[a * 3 + n]) / 2) * f[n] / l;
  if (d < 0.01) { const m = (0.01 - d) / l; push(k, f, m * 0.4); push(h, f, -m * 0.2); push(a, f, -m * 0.2); push(t, f, 0); }
}
// Which solid parts can bump into each other: everything across bodies, and limbs within one.
const PAIRS = [];
SOLID.forEach((a, i) => SOLID.forEach((b, j) => {
  PAIRS.push([a, 0, b, 23, 1]);
  if (i < j) { const touch = [a[0], a[1]].some(q => q === b[0] || q === b[1]), trunk = i < 6 && j < 6, armTrunk = i < 6 && j >= 6 && [J.LShoulder, J.RShoulder].includes(b[0]), legTrunk = i < 6 && j >= 6 && [J.LHip, J.RHip].includes(b[0]) && i !== 0; if (!touch && !trunk && !armTrunk && !legTrunk) for (const p of [0, 23]) PAIRS.push([a, p, b, p, 0.8]); }
}));
function collide(x, [a, pa, b, pb, scale], push, k) {
  const g = i => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]], a0 = pa + a[0], a1 = pa + a[1], b0 = pb + b[0], b1 = pb + b[1], A0 = g(a0), A1 = g(a1), B0 = g(b0), B1 = g(b1);
  const need = (a[2] + b[2]) * SOFT * scale, [s, t] = closest(A0, A1, B0, B1), v = [0, 1, 2].map(n => B0[n] + (B1[n] - B0[n]) * t - A0[n] - (A1[n] - A0[n]) * s), l = Math.hypot(...v);
  if (l >= need) return 0; if (push) { const m = (need - l) / (l || 1e-4) * 0.5 * k; push(a0, v, -m * (1 - s) * (a0 === a1 ? .5 : 1)); push(a1, v, -m * s * (a0 === a1 ? .5 : 1)); if (a0 === a1) push(a0, v, -m * .5); push(b0, v, m * (1 - t)); push(b1, v, m * t); if (b0 === b1) push(b0, v, 0); }
  return need - l;
}
/** How true a pose is: worst bone error, worst grip gap, worst overlap, in millimetres. */
export function inspect(f, facts = {}) {
  let bone = 0, grip = 0, bump = 0, floor = 0, worst = '';
  for (const p of [0, 23]) for (const [a, b, d] of BONES) bone = Math.max(bone, Math.abs(Math.hypot(...[0, 1, 2].map(n => f[(p + a) * 3 + n] - f[(p + b) * 3 + n])) - d));
  for (const t of facts.grips || []) { const g = readGrip(t); if (!SITES[g.site]) continue; const h = joint(f, g.p, J[g.hand + 'Hand']), [s] = site(f, g.on, g.site), e = Math.abs(Math.hypot(h[0] - s[0], h[1] - s[1], h[2] - s[2]) - SITES[g.site].reach); if (e > grip) { grip = e; worst = t; } }
  for (const t of facts.feet || []) { const g = readGrip(t), a = joint(f, g.p, J[g.hand + 'Toe']), b = joint(f, g.p, J[g.hand + 'Heel']), [s] = site(f, g.on, g.site), e = Math.abs(Math.hypot(...[0, 1, 2].map(n => a[n] * .6 + b[n] * .4 - s[n])) - SITES[g.site].reach - .02); if (e > grip) { grip = e; worst = t; } }
  let where = ''; const names = Object.keys(J), nm = (a, p) => 'TG'[p / 23] + '.' + names[a[0]] + '-' + names[a[1]];
  for (const pair of PAIRS) { const d = collide(f, pair); if (d > bump) { bump = d; where = nm(pair[0], pair[1]) + ' / ' + nm(pair[2], pair[3]); } }
  for (let i = 0; i < 46; i++) floor = Math.max(floor, 0.02 - f[i * 3 + 1]);
  const mm = v => Math.round(v * 1000); return { bone: mm(bone), grip: mm(grip), worst, bump: mm(bump), where, floor: mm(floor) };
}
/** Slide and turn a pose on the mat (never tilting it) so that it sits as close as possible to another. */
export function alignTo(f, to) {
  let ax = 0, az = 0, bx = 0, bz = 0, c = 0, s = 0; for (let i = 0; i < FRAME; i += 3) { ax += f[i]; az += f[i + 2]; bx += to[i]; bz += to[i + 2]; } const n = FRAME / 3; ax /= n; az /= n; bx /= n; bz /= n;
  for (let i = 0; i < FRAME; i += 3) { const px = f[i] - ax, pz = f[i + 2] - az, qx = to[i] - bx, qz = to[i + 2] - bz; c += px * qx + pz * qz; s += px * qz - pz * qx; }
  const m = Math.hypot(c, s) || 1; c /= m; s /= m; return { a: c, b: -s, c: s, d: c, x: bx - (c * ax - s * az), z: bz - (s * ax + c * az), swap: 0 };
}
export const swapped = f => { const o = new Float32Array(FRAME); o.set(f.subarray(PLAYER, FRAME), 0); o.set(f.subarray(0, PLAYER), PLAYER); return o; };
/** Left-right mirror image, joints relabelled to match. */
export const mirrored = f => { const o = new Float32Array(FRAME); for (let p = 0; p < 2; p++) for (let j = 0; j < 23; j++) { const s = (p * 23 + j) * 3, t = (p * 23 + (j < 20 ? j ^ 1 : j)) * 3; o[t] = -f[s]; o[t + 1] = f[s + 1]; o[t + 2] = f[s + 2]; } return o; };

/* ---------- moving between two poses ---------- */
const V = { cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
/** Orientation of a body as a quaternion, from its left, up and front. */
function turn(f, p) {
  const A = axes(f, p), l = A.hipLeft, u = V.cross(A.hipFront, l), z = A.hipFront, t = l[0] + u[1] + z[2]; let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(u[2] - z[1]) / s, (z[0] - l[2]) / s, (l[1] - u[0]) / s, s / 4]; }
  else if (l[0] > u[1] && l[0] > z[2]) { const s = Math.sqrt(1 + l[0] - u[1] - z[2]) * 2; q = [s / 4, (u[0] + l[1]) / s, (z[0] + l[2]) / s, (u[2] - z[1]) / s]; }
  else if (u[1] > z[2]) { const s = Math.sqrt(1 + u[1] - l[0] - z[2]) * 2; q = [(u[0] + l[1]) / s, s / 4, (z[1] + u[2]) / s, (z[0] - l[2]) / s]; }
  else { const s = Math.sqrt(1 + z[2] - l[0] - u[1]) * 2; q = [(z[0] + l[2]) / s, (z[1] + u[2]) / s, s / 4, (l[1] - u[0]) / s]; }
  return { q, at: A.pelvis };
}
const rot = (q, v) => { const u = [q[0], q[1], q[2]], c = V.cross(u, v), d = V.cross(u, c); return v.map((k, i) => k + 2 * (q[3] * c[i] + d[i])); }, conj = q => [-q[0], -q[1], -q[2], q[3]];
function slerp(a, b, t) { let d = a.reduce((s, v, i) => s + v * b[i], 0); if (d < 0) { b = b.map(v => -v); d = -d; } const o = Math.acos(Math.min(1, d)), s = Math.sin(o), r = s < 1e-4 ? a.map((v, i) => v + (b[i] - v) * t) : a.map((v, i) => (v * Math.sin((1 - t) * o) + b[i] * Math.sin(t * o)) / s), l = Math.hypot(...r); return r.map(v => v / l); }
const CHAIN = ['L', 'R'].flatMap(s => [['Hip', 'Knee'], ['Knee', 'Ankle'], ['Ankle', 'Heel'], ['Ankle', 'Toe'], ['Shoulder', 'Elbow'], ['Elbow', 'Wrist'], ['Wrist', 'Hand'], ['Hand', 'Fingers']].map(([a, b]) => [J[s + a], J[s + b]]));
/** Turn one bone into another along the shortest arc. */
function arc(a, b, t) {
  const la = Math.hypot(...a), lb = Math.hypot(...b), o = Math.acos(Math.max(-1, Math.min(1, V.dot(a, b) / (la * lb)))), s = Math.sin(o); if (s < 0.02) return lerp(a, b, t);
  const l = la + (lb - la) * t, x = Math.sin((1 - t) * o) / s / la, y = Math.sin(t * o) / s / lb; return a.map((v, i) => (v * x + b[i] * y) * l);
}
/** In-between pose: each body turns as a whole while its limbs change shape. */
export function blend(a, b, t, around = 0) {
  const out = new Float32Array(FRAME), centre = (f, p) => axes(f, p).pelvis; let detour = [0, 0, 0];
  if (around) { // player G walks round T instead of straight through
    const ra = centre(a, 1).map((v, i) => v - centre(a, 0)[i]), rb = centre(b, 1).map((v, i) => v - centre(b, 0)[i]), A0 = Math.atan2(ra[2], ra[0]); let d = Math.atan2(rb[2], rb[0]) - A0; while (d * around < 0) d += Math.PI * 2 * around; while (Math.abs(d) > Math.PI * 2) d -= Math.PI * 2 * around;
    const R = Math.max(Math.hypot(ra[0], ra[2]) * (1 - t) + Math.hypot(rb[0], rb[2]) * t, 0.42 * Math.sin(t * Math.PI)), w = A0 + d * t, straight = lerp(ra, rb, t); detour = [Math.cos(w) * R - straight[0], 0, Math.sin(w) * R - straight[2]];
  }
  for (let p = 0; p < 2; p++) { const A = turn(a, p), B = turn(b, p), q = slerp(A.q, B.q, t), at = lerp(A.at, B.at, t).map((v, i) => v + (p ? detour[i] : 0)), ia = conj(A.q), ib = conj(B.q); const u = [], w = [], mid = [];
    for (let j = 0; j < 23; j++) { u[j] = rot(ia, joint(a, p, j).map((v, i) => v - A.at[i])); w[j] = rot(ib, joint(b, p, j).map((v, i) => v - B.at[i])); mid[j] = lerp(u[j], w[j], t); }
    for (const [from, to] of CHAIN) mid[to] = arc(u[to].map((v, i) => v - u[from][i]), w[to].map((v, i) => v - w[from][i]), t).map((v, i) => v + mid[from][i]); // limbs swing, they do not slide
    for (let j = 0; j < 23; j++) out.set(rot(q, mid[j]).map((v, i) => v + at[i]), (p * 23 + j) * 3); }
  return out;
}
/** Frames from a to b. `keep`: grips that never let go. `via`: extra facts for the middle of the move. Solved, then smoothed over time, then solved again. */
export function between(a, b, keep, { n = 12, around = 0, via = {}, folded = false } = {}) {
  const during = i => (i / n > 0.2 && i / n < 0.75 ? { ...via, folded, grips: keep } : { folded, grips: keep }), ease = t => t * t * (3 - 2 * t); let list = [a], drift = new Float32Array(FRAME);
  for (let i = 1; i < n; i++) { // start from where the last frame ended up, so a knee cannot flip from one solution to another
    const guess = blend(a, b, ease(i / n), around), from = guess.map((v, k) => v + drift[k] * 0.85 * (1 - i / n)), f = solve(from, during(i), { steps: 90, hold: 0.12 }); drift = f.map((v, k) => v - guess[k]); list.push(f);
  }
  list.push(b);
  const step = (p, q) => { let m = 0; for (let k = 0; k < FRAME; k += 3) m = Math.max(m, Math.hypot(p[k] - q[k], p[k + 1] - q[k + 1], p[k + 2] - q[k + 2])); return m; }, rough = list.some((f, i) => i && step(f, list[i - 1]) > 0.3);
  for (let pass = 0; pass < (rough ? 24 : 3); pass++) { // rough films alternate smoothing with short solves until the path is even
    list = list.map((f, i) => { if (!i || i === n) return f; const o = new Float32Array(FRAME); for (let k = 0; k < FRAME; k++) o[k] = f[k] * .4 + (list[i - 1][k] + list[i + 1][k]) * .3; return o; });
    if (rough) list = list.map((f, i) => (!i || i === n ? f : solve(f, during(i), { steps: 8, hold: 0.3 })));
  }
  list = unflip(list.map((f, i) => (!i || i === n ? f : solve(f, during(i), { steps: 60, hold: 0.25 }))));
  // Swinging a knee round can push it into a body. Take such frames apart, but only where the motion stays even.
  const bad = t => t.bump + t.bone * 6 + t.grip + t.floor * 2;
  for (let pass = 0; pass < 4; pass++) for (let i = 1; i < n; i++) {
    const was = inspect(list[i], during(i)); if (was.bump < 26 && was.bone < 4 && was.floor < 8) continue;
    for (const [steps, hold] of [[30, 0.4], [60, 0.2], [100, 0.08]]) {
      const f = solve(list[i], during(i), { steps, hold }), most = q => Math.max(step(q, list[i - 1]), step(q, list[i + 1])); if (bad(inspect(f, during(i))) < bad(was) - 3 && most(f) < Math.max(0.29, most(list[i]))) { list[i] = f; break; }
    }
  }
  return list;
}
/** A knee or elbow that swaps sides in one frame swings round over several frames instead. Bone lengths do not change. */
function unflip(list) {
  const n = list.length - 1;
  for (const p of [0, 23]) for (const [a, b, c] of [['Hip', 'Knee', 'Ankle'], ['Shoulder', 'Elbow', 'Wrist']].flatMap(q => ['L', 'R'].map(s => q.map(j => p + J[s + j])))) {
    const P = (f, j) => [f[j * 3], f[j * 3 + 1], f[j * 3 + 2]], parts = f => { const A = P(f, a), C = P(f, c), B = P(f, b), d = C.map((v, i) => v - A[i]), l = Math.hypot(...d) || 1, u = d.map(v => v / l), k = V.dot(B.map((v, i) => v - A[i]), u), foot = A.map((v, i) => v + u[i] * k); return { u, foot, off: B.map((v, i) => v - foot[i]) }; };
    for (let i = 1; i <= n; i++) {
      if (Math.hypot(...P(list[i], b).map((v, k) => v - P(list[i - 1], b)[k])) < 0.32) continue;
      const lo = Math.max(0, i - 4), hi = Math.min(n, i + 3), s = parts(list[lo]).off, e = parts(list[hi]).off;
      /** Swing one way round (0: the short way). Returns the frames and how far the joint would go below the mat. */
      const swing = way => { const made = []; let deep = 0; for (let k = lo + 1; k < hi; k++) { const q = parts(list[k]), r = Math.hypot(...q.off); const flat = v => { const x = V.dot(v, q.u), y = v.map((w, m) => w - q.u[m] * x), l = Math.hypot(...y) || 1; return y.map(w => w / l); }, from = flat(s), to = flat(e), side = V.cross(q.u, from);
        let turn = Math.atan2(V.dot(to, side), V.dot(to, from)); way ||= Math.sign(turn) || 1; if (turn * way < -0.6) turn += Math.PI * 2 * way; turn *= (k - lo) / (hi - lo); const put = x => q.foot.map((w, m) => w + (from[m] * Math.cos(x) + side[m] * Math.sin(x)) * r), low = FLOOR[b % 23]; let at = put(turn);
        for (let x = 0.05; at[1] < low && x < Math.PI; x += 0.05) { const up = [put(turn + x), put(turn - x)].sort((u, v) => v[1] - u[1])[0]; if (up[1] >= low) { deep = Math.max(deep, low - at[1]); at = up; } } // over the mat, not through it
        const o = Float32Array.from(list[k]); o.set(at, b * 3); made.push([k, o]); } return { made, deep }; };
      const short = swing(0), pick = short.deep < 0.02 ? short : [short, swing(1), swing(-1)].sort((u, v) => u.deep - v.deep)[0]; for (const [k, o] of pick.made) list[k] = o;
      i = hi;
    }
  }
  return list;
}
