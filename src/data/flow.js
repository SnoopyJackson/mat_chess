// GrappleMap records techniques, not every small adjustment between them, so many positions have
// only one way on, or none. This fills the gaps without inventing techniques:
//   shift       - slide into another GrappleMap position whose real pose is almost the same. ways.js lists the
//                 pairs that were checked: nothing goes through anything on the way
//   combination - several real transitions in a row, played as one harder move
import { FRAME, applyTransform, compose, identity, invert } from './grapplemap.js';
import { filmEdge } from './films.js';
import { LINKS } from './ways.js';
import { effort } from './anatomy.js';
import { adjusts } from './sense.js';

const MIRROR = { ...identity(), a: -1 }, SWAP = { ...identity(), swap: 1 };
const CLOSE = 0.21, REACH = 0.72; // metres: average joint distance, and the furthest any joint may move
const FAR = 0.33, STRETCH = 1.05, FEW = 3; // looser limits, only for positions with fewer than FEW close neighbours
const PINNED = new Set(['side', 'north', 'knee', 'mount']);
const GOOD = 0.3; // gain that counts as improving

/** Best ground-plane fit of pose a onto b: { t, mean, max } in metres. */
export function fit(a, b) {
  const n = FRAME / 3; let ax = 0, az = 0, bx = 0, bz = 0, d = 0, c = 0, sum = 0, max = 0;
  for (let i = 0; i < FRAME; i += 3) { ax += a[i]; az += a[i + 2]; bx += b[i]; bz += b[i + 2]; }
  ax /= n; az /= n; bx /= n; bz /= n;
  for (let i = 0; i < FRAME; i += 3) { const px = a[i] - ax, pz = a[i + 2] - az, qx = b[i] - bx, qz = b[i + 2] - bz; d += px * qx + pz * qz; c += px * qz - pz * qx; }
  const m = Math.hypot(d, c) || 1, C = d / m, S = c / m, t = { a: C, b: -S, c: S, d: C, x: bx - (C * ax - S * az), z: bz - (S * ax + C * az), swap: 0 };
  for (let i = 0; i < FRAME; i += 3) { const q = Math.hypot(C * a[i] - S * a[i + 2] + t.x - b[i], a[i + 1] - b[i + 1], S * a[i] + C * a[i + 2] + t.z - b[i + 2]); sum += q; if (q > max) max = q; }
  return { t, mean: sum / n, max };
}

/** The best way to lay a target pose over a position, perhaps mirrored and perhaps with the players' roles swapped. */
export function place(n, to, swap) {
  const base = swap ? applyTransform(SWAP, to.frame) : to.frame, a = fit(base, n.frame), b = fit(applyTransform(MIRROR, base), n.frame), best = a.mean <= b.mean ? a : b;
  const t = best === a ? a.t : compose(b.t, MIRROR); return { mean: best.mean, to, t: swap ? compose(t, SWAP) : t };
}
/**
 * A small adjustment from one GrappleMap position to a neighbour, as an edge. The way there was checked when
 * ways.js was made, always from the lower number to the higher: the other way is the same film backwards.
 */
const glides = new WeakMap();
export function glideEdge(a, b) {
  let own = glides.get(a); if (!own) glides.set(a, own = new Map()); if (own.has(b)) return own.get(b);
  const t = place(a, b, false).t, up = a.id < b.id, film = up ? filmEdge({ id: `g${a.id}-${b.id}` }, a.frame, () => applyTransform(t, b.frame)) : glideEdge(b, a).parts[0], world = up ? null : invert(glideEdge(b, a).toT); let frames = null;
  const edge = { id: `s${a.id}-${b.id}`, title: '', tags: [], refs: [], from: a.id, to: b.id, fromT: identity(), toT: world || t, actor: -1, twoWay: false, parts: [film] };
  Object.defineProperty(edge, 'frames', { get: () => frames ||= up ? film.frames : film.frames.map(f => applyTransform(world, f)).reverse() }); own.set(b, edge); return edge;
}

/** Pairs of positions that join up by a small adjustment, both ways round. */
export const LINKED = LINKS.split(' ').filter(Boolean).flatMap(s => { const [a, ...l] = s.split(/[:,]/).map(Number); return l.flatMap(b => [[a, b], [b, a]]); });

