// Scoring modelled on the IBJJF rules. One turn by the opponent stands in for the three seconds a
// position has to be held. Points: takedown, sweep, knee on belly 2; guard pass 3; mount, back 4.
import { at, toSegment } from '../data/anatomy.js';
import { J } from '../data/grapplemap.js';
import { GUARDS } from '../data/semantics.js';

export const STALL = 3; // passive turns in a row before the referee steps in
export const upright = f => f === 'standing' || f === 'shot';
const HOOK = 0.27; // metres from ankle or heel to the thigh it is hooking

/** Both feet hooked over the opponent's thighs, one on each side. */
function hooks(f, p) {
  const near = (a, h, hip, knee) => Math.min(...[a, h].map(j => toSegment(at(f, p, j), at(f, 1 - p, hip), at(f, 1 - p, knee)))) < HOOK;
  const on = (hip, knee) => [near(J.LAnkle, J.LHeel, hip, knee), near(J.RAnkle, J.RHeel, hip, knee)];
  const l = on(J.LHip, J.LKnee), r = on(J.RHip, J.RKnee);
  return (l[0] && r[1]) || (l[1] && r[0]);
}

/** The scoring position a node counts as: { what, by } with `by` the role holding it, or null. */
export function zone(n) {
  if (n.zone !== undefined) return n.zone;
  const text = [...n.tags, n.title.toLowerCase()].join(' '), by = n.hold > 0 ? 0 : 1; let what = null;
  if (n.family === 'back') what = /twister_side/.test(text) ? 'side' : !/crucifi/.test(text) && Math.abs(n.behind) > 0.2 && hooks(n.frame, by) ? 'back' : null;
  else if (n.family === 'mount') what = /attempting/.test(text) ? 'side' : /three_quarter|3\/4|¾/.test(text) ? null : 'mount';
  else if (n.family === 'knee') what = 'knee';
  else if (n.family === 'north') what = 'side';
  else if (n.family === 'side') what = /leg_drag|leg drag$|leg drag start|escape|approaching|stepping|twister roll|o-soto|survival|jailbreak|cupping|kneeling behind|cradle/.test(text) ? null : 'side';
  return n.zone = what && (what === 'back' || by === 0) ? { what, by } : null;
}

const HIT = { down: ['Takedown', 2], sweep: ['Sweep', 2], pass: ['Guard pass', 3], knee: ['Knee on belly', 2], mount: ['Mount', 4], back: ['Back control', 4] };

export class Scoring {
  constructor() {
    const both = make => ({ p: make(), o: make() });
    this.points = both(() => 0); this.adv = both(() => 0); this.pen = both(() => 0); this.idle = both(() => 0);
    this.pending = both(() => []); // reached, but not yet held
    this.earned = both(() => new Set()); // no scoring twice without losing the position in between
    this.passing = both(() => false); // on top, with the guard still to pass
  }

  /** What reaching `node` would be worth to w. from = { node, role }, `acted`: w made the move. */
  worth(w, node, role, from, acted) {
    const z = zone(node), held = z?.by === role ? z.what : null, was = from.node.family, keys = [];
    if (acted && role === 0 && upright(was) && !upright(node.family)) keys.push('down');
    if (acted && role === 0 && from.role === 1 && GUARDS.has(was) && !upright(node.family)) keys.push('sweep');
    if (held && held !== 'back' && role === 0 && (this.passing[w] || (GUARDS.has(was) && from.role === 0))) keys.push('pass');
    if (held && held !== 'side') keys.push(held);
    return keys.filter(k => !this.earned[w].has(k)).map(key => ({ key, name: HIT[key][0], points: HIT[key][1] }));
  }

  /** The bodies are now in `node`. New scoring positions wait in `pending` until they are held. */
  arrive(w, node, role, from, acted) {
    const hits = this.worth(w, node, role, from, acted), z = zone(node), fam = node.family;
    if (role === 0 && GUARDS.has(fam)) { this.passing[w] = true; for (const k of ['pass', 'knee', 'mount', 'back']) this.earned[w].delete(k); }
    else if (upright(fam) || role === 1 || z) this.passing[w] = false;
    if (upright(fam) || (role === 1 && z?.by !== 1)) this.earned[w].clear();
    for (const h of hits) this.earned[w].add(h.key);
    this.pending[w].push(...hits);
    return hits;
  }
  holding(key, node, role) {
    const z = zone(node), held = z?.by === role ? z.what : null;
    if (key === 'down' || key === 'sweep') return !upright(node.family) && (role === 0 || !!held);
    return key === 'pass' ? !!held : held === key;
  }

  /** After w's turn: positions the other player kept become points, ones they lost only an advantage. */
  settle(w, due, node, roles, trapped, threwAway) {
    const calls = [];
    for (const f of ['p', 'o']) for (const h of due[f]) {
      const drop = () => { this.pending[f] = this.pending[f].filter(x => x !== h); };
      if (!this.holding(h.key, node, roles[f])) {
        drop(); this.earned[f].delete(h.key);
        if (f !== w || threwAway) calls.push(this.advantage(f, `${h.name} not held`));
      } else if (f !== w && !trapped[f]) { drop(); this.points[f] += h.points; calls.push({ who: f, type: 'points', n: h.points, name: h.name }); }
    }
    return calls;
  }
  advantage(who, name) { this.adv[who]++; return { who, type: 'adv', n: 1, name }; }

  /** Stalling: a warning mark, then an advantage, then two points to the opponent, then disqualification. */
  penalise(w) {
    const d = w === 'p' ? 'o' : 'p', n = ++this.pen[w], calls = [{ who: w, type: 'pen', n, name: 'Stalling' }];
    if (n === 2) calls.push(this.advantage(d, 'Opponent stalling'));
    if (n === 3) { this.points[d] += 2; calls.push({ who: d, type: 'points', n: 2, name: 'Opponent stalling' }); }
    return calls;
  }

  /** Time is up: positions reached but not held become advantages. */
  close() { const calls = []; for (const f of ['p', 'o']) { for (const h of this.pending[f]) calls.push(this.advantage(f, `${h.name} at the bell`)); this.pending[f] = []; } return calls; }

  /** Points, then advantages, then fewest penalties; `decide` breaks what is left. */
  verdict(decide) {
    const { points: s, adv: a, pen: x } = this, pick = d => (d > 0 ? 'p' : 'o');
    if (s.p !== s.o) return [pick(s.p - s.o), `Points, ${s.p} to ${s.o}`];
    if (a.p !== a.o) return [pick(a.p - a.o), `Level on points, advantages ${a.p} to ${a.o}`];
    if (x.p !== x.o) return [pick(x.o - x.p), 'Level on points and advantages, fewer penalties'];
    return [pick(decide()), 'Referee decision, for the more active fighter'];
  }
}
