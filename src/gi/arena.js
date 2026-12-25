// The gi graph in the shape the match engine expects, so gi matches use the same dice, scoring and
// opponents as no-gi. Role 0 is the player on top, role 1 the one below; the gi files say T and G.
import { compose, identity } from '../data/grapplemap.js';
import { evaluate } from '../data/semantics.js';
import { upright } from '../game/scoring.js';
import { swapText } from './graph.js';
import { swapped } from './pose.js';
import { WHO } from './sites.js';
import { wrapOf } from './wrap.js';

// hold: control for the top player, negative when the one below is winning. subs: tight 0..1.
const FACTS = {
  standing: ['standing', 0], closed: ['closed', -.3], crosschoke: ['closed', -1.9, ['Cross collar choke', 'G', 'choke', .65]], armbar: ['closed', -2.1, ['Armbar', 'G', 'arm', .6]],
  collarsleeve: ['open', -.4], spider: ['open', -.7], spiderhip: ['open', -.7], lasso: ['open', -.9], dlr: ['open', -.9], dlrcollar: ['open', -1], dlrlapel: ['open', -1.8], worm: ['open', -2.2], slx: ['open', -1.9],
  triangle: ['open', -2.2, ['Triangle', 'G', 'choke', .6]], back: ['back', -3.8, ['Sliding collar choke', 'G', 'choke', .7]], ontop: ['open', 1.1], toreando: ['open', .9], kneecut: ['open', 1.4],
  single: ['shot', .8], half: ['half', -.2], halfflat: ['half', .9], butterfly: ['butterfly', -.5], xguard: ['open', -1.8], rdlr: ['open', -1.2], omoplata: ['open', -2.4, ['Omoplata', 'G', 'arm', .55]],
  turtle: ['turtle', 1.6], northsouth: ['north', 2.4], legdrag: ['open', 1.7], topbar: ['mount', 3.9, ['Armbar', 'T', 'arm', .65]],
  side: ['side', 2.4], kob: ['knee', 2.8], mount: ['mount', 3.4], mountchoke: ['mount', 3.9, ['Cross collar choke', 'T', 'choke', .7]],
  bow: ['back', -4.1, ['Bow and arrow choke', 'G', 'choke', .8]], rnc: ['back', -4, ['Rear naked choke', 'G', 'choke', .75]], clock: ['turtle', 2.7, ['Clock choke', 'T', 'choke', .65]], loop: ['butterfly', -2, ['Loop choke', 'G', 'choke', .6]],
  baseball: ['side', 3.2, ['Baseball bat choke', 'T', 'choke', .65]], papercutter: ['side', 3.2, ['Paper cutter choke', 'T', 'choke', .65]], kimura: ['closed', -2, ['Kimura', 'G', 'arm', .6]], kimuratop: ['side', 3.2, ['Kimura', 'T', 'arm', .6]],
  kneeshield: ['half', -.5], deephalf: ['half', -.9], shins: ['open', -.9], fifty: ['open', -.6], overunder: ['open', 1.3], doubleunder: ['open', 1.4],
  overhook: ['closed', -1], lockdown: ['half', -.5], zlapel: ['half', -1], squid: ['open', -1.8], situp: ['open', -.9], kguard: ['open', -1.3], highguard: ['closed', -1.5], octopus: ['half', -1.1], deepdlr: ['open', -1.6],
  standback: ['standing', 1.5],
  anaconda: ['turtle', 2.8, ['Anaconda choke', 'T', 'choke', .65]], crucifix: ['back', 3.8, ['Sliding collar choke', 'T', 'choke', .7]], bodytriangle: ['back', -4, ['Sliding collar choke', 'G', 'choke', .75]],
  ezekiel: ['mount', 3.9, ['Ezekiel choke', 'T', 'choke', .65]], kneebar: ['open', 2.2, ['Kneebar', 'T', 'leg', .6]], toehold: ['open', 1.9, ['Toe hold', 'T', 'leg', .6]],
};
const ZONE = { side: ['side', 0], northsouth: ['side', 0], kob: ['knee', 0], mount: ['mount', 0], mountchoke: ['mount', 0], back: ['back', 1], bow: ['back', 1], rnc: ['back', 1], baseball: ['side', 0], papercutter: ['side', 0], kimuratop: ['side', 0], ezekiel: ['mount', 0] };
const NAMES = { ontop: 'Standing over a seated guard' }, TOP_IS_G = new Set(['ontop']), HARD = { takedown: 2, back: 2, sweep: -1, escape: -2, attack: 1 }, EFFORT = { takedown: 1.9, sweep: 1.5, pass: 1.3, attack: 1.1, back: 1.4, escape: 1.3, control: 0.8, guard: 0.6, standup: 1 };
const SWAP = { ...identity(), swap: 1 }, GUARD = new Set(['closed', 'open', 'butterfly', 'half']);

