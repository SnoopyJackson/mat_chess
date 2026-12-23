// Measures gi films: biggest step, bone error, overlap and depth below the mat. await films(gi)
import { inspect } from '../src/gi/pose.js';
export async function films(gi, only = null) {
  const out = [];
  for (const m of gi.moves) {
    if (only && !only.includes(m.id)) continue; const f = gi.film(m.id), t = f.frames.map((x, i) => inspect(x, { grips: i < f.letGo ? f.keep : [] })), top = k => Math.max(...t.map(x => x[k])); let step = 0, at = 0;
    f.frames.forEach((x, i) => { if (i) for (let j = 0; j < 138; j += 3) { const d = Math.hypot(x[j] - f.frames[i - 1][j], x[j + 1] - f.frames[i - 1][j + 1], x[j + 2] - f.frames[i - 1][j + 2]); if (d > step) { step = d; at = i; } } });
    const w = t.reduce((a, b) => (b.bump > a.bump ? b : a)); out.push({ id: m.id, name: m.name, way: `${m.from}>${m.to}`, step: Math.round(step * 100), at, grip: top('grip'), bone: top('bone'), bump: w.bump, where: w.where, floor: top('floor') }); await new Promise(r => setTimeout(r, 0));
  }
  return out;
}
/** Contact sheet of films, one row each. */
export function strip(gi, ids, o = {}) {
  sheet(ids.flatMap(id => { const m = gi.moves[id], f = gi.film(id), n = f.frames.length - 1; return [0, .2, .35, .5, .65, .8, 1].map((t, i) => { const k = Math.round(t * n); return { name: i ? '' : `${id} ${m.name} (${m.by}${m.flip ? ' flip' : ''}) ${m.from}>${m.to}`, frame: f.frames[k], grips: k < n ? f.keep : f.after, views: [[o.az ?? .5, .35]] }; }); }), { cols: 7, w: 199, h: o.h ?? 124, zoom: 1.35 });
}
