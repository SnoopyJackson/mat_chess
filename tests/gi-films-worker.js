// Makes one gi movement without limbs going through bodies. See gi-films.js.
import { FRAME, J, applyTransform } from '../src/data/grapplemap.js';
import { BONES, SOLID, alignTo, between, blend, closest, inspect, solve } from '../src/gi/pose.js';
import { posture } from './natural.js';

const at = (f, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const CROSS = []; SOLID.forEach(a => SOLID.forEach(b => CROSS.push([a, 0, b, 23, a[2] + b[2]])));
SOLID.forEach((a, i) => SOLID.forEach((b, j) => { if (i < j && i > 5 && ![a[0], a[1]].some(q => b[0] === q || b[1] === q)) for (const p of [0, 23]) CROSS.push([a, p, b, p, a[2] + b[2]]); }));
const DEEP = 0.085; // a tight real transition sinks about this far into the soft parts
const mid = (u, e) => e[0] === e[1] || (u > 0.04 && u < 0.96);
/** Every place where one part goes through another between frames lo and hi: [{ i, a, pa, b, pb }], and how deep parts sink in (metres, summed over frames). */
function through(frames, lo, hi, sub = 12) {
  const last = new Map(), hits = []; let deep = 0; const x = new Float32Array(FRAME);
  for (let i = lo; i <= hi; i++) for (let k = 0; k < (i === hi ? 1 : sub); k++) {
    const f = frames[i], g = frames[Math.min(i + 1, hi)], u = k / sub; for (let j = 0; j < FRAME; j++) x[j] = f[j] + (g[j] - f[j]) * u;
    for (let c = 0; c < CROSS.length; c++) {
      const [a, pa, b, pb, r] = CROSS[c], A0 = at(x, pa + a[0]), A1 = at(x, pa + a[1]), B0 = at(x, pb + b[0]), B1 = at(x, pb + b[1]);
      if (Math.hypot(A0[0] + A1[0] - B0[0] - B1[0], A0[1] + A1[1] - B0[1] - B1[1], A0[2] + A1[2] - B0[2] - B1[2]) / 2 > 0.62) { last.delete(c); continue; }
      const [s, t] = closest(A0, A1, B0, B1), v = [0, 1, 2].map(n => B0[n] + (B1[n] - B0[n]) * t - A0[n] - (A1[n] - A0[n]) * s), l = Math.hypot(...v), was = last.get(c);
      if (was && l < 0.09 && was.l < 0.09 && dot(was.v, v) < 0 && mid(s, a) && mid(t, b) && mid(was.s, a) && mid(was.t, b)) hits.push({ i: k ? i : Math.max(lo, i - 1), a, pa, b, pb });
      last.set(c, { v, l, s, t }); if (!(k % (sub / 2)) && (i > lo || k) && i < hi && r - l > 0.05) { deep += r - l - 0.05 + Math.max(0, r - l - DEEP) * 12; if (r - l > DEEP) hits.push({ i, a, pa, b, pb, deep: 1 }); }
    }
  }
  return { hits, deep };
}
const stride = (a, b) => { let m = 0; for (let k = 0; k < FRAME; k += 3) m = Math.max(m, Math.hypot(a[k] - b[k], a[k + 1] - b[k + 1], a[k + 2] - b[k + 2])); return m; };
const bones = f => { let m = 0; for (const p of [0, 23]) for (const [a, b, d] of BONES) { const A = at(f, p + a), B = at(f, p + b); m = Math.max(m, Math.abs(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) - d)); } return m; };
function score(film, lo, hi, sub) {
  const { frames } = film, { hits, deep } = through(frames, lo, hi, sub); let s = deep * 6;
  for (const h of hits) if (!h.deep) s += h.pa === h.pb ? 4 : 10;
  for (let i = lo; i <= hi; i++) { if (i > lo) { const d = stride(frames[i], frames[i - 1]); if (d > 0.26) s += (d - 0.26) * 40; } if (i > lo && i < hi) { const g = inspectGrip(frames[i], grips(film, i)); if (g > 0.02) s += (g - 0.02) * 60; const b = bones(frames[i]); if (b > 0.004) s += (b - 0.004) * 300; } }
  return { s, hits };
}
const inspectGrip = (f, list) => (list.length ? inspect(f, { grips: list }).grip / 1000 : 0);
const grips = (film, i) => (i < film.letGo ? film.keep : []);
const fit = (f, list, steps, hold) => solve(f, { grips: list, folded: true }, { steps, hold });
/** Extra frames where a lot happens, so that nothing moves further than `most` in one of them. */
function finer(list, most = 0.17) { const out = [list[0]], where = [0]; for (let i = 1; i < list.length; i++) { const n = Math.max(1, Math.ceil(stride(list[i - 1], list[i]) / most)); for (let k = 1; k <= n; k++) out.push(k === n ? list[i] : blend(list[i - 1], list[i], k / n)); where.push(out.length - 1); } return { list: out, where }; }