function kindOf(m, a, b, role, destRole) {
  if (b.key === 'standback') return role === destRole && destRole ? 'standup' : 'control'; // behind them on their feet: no points yet
  if (b.family === 'standing') return a.key === 'standback' ? 'escape' : 'standup';
  if (b.family === 'back') return 'back';
  if (upright(a.family)) return destRole === 0 ? 'takedown' : 'guard';
  if (b.subs.some(s => s.by === destRole)) return 'attack';
  if (a.subs.some(s => s.by !== role) || a.hold * (role ? -1 : 1) < -1.5) return 'escape';
  if (role === 1) return destRole === 0 ? 'sweep' : 'guard';
  return GUARD.has(a.family) ? 'pass' : 'control';
}

export class GiArena {
  constructor(graph) {
    this.gi = graph; this.edges = [];
    this.nodes = graph.keys.map((key, id) => {
      const [family, hold, sub] = FACTS[key], flip = TOP_IS_G.has(key) ? 1 : 0, z = ZONE[key];
      const node = { id, key, flip, title: key, name: NAMES[key] || graph.nameOf(key), tags: [key], family, hold, subs: sub ? [{ name: sub[0], by: WHO[sub[1]] ^ flip, kind: sub[2], tight: sub[3] }] : [], zone: z ? { what: z[0], by: z[1] } : null, low: [false, false], clinch: true, links: [], moves: [[], []] };
      Object.defineProperty(node, 'frame', { get: () => { const f = graph.position(key).frame; return flip ? swapped(f) : f; } }); return node;
    });
    this.byKey = Object.fromEntries(this.nodes.map(n => [n.key, n]));
    for (const m of graph.moves) { this.add(m, 0); if (m.from === 'standing') this.add(m, 1); } // both can shoot, throw or pull
    for (const n of this.nodes) for (const l of n.moves) l.sort((a, b) => b.gain - a.gain);
    // A clean defence strips the hand and goes back a step (from the back only once the choke is already loose), so nobody sits in a choke for ten turns.
    for (const n of this.nodes) for (const s of n.subs) { for (const m of n.moves[1 - s.by]) m.hard = -5; n.release = n.moves[1 - s.by][0]; }
    evaluate(this.nodes);
  }
  add(m, other) {
    const a = this.byKey[m.from], b = this.byKey[m.to], role = WHO[m.by] ^ a.flip ^ other, destRole = WHO[m.by] ^ (m.flip ? 1 : 0) ^ b.flip, mine = (n, r) => (r ? -1 : 1) * n.hold, kind = kindOf(m, a, b, role, destRole);
    const { gi } = this, link = { get via() { const f = gi.film(m.id, !!other), turn = (m.flip ? 1 : 0) ^ b.flip; return { frames: f.frames, from: a.id, to: b.id, fromT: a.flip ^ other ? SWAP : identity(), toT: compose(f.align, turn ? SWAP : identity()) }; } };
    a.moves[role].push({ id: `gi${m.id}${other ? 's' : ''}`, edge: 'gi' + m.id, gi: { id: m.id, other: !!other }, links: [link], name: m.name, kind, undo: false, gain: mine(b, destRole) - mine(a, role), from: a.id, to: b.id, role, destRole, effort: EFFORT[kind], steps: m.steps.length, hard: b.family === 'shot' ? 0 : HARD[kind] || 0, note: m.steps[0], counter: m.counter });
  }
  /** What the hands hold and where the lapel runs, for the bodies as they stand in the world. */
  cloth(node, at) { const p = this.gi.position(node.key), turned = node.flip ^ at.swap; return dress(p.grips, p.wrap && p, turned); }
  /** The same while a move is under way: only the grips that stay closed. */
  clothDuring(move, node, at) { const f = this.gi.film(move.gi.id, move.gi.other), turned = at.swap ^ node.flip ^ (move.gi.other ? 1 : 0); return dress(f.keep, null, turned); }
}
const dress = (grips, wrapped, turned) => { const list = turned ? grips.map(swapText) : grips; return { grips: list, wrap: wrapped ? wrapOf(wrapped.wrapKind, list, !!turned) : null }; };
