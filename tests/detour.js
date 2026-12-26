// Finds the pose where a leg is lifted over, or a body leans out of the way, when going straight from one position to the next would cut through somebody.
const VS = [{}, { mirror: true }, { swap: true }, { mirror: true, swap: true }];
/** list: [{ name, a, b, sw }] frames and whether the players trade places. Gives for each the best tries: { name, c, m, v }. */
export function detours(list, { ms = 20000, seeds = [1, 2], size = 6, one } = {}) {
  const jobs = seeds.flatMap(seed => list.map((x, i) => ({ id: i + seed * 1000, a: x.a, b: x.b, vs: one ? [x.v] : VS.filter(v => !!v.swap === !!x.sw), ms, seed }))), out = [];
  return new Promise((ok, no) => { let left = jobs.length; for (let i = 0; i < Math.min(size, jobs.length); i++) { const w = new Worker(new URL('./detour-worker.js?' + Date.now(), import.meta.url), { type: 'module' }), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); else w.terminate(); }; w.onerror = e => no(new Error(e.message)); w.onmessage = ({ data }) => { out.push({ ...data, name: list[data.id % 1000].name }); next(); if (!--left) ok(out.sort((x, y) => x.c - y.c)); }; next(); } });
}
