// Checks for the moves beyond the ones on show: possible, sound, and found by the search.
import { applyTransform, identity, perform } from '../src/data/grapplemap.js';
import { GUARDS, KIND } from '../src/data/semantics.js';
import { Career } from '../src/game/career.js';
import { understandMove } from '../src/game/language.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { ways } from '../src/game/reach.js';
import { OPENING, findNode } from '../src/game/training.js';
import { inspect } from '../src/gi/pose.js';

export function extraChecks(g, check) {
  const open = findNode(g, OPENING), all = (n, r) => [...n.moves[r], ...n.extra[r]], pulls = (n, r) => all(n, r).filter(m => GUARDS.has(g.nodes[m.to].family) && m.destRole === 1);
  const up = g.nodes.filter(n => n.family === 'standing'), can = up.filter(n => pulls(n, 0).length || pulls(n, 1).length); check('guard can be pulled from most standing positions', can.length >= 65, `${can.length} of ${up.length}, ${pulls(open, 1).length} ways from the start`);
  check('a guard pull is on show at the start', [0, 1].every(r => open.moves[r].some(m => /^Pull/.test(m.name))));
  const twice = g.nodes.flatMap(n => [0, 1].filter(r => new Set(all(n, r).map(m => m.id)).size !== all(n, r).length)); check('no move is listed twice', !twice.length, twice.length);
  let gap = 0, turned = 0; for (const n of g.nodes) for (const m of n.extra.flat()) if (!m.basic) { const t = perform(g, m, identity()), end = applyTransform(t.at, g.nodes[t.to].frame); if (m.destRole !== (m.role ^ t.at.swap)) turned++; for (let i = 0; i < 138; i++) gap = Math.max(gap, Math.abs(t.frames[0][i] - n.frame[i]), Math.abs(t.frames[t.frames.length - 1][i] - end[i])); }
  check('hidden moves join up too', gap < 0.05 && !turned, `${(gap * 100).toFixed(1)} cm`);
  const added = g.nodes.flatMap(n => [0, 1].flatMap(r => all(n, r).filter(m => m.basic))), w = { bone: 0, floor: 0, bump: 0, join: 0, step: 0 }, who = {};
  for (let i = 0; i < 90; i++) { const m = added[(i * 7919) % added.length], t = perform(g, m, identity()), end = applyTransform(t.at, g.nodes[t.to].frame), top = (k, v) => { if (v > w[k]) { w[k] = v; who[k] = `${m.name} from ${m.from}`; } }; if (m.destRole !== (m.role ^ t.at.swap)) turned++;
    for (let k = 0; k < 138; k++) top('join', Math.max(Math.abs(t.frames[0][k] - g.nodes[m.from].frame[k]), Math.abs(t.frames[t.frames.length - 1][k] - end[k])));
    t.frames.forEach((f, j) => { if (j) for (let k = 0; k < 138; k += 3) top('step', Math.hypot(f[k] - t.frames[j - 1][k], f[k + 1] - t.frames[j - 1][k + 1], f[k + 2] - t.frames[j - 1][k + 2])); if (j && j < t.frames.length - 1) { const q = inspect(f); top('bone', q.bone); top('floor', q.floor); top('bump', q.bump); } }); }
  check('added techniques are sound films', w.join < 0.05 && w.step < 0.45 && w.bone < 9 && w.floor < 13 && !turned, `${added.length} moves, 90 checked: step ${(w.step * 100).toFixed(0)} cm (${who.step}), bone ${w.bone} mm, floor ${w.floor} mm, overlap ${w.bump} mm (${who.bump})`);
  const m = new Match({ graph: g, career: new Career({ getItem: () => null, setItem() {} }), opponent: OPPONENTS.kenji, start: open.id, side: 1 }), say = q => understandMove(q, m.options('p', true), KIND); check('asking for a guard pull finds only guard pulls', say('pull guard').length >= 4 && say('pull guard').every(o => /^Pull/.test(o.name)), say('pull guard').map(o => o.name).join(', '));
  const named = g.nodes.filter(n => !n.vague), seen = new Set([0, 1].flatMap(r => [...ways(g, open, r, 9).values()].map(x => x.node.id))), lost = named.filter(n => !seen.has(n.id)); check('search can lead to nearly every position', lost.length < named.length * 0.03, `${named.length - lost.length} of ${named.length}${lost.length ? ', not: ' + lost.slice(0, 6).map(n => n.name).join(', ') : ''}`);
}
