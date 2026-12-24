// One match, with no rendering and no timers. The interface calls options() and act() and
// animates the events they return. 'p' is the human player, 'o' the opponent.
import { KIND } from '../data/semantics.js';
import { identity, perform } from '../data/grapplemap.js';
import { BODY } from './career.js';
import { isBest } from './opponents.js';
import { fatigue, flops, judge, lands, odds } from './rules.js';
import { illegal } from './legal.js';
import { STALL, Scoring, upright } from './scoring.js';

export const ROUNDS = 18, TAP = 3;
/** How strong and how sharp opponents are. Drills ignore this. */
export const LEVELS = { easy: { label: 'Easy', skill: -2, sharpness: 1 }, normal: { label: 'Normal', skill: 0, sharpness: 1.6 }, hard: { label: 'Hard', skill: 1, sharpness: 2.4 } };
/** Opponents improve a little as you do, but always by less than the two points a level gives you. */
export const growth = level => Math.floor((level - 1) / 6);
const other = w => (w === 'p' ? 'o' : 'p');
const both = v => ({ p: v, o: v });

export class Match {
  /**
   * @param opts {graph, career, opponent, start, side, drill, event, gi, rng} `side` is the player's role (0 top, 1 bottom).
   * `event`: a tournament match, { belt, rounds, skill }: only techniques legal at that belt can be used.
   */
  constructor({ graph, career, opponent, start, side = 0, drill = null, event = null, gi = false, rng = Math.random }) {
    Object.assign(this, { graph, career, opponent, drill, event, gi, rng, side });
    this.node = graph.nodes[start]; this.at = identity();
    this.stamina = both(100); this.board = new Scoring(this.node, { p: side, o: 1 - side }); this.grip = both(0); this.momentum = both(0);
    this.braced = both(false); this.lock = null; this.round = 1; this.over = null; this.read = null;
    this.history = [this.node.id]; this.landed = both(0); this.recent = []; this.mistakes = [];
    this.rounds = drill ? drill.rounds : event ? event.rounds : ROUNDS;
  }

  get score() { return this.board.points; }
  role(w) { return w === 'p' ? this.side : 1 - this.side; }
  /** Static control of the current position, seen from fighter w. */
  hold(w) { return (this.role(w) ? -1 : 1) * this.node.hold; }
  value(w) { return (this.role(w) ? -1 : 1) * this.node.value; }
  threat(w) { return this.node.subs.find(s => s.by === this.role(w) && !(this.event && illegal({ type: 'finish', sub: s }, this.event.belt, this.gi))) || null; }

  attributes(w) {
    const c = this.career.data, a = {}, mine = w === 'p' ? c.wt : this.opponent.wt, theirs = w === 'p' ? this.opponent.wt : c.wt;
    if (w === 'p') {
      Object.assign(a, c.a);
      if (c.injury) a[c.injury.attr] = Math.max(1, a[c.injury.attr] - 1);
      for (const [k, v] of Object.entries(BODY[c.body].bonus)) a[k] += v;
    } else for (const k in this.opponent.a) a[k] = Math.max(1, this.opponent.a[k] + growth(c.level) + (this.drill ? 0 : LEVELS[c.settings?.level]?.skill ?? 0) + (this.event?.skill ?? 0));
    const diff = Math.max(-2, Math.min(2, Math.round((mine - theirs) / 10)));
    if (diff > 0) { a.t += diff; a.c += diff; a.p += diff; } else a.g -= diff;
    return a;
  }

