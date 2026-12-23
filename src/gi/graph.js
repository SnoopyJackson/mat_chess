// The gi graph. Its own positions, its own moves, separate from GrappleMap's no-gi graph.
// Nothing is solved until it is needed: a position takes about a tenth of a second.
import { applyTransform, identity } from '../data/grapplemap.js';
import { LESSONS } from './lessons.js';
import { MOVES } from './moves.js';
import { alignTo, between, inspect, mirrored, solve, swapped } from './pose.js';
import { POSITIONS } from './positions.js';
import { wrapOf } from './wrap.js';

const swapText = t => t.replace(/[TG]\./g, m => (m === 'T.' ? 'G.' : 'T.'));

export class GiGraph {
  constructor(nodes, corrections = {}, edges = []) { this.nodes = nodes; this.edges = edges; this.frames = {}; this.version = 1; this.corrections = corrections; this.keys = Object.keys(POSITIONS); this.moves = MOVES.map((m, id) => ({ ...m, id })); this.solved = {}; this.films = {}; }
  position(key) {
    if (this.solved[key]) return this.solved[key];
    const d = POSITIONS[key], fix = this.corrections[key]; let f = this.nodes[d.seed].frame; if (d.swap) f = swapped(f); if (d.mirror) f = mirrored(f);
    const frame = fix ? Float32Array.from(fix) : this.frames[key] || solve(f, d, { hold: d.hold ?? 0.02, loose: d.loose });
    return this.solved[key] = { key, ...d, ...LESSONS[key], frame, corrected: !!fix, truth: inspect(frame, d), wrap: wrapOf(d.wrap, d.grips), wrapKind: d.wrap };
  }
  nameOf(key) { return POSITIONS[key].name; }
  /** Prepare every film in the background, the moves out of `keys` first. Without workers they are made when needed. */
  prepare(first = null) {
    if (typeof Worker === 'undefined' || this.noWorker) return;
    if (!this.worker) try {
      this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      this.worker.onerror = () => { this.noWorker = true; this.worker = null; };
      this.worker.onmessage = ({ data }) => { if (data.version !== this.version || !data.made) return; for (const [k, f] of data.poses) if (!this.solved[k]) this.frames[k] = f; this.films[data.key] ||= data.made; this.onFilm?.(); };
    } catch { this.noWorker = true; return; }
    if (this.sent !== this.version) {
      this.sent = this.version; const nodes = {}, edges = {}; for (const k of this.keys) { const s = POSITIONS[k].seed; nodes[s] = { frame: this.nodes[s].frame }; } for (const m of this.moves) for (const e of m.clip?.edges || []) edges[e] = { frames: this.edges[e].frames };
      this.worker.postMessage({ start: true, version: this.version, nodes, edges, corrections: this.corrections });
    }
    if (first) this.worker.postMessage({ first });
  }
  ready(id, swap = false) { return !!this.films[id + (swap ? 's' : '')]; }
  /** A person's own version of a pose. null goes back to the original. */
  correct(key, frame) { if (frame) this.corrections[key] = [...frame].map(v => +v.toFixed(4)); else delete this.corrections[key]; this.version++; this.solved = {}; this.frames = {}; this.films = {}; }
  from(key) { return this.moves.filter(m => m.from === key); }
  into(key) { return this.moves.filter(m => m.to === key); }
  /** The slow part of a film: only numbers, so a worker can do it. `swap`: from standing, the other player starts it. */
  make(id, swap = false) {
    const m = this.moves[id], A = this.position(m.from).frame, a = swap ? swapped(A) : A, from = this.position(m.from).grips, b = this.position(m.to), target = m.flip ? swapped(b.frame) : b.frame;
    const after = m.flip ? b.grips.map(swapText) : b.grips, keep = m.clip ? m.clip.hold : from.filter(g => after.includes(g) && !/tail/.test(g)), join = (...l) => l.reduce((x, y) => [...x, ...y.slice(1)]);
    let start = a, frames = null;
    if (m.clip) { // a throw from GrappleMap, with the hands put onto the gi
      let at = null; const raw = join(...m.clip.edges.map(e => this.edges[e].frames.map(f => { if (m.clip.mirror) f = mirrored(f); return m.flip ? swapped(f) : f; })).map((l, i, all) => { if (!i) { at = alignTo(l[0], a); return l.map(f => applyTransform(at, f)); } const prev = applyTransform(at, all[i - 1][all[i - 1].length - 1]); at = alignTo(l[0], prev); return l.map(f => applyTransform(at, f)); }));
      const held = raw.map(f => solve(f, { grips: keep }, { steps: 90, hold: 0.2 })); start = held[held.length - 1]; frames = join(between(a, held[0], keep, { n: m.clip.lead || 4 }), held);
    } else if (m.through) { const mid = this.position(m.through).frame, way = applyTransform(alignTo(mid, a), mid); frames = between(a, way, keep, { n: 7 }); start = way; }
    const letGo = m.clip ? frames.length : Infinity; // after a throw lands, the hands leave for their new grips
    const align = alignTo(target, start), end = applyTransform(align, target);
    frames = m.clip ? join(frames, between(start, end, [], { n: 6 })) : m.through ? join(frames, between(start, end, keep, { n: 9 })) : between(a, end, keep, { n: m.frames, around: m.around, via: m.via });
    return { frames, keep, align, letGo };
  }
  /** The move as frames, starting exactly at the position's own pose. */
  film(id, swap = false) {
    const key = id + (swap ? 's' : ''); if (this.films[key]?.after) return this.films[key];
    const m = this.moves[id], a = this.position(m.from), b = this.position(m.to), after = m.flip ? b.grips.map(swapText) : b.grips, made = this.films[key] || this.make(id, swap);
    return this.films[key] = { ...made, lost: a.grips.filter(g => !after.includes(g)), made: after.filter(g => !a.grips.includes(g)), after, wrapA: a.wrap, wrapB: b.wrap };
  }
}
export { swapText };
export { identity };
