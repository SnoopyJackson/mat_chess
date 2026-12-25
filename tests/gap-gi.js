// Guides for the gi moves of the gap round: { id: { frames } or null } plus the automatic routes for the rest. Names as in moves.js.
import { best } from './more.js';
import { variant } from './stand.js';
import { join as put, flip } from './guard-sweeps.js';
/** Pieces in a row; a number says how many frames bridge the next gap. Each piece is mirrored or turned the way that fits best; { as: frames } keeps who is who. */
export function chain(...parts) { let out = null, gap = 0; for (const p of parts) { if (typeof p === 'number') { gap = p; continue; } const l = Array.isArray(p) ? p : p.as ? p.as : [p]; if (!out) { out = [...l]; continue; } const v = best(l[0], out[out.length - 1], p.as ? false : undefined)[1]; out = put(out, l.map(f => variant(f, v)), gap); gap = 0; } return out; }
export const FIRST = 328;
// Automatic routes that arrive by another technique: worked out from the two poses instead.
export const DIRECT = ['rdlr>Crazy dog pass (arm weave)', 'armbar>Stack and step round'];
export function guides(graph, gi) {
  const e = (title, from) => { const x = graph.edges.filter(x => x.id >= 1749 && x.title.replace(/\\n/g, ' ') === title && (from == null || x.from === from)); if (!x.length) throw new Error('no film ' + title); return x[0].frames; };
  const P = k => [gi.position(k).frame], F = k => [flip([gi.position(k).frame])[0]], id = (from, name) => gi.moves.find(m => m.id >= FIRST && m.from === from && m.name === name)?.id;
  const film = i => gi.film(i).frames, undo = i => [...film(i)].reverse(), E = i => graph.edges[i].frames, after = (title, k) => { const n = graph.nodes.find(x => x.title === title), x = n.moves[1].filter(m => m.kind === 'back' && !m.combo)[k]; return graph.edges[x.edge].frames; };
  const want = {
    'dlr>Baby bolo': () => chain(P('dlr'), 6, e('baby bolo', 21).slice(2), 12, P('back')), 'rdlr>Baby bolo from reverse De La Riva': () => chain(e('baby bolo', 46), 6),
    'closed>Mermaid sweep': () => chain(e('trap both knees: mermaid'), e('mermaid sweep')), 'half>Float pass': () => chain(6, e('float over to side control')), 'toreando>Cartwheel pass': () => chain(8, e('cartwheel pass')),
    'standing>Tani otoshi (valley drop)': () => chain(P('standing'), 14, { as: flip(e('tani otoshi (valley drop)').slice(4)) }), 'turtle>Sit out to their back': () => chain(P('turtle'), 5, e('sit out, round to the back').slice(2, -2), 9, F('turtle')),
    'xguard>Overhead sweep from X-guard': () => e('overhead sweep'), 'butterfly>Shoulder crunch sweep': () => chain(e('shoulder crunch', 310), e('shoulder crunch sweep')),
    'slx>Matrix back take': () => chain(P('slx'), 8, E(1515), 3, after('matrix', 0), 9, P('back')),
    'standing>Sode tsurikomi goshi': () => film(225), 'half>Shaolin sweep': () => chain(8, E(1728).slice(12)), 'back>Slide down to half guard': () => chain(film(67).slice(0, 18), 9, P('half')),
    'rnc>Shoulders to the mat, turn in': () => chain(P('rnc'), 4, film(67)),
    // through positions the gi already moves between: `film` by id, `undo` the same backwards
    'rnc>They tuck the chin: bow and arrow': () => chain(P('rnc'), 4, film(154)), 'anaconda>Go behind: take the back': () => chain(undo(236), 3, film(123)), 'anaconda>Back to the turtle ride': () => undo(236),
    'bow>Back to the hooks': () => undo(154), 'bow>Come up to your knees': () => chain(undo(154), 3, film(151)), 'clock>Hooks in, take the back': () => chain(undo(158), 3, film(123)), 'crucifix>Let go, side control': () => chain(undo(238), 3, film(124)),
    'crucifix>Free the arm, catch a leg': () => chain(film(239), 3, film(127)), 'crucifix>Back to the hooks': () => chain(undo(238), 3, film(123)), 'bodytriangle>Open up: bow and arrow': () => chain(film(241), 3, film(154)), 'bodytriangle>Roll to your knees': () => chain(film(241), 3, film(151)),
    'toehold>Let go, flatten them': () => chain(film(248), 3, film(83)), 'octopus>Whizzer and flatten': () => chain(undo(299), 3, film(83)), 'topbar>Come up to side control': () => undo(141),
  };
  const out = {}, bad = [];
  for (const [k, f] of Object.entries(want)) { const i = k.indexOf('>'), n = id(k.slice(0, i), k.slice(i + 1)); if (n == null) { bad.push('no move ' + k); continue; } try { const l = f(); if (l) out[n] = l; } catch (x) { bad.push(k + ': ' + x.message); } }
  return { out, bad };
}
