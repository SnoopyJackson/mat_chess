/** Runs simulation jobs on a few workers and resolves with every result, in order. See worker.js for a job. */
export function crew(jobs, size = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2))) {
  return new Promise((done, fail) => {
    const out = [], queue = jobs.map((j, id) => ({ ...j, id })), team = []; let left = queue.length;
    const next = w => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate(); };
    for (let i = 0; i < Math.min(size, jobs.length); i++) {
      const w = new Worker(new URL('worker.js', import.meta.url), { type: 'module' }); team.push(w);
      w.onmessage = ({ data }) => { out[data.id] = data; if (!--left) done(out); next(w); };
      w.onerror = e => { team.forEach(x => x.terminate()); fail(new Error(e.message || 'worker failed')); }; next(w);
    }
  });
}
