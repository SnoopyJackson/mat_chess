/** Measures jobs on a few workers: resolves with a Map from id to result. */
export function motions(jobs, size = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 2)), limit = Infinity) {
  return new Promise((done, fail) => {
    const out = new Map(), queue = [...jobs], team = [], t0 = performance.now(); let left = jobs.length, over = false; if (!left) return done(out);
    const stop = () => { if (over) return; over = true; team.forEach(w => w.terminate()); done(out); };
    const next = w => { if (performance.now() - t0 > limit) return stop(); const j = queue.shift(); if (j) w.postMessage(j); };
    for (let i = 0; i < Math.min(size, jobs.length); i++) { const w = new Worker(new URL('motion-worker.js', import.meta.url), { type: 'module' }); team.push(w); w.onmessage = ({ data }) => { out.set(data.id, data); if (!--left) return stop(); next(w); }; w.onerror = e => { team.forEach(x => x.terminate()); fail(new Error(e.message || 'worker failed')); }; next(w); }
  });
}
