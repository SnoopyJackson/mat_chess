// Finds things to study: a search over topics, positions and moves, and what to do from each.
import { also } from '../data/aliases.js';
import { FAMILY, KIND } from '../data/semantics.js';
import { near, words } from '../game/language.js';
import { SHOW, TOPICS } from './topics.js';

const text = x => [...x.tags, x.title.toLowerCase()].join(' ');
const sign = r => (r ? -1 : 1);
// Escapes only count from the position they escape.
const START = { escside: ['side', 'north', 'knee'], escmount: ['mount'], escback: ['back'], escturtle: ['turtle'], comeup: ['half', 'turtle', 'butterfly'] };
// Which topic explains a technique added in basics.js, where its name or destination would point to the wrong one. null: none fits.
const NOTES = {
  'Pull closed guard': 'pull', 'Pull butterfly guard': 'pull', 'Pull half guard': 'pull', 'Pull to De La Riva guard': 'pull', 'Sit to open guard': 'pull', 'Pull to single leg X': 'pull',
  'Single leg X': 'xguard', 'Under to X-guard': 'xguard', 'Butterfly hooks in': 'butterfly', 'Hip bump sweep': 'hipbump', 'Sit back to guard': 'escturtle', 'Stand up from turtle': 'escturtle',
  'Turn to turtle': 'escturtle', 'Hip escape to butterfly': null, 'Hip escape to closed guard': null, 'Slide out to half guard': 'escback', 'Turn in to face them': 'escback', 'Bridge and roll': 'escmount',
  'Take the back': 'back', 'Hooks in': 'back', 'Toreando pass': 'xpass', 'Over-under pass': 'overunder', 'Flatten the half guard': 'backstep', 'S-mount': 'mount', 'Sprawl': 'snapdown', 'Back step': 'backstep',
  'Technical stand-up': null, 'Stand up in the guard': null, 'Step back to standing': null, 'Break the guard open': null, 'Body lock': null, 'Collar tie': null, 'Mounted triangle': 'triangle',
};
const ESCAPE = { side: 'escside', knee: 'escside', north: 'escside', mount: 'escmount' };
export const real = m => !m.undo && !m.shift && !m.combo;

