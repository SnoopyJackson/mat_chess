// Scoring after the IBJJF rule book. One turn by the opponent stands in for the three seconds a
// position has to be held. Points: takedown, sweep, knee on belly 2; guard pass 3; mount, back 4.
//   Takedown: they have to have been on their feet. If they land on all fours it counts only once
//     you are behind them. Sitting down to pull guard gives nobody points.
//   Sweep: only from guard or half guard. Escaping a pin and coming up on top is not a sweep.
//   Mount: not with a triangle locked, and knee on belly not facing the legs. Back: both hooks in.
//   Caught in a submission: nothing scores until you are out of it.
import { at, toSegment } from '../data/anatomy.js';
import { J } from '../data/grapplemap.js';
import { GUARDS } from '../data/semantics.js';

export const STALL = 3; // passive turns in a row before the referee steps in
export const upright = f => f === 'standing' || f === 'shot';
const HOOK = 0.27; // metres from ankle or heel to the thigh it is hooking
const SEATED = 0.36; // hips lower than this: sitting or lying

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
  if (n.family === 'back') what = /twister_side/.test(text) ? 'side' : /crucifi|truck/.test(text) || Math.abs(n.behind) <= 0.2 ? null : /(one|single|near|first) hook/.test(text) ? 'hook' : hooks(n.frame, by) ? 'back' : null;
  else if (n.family === 'mount') what = /attempting/.test(text) ? 'side' : /three_quarter|3\/4|¾|mounted[ _]triangle/.test(text) ? null : 'mount';
  else if (n.family === 'knee') what = /reverse/.test(text) ? 'side' : 'knee';
  else if (n.family === 'north') what = 'side';
  else if (n.family === 'side') what = /leg_drag|leg drag$|leg drag start|escape|approaching|stepping|twister roll|o-soto|survival|jailbreak|cupping|kneeling behind|cradle/.test(text) ? null : 'side';
  return n.zone = what && (what === 'back' || what === 'hook' || by === 0) ? { what, by } : null;
}
/** Is the top player behind someone on all fours, rather than in front of their head? */
export function clinched(n) {
  if (n.clinch !== undefined) return n.clinch;
  const hip = at(n.frame, 1, J.Core), neck = at(n.frame, 1, J.Neck), me = at(n.frame, 0, J.Core), x = neck[0] - hip[0], z = neck[2] - hip[2];
  return n.clinch = ((me[0] - hip[0]) * x + (me[2] - hip[2]) * z) / (x * x + z * z || 1) < 0.55 && !/guillotine|darce|reverse leg/.test(n.title.toLowerCase());
}
const TALL = 0.6; // hips higher than this: on their feet
const height = (n, role) => (n.low ? 1 : at(n.frame, role, J.Core)[1]);
/** Can this player be taken down from here? Not if both are only kneeling; `was`: they already were on their feet. */
const onFeet = (n, role, was) => !seated(n, role) && (was || height(n, role) > TALL || height(n, 1 - role) > TALL);
const seated = (n, role) => (n.low ? n.low[role] : at(n.frame, role, J.Core)[1] < SEATED);

const HIT = { down: ['Takedown', 2], sweep: ['Sweep', 2], pass: ['Guard pass', 3], knee: ['Knee on belly', 2], mount: ['Mount', 4], back: ['Back control', 4], hook: ['One hook in', 0] };
const other = w => (w === 'p' ? 'o' : 'p');

export class Scoring {
  /** `node` is where the match starts and `roles` who is on top there. */
  constructor(node, roles) {
    const both = make => ({ p: make(), o: make() });
    this.points = both(() => 0); this.adv = both(() => 0); this.pen = both(() => 0); this.idle = both(() => 0);
    this.pending = both(() => []); // reached, but not yet held
    this.earned = both(() => new Set()); // no scoring twice without losing the position in between
    this.passing = both(() => false); // on top, with the guard still to pass
    this.owed = both(() => null); // put them on all fours, still has to get behind them
    this.stood = both(() => false); for (const w of ['p', 'o']) this.stood[w] = upright(node.family) && onFeet(node, roles[w], false); // on their feet, so can be taken down
    this.near = []; // advantages to call at the end of this action
  }

  /** What reaching `node` would be worth to w. from = { node, role }, `acted`: w made the move. */
  worth(w, node, role, from, acted) {
    const z = zone(node), held = z?.by === role ? z.what : null, was = from.node.family, keys = [], first = this.first(w, node, role, from, acted);
    if (first && this.settled(node, role)) keys.push(first);
    if (held && held !== 'back' && held !== 'hook' && role === 0 && (this.passing[w] || this.guarded(w, from, acted))) keys.push('pass');
    if (held && held !== 'side') keys.push(held);
    return keys.filter(k => !this.earned[w].has(k)).map(key => ({ key, name: HIT[key][0], points: HIT[key][1] }));
  }
  /** Was w in front of a guard? Also when standing over someone who sat down, unless a takedown is under way. */
  guarded(w, from, acted) {
    const n = from.node; if (from.role !== 0) return false;
    return GUARDS.has(n.family) || (acted && upright(n.family) && !this.stood[other(w)] && seated(n, 1) && Math.abs(n.behind || 0) < 0.35);
  }
  /** A takedown or sweep that this move completes, or that was waiting for a grip on the back. */
  first(w, node, role, from, acted) {
    if (role !== 0 || upright(node.family)) return null; const was = from.node.family;
    if (acted && upright(was) && this.stood[other(w)]) return 'down';
    if (acted && from.role === 1 && GUARDS.has(was)) return 'sweep';
    return this.owed[w];
  }
  /** On all fours they are only down once you are behind them. */
  settled(node, role) { return node.family !== 'turtle' || (role === 0 && clinched(node)); }

