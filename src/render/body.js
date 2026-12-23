// A sculpted body wrapped around GrappleMap's 23 joints. Every limb is one smooth tube whose
// cross-section follows an anatomical profile, rebuilt on the CPU whenever the pose changes.
import * as THREE from 'three';
import { J } from '../data/grapplemap.js';
import { add, cross, dot, len, mix, mul, norm, sub } from '../data/anatomy.js';

const PART = { torso: 0, arm: 1, leg: 2, hand: 3, foot: 4, head: 5, shorts: 6, hair: 7, nose: 8 };
const SEG = 24;

/** Smoothly sample a list of [t, side, front, back] keys. */
function sample(keys, t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), s = u * u * (3 - 2 * u), k = 0.5 * u + 0.5 * s;
  return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * k);
}
const LEG = [[0, .04, .04, .05], [.05, .094, .09, .1], [.2, .092, .093, .092], [.36, .073, .078, .07], [.47, .055, .06, .053], [.53, .054, .058, .053], [.62, .056, .05, .068], [.72, .055, .046, .068], [.86, .04, .037, .044], [.96, .033, .036, .035], [1, .024, .025, .025]];
const ARM = [[0, .012, .012, .012], [.05, .046, .046, .044], [.11, .062, .062, .057], [.18, .059, .059, .054], [.3, .046, .052, .044], [.45, .038, .037, .04], [.52, .038, .034, .042], [.62, .044, .037, .04], [.8, .033, .028, .03], [.96, .026, .02, .021], [1, .02, .016, .016]];
const TORSO = [[0, .03, .03, .035], [.05, .1, .075, .095], [.16, .148, .1, .118], [.28, .143, .098, .1], [.42, .124, .094, .084], [.56, .137, .106, .092], [.7, .158, .118, .108], [.8, .162, .11, .108], [.87, .135, .085, .092], [.92, .078, .06, .072], [.96, .055, .053, .057], [1, .05, .05, .054]];
const HAND = [[0, .024, .016, .016], [.25, .036, .017, .019], [.55, .042, .016, .018], [.8, .038, .013, .014], [.95, .026, .01, .01], [1, .004, .003, .003]];
const FOOT = [[0, .008, .015, .01], [.06, .028, .055, .025], [.25, .034, .08, .027], [.45, .037, .055, .025], [.7, .046, .034, .024], [.88, .044, .024, .022], [.97, .028, .016, .016], [1, .006, .005, .005]];
const HEAD = [[0, .012, .03, .012], [.05, .036, .064, .03], [.16, .056, .083, .054], [.3, .069, .088, .078], [.46, .077, .09, .097], [.6, .08, .089, .105], [.75, .076, .08, .1], [.88, .056, .056, .074], [.97, .024, .024, .034], [1, .002, .002, .002]];

/** Point on a two-bone limb, with the middle joint rounded off. */
function along(a, b, c, t, r = 0.07) {
  if (t < 0.5 - r) return mix(a, b, t * 2);
  if (t > 0.5 + r) return mix(b, c, t * 2 - 1);
  const u = (t - 0.5 + r) / (2 * r), p = mix(a, b, 1 - 2 * r), q = mix(b, c, 2 * r);
  return mix(mix(p, b, u), mix(b, q, u), u);
}
function spline(p, t) { // Catmull-Rom through evenly spaced points
  const n = p.length - 1, x = Math.min(n - 1e-4, t * n), i = Math.floor(x), u = x - i, g = k => p[Math.max(0, Math.min(n, k))];
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
}

export class Body {
  constructor({ girth = 1, style = 'short' } = {}) {
    this.girth = girth; this.sections = []; this.breath = 0;
    const tube = (name, part, rings, keys, around, length, scale = 1) => this.sections.push({ name, part, rings, around, length, r: Array.from({ length: rings }, (_, i) => sample(keys, i / (rings - 1)).map(v => v * scale)) });
    const g = girth, gl = 0.55 + 0.45 * girth;
    tube('torso', PART.torso, 26, TORSO, 8, 6, g);
    for (const s of ['L', 'R']) {
      tube('leg' + s, PART.leg, 24, LEG, 4, 7, g);
      tube('shorts' + s, PART.shorts, 14, [[0, .02, .02, .02], [.07, .075, .075, .08], [.2, .102, .1, .108], [.5, .106, .107, .106], [.94, .1, .105, .1], [1, .07, .07, .07]], 5, 2.6, g);
      tube('arm' + s, PART.arm, 22, ARM, 3, 5, g);
      tube('hand' + s, PART.hand, 10, HAND, 1, 1, gl);
      tube('thumb' + s, PART.hand, 5, [[0, .012, .012, .012], [.5, .012, .012, .012], [1, .003, .003, .003]], 1, 1, gl);
      tube('foot' + s, PART.foot, 12, FOOT, 1, 1, gl);
      tube('ear' + s, PART.nose, 5, [[0, .004, .003, .003], [.5, .017, .007, .007], [1, .004, .003, .003]], 1, 1);
    }
    tube('head', PART.head, 32, HEAD, 1, 1);
    tube('nose', PART.nose, 5, [[0, .006, .008, .004], [.6, .012, .014, .004], [1, .005, .004, .004]], 1, 1);
    if (style === 'knot') tube('hair', PART.hair, 15, [[0, .012, .012, .012], [.3, .014, .014, .014], [.62, .036, .036, .036], [1, .004, .004, .004]], 1, 1);
    if (style === 'braid') tube('hair', PART.hair, 16, [[0, .02, .02, .02], [.14, .028, .024, .024], [.28, .018, .017, .017], [.42, .026, .022, .022], [.56, .016, .015, .015], [.7, .021, .019, .019], [.84, .012, .012, .012], [1, .002, .002, .002]], 1, 1);
    this.build();
  }