  /** Everything that tilts the dice for fighter w attempting an action: [label, amount] pairs. */
  modifiers(w, act) {
    const d = other(w), A = this.attributes(w), D = this.attributes(d), rows = [];
    const add = (label, n) => { n = Math.round(n); if (n) rows.push([label, n]); };
    const guardAttr = act.type === 'finish' ? 'i' : upright(this.node.family) ? 't' : this.hold(d) > 0.5 ? 'c' : 'g';
    add('skill', A[act.attr] - D[guardAttr]);
    add('position', Math.max(-3, Math.min(3, this.hold(w) / 1.6)));
    add('grips', this.grip[w] - this.grip[d]);
    add('momentum', this.momentum[w] - this.momentum[d]);
    add('fatigue', fatigue(this.stamina[d]) - fatigue(this.stamina[w]));
    add('difficulty', -act.difficulty);
    if (this.braced[d]) add('braced', -3);
    if (w === 'p') {
      if (act.edge != null) add('mastery', this.career.mastery(act.edge));
      add('predictable', -Math.min(2, this.recent.filter(k => k === (act.edge ?? act.type)).length));
    }
    if (w === 'o' && isBest(this.opponent, act)) add('signature', 1);
    if (w === 'o' && this.read === 'right') add('you read it', -4);
    if (w === 'o' && this.read === 'wrong') add('wrong read', 1);
    if (this.lock && this.lock.by === d && act.type === 'move') add('caught', -this.lock.level);
    return rows;
  }
  edgeFor(w, act) { return this.modifiers(w, act).reduce((s, [, n]) => s + n, 0); }

  /** Legal actions for fighter w, each with its odds. `all` adds the possible but less useful ones. */
  options(w, all = false) {
    const list = [], mine = this.threat(w), theirs = this.threat(other(w));
    if (mine) list.push({
      id: 'finish', type: 'finish', kind: 'attack', attr: 's', name: `Finish the ${mine.name}`, sub: mine,
      difficulty: Math.round(4 - 4 * mine.tight), cost: 6, detail: this.lock?.by === w ? 'It is already locked in' : 'Squeeze for the tap',
    });
    const moves = this.node.moves[this.role(w)], more = all ? this.node.extra?.[this.role(w)] || [] : [];
    for (const m of [...moves, ...more]) if (!this.event || !illegal({ ...m, type: 'move', dest: this.graph.nodes[m.to] }, this.event.belt, this.gi)) list.push({
      ...m, type: 'move', attr: KIND[m.kind].attr, dest: this.graph.nodes[m.to],
      difficulty: Math.max(0, Math.min(5, Math.round(0.7 + 0.6 * Math.max(0, m.gain) + (m.undo ? 1 : 0) + 0.7 * ((m.combo || 1) - 1) + (m.hard || 0)))),
      cost: Math.max(2, Math.min(9, Math.round(2 + m.effort * 2.2))),
    });
    if (more.length) { const rare = new Set(more.map(m => m.id)); for (const o of list) if (rare.has(o.id)) o.extra = true; }
    for (const m of list) if (m.dest) m.scores = this.board.worth(w, m.dest, m.destRole, { node: this.node, role: this.role(w) }, true);
    if (theirs) list.push({ id: 'defend', type: 'defend', kind: 'escape', attr: 'i', name: `Defend the ${theirs.name}`, difficulty: 0, cost: 3, detail: 'Posture, frame and protect' });
    const top = this.hold(w) > 1;
    list.push({ id: 'grips', type: 'grips', kind: 'grip', attr: top ? 'c' : 'i', name: top ? 'Heavy pressure' : 'Fight for grips', difficulty: 0, cost: 3, detail: top ? 'Drain their stamina, tighten your hold' : 'Win better grips for the next move' });
    list.push({ id: 'brace', type: 'brace', kind: 'grip', attr: 'i', name: 'Brace and breathe', difficulty: 0, cost: -9, detail: 'Recover stamina, harder to move' });
    for (const o of list) o.chance = o.type === 'brace' ? 1 : odds(this.edgeFor(w, o));
    return list;
  }

  /**
   * Fighter w attempts an action. Returns an event describing exactly what happened, including the
   * referee's `calls` (points, advantages, penalties) and `reached`: scoring positions still to be held.
   */
  act(w, action) {
    const { board } = this, due = { p: [...board.pending.p], o: [...board.pending.o] }, was = { p: this.lock?.by === 'o', o: this.lock?.by === 'p' }, ev = this.attempt(w, action);
    if (this.over) return ev;
    const lock = this.lock;
    ev.calls.push(...board.settle(w, due, this.node, { p: this.role('p'), o: this.role('o') }, { p: lock?.by === 'o', o: lock?.by === 'p' }, flops(ev.outcome), was));
    if (!this.drill) this.watch(w, action, ev);
    return ev;
  }
  /** Three passive turns in a row is stalling, unless you are pinned and only defending, or hold mount or the back. */
  watch(w, action, ev) {
    const { board } = this, passive = action.type === 'brace' || action.type === 'grips';
    if (!passive) { if (!action.shift && !action.undo) board.idle[w] = 0; return; }
    if (this.hold(w) < -1 || board.exempt(this.node, this.role(w)) || ++board.idle[w] < STALL) return;
    board.idle[w] = 0; ev.calls.push(...board.penalise(w));
    if (board.pen[w] >= 4) this.finish(other(w), 'Disqualified for stalling');
  }