/** Adds shifts and combinations to node.moves, and the other shifts to node.extra. Returns how many of each were added. */
export function enrich(nodes, familyName) {
  const mine = (n, role) => (role ? -1 : 1) * n.hold, shifts = nodes.map(() => []), added = { shifts: 0, combos: 0 };

  for (const [i, j] of LINKED) {
    const a = nodes[i], b = nodes[j];
    if ((a.family !== b.family && !(PINNED.has(a.family) && PINNED.has(b.family)))) continue;
    if (b.subs.length && !b.subs.every(s => a.subs.some(x => x.name === s.name && x.by === s.by))) continue; // no sliding into a finish
    const p = fit(b.frame, a.frame), q = fit(applyTransform(MIRROR, b.frame), a.frame), best = p.mean <= q.mean ? p : q;
    if (best.mean >= FAR || best.max >= STRETCH) continue;
    const t = best === p ? p.t : compose(q.t, MIRROR), end = applyTransform(t, b.frame);
    shifts[i].push({ to: b, mean: best.mean, close: best.mean < CLOSE && best.max < REACH, t, can: [0, 1].map(r => adjusts(a.frame, end, r, r && PINNED.has(a.family))) });
  }
  const asMove = (n, s, role) => {
    const edge = glideEdge(n, s.to), gain = mine(s.to, role) - mine(n, role);
    return { id: edge.id, links: [{ via: edge, reverse: false }], edge: edge.id, name: s.to.vague ? 'Adjust your angle' : n.family === s.to.family ? 'Shift your angle' : `Slide to ${familyName(s.to).toLowerCase()}`,
      kind: PINNED.has(n.family) && role === 0 ? 'control' : n.family === 'standing' || n.family === 'shot' ? 'grip' : role === 0 ? 'control' : 'guard',
      shift: true, undo: false, gain, from: n.id, to: s.to.id, role, destRole: role, effort: effort([n.frame, applyTransform(s.t, s.to.frame)], role), steps: 4 };
  };
  const up = x => x.family === 'standing' || x.family === 'shot';
  const real = nodes.map(n => [0, 1].map(r => n.moves[r].filter(m => !m.undo)));
  for (const n of nodes) shifts[n.id] = shifts[n.id].sort((a, b) => a.mean - b.mean).filter((s, i) => s.close || i < FEW).slice(0, 8);

  for (const n of nodes) for (const role of [0, 1]) {
    const own = real[n.id][role], have = new Set([n.id, ...own.map(m => m.to)]);

    // Combinations: search a few steps ahead, at most one of them a shift. They never end in a
    // submission: those have to be set up one real transition at a time.
    const improving = own.filter(m => m.gain > GOOD).length, found = new Map();
    if (improving < 3) {
      const deep = improving ? 3 : 4; // look further from places with no way to improve
      let front = [{ at: n, role, path: [], slid: false }];
      for (let depth = 1; depth <= deep; depth++) {
        const next = [];
        for (const s of front) {
          const ways = [...real[s.at.id][s.role], ...(s.slid ? [] : shifts[s.at.id].slice(0, 5).filter(x => x.can[s.role]).map(x => asMove(s.at, x, s.role)))];
          for (const m of ways) {
            const to = nodes[m.to], gain = mine(to, m.destRole) - mine(n, role), path = [...s.path, m];
            if (to === n || s.path.some(x => x.to === m.to)) continue;
            if (!up(n) && up(s.at) && !up(to)) continue; // from the ground: stand up first, the throw is a move of its own
            if (depth > 1 && gain > GOOD && !m.shift && !have.has(m.to) && !found.has(m.to) && !to.subs.length) found.set(m.to, { path, gain, last: m });
            else if (gain > -0.6) next.push({ at: to, role: m.destRole, path, slid: s.slid || !!m.shift });
          }
        }
        front = next.slice(0, 160);
      }
    }
    const families = new Set(own.filter(m => m.gain > GOOD).map(m => nodes[m.to].family)), combos = [];
    for (const c of [...found.values()].sort((a, b) => a.path.length - b.path.length || a.gain - b.gain)) {
      const fam = nodes[c.last.to].family;
      if (combos.length >= 3 - improving || families.has(fam)) continue;
      families.add(fam); have.add(c.last.to);
      combos.push({ ...c.last, id: 'c' + c.path.map(m => m.id).join('_'), links: c.path.flatMap(m => m.links), combo: c.path.length, via: c.path.slice(0, -1).map(m => nodes[m.to].name), gain: c.gain, from: n.id, role,
        effort: c.path.reduce((s, m) => s + m.effort, 0), steps: c.path.reduce((s, m) => s + m.steps, 0) });
    }

    // Shifts: prefer places that open something new, and never trade down.
    const want = Math.max(1, 4 - own.length - combos.length);
    const slides = shifts[n.id].filter(s => s.can[role]).map(s => asMove(n, s, role)).filter(m => m.gain > -0.2 && !have.has(m.to))
      .map(m => [m, real[m.to][role].length + 2 * real[m.to][role].filter(x => x.gain > GOOD).length]).sort((a, b) => b[1] - a[1]).slice(0, want).map(x => x[0]);
    const used = new Set(slides.map(m => m.to)); n.extra[role].push(...shifts[n.id].filter(s => s.can[role] && !have.has(s.to.id) && !used.has(s.to.id)).map(s => asMove(n, s, role)).filter(m => m.gain > -1.6));
    n.moves[role].push(...combos, ...slides); added.combos += combos.length; added.shifts += slides.length;
  }
  return added;
}
