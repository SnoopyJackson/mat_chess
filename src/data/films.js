// Movements that GrappleMap does not contain are worked out when somebody first looks at them. That
// takes a few tenths of a second each, so a worker does the ones that are likely to be next.
import { FRAME } from './grapplemap.js';
import { between } from '../gi/pose.js';

/** From one pose to another with true bones, solid bodies and nothing below the mat. */
export const film = (a, b) => between(a, b, [], { n: 10, folded: true });

/** An edge between two GrappleMap positions whose frames are made on demand. */
export function filmEdge(data, a, b) {
  let frames = null; const edge = { ...data, ends: () => [a, typeof b === 'function' ? b() : b], ready: () => !!frames, fill: f => { frames ||= f; } };
  Object.defineProperty(edge, 'frames', { get: () => frames ||= film(...edge.ends()) }); return edge;
}

let worker = null, broken = false, waiting = new Map(), told = null;
const toMake = moves => { const list = []; for (const m of moves) for (const l of m.links || []) if (l.via?.ready && !l.via.ready()) list.push(l.via); return list; };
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
