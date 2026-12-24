// Finds GrappleMap transitions that lead from one gi position to another, for tests/gi-films.js. Every gi
// position starts from a GrappleMap pose (its seed), so real movements between two seeds show how it is done.
import { applyTransform, identity, mirrored, perform } from '../src/data/grapplemap.js';
import { glideEdge, place } from '../src/data/flow.js';
import { POSITIONS } from '../src/gi/positions.js';
import { WHO } from '../src/gi/sites.js';
import { known } from './ways.js';

const SWAP = { ...identity(), swap: 1 }, FALL = /throw|takedown|sweep|roll|flip|trip|toss|uchi|jump|mata|kick|launch|topple|upa|escape|shoot|snap|bump|attempt/i;
/** routes(move, { max, count }) -> [{ cost, steps, words, frames }], cheapest first. Left stays left: gi grips have a side. */
export function router(graph) {
  const { nodes, edges } = graph, out = nodes.map(() => []);
  for (const n of nodes) for (const l of n.links) {
    const e = edges[l.edge], to = l.reverse ? e.from : e.to, [a, b] = l.reverse ? [e.toT, e.fromT] : [e.fromT, e.toT], back = l.reverse && !e.twoWay; if (to === n.id || e.title === 'tap' || (back && FALL.test(e.title))) continue;
    out[n.id].push({ to, flip: (mirrored(a) ? 1 : 0) ^ (mirrored(b) ? 1 : 0), a: a.swap, swap: a.swap ^ b.swap, actor: e.actor, back, code: `${e.id}${l.reverse ? 'r' : ''}`, title: e.title, cost: 0.5 + 0.1 * e.frames.length + (back ? 0.9 : 0), link: l });
  }
  for (const { a, b, mean } of known(graph)) for (const [p, q] of [[a, b], [b, a]]) out[p].push({ to: q, flip: mirrored(place(nodes[p], nodes[q], false).t) ? 1 : 0, a: 0, swap: 0, actor: -1, glide: 1, code: 'g' + q, title: '~', cost: 0.5 + mean * 6, pair: [p, q] });
  const into = nodes.map(() => []); out.forEach((l, a) => l.forEach(e => into[e.to].push([a, e.cost]))); const known_ = {};
  /** The least it can cost from every pose to this one, so the search only looks where it can still arrive. */
  const left = goal => known_[goal] ||= (() => { const d = new Float64Array(nodes.length).fill(99), todo = new Set([goal]); d[goal] = 0; while (todo.size) { let n = -1; for (const k of todo) if (n < 0 || d[k] < d[n]) n = k; todo.delete(n); for (const [a, c] of into[n]) if (d[n] + c < d[a]) { d[a] = d[n] + c; todo.add(a); } } return d; })();
  return (m, { max = 6, count = 3, most = 4, swap = 0 } = {}) => {
    const A = POSITIONS[m.from], B = POSITIONS[m.to], role = WHO[m.by] ^ (A.swap ? 1 : 0) ^ swap, end = WHO[m.by] ^ (B.swap ? 1 : 0) ^ (m.flip ? 1 : 0), open = [{ id: A.seed, role, side: 0, cost: 0, path: [], glides: 0 }], seen = new Map(), found = [], h = left(B.seed); let tries = 0;
    while (open.length && found.length < count && tries++ < 20000) {
      let k = 0; for (let i = 1; i < open.length; i++) if (open[i].cost + h[open[i].id] < open[k].cost + h[open[k].id]) k = i; const s = open.splice(k, 1)[0];
      if (s.id === B.seed && s.role === end && !s.side && s.path.length) { found.push(s); continue; }
      const key = `${s.id}/${s.role}/${s.side}/${s.glides}`; if ((seen.get(key) || 0) >= count) continue; seen.set(key, (seen.get(key) || 0) + 1);
      for (const e of out[s.id]) {
        const inn = s.role ^ e.a, theirs = e.actor >= 0 && (e.back ? inn === e.actor : inn !== e.actor), cost = s.cost + e.cost + (theirs ? 1.2 : 0); if (cost + h[e.to] > max || s.path.length >= most || (e.glide && s.glides > 1) || s.path.some(p => p.to === e.to)) continue;
        if (e.to !== B.seed && nodes[e.to].subs.length) continue; open.push({ id: e.to, role: s.role ^ e.swap, side: s.side ^ e.flip, cost, path: [...s.path, { ...e, theirs }], glides: s.glides + (e.glide || 0) });
      }
    }
    return found.map(s => ({ cost: +s.cost.toFixed(1), steps: s.path.map(p => p.code), words: s.path.map(p => (p.glide ? '~' : `${p.theirs ? 'they ' : ''}${p.back ? 'undo ' : ''}${p.title}`) + '>' + nodes[p.to].title.slice(0, 26)).join(' | '), get frames() { return play(graph, m, s.path.map(p => p.code), swap); } }));
  };
}
/** The frames of a route, players in gi order (0 = T, 1 = G). */
export function play(graph, m, steps, swap = 0) {
  const A = POSITIONS[m.from]; let cur = A.seed; const links = steps.map(s => { const g = s[0] === 'g', e = g ? null : graph.edges[parseInt(s, 10)], l = g ? { via: glideEdge(graph.nodes[cur], graph.nodes[+s.slice(1)]), reverse: false } : { edge: e.id, reverse: s.endsWith('r') }; cur = g ? +s.slice(1) : l.reverse ? e.from : e.to; return l; });
  return perform(graph, { from: A.seed, links }, (A.swap ? 1 : 0) ^ swap ? SWAP : identity()).frames;
}
export { applyTransform };
