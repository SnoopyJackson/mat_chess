// Guides for the gi moves of the gap round: { id: { frames } or null } plus the automatic routes for the rest. Names as in moves.js.
import { best, pose } from './more.js';
import { variant } from './stand.js';
import { join as put, flip } from './guard-sweeps.js';
import { applyTransform } from '../src/data/grapplemap.js';
import { alignTo, solve } from '../src/gi/pose.js';
import { STEPS } from './review-poses.js';
/** Pieces in a row; a number says how many frames bridge the next gap. Each piece is mirrored or turned the way that fits best; { as: frames } keeps who is who. */
export function chain(...parts) { let out = null, gap = 0; for (const p of parts) { if (typeof p === 'number') { gap = p; continue; } const l = Array.isArray(p) ? p : p.as ? p.as : [p]; if (!out) { out = [...l]; continue; } const v = best(l[0], out[out.length - 1], p.as ? false : undefined)[1]; out = put(out, gap, l.map(f => variant(f, v))); gap = 0; } return out; }
/** How many frames it takes from the first gi pose to the film, and from the film to the last one. */
const gaps = (gi, id, frames, swap, most) => {
  const { a, target } = gi.ends(id, swap), far = (x, y) => { const m = applyTransform(alignTo(x, y), x); let d = 0; for (let k = 0; k < y.length; k += 3) d = Math.max(d, Math.hypot(m[k] - y[k], m[k + 1] - y[k + 1], m[k + 2] - y[k + 2])); return Math.max(0, Math.ceil(d / most) - 1); };
  return { a, target, lead: far(frames[0], a), tail: far(target, frames[frames.length - 1]) };
};
/** The same film from the first gi pose to the last one: as many frames in between as the way is long, instead of a jump. */
export function ended(gi, id, frames, swap = false, most = .2) {
  const { a, target, lead, tail } = gaps(gi, id, frames, swap, most); return put([a], lead, lead > 0 || frames.length > 1 ? frames : [...frames, ...frames], tail, tail > 0 ? [target] : [target, target]);
}
/** A throw. The film stops where they have landed: until then the hands hold on, after that they go to their places in side control. Gives { frames, letGo } for polish() in gi-films.js. */
export function thrown(gi, id, frames, swap = false, most = .2) { const { a, target, lead, tail } = gaps(gi, id, frames, swap, most); return { frames: put([a], Math.max(1, lead), frames, Math.max(1, tail) + 1, [target]), letGo: 1 + Math.max(1, lead) + frames.length }; }
export const FIRST = 328;
// Automatic routes that arrive by another technique: worked out from the two poses instead.
export const DIRECT = ['rdlr>Crazy dog pass (arm weave)', 'armbar>Stack and step round'];
export function guides(graph, gi) {
  const e = (title, from) => { const x = graph.edges.filter(x => x.id >= 1749 && x.title.replace(/\\n/g, ' ') === title && (from == null || x.from === from)); if (!x.length) throw new Error('no film ' + title); return x[0].frames; };
  const P = k => [gi.position(k).frame], F = k => [flip([gi.position(k).frame])[0]], id = (from, name) => gi.moves.find(m => m.id >= FIRST && m.from === from && m.name === name)?.id;
  const film = i => gi.film(i).frames, undo = i => [...film(i)].reverse(), E = i => graph.edges[i].frames, after = (title, k) => { const n = graph.nodes.find(x => x.title === title), x = n.moves[1].filter(m => m.kind === 'back' && !m.combo)[k]; return graph.edges[x.edge].frames; };
  const want = {
    'dlr>Baby bolo': () => chain(P('dlr'), 6, e('baby bolo', 21).slice(2), 12, P('back')), 'rdlr>Kiss of the dragon to the back': () => chain(e('kiss of the dragon to the back', 46), 6),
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
  for (const [k, f] of Object.entries(want)) { const i = k.indexOf('>'), n = id(k.slice(0, i), k.slice(i + 1)); if (n == null) { bad.push('no move ' + k); continue; } try { const l = f(); if (l) out[n] = ended(gi, n, l); } catch (x) { bad.push(k + ': ' + x.message); } }
  return { out, bad };
}
/** Drawn by hand after footage, step by step: { '391': { frames, letGo } }, for polish() in gi-films.js. The s stands for the other way round of standing, as in data/gi-films.bin. */
export function drawn(graph, gi) {
  const both = ['G.R>T.collarR', 'G.L>T.sleeveR'], judo = ['G.R>T.lapelL', 'G.L>T.elbowR'], held = (f, grips) => ({ as: [solve(f, { grips, folded: true }, { steps: 900, hold: .03, loose: .3 })] }), P = k => gi.position(k).frame;
  const M = (k, grips = both) => held(pose(graph, 'meregali: ' + k, STEPS), grips), O = k => held(pose(graph, 'osoto: ' + k, STEPS), judo), out = {};
  out[391] = chain([P('collarsleeve')], 7, held(P('lasso'), both), 7, M('hook in'), 5, M('loaded'), 6, M('lift'), 5, M('over'), 5, M('landed'), 8, M('come up', both.slice(0, 1)));
  for (const swap of [false, true]) {
    const a = gi.ends(2, swap).a, s = swap ? 's' : '';
    out[2 + s] = chain([a], 6, O('step in'), 4, O('leg past'), 3, O('reap'), 4, O('down'));
    out[3 + s] = chain([a], 7, { as: flip(graph.edges[334].frames.slice(1)) }); // the recorded hip throw, arm round the neck
  }
  // The saved hip throw 3 was made from the finished 3s, which lands in one go.
  return Object.fromEntries(Object.entries(out).map(([k, l]) => { const x = [gi, parseInt(k, 10), l, k.endsWith('s')]; return [k, k === '391' ? { frames: ended(...x), letGo: Infinity } : thrown(...x)]; }));
}
