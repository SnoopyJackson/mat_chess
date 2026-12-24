// Checks for the moves beyond the ones on show: possible, sound, and found by the search.
import { applyTransform, identity, perform } from '../src/data/grapplemap.js';
import { GUARDS, KIND } from '../src/data/semantics.js';
import { Career } from '../src/game/career.js';
import { understandMove } from '../src/game/language.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { ways } from '../src/game/reach.js';
import { OPENING, findNode } from '../src/game/training.js';
import { LINKED, glideEdge } from '../src/data/flow.js';
import { wishes } from '../src/data/basics.js';
import { motion } from './motion.js';

export function extraChecks(g, check) {
  const open = findNode(g, OPENING), all = (n, r) => [...n.moves[r], ...n.extra[r]], pulls = (n, r) => all(n, r).filter(m => GUARDS.has(g.nodes[m.to].family) && m.destRole === 1);
  const up = [...new Set(wishes(g.nodes).filter(w => w.b.name === 'Pull closed guard').map(w => w.n))], can = up.filter(n => pulls(n, 0).length || pulls(n, 1).length); check('guard can be pulled from most positions where both stand', up.length > 45 && can.length >= up.length * 0.7, `${can.length} of ${up.length}, ${pulls(open, 1).length} ways from the start`); // from the others you are behind them, in the middle of a throw, or holding a leg
  check('a guard pull is on show at the start', [0, 1].every(r => open.moves[r].some(m => /^Pull/.test(m.name))));
  const twice = g.nodes.flatMap(n => [0, 1].filter(r => new Set(all(n, r).map(m => m.id)).size !== all(n, r).length)); check('no move is listed twice', !twice.length, twice.length);
  // Added techniques are GrappleMap steps joined by small adjustments. The steps are trusted, the joins are ours: they must hold and nothing may go through anything.
  const added = g.nodes.flatMap(n => [0, 1].flatMap(r => all(n, r).filter(m => m.basic))); let join = 0, off = 0;
  for (let i = 0; i < 120; i++) { const m = added[(i * 7919) % added.length], t = perform(g, m, identity()), end = applyTransform(t.at, g.nodes[t.to].frame); if (m.destRole !== (m.role ^ t.at.swap)) off++; for (let k = 0; k < 138; k++) join = Math.max(join, Math.abs(t.frames[0][k] - g.nodes[m.from].frame[k]), Math.abs(t.frames[t.frames.length - 1][k] - end[k])); }
  check('added techniques join up', added.length > 3000 && join < 0.05 && !off, `${added.length} moves, ${(join * 100).toFixed(1)} cm`);
  const gift = added.filter(m => { const s = g.nodes[m.to].subs; return s.length && s.every(x => x.by !== m.destRole); }); check('no added technique hands over a submission', !gift.length, gift.map(m => m.id).join(' '));
  const bare = added.filter(m => !m.links[0].via.real).length; check('most added techniques contain a recorded step', bare < added.length * 0.35, `${added.length - bare} of ${added.length}`);
  const slides = LINKED.filter(([a, b]) => a < b), bad = []; let deep = 0, bone = 0;
  for (let i = 0; i < 60; i++) { const [a, b] = slides[(i * 7919) % slides.length], q = motion(glideEdge(g.nodes[a], g.nodes[b]).frames, 4); deep = Math.max(deep, q.depth); bone = Math.max(bone, q.bone); if (q.through.length) bad.push(`${a}-${b}`); }
  check('nothing goes through anything in the adjustments', !bad.length && deep < 200 && bone < 20, `${slides.length} pairs, 60 checked: overlap ${deep} mm, bone ${bone} mm ${bad.join(' ')}`);
  for (const n of g.nodes) for (const m of [...n.moves.flat(), ...n.extra.flat()]) for (const l of m.links) for (const e of l.via?.parts || []) if (!e.ready()) e.fill(e.ends()); // from here on a stand-in is enough
  let gap = 0, turned = 0; for (const n of g.nodes) for (const m of n.extra.flat()) if (!m.basic) { const t = perform(g, m, identity()), end = applyTransform(t.at, g.nodes[t.to].frame); if (m.destRole !== (m.role ^ t.at.swap)) turned++; for (let i = 0; i < 138; i++) gap = Math.max(gap, Math.abs(t.frames[0][i] - n.frame[i]), Math.abs(t.frames[t.frames.length - 1][i] - end[i])); }
  check('hidden moves join up too', gap < 0.05 && !turned, `${(gap * 100).toFixed(1)} cm`);
  const m = new Match({ graph: g, career: new Career({ getItem: () => null, setItem() {} }), opponent: OPPONENTS.kenji, start: open.id, side: 1 }), say = q => understandMove(q, m.options('p', true), KIND); check('asking for a guard pull finds only guard pulls', say('pull guard').length >= 4 && say('pull guard').every(o => /^Pull/.test(o.name)), say('pull guard').map(o => o.name).join(', '));
  const named = g.nodes.filter(n => !n.vague), seen = new Set([0, 1].flatMap(r => [...ways(g, open, r, 9).values()].map(x => x.node.id))), lost = named.filter(n => !seen.has(n.id)); check('search can lead to nearly every position', lost.length < named.length * 0.07, `${named.length - lost.length} of ${named.length}${lost.length ? ', not: ' + lost.slice(0, 6).map(n => n.name).join(', ') : ''}`);
}
