// Works out how each technique in basics.js is done, and which small adjustments are possible. Run once by
// hand when either changes; the answer is saved in src/data/ways.js. See README, "Added techniques".
import { BASICS, slug, wishes } from '../src/data/basics.js';
import { LINKED, place } from '../src/data/flow.js';

const GROUND = ['closed', 'open', 'butterfly', 'half', 'rubber', 'legs'], PIN = ['side', 'knee', 'north', 'mount'], REAR = ['back', 'turtle'];
/** Positions a technique may pass through on its way. */
function through(from, to) {
  const s = new Set([from, to]), has = l => l.includes(from) || l.includes(to);
  if (has(GROUND)) GROUND.forEach(x => s.add(x)); if (has(PIN)) PIN.forEach(x => s.add(x)); if (has(REAR)) REAR.forEach(x => s.add(x));
  return s;
}
const FALL = /throw|takedown|take ?down|sweep|roll|flip|trip|toss|uchi|jump|imanari|mata|kick|launch|topple|upa|drag|escape|shoot|snap|bump|blast|choke|strike|attempt/i;
// What a technique has to contain, may never contain, and where the other player has to help (the back opens when they turn).
const NEED = { 'Hip bump sweep': /sweep finish/i, 'Bridge and roll': /sweep|upa|hail/i, 'Arm drag to the back': /drag/i, 'Knee slice': /knee ?sli|sliced|toward headlocks|^\W*$/i };
const NEVER = { 'Hooks in': /roll|flip|cart|spiral|inver|jump|launch|topple/i, 'Take the back': /flip|cart|spiral|inver|jump|launch|topple/i, pull: /quarter|trip|ouchi|gari|pick|takedown|throw|push|sweep|imanari|single leg|escape/i, 'Hip escape to butterfly': /upa|bridge/i, 'Hip escape to closed guard': /upa|bridge|strike/i, all: /strike|roundhouse|\btap\b/i };
const HELPED = new Set(['Take the back', 'Hooks in', 'Roll them back to mount', 'Kimura from guard']);
/** nodes, edges: the graph. links: [{ a, b, mean }] clean adjustments. Returns way(node, role, technique) -> { cost, to, steps: ['12', '12r', 'g7'] } */
export function router({ nodes, edges }, links) {
  const out = nodes.map(() => [[], []]), add = (n, r, e) => out[n][r].push(e);
  for (const n of nodes) for (const l of n.links) {
    const e = edges[l.edge], to = l.reverse ? e.from : e.to; if (to === n.id || e.title === 'tap' || e.own) continue; /* recorded transitions only */
    const back = l.reverse && !e.twoWay, from = l.reverse ? e.toT : e.fromT, end = l.reverse ? e.fromT : e.toT; if (back && FALL.test(e.title)) continue;
    for (const role of [0, 1]) { const inn = role ^ from.swap, theirs = e.actor >= 0 ? (back ? inn === e.actor : inn !== e.actor) : new RegExp(`^${inn ? 'top' : 'bottom'}\\b`, 'i').test(e.title) !== back && /^(top|bottom)\b/i.test(e.title); add(n.id, role, { to, role: inn ^ end.swap, code: `${e.id}${l.reverse ? 'r' : ''}`, title: e.title, theirs, back, cost: 0.7 + 0.12 * e.frames.length + (theirs ? 1 : 0) + (back ? 1.2 : 0) }); }
  }
  for (const l of links) for (const role of [0, 1]) { const cost = 0.6 + l.mean * 7; add(l.a, role, { to: l.b, role, code: 'g' + l.b, cost, glide: 1 }); add(l.b, role, { to: l.a, role, code: 'g' + l.a, cost, glide: 1 }); }
  return (n, role, b) => {
    const need = NEED[b.name], never = [NEVER.all, NEVER[b.name], /^(Pull|Sit to)/.test(b.name) && NEVER.pull].filter(Boolean), help = HELPED.has(b.name) ? 1 : 0, pull = /^(Pull|Sit to)/.test(b.name), max = pull ? 8.5 : 6, most = pull ? 5 : 4, shoot = /Single leg$|Double leg|Snap|Sprawl|headlock/i.test(b.name);
    const goal = new Set(b.targets.map(t => t.id)), best = new Map(), open = [{ id: n.id, role, cost: 0, steps: [], ids: [n.id], glides: 0, helped: 0, met: !need }], fam = new Set(b.targets.flatMap(t => [...through(n.family, t.family)]));
    while (open.length) {
      let k = 0; for (let i = 1; i < open.length; i++) if (open[i].cost < open[k].cost) k = i; const s = open.splice(k, 1)[0];
      if (s.steps.length && goal.has(s.id) && s.role === b.end && s.met && !s.last?.theirs) return s; const key = `${s.id}/${s.role}/${s.glides}/${s.helped}/${s.met}`; if (best.has(key)) continue; best.set(key, 1);
      for (const e of out[s.id][s.role]) {
        const t = nodes[e.to], cost = s.cost + e.cost + (e.back && !pull ? 0.8 : 0), /* going backwards is a detour, except to sit down */ end = goal.has(t.id) && e.role === b.end; if (cost > max || s.ids.includes(t.id) || s.steps.length >= most || (e.theirs && s.helped >= help) || (e.title && never.some(x => x.test(e.title))) || (e.glide && s.glides > 1)) continue;
        if (!end && (!(fam.has(t.family) || (shoot && t.family === 'shot')) || t.subs.length)) continue;
        open.push({ id: t.id, role: e.role, cost, steps: [...s.steps, e.code], ids: [...s.ids, t.id], glides: s.glides + (e.glide || 0), helped: s.helped + (e.theirs ? 1 : 0), met: s.met || (!e.glide && need.test(e.title)), last: e });
      }
    }
    return null;
  };
}
export { BASICS, slug };
/** Which measured adjustments are good enough: x = { a, b, mean, depth, step, spin, ends }, nothing passing (looked at 4, 6 and 9 times a frame) through anything. Lonely positions may use rougher ones. */
export function pick(all) {
  const good = all.filter(x => x.depth <= Math.max(120, x.ends + 10) && x.step < 45 && x.spin < 32), n = {}; for (const x of good) for (const k of [x.a, x.b]) n[k] = (n[k] || 0) + 1;
  const fine = all.filter(x => !good.includes(x) && x.depth <= 145 && x.step < 60 && x.spin < 45).sort((p, q) => p.mean - q.mean); for (const x of fine) if ((n[x.a] || 0) < 3 || (n[x.b] || 0) < 3) { good.push(x); for (const k of [x.a, x.b]) n[k] = (n[k] || 0) + 1; }
  return good;
}
/** The adjustments that are in ways.js now, in the form the router wants. New ones have to be measured with motions() and chosen with pick(). */
export const known = ({ nodes }) => LINKED.filter(([a, b]) => a < b).map(([a, b]) => ({ a, b, mean: place(nodes[a], nodes[b], false).mean }));
/** The text of src/data/ways.js. links: [{ a, b, mean }] */
export function write(graph, links = known(graph)) {
  const way = router(graph, links), by = {}, near = {};
  for (const { b, n, role } of wishes(graph.nodes)) { const r = way(n, role, b); if (r) (by[slug(b.name)] ||= []).push([n.id, role, Math.round(r.cost * 10) / 10, ...r.steps].join(' ')); }
  for (const l of links) (near[l.a] ||= []).push(l.b);
  return `// Made by tests/ways.js, do not edit.\n// LINKS: "a:b,c" means that positions a and b, and a and c, join up by a small adjustment in which nothing goes through anything.\n// WAYS: how a technique of basics.js is done: "position role cost steps". A step is a GrappleMap transition (r: backwards) or g and\n// the position to adjust to.\nexport const LINKS = '${Object.entries(near).map(([a, l]) => `${a}:${l.join(',')}`).join(' ')}';\nexport const WAYS = {\n${Object.entries(by).map(([k, l]) => `  '${k}': '${l.join(',')}',`).join('\n')}\n};\n`;
}
