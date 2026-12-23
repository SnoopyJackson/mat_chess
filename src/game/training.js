// Drills start a match from a GrappleMap position with a goal.
// Routes are dice-free puzzles: get from one position to another in few enough moves.
import { PINS } from '../data/semantics.js';

export const OPENING = 'symmetric staggered standing';

export const DRILLS = [
  { id: 'mount', name: 'Escape the mount', goal: 'Get to half guard or better.', opp: 'marcos', start: 'mount', side: 1, rounds: 8, won: m => m.hold('p') > -1 },
  { id: 'retain', name: 'Hold the De La Riva', goal: 'Last 8 rounds without being passed.', opp: 'marcos', start: 'knee slice vs de la riva', side: 1, rounds: 8, survive: true, lost: m => PINS.has(m.node.family) && m.hold('p') < -1 },
  { id: 'triangle', name: 'Finish from the guard', goal: 'Submit them.', opp: 'marcos', start: 'triangle threat', side: 1, rounds: 12 },
  { id: 'back', name: 'Drag to the back', goal: 'Take back control.', opp: 'kenji', start: 'arm dragged turtle', side: 0, rounds: 14, won: m => m.node.family === 'back' && m.hold('p') > 1 },
  { id: 'sweep', name: 'Sweep a standing passer', goal: 'Finish on top.', opp: 'dmitri', start: 'standing vs supine butterfly', side: 1, rounds: 10, won: m => m.side === 0 && !['standing', 'shot'].includes(m.node.family) },
  { id: 'back-escape', name: 'Survive the back', goal: 'Get them off your back.', opp: 'kenji', start: 'seated back w/ seatbelt', side: 1, rounds: 8, won: m => m.hold('p') > -1 },
  { id: 'pass', name: 'Open the shell', goal: 'Pass the half guard.', opp: 'luiza', start: 'half guard shell', side: 0, rounds: 14, won: m => (PINS.has(m.node.family) && m.hold('p') > 1) },
];

export const findNode = (graph, title) => graph.nodes.find(n => n.title.toLowerCase() === title);

/** Moves by either player, once per destination: the edges used by the atlas and by routes. */
export function exits(node) {
  const seen = new Map();
  for (const m of [...node.moves.flat(), ...(node.extra?.flat() || [])]) if (!m.undo && !m.shift && !m.combo) { const k = m.to + ':' + m.edge; if (!seen.has(k)) seen.set(k, m); }
  return [...seen.values()];
}

export function shortest(graph, from) {
  const dist = new Map([[from, 0]]), queue = [from];
  for (let i = 0; i < queue.length; i++) for (const m of exits(graph.nodes[queue[i]]))
    if (!dist.has(m.to)) { dist.set(m.to, dist.get(queue[i]) + 1); queue.push(m.to); }
  return dist;
}

/** A fresh route puzzle; longer as the player solves more. */
export function makeRoute(graph, solved, rng = Math.random) {
  const want = Math.min(7, 3 + Math.floor(solved / 3)), named = graph.nodes.filter(n => !n.vague);
  const pick = a => a[Math.floor(rng() * a.length)];
  for (let len = want; ; len = Math.max(2, len - 1)) for (let i = 0; i < 40; i++) {
    const start = pick(named), goals = [...shortest(graph, start.id)].filter(([id, d]) => d === len && !graph.nodes[id].vague);
    if (goals.length) return { start: start.id, goal: pick(goals)[0], best: len, limit: len + 2 + Math.floor(len / 3) };
  }
}
