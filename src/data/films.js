// Small adjustments between GrappleMap positions are worked out when somebody first looks at them. That
// takes a moment on a phone, so a worker does the ones that are likely to be next.
import { FRAME } from './grapplemap.js';
import { blend, solve } from '../gi/pose.js';

/** A small adjustment: every body part swings straight to its new place, with true bones. */
export function glide(a, b, n = 6) {
  const ease = t => t * t * (3 - 2 * t), list = [a];
  for (let i = 1; i < n; i++) list.push(solve(blend(a, b, ease(i / n)), { folded: true }, { steps: 14, hold: 0.3 }));
  return [...list, b];
}

/** An edge between two GrappleMap positions whose frames are made on demand. */
export function filmEdge(data, a, b) {
  let frames = null; const edge = { ...data, ends: () => [a, typeof b === 'function' ? b() : b], ready: () => !!frames, fill: f => { frames ||= f; } };
  Object.defineProperty(edge, 'frames', { get: () => frames ||= glide(...edge.ends()) }); return edge;
}

let worker = null, broken = false, waiting = new Map(), told = null;
const toMake = moves => { const list = []; for (const m of moves) for (const l of m.links || []) for (const e of l.via?.parts || []) if (!e.ready()) list.push(e); return list; };
export const filmed = move => broken || !toMake([move]).length;
/** Make these next, forgetting earlier wishes that have not been started. `then` runs after each one. */
export function prepareFilms(moves, then = null) {
  told = then; const list = toMake(moves); if (broken || !list.length) return;
  try {
    if (!worker) {
      worker = new Worker(new URL('./films-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => { const e = waiting.get(data.id); waiting.delete(data.id); if (!e || !data.frames || data.frames[0].length !== FRAME) return; e.fill(data.frames); told?.(); };
      worker.onerror = () => { broken = true; waiting.clear(); };
    }
    waiting = new Map(list.map(e => [e.id, e]));
    worker.postMessage(list.map(e => ({ id: e.id, ends: e.ends() })));
  } catch { broken = true; }
}