  attempt(w, action) {
    const d = other(w), ev = { who: w, action, from: this.node, calls: [], reached: { p: [], o: [] }, outcome: 'success', rolls: null, notes: [] };
    if (action.type === 'brace') {
      this.stamina[w] = Math.min(100, this.stamina[w] + 9); this.braced[w] = true; this.braced[d] = false;
      return ev;
    }
    ev.mods = this.modifiers(w, action); ev.edge = ev.mods.reduce((s, [, n]) => s + n, 0);
    const r1 = 1 + Math.floor(this.rng() * 20), r2 = 1 + Math.floor(this.rng() * 20), o = judge(r1, r2, ev.edge);
    ev.rolls = [r1, r2]; ev.outcome = o;
    if (w === 'p') this.recent = [...this.recent, action.edge ?? action.type].slice(-3);
    this.momentum = both(0); this.braced = both(false);
    this.tire(w, action.cost + (o === 'critfail' ? 4 : 0)); this.tire(d, Math.floor(action.cost / 3));

    if (action.type === 'move') this.resolveMove(w, action, o, ev);
    else if (action.type === 'finish') this.resolveFinish(w, action, o, ev);
    else if (action.type === 'defend') {
      if (lands(o)) { const free = !this.lock; this.lock = null; this.momentum[w] = 2; ev.notes.push('The grip is stripped.'); if (this.node.release && (free || this.node.family !== 'back')) { ev.via = this.node.release; ev.path = this.follow(w, ev.via, ev); this.momentum[w] = 1; } }
      else if (o === 'partial' && this.lock) this.lock.level--;
    } else if (lands(o) || o === 'partial') {
      this.grip[w] = Math.min(2, this.grip[w] + (o === 'crit' ? 2 : 1));
      if (this.hold(w) > 1 && lands(o)) { this.tire(d, 7); ev.notes.push('Their stamina drains under the weight.'); }
    }
    if (this.lock && this.lock.level <= 0) this.lock = null;
    if (o === 'fail') this.momentum[d] = Math.max(this.momentum[d], 1);
    if (flops(o)) {
      this.momentum[d] = 2; this.grip[w] = 0;
      if ((action.type === 'move' || (action.type === 'finish' && this.node.release)) && !this.over) this.punish(d, ev);
      if (w === 'o' && this.opponent.overcommits) { this.momentum.p += 1; ev.notes.push(`${this.opponent.short} overcommitted. Look for the back.`); }
    }
    if (lands(o)) this.landed[w]++;
    if (w === 'p' && flops(o)) this.mistakes.push({ round: this.round, name: action.name, from: ev.from.name, why: worst(ev.mods) });
    if (w === 'o') this.read = null;
    return ev;
  }

  tire(w, n) { this.stamina[w] = Math.max(0, Math.min(100, this.stamina[w] - n)); }

  resolveMove(w, action, o, ev) {
    if (lands(o)) {
      ev.path = this.follow(w, action, ev);
      if (o === 'crit') { this.momentum[w] = 2; this.tire(other(w), 4); }
    } else {
      // Not completed: show the attempt getting part of the way before it is stopped.
      ev.attempt = perform(this.graph, action, this.at).frames;
      ev.reach = { partial: 0.5, stalemate: 0.34, fail: 0.24, countered: 0.3, critfail: 0.36 }[o];
      if (o === 'partial') { this.momentum[w] = 2; this.grip[w] = Math.min(2, this.grip[w] + 1); if (action.scores[0]) ev.calls.push(this.board.advantage(w, `Near ${action.scores[0].name.toLowerCase()}`)); }
    }
  }

