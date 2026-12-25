// Guides for the new gi sweeps: { move id: frames }. Pieces of films without the gi (by title and start) and of finished gi films, joined.
import { cut, flip, join as put } from './guard-sweeps.js';
import { best } from './more.js';
import { variant } from './stand.js';
/** Pieces in a row, each one mirrored or with the players changed over when that fits the last frame better. */
function join(...parts) { let out = null, gap = 0; for (const p of parts) { if (typeof p === 'number') { gap = p; continue; } const l = Array.isArray(p) ? p : [p]; if (!out) { out = [...l]; continue; } const v = best(l[0], out[out.length - 1])[1]; out = put(out, gap, l.map(f => variant(f, v))); gap = 0; } return out; }
export function guides(graph, gi) {
  const id = (from, name) => gi.moves.find(m => m.from === from && m.name === name).id, g = (from, name) => gi.film(id(from, name)).frames, e = (from, to, again = false) => { const l = graph.edges.filter(x => x.from === from && x.to === to), x = again ? l[l.length - 1] : l[0]; if (!x) throw new Error(`no edge ${from}>${to}`); return x.frames; }, i = n => graph.edges[n].frames;
  const HG = 756, WG = 757, DD = 758, collar = g('dlrcollar', 'Collar sweep to the hooked side'), tripod = g('collarsleeve', 'Tripod sweep'), balloon = g('spider', 'Balloon sweep');
  const want = {
    'closed>Climb to high guard': () => e(265, HG),
    'highguard>Posture up, knees down': () => [...e(265, HG)].reverse(),
    'highguard>High guard to armbar': () => e(HG, 98), 'highguard>High guard to triangle': () => join(e(HG, 266), 3, gi.position('triangle').frame), 'highguard>High guard to omoplata': () => e(HG, 104),
    'highguard>Pendulum sweep from high guard': () => e(HG, 150),
    'half>Sit up into octopus': () => null, 'octopus>Crossface, put them back down': () => null,
    'octopus>Octopus to the back': () => e(19, 242), 'octopus>Octopus sweep': () => e(19, 150),
    'dlr>Hook to the far hip': () => e(21, DD), 'deepdlr>Push the foot off the hip': () => [...e(21, DD)].reverse(),
    'deepdlr>Deep hook sweep': () => e(DD, 185), 'deepdlr>Deep hook to X-guard': () => e(DD, 299), 'deepdlr>Berimbolo from the deep hook': () => join(4, g('dlr', 'Berimbolo')),
    'half>Old school sweep': () => join(e(155, 10), 4, e(199, 225)), 'half>Plan B: roll them over you': () => join(e(155, 10), 6, e(550, 201)),
    'kneeshield>Scissor sweep from the knee shield': () => join(4, cut(g('closed', 'Scissor sweep'), .2)), 'kneeshield>Underhook and knee tap': () => join(e(520, 550), e(550, 225)),
    'lockdown>Lockdown to old school': () => join(8, e(199, 225)), 'deephalf>Waiter sweep': () => join([...e(37, 177)].reverse(), 5, e(37, 590), 8),
    'rdlr>Tripod sweep from reverse De La Riva': () => e(46, 185), 'dlr>Tripod sweep from De La Riva': () => join(8, cut(tripod, .3)),
    'dlr>Balloon sweep from De La Riva': () => join(7, cut(balloon, .15)), 'lasso>Overhead sweep from lasso': () => join(7, cut(balloon, .13)), 'collarsleeve>Overhead sweep': () => join(6, cut(balloon, .13)),
    'spider>Tripod sweep from spider guard': () => join(6, cut(tripod, .2)),
    'xguard>X-guard stand-up': () => e(299, 452), 'slx>Stand up with the leg': () => join(6, e(754, 452)),
    'triangle>Triangle sweep': () => join(e(240, 190), 4, flip([gi.position('mount').frame])), 'kimura>Kimura sweep': () => e(227, 150),
    'butterfly>Overhead sweep from butterfly': () => join(10, e(188, 150)), 'kguard>Come up on the leg': () => e(733, 452),
    'closed>Double ankle sweep': () => join(i(117), e(163, 218)), 'overhook>Overhook sweep': () => e(WG, 150),
  }, tail = { lead: { 'butterfly>Overhead sweep from butterfly': 9, 'slx>Stand up with the leg': 7, 'dlr>Tripod sweep from De La Riva': 7, 'octopus>Octopus to the back': 5 }, end: { 'deephalf>Waiter sweep': 9, 'closed>Double ankle sweep': 7, 'octopus>Octopus to the back': 6 } }, out = {}, bad = [];
  for (const [k, make] of Object.entries(want)) { const [from, name] = k.split('>'), n = id(from, name); try { let l = make(); if (!l) continue; if (l.length < 3) throw new Error('short'); const a = gi.position(from).frame, t = gi.ends(n).target; l = join([a], tail.lead[k] || 3, l, tail.end[k] || 3, t); out[n] = { name: k, frames: l }; } catch (x) { bad.push(k + ': ' + x.message); } }
  return { out, bad, all: Object.keys(want).map(k => { const [f, n] = k.split('>'); return id(f, n); }) };
}
