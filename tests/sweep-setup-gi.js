// The gi half of sweep-setup.js. BG[id] is the best film so far; goGi(jobs, seeds) tries again and keeps the better one.
import { motion } from './motion.js';
import { natural } from './natural.js';
import * as GF from './gi-films.js';
import { mark } from './worked.js';
export function up(gi) {
  const w = window, pack = d => ({ ...d, frames: d.frames.map(f => [...f].map(v => Math.round(v * 1e4))), letGo: d.letGo === Infinity ? -1 : d.letGo }), open = d => ({ ...d, letGo: d.letGo < 0 ? Infinity : d.letGo, frames: d.frames.map(f => Float32Array.from(f, v => v / 1e4)) });
  w.BG = Object.fromEntries(Object.entries(JSON.parse(sessionStorage.getItem('sweep-gi') || '{}')).map(([k, d]) => [k, open(d)]));
  w.saveGi = () => sessionStorage.setItem('sweep-gi', JSON.stringify(Object.fromEntries(Object.entries(w.BG).map(([k, d]) => [k, pack(d)]))));
  w.rate = f => { const q = motion(f), a = natural(f); return { q, a, v: mark(q) + Math.max(0, a.neck - 60) * 2 + Math.max(0, a.detour - 380) }; };
  w.goGi = (jobs, seeds = [13, 101, 977], size = 6) => { w.TR = 'run'; const t = Date.now(), all = seeds.flatMap(seed => jobs.map(j => ({ ...j, seed }))); return GF.run(all, size).then(o => { for (const d of o) { const v = w.rate(d.frames).v; if (!w.BG[d.id] || v < w.BG[d.id].v) w.BG[d.id] = { ...d, v }; } w.saveGi(); w.TR = `${(Date.now() - t) / 1000 | 0}s\n` + w.tellGi(jobs.map(j => j.id)); }).catch(e => { w.TR = 'ERR ' + e.stack; }); };
  w.tellGi = ids => ids.map(i => { const d = w.BG[i]; if (!d) return i + ' none'; const { q, a } = w.rate(d.frames), m = gi.moves[i]; return `${i} ${m.from}>${m.to} ${m.name}: ${d.frames.length} fr, ${q.depth} mm ${q.where} @${q.when} st${q.step} thr ${[...new Set(q.through)]} neck${a.neck} det${a.detour} turns${a.turns}`; }).join('\n');
  w.showGi = ids => w.strips(ids.map(i => ({ name: i + ' ' + gi.moves[i].name, frames: w.BG[i].frames })), { n: 8, across: 8, w: 100, h: 100 });
  w.guide = (id, frames, ms = 14000) => ({ ...GF.polish([GF.guided(gi, id, frames, gi.moves[id].name)], gi, ms)[0], clip: true, most: .15 });
  return Object.keys(w.BG).length;
}