  build() {
    let verts = 0, index = [];
    for (const s of this.sections) {
      s.start = verts;
      for (let i = 0; i < s.rings - 1; i++) for (let k = 0; k < SEG; k++) {
        const a = verts + i * (SEG + 1) + k, b = a + SEG + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
      verts += s.rings * (SEG + 1);
    }
    const info = new Float32Array(verts * 4); // part, t along the section, pattern u, pattern v
    for (const s of this.sections) for (let i = 0; i < s.rings; i++) for (let k = 0; k <= SEG; k++)
      info.set([s.part, i / (s.rings - 1), k / SEG * s.around, i / (s.rings - 1) * s.length], (s.start + i * (SEG + 1) + k) * 4);
    const g = this.geometry = new THREE.BufferGeometry();
    this.pos = new Float32Array(verts * 3); this.nor = new Float32Array(verts * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('info', new THREE.BufferAttribute(info, 4));
    g.setIndex(index);
    this.cos = Array.from({ length: SEG + 1 }, (_, k) => Math.cos(k / SEG * Math.PI * 2)); this.sin = Array.from({ length: SEG + 1 }, (_, k) => Math.sin(k / SEG * Math.PI * 2));
    this.byName = Object.fromEntries(this.sections.map(s => [s.name, s]));
  }

  /** Fill one section. `path(t)` gives the centre line, `front(t)` the direction its front faces. */
  loft(name, path, front, swell = 1, square = 1) {
    const s = this.byName[name]; if (!s) return;
    const n = s.rings, P = this.pos, N = this.nor, row = SEG + 1, centres = [], dirs = [];
    let last = null;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), c = path(t), dir = norm(sub(path(Math.min(1, t + 0.02)), path(Math.max(0, t - 0.02))));
      let f = front(t); f = sub(f, mul(dir, dot(f, dir)));
      if (len(f) < 0.05 && last) f = sub(last, mul(dir, dot(last, dir)));
      f = norm(f); last = f;
      const side = cross(f, dir), [w, d, b] = s.r[i]; centres.push(c); dirs.push(dir);
      for (let k = 0; k <= SEG; k++) {
        let x = this.cos[k], y = this.sin[k];
        if (square !== 1) { x = Math.sign(x) * Math.abs(x) ** square; y = Math.sign(y) * Math.abs(y) ** square; }
        const u = x * w, v = y * (y > 0 ? d * swell : b), o = (s.start + i * row + k) * 3;
        for (let j = 0; j < 3; j++) P[o + j] = c[j] + side[j] * u + f[j] * v;
        if (P[o + 1] < 0.004) P[o + 1] = 0.004; // nothing sinks into the mat
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k <= SEG; k++) { // normals from the grid itself
      const at = (ii, kk) => (s.start + ii * row + kk) * 3, o = at(i, k);
      const a = at(Math.max(0, i - 1), k), b = at(Math.min(n - 1, i + 1), k), c = at(i, k === 0 ? SEG - 1 : k - 1), d = at(i, k === SEG ? 1 : k + 1);
      const tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], ux = P[d] - P[c], uy = P[d + 1] - P[c + 1], uz = P[d + 2] - P[c + 2];
      let x = uy * tz - uz * ty, y = uz * tx - ux * tz, z = ux * ty - uy * tx, m = Math.hypot(x, y, z);
      if (i === 0 || i === n - 1) { const e = i ? 1 : -1; x = dirs[i][0] * e; y = dirs[i][1] * e; z = dirs[i][2] * e; m = 1; } // closed ends face outward
      else if (m < 1e-9) { [x, y, z] = norm([P[o] - centres[i][0], P[o + 1] - centres[i][1], P[o + 2] - centres[i][2]]); m = 1; }
      N[o] = x / m; N[o + 1] = y / m; N[o + 2] = z / m;
    }
  }