  /** The bodies are now in `node`. New scoring positions wait in `pending` until they are held. */
  arrive(w, node, role, from, acted) {
    const hits = this.worth(w, node, role, from, acted), first = this.first(w, node, role, from, acted), z = zone(node), fam = node.family, was = from.node.family, tried = this.passing[w] || this.guarded(w, from, acted);
    this.owed[w] = first && !this.settled(node, role) ? first : null;
    // Close to passing: they had to turn to all fours, or only half guard is left.
    if (role === 0 && tried && fam === 'turtle') this.almost(w, 'turned', 'Near guard pass');
    if (role === 0 && acted && from.role === 0 && fam === 'half' && ['closed', 'rubber', 'butterfly', 'open'].includes(was)) this.almost(w, 'half', 'Reached half guard');
    if (role === 0 && GUARDS.has(fam)) { this.passing[w] = true; for (const k of ['pass', 'knee', 'mount', 'back', 'hook']) this.earned[w].delete(k); }
    else if (upright(fam) || role === 1 || (z && z.what !== 'hook')) this.passing[w] = false;
    if (upright(fam) || (role === 1 && z?.by !== 1)) this.earned[w].clear();
    // On their feet; or sitting in front of someone standing, and then it matters who put them there.
    if (!upright(fam)) this.stood[w] = false; else if (onFeet(node, role, this.stood[w])) this.stood[w] = true; else if (acted) this.stood[w] = false;
    for (const h of hits) this.earned[w].add(h.key);
    this.pending[w].push(...hits);
    return hits.filter(h => h.points);
  }
  almost(w, key, name) { if (!this.earned[w].has(key)) { this.earned[w].add(key); this.near.push([w, name]); } }
  holding(key, node, role) {
    const z = zone(node), held = z?.by === role ? z.what : null;
    if (key === 'down' || key === 'sweep') return !upright(node.family) && ((role === 0 && this.settled(node, role)) || (!!held && held !== 'hook'));
    return key === 'pass' ? !!held && held !== 'hook' : held === key;
  }

  /**
   * After w's turn: positions the other player kept become points, ones they lost only an advantage.
   * `trapped`: caught in a submission now, `was`: at the start of the turn.
   */
  settle(w, due, node, roles, trapped, threwAway, was = trapped) {
    const calls = this.near.map(([f, name]) => this.advantage(f, name)); this.near = [];
    for (const f of ['p', 'o']) for (const h of due[f]) {
      const drop = () => { this.pending[f] = this.pending[f].filter(x => x !== h); };
      if (!this.holding(h.key, node, roles[f])) {
        drop(); this.earned[f].delete(h.key);
        if (h.key === 'hook') { if (!this.earned[f].has('back')) calls.push(this.advantage(f, h.name)); }
        else if ((f !== w || threwAway) && !trapped[f] && !was[f]) calls.push(this.advantage(f, `${h.name} not held`));
      } else if (h.points && f !== w && !trapped[f]) { drop(); this.points[f] += h.points; calls.push({ who: f, type: 'points', n: h.points, name: h.name }); }
    }
    return calls;
  }
  advantage(who, name) { this.adv[who]++; return { who, type: 'adv', n: 1, name }; }

  /** Stalling: a warning mark, then an advantage, then two points to the opponent, then disqualification. */
  penalise(w) {
    const d = other(w), n = ++this.pen[w], calls = [{ who: w, type: 'pen', n, name: 'Stalling' }];
    if (n === 2) calls.push(this.advantage(d, 'Opponent stalling'));
    if (n === 3) { this.points[d] += 2; calls.push({ who: d, type: 'points', n: 2, name: 'Opponent stalling' }); }
    return calls;
  }
  /** Mount and back control are where you want to be: staying there is not stalling. */
  exempt(node, role) { const z = zone(node); return z?.by === role && (z.what === 'mount' || z.what === 'back'); }

  /** Time is up: positions reached but not held become advantages, only one if still caught in a submission. */
  close(trapped = {}) {
    const calls = [];
    for (const f of ['p', 'o']) { const left = this.pending[f].filter(h => h.points || !this.earned[f].has('back')); for (const h of trapped[f] ? left.slice(0, 1) : left) calls.push(this.advantage(f, h.points ? `${h.name} at the bell` : h.name)); this.pending[f] = []; }
    return calls;
  }

  /** Points, then advantages, then fewest penalties; `decide` breaks what is left. */
  verdict(decide) {
    const { points: s, adv: a, pen: x } = this, pick = d => (d > 0 ? 'p' : 'o');
    if (s.p !== s.o) return [pick(s.p - s.o), `Points, ${s.p} to ${s.o}`];
    if (a.p !== a.o) return [pick(a.p - a.o), `Level on points, advantages ${a.p} to ${a.o}`];
    if (x.p !== x.o) return [pick(x.o - x.p), 'Level on points and advantages, fewer penalties'];
    return [pick(decide()), 'Referee decision, for the more active fighter'];
  }
}
