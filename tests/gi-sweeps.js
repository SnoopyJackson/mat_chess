// Two gi sweeps nobody recorded, worked out from the gi poses as tumbling bodies (throws.js). make(gi) gives { name: frames },
// for gi-films.js guided(). Everything is worked out with the one lying down facing the partner along the z axis.
import { FRAME, J, PLAYER } from '../src/data/grapplemap.js';
import { shape, tumble } from './throws.js';

const half = (f, p) => f.slice(p * PLAYER, (p + 1) * PLAYER);
/** The frame turned by `deg` round the up axis, with the middle of player p's hips at x 0 and the given z. */
function turned(f, p, deg, z) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), o = new Float32Array(FRAME); for (let i = 0; i < FRAME; i += 3) { o[i] = c * f[i] + s * f[i + 2]; o[i + 1] = f[i + 1]; o[i + 2] = -s * f[i] + c * f[i + 2]; }
  const h = shape(half(o, p)).hip; for (let i = 0; i < FRAME; i += 3) { o[i] -= h[0]; o[i + 2] += z - h[2]; } return o;
}
const both = f => [0, 1].map(p => shape(half(f, p))), names = Object.keys(J);
const change = (s, put) => ({ own: s.own.map((q, j) => put[names.find(k => J[k] === j && put[k])] || q) });
const mixed = (a, b, t) => ({ own: a.own.map((q, j) => q.map((v, k) => v + (b.own[j][k] - v) * t)) });
const leg = (s, k, a, toe) => ({ [s + 'Knee']: k, [s + 'Ankle']: a, [s + 'Heel']: [a[0], a[1] - .05, a[2] - .06], [s + 'Toe']: toe || [a[0], a[1] + .15, a[2] + .02] });

export function make(gi) {
  const out = {}, at = key => gi.position(key).frame;
  { // Balloon: both feet from the biceps to the hips, lift, over the head, and roll up to mount.
    const yaw = shape(half(at('spider'), 1)).yaw, a = turned(at('spider'), 1, -yaw, .22), [T, G] = both(a), m = both(at('mount')), up = m[0], down = m[1];
    const push = (k, f) => change(G, { ...leg('L', [.15, ...k], [.12, ...f]), ...leg('R', [-.15, ...k], [-.12, ...f]) }), tuck = change(down, { ...leg('L', [.18, .24, .36], [.16, -.1, .55]), ...leg('R', [-.18, .24, .36], [-.16, -.1, .55]), Head: [0, .74, .1] }), fly = mixed(T, down, .4);
    const sleeves = ['G.L>T.sleeveR', 'G.R>T.sleeveL'], feet = ['G.L>T.hipR', 'G.R>T.hipL'], facing = T.yaw, on = { grips: sleeves, feet };
    out['Balloon sweep'] = tumble([
      [0, { ...T, shape: T }, { ...G, shape: G }, { grips: sleeves }],
      [1, { shape: T, pitch: 72, hip: [0, .86, .66] }, { shape: push([.02, .4], [-.1, .74]), pitch: -80, hip: [0, .14, .36] }, on],
      [2, { shape: T, pitch: 84, hip: [0, .9, .5] }, { shape: push([.08, .42], [.08, .78]), pitch: -84, hip: [0, .15, .4] }, on],
      [3, { shape: fly, pitch: 122, hip: [0, 1.06, .14] }, { shape: push([.04, .43], [.06, .85]), pitch: -94, hip: [0, .16, .4] }, on],
      [4, { shape: fly, pitch: 178, hip: [0, 1, -.4] }, { shape: push([.06, .43], [.08, .85]), pitch: -106, hip: [0, .22, .34] }, { grips: sleeves }],
      [5, { shape: down, pitch: 232, hip: [0, .52, -1.1] }, { shape: tuck, pitch: -136, hip: [0, .44, .14] }, {}],
      [6, { shape: down, pitch: 266, hip: [0, .12, -1.4] }, { shape: tuck, pitch: -206, hip: [0, .74, -.45] }, {}],
      [7, { shape: down, pitch: 270, hip: [0, .12, -1.42] }, { shape: up, pitch: -285, hip: [0, .55, -1.12] }, {}],
    ], 24, [facing, 0]);
  }
  { // Sickle: one foot pushes the hip, the other leg cuts the far heel away along the mat, the sleeve pulls them down on that side.
    const yaw = shape(half(at('collarsleeve'), 0)).yaw, a = turned(at('collarsleeve'), 1, -yaw, 0), [T, G] = both(a), end = turned(at('ontop'), 1, -shape(half(at('ontop'), 1)).yaw, 0), [L, O] = both(end), Z = T.hip[2], X = T.hip[0];
    const cut = (x, y, z) => change(G, leg('L', [.2, -.18, .3], [x, y, z])), sit = mixed(T, L, .55), squat = mixed(G, O, .6);
    const sleeve = 'G.L>T.sleeveR', two = { grips: [sleeve, 'G.R>T.collarR'], feet: ['G.R>T.hipL'] };
    out['Sickle sweep'] = tumble([
      [0, { ...T, shape: T }, { ...G, shape: G }, { grips: two.grips }],
      [1, { shape: T, yaw: T.yaw, pitch: T.pitch - 8, hip: [X, .8, Z] }, { shape: cut(.3, -.52, .12), yaw: G.yaw, pitch: G.pitch, hip: [0, .12, -.04] }, { ...two, near: [['G.LAnkle', 'T.RHeel', .2]] }],
      [2, { shape: mixed(T, L, .25), yaw: T.yaw, pitch: 8, hip: [X, .68, Z - .12] }, { shape: cut(.1, -.5, .16), yaw: G.yaw, pitch: G.pitch + 6, hip: [0, .12, -.05] }, { ...two, near: [['G.LAnkle', 'T.RHeel', .16]] }],
      [3, { shape: sit, yaw: T.yaw, pitch: -28, hip: [X, .36, Z - .3] }, { shape: mixed(G, O, .3), yaw: G.yaw, pitch: G.pitch + 34, hip: [0, .16, -.06] }, { grips: [sleeve] }],
      [4, { shape: mixed(T, L, .85), yaw: T.yaw, pitch: -62, hip: [X, .13, Z - .4] }, { shape: squat, yaw: G.yaw, pitch: G.pitch + 78, hip: [0, .34, -.02] }, { grips: [sleeve] }],
      [5, { shape: L, yaw: T.yaw, pitch: L.pitch, hip: [X, .12, Z - .42] }, { shape: mixed(G, O, .85), yaw: G.yaw, pitch: O.pitch, hip: [0, .6, .02] }, {}],
      [6, { shape: L, yaw: T.yaw, pitch: L.pitch, hip: [X, .11, Z - .42] }, { shape: O, yaw: G.yaw, pitch: O.pitch, hip: [0, .77, .06] }, {}],
    ], 22, [T.yaw, G.yaw]);
  }
  return out;
}
