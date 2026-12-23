// The kimono, worn over the same sculpted body: jacket with a skirt, sleeves, trousers, collar band,
// belt, and a lapel tail that can be pulled out and wrapped. It is rebuilt with every pose, so it
// follows the body exactly, hangs down, stays outside the legs and is drawn toward a gripping fist.
import { J } from '../data/grapplemap.js';
import { add, cross, dist, dot, len, mix, mul, norm, sub } from '../data/anatomy.js';
import { Body } from '../render/body.js';
import { SITES, axes, joint, site } from './sites.js';

export const CLOTH = { jacket: 9, sleeve: 10, trousers: 11, belt: 12, band: 13, tail: 14 };
const SEG = 24, BELT = 0.335;
const key = (keys, t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * u); };
// [t, half width, front, back] along the spine, a little wider than the body and bloused above the belt
const JACKET = [[0, .15, .115, .125], [.1, .158, .12, .126], [.2, .166, .128, .126], [.4, .165, .13, .122], [.6, .176, .134, .124], [.74, .176, .128, .118], [.84, .15, .1, .1], [.92, .105, .082, .085], [1, .078, .068, .074]];
const SLEEVE = [[0, .06, .06, .06], [.07, .09, .088, .084], [.25, .084, .082, .08], [.6, .072, .07, .072], [.94, .064, .062, .066], [.985, .064, .062, .066], [1, .046, .044, .046]];
const TROUSER = [[0, .06, .07, .08], [.08, .108, .108, .12], [.3, .104, .108, .108], [.55, .086, .09, .088], [.94, .076, .076, .082], [.985, .076, .076, .082], [1, .054, .054, .056]];
const SKIRT = [[0, .152, .122, .122], [.3, .17, .138, .138], [.97, .192, .16, .156], [1, .185, .15, .146]];
const FIST = [[0, .026, .02, .02], [.2, .034, .027, .026], [.5, .042, .036, .032], [.8, .041, .036, .033], [.95, .03, .026, .024], [1, .006, .006, .006]];
const catmull = (p, t) => { const n = p.length - 1, x = Math.min(n - 1e-4, Math.max(0, t) * n), i = Math.floor(x), u = x - i, g = k => p[Math.max(0, Math.min(n, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };

export class GiBody extends Body {
  build() {
    const tube = (name, part, rings, keys, around = 6, length = 6) => this.sections.push({ name, part, rings, around, length, r: Array.from({ length: rings }, (_, i) => key(keys, i / (rings - 1)).map(v => v * (part === CLOTH.belt || part === CLOTH.band || part === CLOTH.tail ? 1 : 0.5 + 0.5 * this.girth))) });
    const flat = (w, d) => [[0, w * .6, d * .5, d * .5], [.02, w, d, d], [.98, w, d, d], [1, w * .6, d * .4, d * .4]];
    tube('jacket', CLOTH.jacket, 26, JACKET, 1, 1); tube('skirt', CLOTH.sleeve, 14, SKIRT, 9, 3);
    for (const s of ['L', 'R']) {
      tube('sleeve' + s, CLOTH.sleeve, 22, SLEEVE, 5, 7); tube('trouser' + s, CLOTH.trousers, 26, TROUSER, 6, 9);
      tube('band' + s, CLOTH.band, 26, flat(.029, .01), 1, 14); tube('knot' + s, CLOTH.belt, 16, flat(.021, .006), 1, 1);
    }
    tube('belt', CLOTH.belt, 34, flat(.022, .008), 1, 1); tube('knot', CLOTH.belt, 8, [[0, .014, .012, .012], [.2, .026, .02, .018], [.8, .026, .02, .018], [1, .014, .012, .012]], 1, 1);
    tube('tail', CLOTH.tail, 40, flat(.036, .008), 1, 9);
    this.hands = Object.fromEntries(['L', 'R'].map(s => [s, { open: this.sections.find(x => x.name === 'hand' + s).r }])); for (const s of ['L', 'R']) this.hands[s].fist = this.hands[s].open.map((_, i, a) => key(FIST, i / (a.length - 1)).map(v => v * (0.55 + 0.45 * this.girth)));
    super.build(); this.grips = []; this.wrap = null; this.me = 0;
  }
  update(f, o) {
    this.f = f; this.me = o ? 1 : 0; const mine = this.grips.filter(g => g.p === this.me); this.closed = { L: mine.some(g => g.hand === 'L'), R: mine.some(g => g.hand === 'R') };
    // Fists that hold this kimono. The cloth near them is drawn in.
    this.pulls = this.grips.filter(g => g.on === this.me && SITES[g.site] && !SITES[g.site].body).map(g => ({ at: joint(f, g.p, J[g.hand + 'Hand']), site: g.site }));
    for (const s of ['L', 'R']) this.byName['hand' + s].r = this.hands[s][this.closed[s] ? 'fist' : 'open'];
    super.update(f, o); this.dress(f, this.me);
    this.geometry.attributes.position.needsUpdate = true; this.geometry.attributes.normal.needsUpdate = true;
  }
  /** Same as the body's loft, plus an optional last word on every point. */
  loft(name, path, front, swell = 1, square = 1, shape = null) {
    if (name.startsWith('shorts')) return; // worn under the trousers, never seen
    if (/^hand/.test(name) && this.closed?.[name[4]]) { const s = name[4], w = joint(this.f, this.me, J[s + 'Wrist']), h = joint(this.f, this.me, J[s + 'Hand']), g = joint(this.f, this.me, J[s + 'Fingers']), d = norm(sub(h, w)), end = add(add(h, mul(d, 0.03)), mul(sub(g, h), 0.1)); path = t => (t < 0.6 ? mix(w, h, t / 0.6) : mix(h, end, (t - 0.6) / 0.4)); }
    super.loft(name, path, front, swell, square); if (!shape) return;
    const s = this.byName[name], n = s.rings, P = this.pos, N = this.nor, row = SEG + 1, at = (i, k) => (s.start + i * row + k) * 3;
    for (let i = 0; i < n; i++) { const c = path(i / (n - 1)); for (let k = 0; k <= SEG; k++) { const q = at(i, k), v = shape([P[q], P[q + 1], P[q + 2]], c, i / (n - 1), k / SEG); P[q] = v[0]; P[q + 1] = Math.max(0.006, v[1]); P[q + 2] = v[2]; } }
    for (let i = 1; i < n - 1; i++) for (let k = 0; k <= SEG; k++) {
      const q = at(i, k), a = at(i - 1, k), b = at(i + 1, k), c = at(i, k === 0 ? SEG - 1 : k - 1), d = at(i, k === SEG ? 1 : k + 1);
      const v = cross([P[d] - P[c], P[d + 1] - P[c + 1], P[d + 2] - P[c + 2]], [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]]), m = len(v); if (m > 1e-10) { N[q] = v[0] / m; N[q + 1] = v[1] / m; N[q + 2] = v[2] / m; }
    }
  }
  /** Cloth close to a fist bunches toward it. */
  tug(v, reach = 0.13, strength = 0.75) { for (const { at } of this.pulls) { const d = dist(v, at); if (d < reach) v = mix(v, at, strength * (1 - d / reach) ** 1.4); } return v; }

  dress(f, me) {
    const q = j => joint(f, me, j), A = axes(f, me), g = 0.5 + 0.5 * this.girth, shL = q(J.LShoulder), shR = q(J.RShoulder), core = q(J.Core), neck = q(J.Neck), head = q(J.Head), pelvis = A.pelvis, chest = mix(shL, shR, 0.5), up = A.hipUp;
    const low = add(pelvis, mul(up, 0.02)), spine = [low, mix(pelvis, core, 0.55), mix(core, chest, 0.2), mix(core, chest, 0.62), add(chest, mul(A.chestUp, 0.0)), mix(neck, head, 0.12)], S = t => catmull(spine, t), F = t => norm(mix(A.hipFront, A.chestFront, Math.min(1, t * 1.3)));
    const legs = ['L', 'R'].map(s => [mix(q(J[s + 'Hip']), pelvis, 0.12), q(J[s + 'Knee']), q(J[s + 'Ankle']), q(J[s + 'Heel']), q(J[s + 'Toe'])]);
    /** A point on the surface of the jacket. a: angle from the front, positive toward the wearer's left. */
    const skin = (t, a, out = 0) => { const c = S(t), dir = norm(sub(S(Math.min(1, t + .02)), S(Math.max(0, t - .02)))); let fr = F(t); fr = norm(sub(fr, mul(dir, dot(fr, dir)))); const left = cross(dir, fr), [w, d, b] = key(JACKET, t).map(v => v * g), x = Math.sin(a), y = Math.cos(a), sq = v => Math.sign(v) * Math.abs(v) ** .9, n = norm(add(mul(left, x / w), mul(fr, y / (y > 0 ? d : b)))); return [add(add(add(c, mul(left, sq(x) * w)), mul(fr, sq(y) * (y > 0 ? d : b))), mul(n, out)), n]; };
    const clear = (v, r) => { for (const [h, k] of legs) { const d = sub(k, h), u = Math.max(0, Math.min(1, dot(sub(v, h), d) / dot(d, d))), c = add(h, mul(d, u)), w = sub(v, c), l = len(w), R = r - 0.02 * u; if (l < R) v = add(c, mul(l > 1e-4 ? w : A.hipFront, R / (l || 1))); } return v; };

    this.loft('jacket', S, F, 1 + this.breath * 0.03, 0.9, v => this.tug(v, 0.15, 0.55));
    // The skirt of the jacket leaves the belt and lies over whatever the thighs are doing.
    const thigh = norm(add(norm(sub(legs[0][1], legs[0][0])), norm(sub(legs[1][1], legs[1][0])))), fall = norm(add(add(mul(up, -0.75), mul(thigh, 0.5)), [0, -0.15, 0])), waist = S(BELT - 0.03), hem = add(waist, mul(fall, 0.33));
    this.loft('skirt', t => mix(waist, hem, t), () => A.hipFront, 1, 0.92, (v, c, t) => this.tug(clear(v, 0.05 + 0.088 * Math.min(1, t * 3))));
    ['L', 'R'].forEach((s, i) => {
      const [h, k, a, heel, toe] = legs[i], bend = sub(k, mix(h, a, 0.5)), front = add(bend, mul(norm(sub(toe, heel)), 0.05)), cuff = mix(k, a, 0.9);
      const leg = t => { const m = 0.5, r = 0.08; if (t < m - r) return mix(h, k, t / m); if (t > m + r) return mix(k, cuff, (t - m) / (1 - m)); const u = (t - m + r) / (2 * r), p = mix(h, k, 1 - r / m), z = mix(k, cuff, r / (1 - m)); return mix(mix(p, k, u), mix(k, z, u), u); };
      const wrinkle = (t, a) => 1 + 0.035 * Math.sin(t * 46 + a * 9) * Math.sin(t * Math.PI) ** 0.5;
      this.loft('trouser' + s, leg, () => front, 1, 1, (v, c, t, a) => this.tug(add(add(c, mul(sub(v, c), wrinkle(t, a))), [0, -0.012 * t, 0])));
      const sh = mix(q(J[s + 'Shoulder']), mix(chest, core, 0.12), 0.3), e = q(J[s + 'Elbow']), w = q(J[s + 'Wrist']), end = mix(e, w, 0.86), armFront = add(sub(mix(sh, w, 0.5), e), mul(A.chestFront, 0.03));
      const arm = t => { const m = 0.54, r = 0.08; if (t < m - r) return mix(sh, e, t / m); if (t > m + r) return mix(e, end, (t - m) / (1 - m)); const u = (t - m + r) / (2 * r), p = mix(sh, e, 1 - r / m), z = mix(e, end, r / (1 - m)); return mix(mix(p, e, u), mix(e, z, u), u); };
      this.loft('sleeve' + s, arm, () => armFront, 1, 1, (v, c, t, a) => this.tug(add(add(c, mul(sub(v, c), wrinkle(t, a + 0.3))), [0, -0.018 * t, 0])));
    });
    // Collar band: up from the belt, around the neck. The left side always closes over the right.
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      const out = s === 'L' ? 0.017 : 0.008, pts = [[BELT, -0.42 * k], [0.45, -0.17 * k], [0.57, 0.1 * k], [0.7, 0.36 * k], [0.81, 0.62 * k], [0.9, 1.0 * k], [0.95, 1.75 * k], [0.955, 2.5 * k], [0.955, Math.PI * k]], line = pts.map(([t, a]) => skin(t, a, out));
      const P = t => catmull(line.map(x => x[0]), t), Nn = t => catmull(line.map(x => x[1]), t); this.loft('band' + s, P, Nn, 1, 1, v => this.tug(v, 0.12, 0.8));
    }
    const ring = t => skin(BELT, Math.PI + t * Math.PI * 2, 0.012); this.loft('belt', t => ring(t)[0], t => ring(t)[1], 1, 1, v => this.tug(v, 0.09, 0.6));
    const [kp, kn] = skin(BELT, 0, 0.022), side = A.hipLeft; this.loft('knot', t => add(kp, mul(side, (t - 0.5) * 0.06)), () => kn);
    for (const [s, k] of [['L', 1], ['R', -1]]) { // belt ends hang from the knot and slide off the thighs
      const a = add(kp, mul(side, 0.02 * k)); let p = a, v = add(add(mul(side, 0.055 * k), mul(kn, 0.035)), [0, -0.03, 0]); const line = [a]; for (let i = 0; i < 6; i++) { v = add(mul(v, 0.6), [0, -0.036, 0]); p = clear(add(p, mul(norm(v), 0.042)), 0.13); if (p[1] < 0.014) p[1] = 0.014; line.push(p); }
      this.loft('knot' + s, t => catmull(line, t), () => add(kn, [0, 0.25, 0]));
    }
    this.lapelTail(f, me, A, skin, clear);
  }
  /** The loose end of one front panel. `wrap` = { on, side, route: [point functions], end: hand } */
  lapelTail(f, me, A, skin, clear) {
    const w = this.wrap; if (!w || w.on !== me) { this.loft('tail', () => [0, -5, 0], () => [0, 0, 1]); return; }
    const k = w.side === 'L' ? 1 : -1, start = [skin(BELT + 0.05, 0.12 * k, 0.018)[0], skin(BELT - 0.06, 0.3 * k, 0.03)[0]], pts = [...start, ...w.points(f)];
    this.loft('tail', t => catmull(pts, t), t => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)); return w.facing ? w.facing(f, t) : add(A.hipFront, mul(norm(sub(pts[i + 1], pts[i])), 0.01)); });
  }
}