export class Library {
  constructor(graph) {
    this.graph = graph; this.moves = []; this.byId = new Map();
    const shown = new Map(); // techniques added by the game exist from many positions: lists show the closest fit of each
    for (const n of graph.nodes) for (const m of [...n.moves.flat(), ...n.extra.flat()]) if (real(m)) {
      const key = `${m.id}/${m.role}`, e = m.basic ? m.links[0].via : graph.edges[m.edge], item = { key, move: m, from: n, to: graph.nodes[m.to], edge: e, named: e.title.length > 2 && !/^\W+$/.test(e.title) };
      this.byId.set(key, item); if (!m.basic) this.moves.push(item); else if (!(shown.get(m.edge)?.move.near <= m.near)) shown.set(m.edge, item);
    }
    this.moves.push(...shown.values());
    this.topics = TOPICS.map(t => ({ ...t, positions: t.n ? graph.nodes.filter(n => !n.vague && t.n.test(text(n))) : [], moves: t.m ? this.moves.filter(x => t.m.test(text(x.edge)) && (t.role == null || x.move.role === t.role) && (!t.kinds || t.kinds.includes(x.move.kind)) && (!START[t.id] || START[t.id].includes(x.from.family))) : [] }));
    for (const t of this.topics) if (!t.m) { const from = new Set(t.positions); t.moves = this.moves.filter(x => x.named && from.has(x.from) && (t.role == null || x.move.role === t.role) && x.move.kind !== 'grip'); }
    for (const t of this.topics) { // submissions also show every position and entry the game recognises as one
      if (t.sub) { const has = (n, r) => n.subs.some(s => s.name === t.sub && (r == null || s.by === r)); t.positions = [...new Set([...t.positions, ...graph.nodes.filter(n => has(n))])]; t.moves = [...new Set([...t.moves, ...this.moves.filter(x => has(x.to, x.move.destRole))])]; }
      const s = SHOW[t.id]; t.show = typeof s === 'string' ? { node: graph.nodes.find(n => n.title.toLowerCase() === s) } : s ? { item: this.moves.find(x => x.edge.title === s[0] && x.from.title.toLowerCase().startsWith(s[1]) && (t.role == null || x.move.role === t.role)) } : {};
    }
    this.index = [
      ...this.topics.map(t => ({ type: 'topic', item: t, name: words(`${t.name} ${t.alias || ''}`), also: words(also(t.name)), more: words(t.cat) })),
      ...graph.nodes.filter(n => !n.vague).map(n => ({ type: 'position', item: n, name: words(n.name), also: words(also(n.name + ' ' + n.title)), more: words(n.title + ' ' + n.tags.join(' ').replace(/_/g, ' ') + ' ' + FAMILY[n.family].name) })),
      ...this.moves.filter(x => x.named).map(x => ({ type: 'move', item: x, name: words(x.move.name), also: words(also(x.move.name + ' ' + x.move.old)), more: words(`${x.move.old} ${x.edge.tags.join(' ').replace(/_/g, ' ')} ${KIND[x.move.kind].name} ${x.from.name} ${x.to.name}`) })),
    ];
  }
  /** Every word has to match something; failing that, all but one. Matches in the name count most. */
  search(q) { const h = this.match(q, 0); return h.topic.length || h.position.length || h.move.length ? h : this.match(q, 1); }
  match(q, spare) {
    const want = [...new Set(words(q))]; if (want.length <= spare) return { topic: [], position: [], move: [] };
    const hits = { topic: [], position: [], move: [] };
    for (const x of this.index) {
      let s = 0, miss = spare;
      for (const w of want) { const a = Math.max(0, ...x.name.map(y => near(w, y)), ...x.also.map(y => near(w, y) * 0.8)), b = Math.max(0, ...x.more.map(y => near(w, y))) * 0.4; if (!a && !b && miss-- <= 0) { s = 0; break; } s += Math.max(a, b); }
      if (s) hits[x.type].push([x.item, s - x.name.length * 0.02]);
    }
    for (const k in hits) hits[k] = hits[k].sort((a, b) => b[1] - a[1]).map(x => x[0]);
    return hits;
  }
  /** How much better off `role` is after the move, by the game's own evaluation. */
  worth(m) { return sign(m.destRole) * this.graph.nodes[m.to].value - sign(m.role) * this.graph.nodes[m.from].value; }
  options(node, role) { return [...node.moves[role], ...node.extra[role]].filter(real).map(m => this.byId.get(`${m.id}/${m.role}`)).filter(Boolean).sort((a, b) => this.worth(b.move) - this.worth(a.move)); }
  entries(node) { return this.moves.filter(x => x.to === node).slice(0, 8); }
  topicsFor(kind, x) {
    if (kind === 'position') { const t = text(x), own = this.topics.filter(p => p.n?.test(t)); return own.length ? own : this.topics.filter(p => p.family === x.family); }
    if (x.move.basic) { const own = x.move.kind === 'escape' && ESCAPE[x.from.family] || NOTES[x.move.old]; if (own || own === null) return this.topics.filter(p => p.id === own); }
    const t = text(x.edge), direct = this.topics.filter(p => p.m?.test(t)), sub = x.to.subs.find(s => s.by === x.move.destRole);
    if (direct.length) return direct;
    if (sub) return this.topics.filter(p => p.sub === sub.name);
    if (x.move.basic) { const there = this.topicsFor('position', x.to).filter(p => p.role == null || p.role === x.move.destRole); if (there.length) return there; }
    return this.topics.filter(p => p.kind === x.move.kind);
  }
  /** Shortest run of real moves by one player from here into a submission of their own. */
  chain(node, role, max = 6) {
    const seen = new Set([`${node.id}/${role}`]); let front = [{ at: node, role, path: [] }];
    for (let d = 0; d < max; d++) {
      const next = [];
      for (const s of front) for (const x of this.options(s.at, s.role)) {
        const r = x.move.destRole, key = `${x.to.id}/${r}`; if (seen.has(key)) continue; seen.add(key);
        const path = [...s.path, x]; if (x.to.subs.some(q => q.by === r && q.tight > 0.4)) return path;
        next.push({ at: x.to, role: r, path });
      }
      front = next;
    }
    return null;
  }
}
export const chainMove = path => ({ ...path[path.length - 1].move, id: 'chain', from: path[0].move.from, role: path[0].move.role, links: path.flatMap(x => x.move.links) });
