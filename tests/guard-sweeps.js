// Sweeps that were missing, as rough guides: pieces of recorded or finished movements laid one after another, with worked-out
// frames where two pieces do not meet. worked.js and gi-films.js clean them. The player who sweeps is always G.
import { alignTo, between, mirrored, swapped } from '../src/gi/pose.js';
import { applyTransform } from '../src/data/grapplemap.js';

export const flip = l => l.map(f => swapped(f)), mirror = l => l.map(f => mirrored(f)), back = l => [...l].reverse();
/** A piece of a movement, from share a to share b. */
export const cut = (l, a, b = 1) => l.slice(Math.round(a * (l.length - 1)), Math.round(b * (l.length - 1)) + 1);
/** Pieces in a row. A number between two pieces is how many frames the change takes. */
export function join(...parts) {
  let out = null, gap = 0;
  for (const p of parts) {
    if (typeof p === 'number') { gap = p; continue; } const l = Array.isArray(p) ? p : [p]; if (!out) { out = [...l]; continue; }
    const last = out[out.length - 1], t = alignTo(l[0], last), m = l.map(f => applyTransform(t, f)); if (gap) out.push(...between(last, m[0], [], { n: gap + 2, folded: true }).slice(1, -1)); out.push(...(gap ? m : m.slice(1))); gap = 0;
  }
  return out;
}
