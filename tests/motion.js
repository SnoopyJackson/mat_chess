// How possible is a movement? Measures what a body cannot do: go through the other one, hang in the air, or turn in an instant.
import { FRAME, J } from '../src/data/grapplemap.js';
import { BONES, SOLID, closest } from '../src/gi/pose.js';
import { axes } from '../src/gi/sites.js';

const NAMES = Object.keys(J), part = a => (a[0] === a[1] ? NAMES[a[0]] : `${NAMES[a[0]]}-${NAMES[a[1]]}`);
const at = (f, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** { depth: mm the worst pair of body parts sink into each other between the ends, where, when, area: how much and how long, spin: fastest turn of a body in degrees a frame, air: cm nobody supports } */
export function motion(frames, sub = 6) {
  let depth = 0, area = 0, where = '', when = 0, spin = 0, air = 0, bone = 0, step = 0; const last = new Map(), through = []; const n = frames.length - 1, x = new Float32Array(FRAME);
  for (let i = 0; i < n; i++) {
    for (let k = i ? 0 : 1; k < sub; k++) {
      for (let j = 0; j < FRAME; j++) x[j] = frames[i][j] + (frames[i + 1][j] - frames[i][j]) * k / sub;
      let sum = 0;
      SOLID.forEach((a, ia) => SOLID.forEach((b, ib) => {
        const A0 = at(x, a[0]), A1 = at(x, a[1]), B0 = at(x, 23 + b[0]), B1 = at(x, 23 + b[1]), [s, t] = closest(A0, A1, B0, B1);
        const v = [0, 1, 2].map(q => B0[q] + (B1[q] - B0[q]) * t - A0[q] - (A1[q] - A0[q]) * s), l = Math.hypot(...v), d = a[2] + b[2] - l;
        // Centre lines that cross: the shortest way from one part to the other turns round although neither end was passed.
        const was = last.get(ia * 32 + ib), mid = (u, e) => e[0] === e[1] || (u > 0.04 && u < 0.96);
        if (was && dot(was.v, v) < 0 && l < 0.09 && was.l < 0.09 && mid(s, a) && mid(t, b) && mid(was.s, a) && mid(was.t, b)) through.push(`${part(a)} / ${part(b)}`);
        last.set(ia * 32 + ib, { v, l, s, t });
        if (d > 0.03) sum += d - 0.03; if (d > depth) { depth = d; where = `${part(a)} / ${part(b)}`; when = (i + k / sub) / n; }
      }));
      area += sum / sub;
      for (const p of [0, 1]) { // the lowest part of a body, or the nearest part of a supported one
        let low = 9; for (let j = 0; j < 23; j++) low = Math.min(low, x[(p * 23 + j) * 3 + 1]); if (low < 0.12) continue;
        let near = 9; for (const a of SOLID) for (const b of SOLID) { const A0 = at(x, p * 23 + a[0]), A1 = at(x, p * 23 + a[1]), B0 = at(x, (1 - p) * 23 + b[0]), B1 = at(x, (1 - p) * 23 + b[1]), [s, t] = closest(A0, A1, B0, B1); near = Math.min(near, Math.hypot(...[0, 1, 2].map(q => B0[q] + (B1[q] - B0[q]) * t - A0[q] - (A1[q] - A0[q]) * s)) - a[2] - b[2]); }
        air = Math.max(air, Math.min(low - 0.12, Math.max(0, near)));
      }
    }
    if (i) for (const p of [0, 23]) for (const [a, b, d] of BONES) bone = Math.max(bone, Math.abs(Math.hypot(...at(frames[i], p + a).map((v, q) => v - at(frames[i], p + b)[q])) - d));
    for (let j = 0; j < 46; j++) step = Math.max(step, Math.hypot(...at(frames[i], j).map((v, q) => v - at(frames[i + 1], j)[q])));
    for (const p of [0, 1]) { const A = axes(frames[i], p), B = axes(frames[i + 1], p); for (const k of ['chestFront', 'hipFront']) spin = Math.max(spin, Math.acos(Math.max(-1, Math.min(1, dot(A[k], B[k])))) * 57.3); }
  }
  return { depth: Math.round(depth * 1000), area: Math.round(area * 1000), where, when: +when.toFixed(2), spin: Math.round(spin), air: Math.round(air * 100), through, bone: Math.round(bone * 1000), step: Math.round(step * 100) };
}
/** For the ends alone: a pose may already be tight. */
export const rest = f => motion([f, f, f], 1).depth;