  resolveFinish(w, action, o, ev) {
    const held = this.lock?.by === w ? this.lock.level : 0;
    const step = { crit: 2, success: 1 }[o] || 0;
    ev.squeeze = true;
    if (step) {
      this.lock = { by: w, level: held + step, name: action.sub.name, called: this.lock?.by === w && this.lock.called };
      if (this.lock.level >= TAP) this.finish(w, action.sub.name, action.sub);
      else if (this.lock.level === TAP - 1 && !this.lock.called) { this.lock.called = true; ev.calls.push(this.board.advantage(w, `Near ${action.sub.name}`)); }
    } else if (flops(o)) this.lock = null;
  }

  /** Move the match along an action's transition, note scoring positions, and return the animation path. */
  follow(w, action, ev) {
    const path = perform(this.graph, action, this.at), before = { node: this.node, role: { p: this.role('p'), o: this.role('o') } };
    this.at = path.at; this.node = this.graph.nodes[path.to];
    this.side = w === 'p' ? action.destRole : 1 - action.destRole;
    // Moving sideways while staying in charge sharpens your grips instead of losing them.
    const angle = Math.abs(action.gain) <= 0.3 && !action.undo, kept = Math.min(2, this.grip[w] + 1);
    this.grip = both(0); if (angle) { this.grip[w] = kept; ev.notes.push(`The new angle improves ${w === 'p' ? 'your' : 'their'} grips.`); }
    this.lock = null; this.history.push(this.node.id);
    for (const f of ['p', 'o']) ev.reached[f].push(...this.board.arrive(f, this.node, this.role(f), { node: before.node, role: before.role[f] }, f === w));
    if (w === 'p' && !action.shift) this.career.data.moves[action.edge] = (this.career.data.moves[action.edge] || 0) + 1;
    this.career.data.seen[this.node.id] = 1;
    return path.frames;
  }

  /** A badly failed move hands the other player their best available transition. */
  punish(w, ev) {
    const best = this.options(w).filter(a => a.type === 'move' && !a.undo && a.gain > 0.4).sort((a, b) => b.gain - a.gain)[0];
    if (best) ev.counter = { who: w, action: best, frames: this.follow(w, best, ev), to: this.node };
  }

  finish(w, how, sub = null) {
    if (this.over) return;
    this.over = { winner: w, how, sub };
  }

  /** Returns the referee's last calls, if this ends the match. */
  endRound() {
    if (this.over) return [];
    // Being held down is tiring; everyone gets a little breath back.
    for (const w of ['p', 'o']) this.tire(w, -4 + (this.hold(w) < -1 ? 3 : 0));
    this.round++;
    if (this.drill) {
      if (this.drill.won?.(this)) this.finish('p', 'Objective complete');
      else if (this.drill.lost?.(this)) this.finish('o', 'Objective lost');
      else if (this.round > this.rounds) this.finish(this.drill.survive ? 'p' : 'o', this.drill.survive ? 'You held on' : 'Out of rounds');
    } else if (this.round > this.rounds) {
      const calls = this.board.close({ p: this.lock?.by === 'o', o: this.lock?.by === 'p' });
      this.finish(...this.board.verdict(() => this.landed.p - this.landed.o || this.value('p')));
      return calls;
    }
    return [];
  }
  /** Drills can be won the moment their goal is met. */
  checkGoal() { if (!this.over && this.drill?.won?.(this)) this.finish('p', 'Objective complete'); }

  /** Score a guess at the opponent's intended kind of move. */
  guess(kind, intent) { this.read = kind === intent.kind ? 'right' : 'wrong'; return this.read === 'right'; }
}

const WHY = {
  skill: 'their skill outranks yours there', position: 'their position gave them leverage', grips: 'you were behind on grips', momentum: 'they had the momentum',
  fatigue: 'you were the more tired one', difficulty: 'it is a hard move to land', braced: 'they were braced for it', predictable: 'they have seen it too often', caught: 'you were caught in a submission',
};
export const worst = mods => { const m = [...(mods || [])].sort((a, b) => a[1] - b[1])[0]; return m && m[1] < 0 ? WHY[m[0]] || 'the odds were against you' : 'the dice went their way'; };
