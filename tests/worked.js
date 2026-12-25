// Workbench helpers for more.js: make the films, clean them in parallel, measure them, show them.
import { film, jobs, middle, thinned } from './stand.js';
import { code } from './finishes.js';
import { run } from './gi-films.js';
import { motion } from './motion.js';
import { pose, shelf, spelled } from './more.js';
export const say = q => `${q.depth} mm ${q.where} @${q.when}, step ${q.step}, spin ${q.spin}, air ${q.air}, through: ${[...new Set(q.through)]}`;
export function raw(graph, gi, poses, films, names) { const s = shelf(graph, poses); return names.map(n => ({ name: n, frames: film(s, spelled(s, films[n], gi)) })); }
export async function clean(list, ms = 12000, size = 6, seed) { const made = await run(jobs(list.map((x, id) => ({ ...x, id })), ms, seed), size); return list.map((x, id) => ({ name: x.name, frames: thinned(made.find(r => r.id === id).frames, x.most) })); }
export const report = list => list.map(x => `${x.name}: ${x.frames.length} fr, ${say(motion(x.frames))}`).join('\n');
/** Everything for the console in one go: (await import('/tests/worked.js')).open(app). */
export async function open(app, set = 'more') {
  await (await import('./bench.js')).open(app); const [{ sheet }, M, S, P] = await Promise.all(['./sheet.js', './more.js', './stand.js', './more-poses.js'].map(x => import(x))), N = app.graph.nodes, w = window;
  document.querySelector('#screens')?.style.setProperty('visibility', 'hidden');
  const four = [[.6, .35], [2.2, .35], [3.7, .35], [0, 1.5]], pic = (ids, v = four, W = 300, h = 230, ac = 4) => { sheet(app, ids.map(i => (typeof i === 'number' ? { name: i + ' ' + N[i].title.slice(0, 34), frame: N[i].frame } : i.frame ? i : { name: i, frame: M.pose(app.graph, i, w.MOREP) })), { views: v, w: W, h, across: ac }); };
  const load = async () => { const get = f => import(`./${f}.js?${Date.now()}`); w.MOREP = Object.values(await get(set + '-poses'))[0]; const m = await get(set + '-moves'); w.FL = m.FILMS; w.BK = m.BACK; M.forget(); };
  const strip = (names, o = {}) => w.strips(names.map(n => (typeof n === 'string' ? w.CL[n] || w.RW[n] : n)), { n: 7, across: 7, w: 173, h: 140, ...o });
  const raws = names => { const o = []; for (const n of names) try { w.RW[n] = raw(app.graph, w.gi, w.MOREP, w.FL, [n])[0]; } catch (e) { o.push(n + ': ' + e.message); } return o.concat(report(names.filter(n => w.RW[n]).map(n => w.RW[n]))).join('\n'); };
  const cleans = async (names, ms, seed) => { const l = await clean(names.map(n => w.RW[n]), ms, 6, seed); for (const x of l) w.CL[x.name] = x; return report(l); };
  const far = (a, b) => M.best(N[a]?.frame || M.pose(app.graph, a, w.MOREP), N[b]?.frame || M.pose(app.graph, b, w.MOREP));
  Object.assign(w, { M, ST: S, pic, load, strip, raws, cleans, far, RW: w.RW || {}, CL: w.CL || {}, E: app.graph.edges }); await load(); return 'ready';
}
/** The text for data/MatChess.txt: positions, then movements, then the ways back. */
export function text(graph, poses, films, back, made, only = () => true) {
  const wrap = t => t.replace(/ from headquarters$/, ''), names = Object.keys(poses).filter(only), put = (t, by, f) => `${t}\nproperties: ${by}\n${middle(f).map(code).join('\n')}`;
  return [...names.map(n => `${n}\ntags: ${poses[n].tags}\n${code(middle([pose(graph, n, poses)])[0])}`),
    ...Object.keys(films).filter(only).map(n => put(films[n].title || wrap(n), films[n].by, made[n].frames)), ...back.filter(b => only(b[0])).map(([n, t, by]) => put(t, by, [...made[n].frames].reverse()))].join('\n') + '\n';
}
/** Several tries at once, the best one kept: nothing through a body first, then depth, then jumps. */
export const mark = q => q.through.length * 1000 + Math.max(0, q.depth - 80) * 3 + Math.max(0, q.step - 32) * 4 + Math.max(0, q.spin - 45) + q.depth / 10;
export async function tries(list, seeds, ms = 14000, size = 6) {
  const all = seeds.flatMap(seed => list.map(x => ({ ...x, seed }))), made = await run(all.map((x, id) => ({ ...jobs([{ ...x, id }], ms, x.seed)[0], most: x.jump || .16 })), size), out = {};
  for (const r of made) { const x = all[r.id], frames = thinned(r.frames, x.most), v = mark(motion(frames)); if (!out[x.name] || v < out[x.name].v) out[x.name] = { name: x.name, frames, v }; } return Object.values(out);
}