  /** Pose from one player's 23 joints: `f` is a frame, `o` the offset of the player within it. */
  update(f, o) {
    const q = j => [f[o + j * 3], f[o + j * 3 + 1], f[o + j * 3 + 2]];
    const hipL = q(J.LHip), hipR = q(J.RHip), shL = q(J.LShoulder), shR = q(J.RShoulder), core = q(J.Core), neck = q(J.Neck), head = q(J.Head);
    const pelvis = mix(hipL, hipR, 0.5), chest = mix(shL, shR, 0.5), hipSide = norm(sub(hipL, hipR)), shSide = norm(sub(shL, shR));
    const up = norm(sub(core, pelvis)), chestUp = norm(sub(neck, core));
    const hipFront = norm(cross(hipSide, up)), chestFront = norm(cross(shSide, chestUp));
    const spine = [add(pelvis, mul(up, -0.09)), add(pelvis, mul(up, 0.03)), mix(pelvis, core, 0.8), mix(core, chest, 0.55), add(chest, mul(chestUp, -0.01)), mix(neck, head, 0.28)];
    this.loft('torso', t => spline(spine, t), t => mix(hipFront, chestFront, Math.min(1, t * 1.25)), 1 + this.breath * 0.05, 0.86);

    for (const [s, dir] of [['L', 0], ['R', 1]]) {
      const hip = mix(q(J.LHip + dir), pelvis, 0.12), knee = q(J.LKnee + dir), ankle = q(J.LAnkle + dir), heel = q(J.LHeel + dir), toe = q(J.LToe + dir);
      const bend = sub(knee, mix(hip, ankle, 0.5)), legFront = add(bend, mul(norm(sub(toe, heel)), 0.05));
      this.loft('leg' + s, t => along(hip, knee, ankle, t), () => legFront);
      const hem = mix(hip, knee, 0.66); this.loft('shorts' + s, t => mix(hip, hem, t), () => legFront);
      const sole = norm(sub(ankle, mix(heel, toe, 0.25))), tip = add(toe, mul(norm(sub(toe, heel)), 0.03)), back = add(heel, mul(norm(sub(heel, toe)), 0.02));
      this.loft('foot' + s, t => mix(back, tip, t), () => sole);

      const sh = mix(q(J.LShoulder + dir), mix(chest, core, 0.12), 0.3), elbow = q(J.LElbow + dir), wrist = q(J.LWrist + dir), hand = q(J.LHand + dir), fing = q(J.LFingers + dir);
      const armFront = add(mul(sub(mix(sh, wrist, 0.5), elbow), 1), mul(chestFront, 0.03));
      this.loft('arm' + s, t => along(sh, elbow, wrist, t), () => armFront);
      const end = add(fing, mul(norm(sub(fing, hand)), 0.03)), palm = add(sub(mix(wrist, fing, 0.5), hand), mul(norm(armFront), -0.03));
      this.loft('hand' + s, t => along(wrist, hand, end, t, 0.2), () => palm);
      const out = mul(norm(cross(norm(palm), norm(sub(hand, wrist)))), dir ? 0.034 : -0.034), tb = mix(wrist, hand, 0.5);
      this.loft('thumb' + s, t => mix(add(tb, mul(out, 0.7)), add(add(hand, mul(out, 1.35)), mul(norm(sub(hand, wrist)), 0.02)), t), () => palm);
    }

    const hUp = norm(sub(head, neck)); let hf = sub(chestFront, mul(hUp, dot(chestFront, hUp)));
    hf = norm(len(hf) > 0.15 ? hf : cross(shSide, hUp));
    const hSide = cross(hUp, hf), base = add(head, mul(hUp, -0.115)), top = add(head, mul(hUp, 0.125)), p = (u, fr, si = 0) => add(add(add(head, mul(hUp, u)), mul(hf, fr)), mul(hSide, si));
    this.loft('head', t => mix(base, top, t), () => hf);
    this.loft('nose', t => mix(p(0.022, 0.084), p(-0.022, 0.093), t), () => hf);
    this.loft('earL', t => mix(p(0.03, -0.005, 0.077), p(-0.025, 0.004, 0.072), t), () => hSide);
    this.loft('earR', t => mix(p(0.03, -0.005, -0.077), p(-0.025, 0.004, -0.072), t), () => mul(hSide, -1));
    if (this.byName.hair) {
      if (this.byName.hair.rings === 15) this.loft('hair', t => mix(p(0.09, -0.07), p(0.155, -0.105), t), () => hf);
      else { // braid hangs from the back of the head and lies along the back
        const root = p(0.02, -0.1), mid = add(mix(root, chest, 0.55), mul(chestFront, -0.13)), end = add(mix(chest, core, 0.35), mul(chestFront, -0.14));
        this.loft('hair', t => along(root, mid, end, t, 0.3), () => mul(chestFront, -1));
      }
    }
    this.geometry.attributes.position.needsUpdate = true; this.geometry.attributes.normal.needsUpdate = true;
  }
  dispose() { this.geometry.dispose(); }
}
