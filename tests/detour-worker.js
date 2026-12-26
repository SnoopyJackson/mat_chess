// Looks for one pose between two others so that nobody goes through anybody: limbs lift or open first, bodies lean or shift. See detour.js.
import { FRAME, J, applyTransform } from '../src/data/grapplemap.js';
import { SOLID, alignTo, blend, closest, mirrored, solve, swapped } from '../src/gi/pose.js';
const at = (f, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mid = (u, e) => e[0] === e[1] || (u > .04 && u < .96);
const PAIRS = []; SOLID.forEach(a => SOLID.forEach(b => PAIRS.push([a, 0, b, 23, a[2] + b[2]])));
SOLID.forEach((a, i) => SOLID.forEach((b, j) => { if (i < j && i > 5 && ![a[0], a[1]].some(q => b[0] === q || b[1] === q)) for (const p of [0, 23]) PAIRS.push([a, p, b, p, a[2] + b[2]]); }));
/** How bad is this way: crossings, then depth. */
function price(way, sub = 7) {
  const last = new Map(), x = new Float32Array(FRAME); let s = 0, most = 0, cross = 0;
  for (let i = 0; i < way.length - 1; i++) for (let k = 0; k <= (i === way.length - 2 ? sub : sub - 1); k++) {
    const u = k / sub; for (let j = 0; j < FRAME; j++) x[j] = way[i][j] + (way[i + 1][j] - way[i][j]) * u;
    for (let c = 0; c < PAIRS.length; c++) {
      const [a, pa, b, pb, r] = PAIRS[c], A0 = at(x, pa + a[0]), A1 = at(x, pa + a[1]), B0 = at(x, pb + b[0]), B1 = at(x, pb + b[1]);
      if (Math.hypot(A0[0] + A1[0] - B0[0] - B1[0], A0[1] + A1[1] - B0[1] - B1[1], A0[2] + A1[2] - B0[2] - B1[2]) > 1.2) { last.delete(c); continue; }
      const [p, t] = closest(A0, A1, B0, B1), v = [0, 1, 2].map(n => B0[n] + (B1[n] - B0[n]) * t - A0[n] - (A1[n] - A0[n]) * p), l = Math.hypot(...v), was = last.get(c), d = r - l;
      if (was && dot(was.v, v) < 0 && l < .12 && was.l < .12 && mid(p, a) && mid(t, b)) cross += pa === pb ? .5 : 1;
      last.set(c, { v, l }); if (d > .06) { s += (d - .06) / sub; most = Math.max(most, d); }
    }
  }
  return cross * 3 + s * 2 + Math.max(0, most - .08) * 25;
}
const LIMBS = [0, 23].flatMap(p => ['L', 'R'].flatMap(s => [[[p + J[s + 'Knee'], .75], [p + J[s + 'Ankle'], 1], [p + J[s + 'Heel'], 1], [p + J[s + 'Toe'], 1]], [[p + J[s + 'Elbow'], .7], [p + J[s + 'Wrist'], 1], [p + J[s + 'Hand'], 1], [p + J[s + 'Fingers'], 1]]]));
function bend(f, o) {
  const g = Float32Array.from(f);
  for (const p of [0, 1]) { const q = o.slice(24 + p * 4, 28 + p * 4), h = [0, 2].map(n => (f[(p * 23 + J.LHip) * 3 + n] + f[(p * 23 + J.RHip) * 3 + n]) / 2), c = Math.cos(q[3]), s = Math.sin(q[3]); for (let i = p * 23; i < p * 23 + 23; i++) { const x = f[i * 3] - h[0], z = f[i * 3 + 2] - h[1]; g[i * 3] = h[0] + x * c + z * s + q[0]; g[i * 3 + 1] += q[1]; g[i * 3 + 2] = h[1] - x * s + z * c + q[2]; } }
  LIMBS.forEach((l, i) => l.forEach(([j, w]) => { for (let n = 0; n < 3; n++) g[j * 3 + n] += o[i * 3 + n] * w; })); return g;
}
let state = 1; const rnd = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; }, bell = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
onmessage = ({ data: { id, a, b, vs, ms, seed } }) => {
  state = seed * 7919 + id * 104729 + 1; for (let i = 0; i < 5; i++) rnd(); const end = performance.now() + ms, fold = (f, n) => solve(f, { folded: true }, { steps: n, hold: .12 }); let top = { c: 1e9 };
  for (const [vi, v] of vs.entries()) {
    let g = b; if (v.mirror) g = mirrored(g); if (v.swap) g = swapped(g); g = applyTransform(alignTo(g, a), g); const stop = performance.now() + (end - performance.now()) / (vs.length - vi);
    const cost = o => { const m = fold(bend(blend(a, g, .5), o), 60), way = [a, fold(blend(a, m, .5), 25), m, fold(blend(m, g, .5), 25), g]; return { c: price(way) + o.reduce((s, x, i) => s + x * x * (i < 24 && (i / 3 | 0) % 2 ? 2.5 : .9), 0), m, o, v }; };
    let now = cost(new Array(32).fill(0)), size = .28; if (now.c < top.c) top = now;
    while (performance.now() < stop) { const o = now.o.slice(), n = 1 + Math.floor(rnd() * 2); for (let q = 0; q < n; q++) { const i = Math.floor(rnd() * 11); if (i < 8 || rnd() < .3) { const l = i % 8; for (let k = 0; k < 3; k++) o[l * 3 + k] = rnd() < .15 ? 0 : o[l * 3 + k] + bell() * size; } else { const l = 24 + (i % 2) * 4; for (let k = 0; k < 4; k++) o[l + k] += bell() * size * (k === 3 ? 1.2 : k === 1 ? .3 : .5); } }
      const t = cost(o), heat = .25 * (stop - performance.now()) / ms; if (t.c < now.c + heat * rnd()) now = t; if (t.c < top.c) top = t; size = Math.max(.08, size * .9985); }
  }
  postMessage({ id, c: top.c, m: solve(top.m, { folded: true }, { steps: 700, hold: .05 }), v: top.v, o: top.o });
};