/** A film from a to b along recorded frames. */
function along(raw, a, target, keep) {
  const t = alignTo(raw[0], a), way = raw.map(f => applyTransform(t, f)), align = alignTo(target, way[way.length - 1]), b = applyTransform(align, target);
  const core = way.length > 4 ? way.slice(1, -1) : way.slice(1, -1), { list } = finer([a, ...core, b]), n = list.length - 1, film = { frames: list, keep, align, letGo: Infinity };
  film.frames = list.map((f, i) => (!i || i === n ? f : fit(f, keep, 60, 0.16))); smooth(film, 2); return film;
}
function smooth(film, times) {
  const n = film.frames.length - 1;
  for (let q = 0; q < times; q++) film.frames = film.frames.map((f, i, l) => { if (!i || i === n) return f; const o = new Float32Array(FRAME); for (let k = 0; k < FRAME; k++) o[k] = f[k] * .5 + (l[i - 1][k] + l[i + 1][k]) * .25; return fit(o, grips(film, i), 30, 0.25); });
}
const LIMB = j => { const s = j % 2 ? 'R' : 'L', name = Object.keys(J).find(k => J[k] === j); return /Shoulder|Elbow|Wrist|Hand|Fingers/.test(name) ? [[J[s + 'Elbow'], .55], [J[s + 'Wrist'], 1], [J[s + 'Hand'], 1.05], [J[s + 'Fingers'], 1.1]] : [[J[s + 'Knee'], .6], [J[s + 'Ankle'], 1], [J[s + 'Heel'], 1], [J[s + 'Toe'], 1.05]]; };
/** The deepest overlap of two bodies in a pose, and in the ends of the film it may already be there. */
const press = f => { let m = 0; for (const [a, pa, b, pb, r] of CROSS) { if (pa === pb) continue; const A0 = at(f, a[0] + pa), A1 = at(f, a[1] + pa), B0 = at(f, b[0] + pb), B1 = at(f, b[1] + pb), [s, t] = closest(A0, A1, B0, B1); m = Math.max(m, r - Math.hypot(...[0, 1, 2].map(n => B0[n] + (B1[n] - B0[n]) * t - A0[n] - (A1[n] - A0[n]) * s))); } return m; };
/** Another solved frame wherever going straight from one to the next would press the bodies together, or go too far at once. */
function thicken(film, most = 130) {
  for (let pass = 0; pass < 2; pass++) for (let i = film.frames.length - 2; i >= 0; i--) {
    const o = film.frames, x = o[i].map((v, k) => (v + o[i + 1][k]) / 2); const wide = i < film.letGo && film.letGo === Infinity && stride(o[i], o[i + 1]) > 0.3; if (o.length >= most || (press(x) < 0.07 && !wide)) continue;
    const f = fit(x, grips(film, i), 60, 0.12); if (!wide && press(f) > press(x) - 0.01) continue; film.frames = [...o.slice(0, i + 1), f, ...o.slice(i + 1)]; if (film.letGo < Infinity && i < film.letGo) film.letGo++;
  }
}
/** Bones back to their length, hands back on the cloth, and everybody above the mat. */
function mend(film) { film.frames = film.frames.map((f, i, l) => { if (!i || i === l.length - 1) return f; let g = f; for (let n = 0; n < 4; n++) { const t = inspect(g, { grips: grips(film, i) }); if (t.bone <= 3 && t.grip <= 12 && t.floor <= 5) break; g = fit(g, grips(film, i), 120 + n * 120, 0.06); } return g; }); }
/** Moves limbs out of the way, a little at random, and keeps what makes the film better. */
function repair(film, ms, rnd) {
  const n = film.frames.length - 1, end = performance.now() + ms, gauss = () => rnd() + rnd() + rnd() - 1.5; let whole = score(film, 0, n), tries = 0, same = 0;
  while (whole.hits.length && performance.now() < end) {
    const h = whole.hits[Math.floor(rnd() * whole.hits.length)], w = 2 + Math.floor(rnd() * 5), lo = Math.max(0, h.i - w), hi = Math.min(n, h.i + 1 + w); tries++;
    const pick = rnd() < .5 ? [h.a, h.pa] : [h.b, h.pb], limbs = pick[0][0] === pick[0][1] || [J.LHip, J.Core, J.LShoulder].includes(pick[0][0]) && [J.RHip, J.Neck, J.RShoulder].includes(pick[0][1]) ? null : LIMB(pick[0][1]);
    const size = 0.12 + rnd() * 0.5, d = [gauss() * size, gauss() * size + size * .25, gauss() * size], body = !limbs, was = film.frames, next = was.slice(), old = score(film, lo, hi).s, peak = h.i + rnd();
    for (let i = lo + 1; i < hi; i++) { const f = Float32Array.from(was[i]), e = Math.sin(Math.PI / 2 * Math.min(1, (i <= peak ? (i - lo) / (peak - lo) : (hi - i) / (hi - peak)) * 1.25)); if (body) for (let j = 0; j < 23; j++) for (let k = 0; k < 3; k++) f[(pick[1] + j) * 3 + k] += d[k] * e * .3; else for (const [j, q] of limbs) for (let k = 0; k < 3; k++) f[(pick[1] + j) * 3 + k] += d[k] * e * q; next[i] = fit(f, grips(film, i), 28, 0.3); }
    film.frames = next; const now = score(film, lo, hi); if (now.s < old - 0.05) { whole = score(film, 0, n); same = 0; } else { film.frames = was; same++; }
    if (same > 25 && n < 40) { // more room: another frame on each side
      const o = film.frames, k = Math.max(0, Math.min(n - 1, h.i)); const half = blend(o[k], o[k + 1], .5); film.frames = [...o.slice(0, k + 1), fit(half, grips(film, k), 40, .2), ...o.slice(k + 1)]; if (film.letGo < Infinity && k < film.letGo) film.letGo++; same = 0; return repair(film, end - performance.now(), rnd);
    }
  }
  return tries;
}
const MAIN = ['Head', 'Core', 'LHip', 'RHip', 'LKnee', 'RKnee', 'LAnkle', 'RAnkle', 'LShoulder', 'RShoulder', 'LElbow', 'RElbow', 'LHand', 'RHand'].flatMap(k => [J[k], J[k] + 23]), MOST = { neck: 45, twist: 40, split: 95 };
/** What the originals keep small: how far the joints travel, how suddenly they change pace, and necks and backs bent too far. `ends`: as far as the first and last pose already go. */
function strain(frames, lo, hi, ends) {
  let s = 0; const last = frames.length - 1;
  for (let i = Math.max(1, lo); i <= Math.min(last, hi + 1); i++) for (const j of MAIN) { const a = at(frames[i - 1], j), b = at(frames[i], j), v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; s += Math.hypot(...v); if (i > 1) { const z = at(frames[i - 2], j); s += 14 * ((v[0] - a[0] + z[0]) ** 2 + (v[1] - a[1] + z[1]) ** 2 + (v[2] - a[2] + z[2]) ** 2); } }
  for (let i = Math.max(1, lo); i <= Math.min(last - 1, hi); i++) for (const p of [0, 1]) { const x = posture(frames[i], p); for (const k in MOST) s += Math.max(0, x[k] - Math.max(MOST[k], ends[p][k])) * (k === 'neck' ? 0.1 : 0.05); }
  return s;
}
/** Irons out swings and detours: draws part of a movement closer to the straight way, and keeps it when it is calmer and still clean. */
function iron(film, ms, rnd) {
  const pins = (film.pins || []).map(p => { let at = 0, low = 1e9; film.frames.forEach((f, i) => { let d = 0; for (const j of MAIN) for (let k = 0; k < 3; k++) d += (f[j * 3 + k] - p[j * 3 + k]) ** 2; if (d < low) { low = d; at = i; } }); return { at, f: Float32Array.from(film.frames[at]) }; }); // poses the movement must really pass through
  const strays = (l, lo, hi) => pins.some(p => p.at > lo && p.at < hi && MAIN.some(j => Math.hypot(l[p.at][j * 3] - p.f[j * 3], l[p.at][j * 3 + 1] - p.f[j * 3 + 1], l[p.at][j * 3 + 2] - p.f[j * 3 + 2]) > 0.07));
  const n = film.frames.length - 1, end = performance.now() + ms, ends = [0, 1].map(p => { const a = posture(film.frames[0], p), b = posture(film.frames[n], p); return Object.fromEntries(Object.keys(MOST).map(k => [k, Math.max(a[k], b[k])])); }); let won = 0;
  if (n < 3) return 0;
  while (performance.now() < end) {
    const w = 2 + Math.floor(rnd() * Math.min(14, n - 1)), lo = Math.floor(rnd() * (n - w + 1)), hi = lo + w, was = film.frames, next = was.slice(), much = 0.25 + rnd() * 0.75, kind = rnd(), p = rnd() < .5 ? 0 : 23, set = new Set();
    if (kind < .3) for (let j = 0; j < 46; j++) set.add(j); else if (kind < .5) for (let j = 0; j < 23; j++) set.add(p + j); else if (kind < .65) { set.add(p + J.Head); set.add(p + J.Neck); } else for (const [j] of LIMB([J.LAnkle, J.RAnkle, J.LHand, J.RHand][Math.floor(rnd() * 4)])) set.add(p + j);
    const free = rnd() < .5;
    for (let i = lo + 1; i < hi; i++) {
      const u = (i - lo) / w, f = Float32Array.from(was[i]), way = kind < .3 && !free ? blend(was[lo], was[hi], u) : null;
      for (const j of set) for (let k = 0; k < 3; k++) { const o = j * 3 + k, r = kind >= .5 ? (p + (kind < .65 ? J.LShoulder : j - p < 10 ? J.LHip + ((j - p) & 1) : J.LShoulder + ((j - p) & 1))) * 3 + k : -1; // limbs and heads are straightened as seen from the body they hang on
        const goal = way ? way[o] : r >= 0 ? was[i][r] + (was[lo][o] - was[lo][r]) * (1 - u) + (was[hi][o] - was[hi][r]) * u : was[lo][o] * (1 - u) + was[hi][o] * u; f[o] += (goal - f[o]) * much; }
      next[i] = fit(f, grips(film, i), 24, 0.3);
    }
    if (strays(next, lo, hi)) continue;
    const a = strain(was, lo, hi, ends), b = strain(next, lo, hi, ends); if (b > a - 0.04) continue;
    const old = score(film, lo, hi); film.frames = next; const now = score(film, lo, hi);
    if (now.s > old.s + (a - b) * 0.5 || now.hits.filter(h => !h.deep).length > old.hits.filter(h => !h.deep).length || now.hits.length > old.hits.length) film.frames = was; else won++;
  }
  return won;
}
onmessage = ({ data: job }) => {
  if (job.iron) {
    let seed = job.id * 7919 + (job.seed || 13); const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, film = { ...job.film }, { list, where } = finer(film.frames, 0.3); film.frames = list; if (film.letGo < Infinity) film.letGo = where[Math.min(film.letGo, where.length - 1)]; const kept = new Set(where); film.frames = list.map((f, i) => (kept.has(i) ? f : fit(f, grips(film, i), 60, 0.12))); const won = iron(film, job.ms, rnd); mend(film);
    let q = score(film, 0, film.frames.length - 1); if (q.hits.length) { repair(film, job.ms * .3, rnd); mend(film); q = score(film, 0, film.frames.length - 1); }
    postMessage({ ...job.film, id: job.id, swap: job.swap, name: job.name, won, x: q.hits.filter(h => !h.deep).length, deep: q.hits.length, frames: film.frames, letGo: film.letGo }); return;
  }
  let seed = job.id * 7919 + (job.seed || 13); const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, t0 = performance.now(), made = [];
  const add = (name, film, cost) => { const q = score(film, 0, film.frames.length - 1); made.push({ name, cost, film, s: q.s + cost, x: q.hits.filter(h => !h.deep).length }); };
  if (job.direct) { const { list, where } = finer(job.direct.frames, job.clip ? job.most || 9 : 0.24); add('direct', { ...job.direct, frames: list, letGo: job.direct.letGo === Infinity ? Infinity : where[Math.min(job.direct.letGo, where.length - 1)] }, job.routes.length ? 3 : 0); }
  if (job.direct && !job.clip && !job.polish && !job.routes.length) for (const [around, n, grip] of [[0, 20, 1], [1, 18, 1], [-1, 18, 1], [0, 20, 0]]) { // other ways round
    if (!grip && !job.keep.length) continue; const align = alignTo(job.target, job.a), b = applyTransform(align, job.target), keep = grip ? job.keep : [];
    add(`way ${around} ${n}${grip ? '' : ' (free)'}`, { frames: between(job.a, b, keep, { n, around, folded: true }), keep, align, letGo: Infinity }, Math.abs(around) * 2 + (grip ? 0 : 3));
  }
  for (const r of job.routes) { add(r.words, along(r.frames, job.a, job.target, job.keep), r.cost * .4); if (job.keep.length) add(r.words + ' (free)', along(r.frames, job.a, job.target, []), r.cost * .4 + 3); }
  made.sort((p, q) => p.s - q.s); const first = made.slice(0, 4);
  for (const m of first) { thicken(m.film); repair(m.film, job.ms / first.length, rnd); mend(m.film); if (score(m.film, 0, m.film.frames.length - 1).hits.length) { repair(m.film, job.ms / first.length / 2, rnd); mend(m.film); } const q = score(m.film, 0, m.film.frames.length - 1); m.end = q.s + m.cost; m.x1 = q.hits.filter(h => !h.deep).length; m.d1 = q.hits.length - m.x1; if (!q.hits.length && m === first[0]) break; }
  const done = first.filter(m => m.end != null).sort((p, q) => p.end - q.end), best = done[0], f = best.film;
  postMessage({ id: job.id, swap: job.swap, name: best.name, x0: made.find(m => m.name === 'direct')?.x, x: best.x1, deep: best.d1, s: +best.end.toFixed(1), others: done.slice(1).map(m => `${m.x1}/${m.end.toFixed(1)} ${m.name}`), frames: f.frames, keep: f.keep, align: f.align, letGo: f.letGo, ms: Math.round(performance.now() - t0) });
};
