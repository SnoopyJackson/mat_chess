// The repairs of heal-worker.js for many films at once: [{ id, frames, gi, keep, letGo }] -> the same with better frames.
export const heal = (list, size = 6) => new Promise(done => {
  const queue = [...list], out = []; let left = queue.length; if (!left) return done(out);
  const next = w => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate(); };
  for (let i = 0; i < Math.min(size, list.length); i++) { const w = new Worker(new URL('heal-worker.js', import.meta.url), { type: 'module' }); w.onerror = e => { out.push({ error: e.message }); if (!--left) done(out); next(w); }; w.onmessage = ({ data }) => { out.push(data); if (!--left) done(out); next(w); }; next(w); }
});
