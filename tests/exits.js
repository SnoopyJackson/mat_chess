// Finds real ways on for seats that have too few: another known position in which the other player has hardly
// moved, so that everything that changes is done by the one whose turn it is.
import { FRAME, applyTransform, compose, identity } from '../src/data/grapplemap.js';
import { effort } from '../src/data/anatomy.js';

const MIRROR = { ...identity(), a: -1 }, SWAP = { ...identity(), swap: 1 };
/** Lays frame a over frame b looking mostly at player p (weight w of the other one): { t, still: how far p's joints miss, move: how far the other's do }. */
export function layOn(a, b, p, w = 0.12) {
  let n = 0, ax = 0, az = 0, bx = 0, bz = 0, d = 0, c = 0; const wt = i => (Math.floor(i / 69) === p ? 1 : w);
  for (let i = 0; i < FRAME; i += 3) { const k = wt(i); n += k; ax += a[i] * k; az += a[i + 2] * k; bx += b[i] * k; bz += b[i + 2] * k; }
  ax /= n; az /= n; bx /= n; bz /= n;
  for (let i = 0; i < FRAME; i += 3) { const k = wt(i), px = a[i] - ax, pz = a[i + 2] - az, qx = b[i] - bx, qz = b[i + 2] - bz; d += k * (px * qx + pz * qz); c += k * (px * qz - pz * qx); }
  const m = Math.hypot(d, c) || 1, C = d / m, S = c / m, t = { a: C, b: -S, c: S, d: C, x: bx - (C * ax - S * az), z: bz - (S * ax + C * az), swap: 0 };
  return t;
}
/** Every way to lay target pose `to` over frame `f` so that player `still` stays where he is, best first. */
export function lay(f, to, still) {
  return [0, 1].map(swap => { let best = null;
    for (const v of [identity(), MIRROR]) { const q = swap ? compose(SWAP, v) : v, src = applyTransform(q, to.frame), t = compose(layOn(src, f, still), q), end = applyTransform(t, to.frame), stay = effort([f, end], still), move = effort([f, end], 1 - still); if (!best || stay * 3 + move < best.stay * 3 + best.move) best = { t, end, stay, move, swap }; }
    return best; });
}
export function candidates(graph, n, role, { stay = 0.3, move = 1.0 } = {}) {
  const have = new Set([...n.moves[role], ...n.extra[role]].map(m => m.to)), mine = (x, r) => (r ? -1 : 1) * x.hold, out = [];
  for (const to of graph.nodes) { if (to === n || have.has(to.id)) continue;
    for (const l of lay(n.frame, to, 1 - role)) { const end = role ^ l.swap; if (l.stay > stay || l.move > move || to.subs.some(s => s.by !== end)) continue; out.push({ to, ...l, role: end, gain: mine(to, end) - mine(n, role), cost: l.stay * 3 + l.move }); } }
  return out.sort((a, b) => a.cost - b.cost);
}

const G = ['closed', 'open', 'butterfly', 'half', 'rubber', 'legs'], PIN = ['side', 'knee', 'north', 'mount'];
const TO = { closed: 'closed guard', open: 'open guard', butterfly: 'butterfly guard', half: 'half guard', rubber: 'rubber guard', legs: 'the legs', side: 'side control', knee: 'knee on belly', north: 'north-south', mount: 'mount', back: 'the back', turtle: 'turtle', standing: 'standing', shot: 'a leg attack' };
/** Says what a way on is, or null when it would not be a technique. */
export function call(n, role, x) {
  const a = n.family, b = x.to.family, pin = PIN.includes(a), pinned = PIN.includes(b), guard = G.includes(b), sub = x.to.subs[0], up = f => f === 'standing' || f === 'shot';
  if (up(a) !== up(b)) return up(b) ? (x.swap ? null : 'Get to the feet') : (x.swap ? null : role ? 'Sit to guard' : 'Follow them down');
  if (up(a)) return x.swap ? null : b === 'shot' ? 'Take hold of the leg' : 'Change the grips';
  if (sub) return x.move < 0.75 && !(role && pin) ? `${sub.name}` : null;
  if (!x.swap && role) {
    if (pin || a === 'back') return guard ? (a === 'back' ? `Turn in to ${TO[b]}` : b === 'half' ? 'Knee in, back to half guard' : `Hip escape to ${TO[b]}`) : b === 'turtle' ? 'Turn to turtle' : pinned && a === 'back' ? 'Turn to face them' : x.gain > 0.5 ? `Work to ${TO[b]}` : null;
    if (a === 'turtle') return guard ? `Sit back to ${TO[b]}` : null;
    return guard ? (a === b ? 'Change the angle' : `Go to ${TO[b]}`) : b === 'turtle' ? 'Turn to turtle' : null;
  }
  if (!x.swap) {
    if (a === 'back' || a === 'turtle') return b === 'back' ? 'Tighten the back control' : pinned ? `Switch to ${TO[b]}` : null;
    if (pin) return b === 'back' ? 'Take the back' : pinned ? (a === b ? 'Settle the weight' : `Switch to ${TO[b]}`) : null;
    return pinned ? `Pass to ${TO[b]}` : b === 'back' ? 'Take the back' : guard ? (a === b ? 'Change the angle' : `Step to ${TO[b]}`) : null;
  }
  return role ? (guard && a === 'back' ? 'Turn into their guard' : guard || pinned || b === 'back' || b === 'turtle' ? 'Come up on top' : null) : (guard ? 'Sit back to guard' : null);
}
/** The same film seen from the mat: player p, who is lying down, stays where he is and the other one goes round him. */
export function anchor(frames, p) {
  const out = [frames[0]]; for (let i = 1; i < frames.length; i++) out.push(applyTransform(layOn(frames[i], out[i - 1], p, 0.02), frames[i])); return out;
}
