// The match screen. Drives Match (rules) and Stage (pictures) in step.
import { filmed, prepareFilms } from '../data/films.js';
import { perform, traverse } from '../data/grapplemap.js';
import { FAMILY, KIND } from '../data/semantics.js';
import { chooseMove } from '../game/ai.js';
import { BELTS, BODY } from '../game/career.js';
import { toward, ways } from '../game/reach.js';
import { near, understandMove, words } from '../game/language.js';
import { MEDALS, STAGES, advance, eventOf, rival } from '../game/cup.js';
import { illegal } from '../game/legal.js';
import { LEVELS, Match, TAP, worst } from '../game/match.js';
import { OPPONENTS } from '../game/opponents.js';
import { OUTCOME, fatigue, flops, lands } from '../game/rules.js';
import { DRILLS, OPENING, findNode } from '../game/training.js';
import { BELT_COLORS, KITS } from '../render/kits.js';
import { planned } from '../learn/plan.js';
import { swatch } from '../render/patterns.js';
import { STALL } from '../game/scoring.js';
import { GiBody } from '../gi/kimono.js';
import { GI_KITS } from '../gi/kits.js';
import { readGrip } from '../gi/sites.js';
import { $, an, esc, hurry, onAct, pct, sideways, signed, taken, wait, wide } from './dom.js';

const ORDER = ['attack', 'takedown', 'sweep', 'pass', 'back', 'escape', 'control', 'guard', 'standup', 'grip'];

/** Silent and instant once the player has left the match screen, so a turn never draws over another page. */
const onlyHere = (play, target) => new Proxy(target, {
  get: (t, k) => (typeof t[k] === 'function' ? (...a) => (play.here ? t[k](...a) : undefined) : t[k]),
  set: (t, k, v) => { if (play.here) t[k] = v; return true; },
});

export class Play {
  constructor(root, app) {
    this.root = root; this.app = app; this.stage = onlyHere(this, app.stage); this.sound = onlyHere(this, app.sound); this.match = null; this.busy = false; this.query = ''; this.picked = null; this.showLog = false;
    onAct(root, {
      option: (v, b, e) => this.choose(v, e), menu: () => app.menu(), read: v => this.guess(v), log: () => { this.showLog = !this.showLog; this.renderCard(); },
      more: () => { this.wide = !this.wide; this.renderList(); }, aim: v => this.aim(v), unaim: () => { this.goal = null; this.renderMoves(); },
      bracket: () => app.menu('cup'), speed: () => { const s = app.career.data.settings; s.speed = s.speed === 1 ? 2 : 1; app.stage.speed = s.speed; app.career.save(); this.renderTop(); },
      again: () => (this.drill ? app.drill(this.drill.id) : this.spar ? app.spar(this.key, this.spar) : app.fight(this.key, this.gi)), study: () => (this.gi ? app.position(this.match.node.key) : app.atlas(this.match.node.id)), clear: () => { this.query = ''; this.renderMoves(); $('#say')?.focus(); },
    });
    root.addEventListener('input', e => { if (e.target.id === 'say') { this.query = e.target.value; this.renderList(); } });
    root.addEventListener('submit', e => { e.preventDefault(); const best = this.visible()[0]; if (best && this.query.trim()) this.commit(best); });
    const hover = e => { const b = e.target.closest?.('[data-act=option]'); if (b && e.pointerType !== 'touch') this.pick(b.dataset.v); };
    root.addEventListener('pointerdown', e => { this.touch = e.pointerType === 'touch'; root.classList.toggle('touch', this.touch); }, true); // older iPhones do not say so on the click itself
    root.addEventListener('keydown', () => { this.touch = false; }, true);
    root.addEventListener('pointerover', hover); root.addEventListener('focusin', hover);
    root.addEventListener('pointerout', e => { if (e.pointerType !== 'touch' && e.target.closest?.('.moves') && !e.relatedTarget?.closest?.('.moves')) this.pick(null); });
    app.stage.canvas.addEventListener('click', () => { if (this.busy) { app.stage.skip(); hurry(); } });
    root.addEventListener('click', e => { if (e.target.closest('.versus')) hurry(); });
  }
  get here() { return this.app.screen === 'play'; }
  rest(ms) { return this.here ? wait(ms) : null; }
  /** Leaving in mid-turn: the turn is still played out, unseen and at once, and shows its result on return. */
  leave() { clearTimeout(this.tallyT); this.app.stage.drop(); hurry(); this.root.querySelectorAll('.versus, .banner').forEach(el => el.remove()); }
  get active() { return this.match && !this.match.over; }

  /** Both fighters as the stage wants them. In the gi they keep their own face and put on a kimono. */
  cast() {
    const { app } = this, c = app.career.data, opp = this.match.opponent, belts = [BELT_COLORS[app.career.belt], BELT_COLORS[Math.min(4, app.career.belt + 1)]], size = [BODY[c.body].girth * (c.wt / 77) ** 0.4, (opp.wt / 77) ** 0.5];
    const robe = (color, k) => { const { skin, hair, style, beard } = KITS[k]; return { ...GI_KITS[color], skin, hair, style, beard }; };
    this.kits = this.gi ? { p: robe('white', c.kit), o: robe(opp.wt > 85 ? 'black' : 'blue', opp.kit) } : { p: KITS[c.kit], o: KITS[opp.kit] };
    return ['p', 'o'].map((w, i) => ({ kit: this.kits[w], belt: belts[i], girth: this.gi ? Math.max(0.95, Math.min(1.08, size[i])) : size[i], ...(this.gi ? { BodyType: GiBody } : {}) }));
  }
  /** Close the hands on the right cloth: for the position, or for a move that is under way. */
  wear(move = null) {
    if (!this.gi || this.app.screen !== 'play') return; const m = this.match, s = this.stood, c = move ? this.graph.clothDuring(move, s.node, s.at) : this.graph.cloth(m.node, m.at), grips = c.grips.map(readGrip);
    for (const f of this.app.stage.fighters) { f.body.grips = grips; f.body.wrap = c.wrap; }
  }
  /** Ask for the animations that can come next, before anyone needs them. */
  ahead() { if (!this.gi) prepareFilms([...this.match.node.moves[this.match.role('o')], ...this.match.node.moves[this.match.role('p')], ...this.match.node.extra[this.match.role('p')]], () => this.onFilm?.()); else this.graph.gi.prepare(this.match.node.moves.flat().map(o => o.gi.id + (o.gi.other ? 's' : ''))); }

  start(key, drill = null, spar = null, gi = false, event = null) {
    const { app } = this, c = app.career.data, opp = OPPONENTS[key];
    this.gi = gi; this.graph = gi ? app.screens.gi.arena() : app.graph; let career = app.career;
    if (gi) { c.gi ||= { seen: {}, moves: {} }; career = Object.create(app.career, { data: { value: Object.create(c, { seen: { value: c.gi.seen }, moves: { value: c.gi.moves } }) } }); } // gi progress is counted apart
    this.key = key; this.drill = drill; this.spar = spar; this.run = Symbol('match');
    const start = gi ? this.graph.byKey.standing : spar ? app.graph.nodes[spar.root.pos] : findNode(app.graph, drill ? drill.start : OPENING), side = spar ? spar.root.role : drill ? drill.side : Math.random() < 0.5 ? 0 : 1;
    this.match = new Match({ graph: this.graph, career, opponent: opp, start: start.id, side, drill, event, gi }); this.event = event;
    this.seat = side; // which world body belongs to the player, for the whole match
    career.data.seen[start.id] = 1; const [mine, theirs] = this.cast();
    app.stage.idle = false; app.stage.setVenue(opp.venue); app.stage.setCast(side === 0 ? [mine, theirs] : [theirs, mine]); app.stage.setPose(start.frame);
    app.stage.dice.setColors(gi ? ['#e2703a', '#b5522a'] : [mine.kit.top, mine.kit.top2], [theirs.kit.top, theirs.kit.top2]);
    document.body.style.setProperty('--me', gi ? mine.kit.accent : mine.kit.top); document.body.style.setProperty('--them', theirs.kit.accent || theirs.kit.top);
    this.log = []; this.xp = 0; this.busy = false; this.query = ''; this.picked = null; this.result = null; this.last = null; this.goal = null; this.wide = false; this.far = null;
    app.sound.fight = drill ? 'temple' : opp.real ? 'final' : { marcos: 'temple', kenji: 'final', yuki: 'final' }[key] || 'temple'; app.sound.feel('normal');
    this.snap(); this.wear(); this.ahead(); this.say(drill ? drill.goal : `${opp.name} steps onto the mat.`, drill ? drill.name : 'Begin'); this.plan(); this.render(); app.stage.dimTo = 0; this.intro(mine, theirs);
  }
  /** Two names, one gong. Click to skip. */
  async intro(mine, theirs) {
    const { app, drill, run } = this, o = this.match.opponent, c = app.career.data, el = document.createElement('div'); el.className = 'versus'; this.busy = true; this.root.classList.add('busy'); this.renderMoves();
    const half = (side, kit, name, sub) => `<div class="${side}"><i style="background-image:url(${swatch(kit.pattern, kit.top, kit.top2, 160)})"></i><p><b>${esc(name)}</b><span>${esc(sub)}</span></p></div>`;
    el.innerHTML = half('me', mine.kit, 'You', `${c.w} won, ${c.l} lost, ${c.wt} kg`) + half('them', theirs.kit, o.name, `${o.style}, ${o.wt} kg`) + `<strong>${drill ? esc(drill.name) : this.event ? STAGES[c.cup.rounds.length] : 'VS'}</strong>`; this.root.append(el);
    app.sound.play('gong'); await this.rest(drill ? 1300 : 2300); el.classList.add('gone'); await this.rest(280); el.remove(); if (this.run !== run) return;
    this.busy = false; this.root.classList.remove('busy'); this.renderMoves(); if (!drill) app.sound.play('crowd', 0.6);
  }
  resume() { // coming back from the menu or the atlas
    const { app, match: m } = this, opp = m.opponent, [mine, theirs] = this.cast();
    app.stage.idle = false; app.stage.setVenue(opp.venue); app.stage.setCast(this.seat === 0 ? [mine, theirs] : [theirs, mine]); app.stage.setPose(this.app.graphFrame(m.node, m.at)); document.body.style.setProperty('--me', this.gi ? mine.kit.accent : mine.kit.top); document.body.style.setProperty('--them', theirs.kit.accent || theirs.kit.top); this.snap(); this.wear(); this.render();
  }

  /** The opponent decides first and in secret; that is what "read" lets you guess at. */
  plan() {
    const m = this.match; this.ahead(); this.intent = this.think(); m.read = null; this.guessed = null;
    const kinds = [...new Set(m.options('o').map(o => o.kind))];
    this.reads = m.round % 2 === 0 || m.threat('o') ? [this.intent.kind, ...kinds.filter(k => k !== this.intent.kind).sort(() => Math.random() - 0.5)].slice(0, 3).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)) : [];
    if (this.reads.length < 2) this.reads = [];
  }
  think() { return chooseMove(this.match, 'o', { sharpness: this.drill ? 1.6 : (LEVELS[this.app.career.data.settings.level] || LEVELS.normal).sharpness }); }
  guess(kind) {
    if (this.busy || this.guessed) return;
    this.guessed = kind; const right = this.match.guess(kind, this.intent);
    this.gain(right ? 12 : 3); this.say(right ? `Good read. ${this.match.opponent.short} is looking for a ${KIND[this.intent.kind].name.toLowerCase()}, and you will be ready.` : 'Wrong read. Stay flexible.', 'Read'); this.renderMoves(); this.renderCard();
  }

  /** Marks moves that belong to the game plan you chose to follow. */
  options() { const { learn } = this.app.screens, plan = this.gi ? null : learn.plans.active, lib = plan && learn.ready(), m = this.match, list = m.options('p', true), way = this.route();
    for (const o of list) o.way = !!way?.ids.has(o.id); if (plan) for (const o of list) o.plan = planned(plan, lib, m.node, m.side, o); const rank = o => (o.way ? 2 : 0) + (o.star ? 0.5 : 0) + (o.plan === 'yes') - (o.extra ? 3 : 0) * !o.way; return list.sort((a, b) => (b.type === 'finish') - (a.type === 'finish') || (b.type === 'defend') - (a.type === 'defend') || rank(b) - rank(a) || (b.type === 'move') - (a.type === 'move') || (b.gain ?? 0) - (a.gain ?? 0)); }
  /** Without a search, only the most useful moves; a search looks through all of them. */
  visible() { const all = this.options(); return this.query.trim() ? understandMove(this.query, all, KIND) : this.wide ? all : all.filter(o => !o.extra || o.way); }
  /** The position you are heading for: how far it is and which move starts the way there. */
  route() { const { goal, match: m } = this; if (!goal) return null; if (this.routed?.node !== m.node || this.routed.side !== m.side || this.routed.goal !== goal) this.routed = { node: m.node, side: m.side, goal, way: toward(this.graph, m.node, m.side, goal) }; return this.routed.way; }
  /** Positions that match the search and are more than one move away. */
  distant(direct) {
    if (!this.query.trim() || this.drill) return []; const m = this.match, here = new Set(direct.map(o => o.to)); if (this.far?.node !== m.node || this.far.side !== m.side) this.far = { node: m.node, side: m.side, list: [...ways(this.graph, m.node, m.side).values()] };
    const list = this.far.list.filter(w => w.count > 1 && !w.node.vague && !here.has(w.node.id)).map(w => ({ ...w, name: w.node.name, old: w.node.title, kind: w.last.kind, dest: { name: `${FAMILY[w.node.family].name} ${w.last.name}`, tags: w.node.tags }, chance: 1 / w.count })), hits = understandMove(this.query, list, KIND);
    const size = w => words(w.name).length, asked = words(this.query), named = w => (asked.every(q => words(w.name).some(y => near(q, y))) ? 0 : 3), best = hits.map(w => [w, w.count + named(w) + 0.7 * Math.max(0, size(w) - asked.length)]).sort((a, b) => a[1] - b[1]).map(x => x[0]), seen = new Set(), out = best.filter(w => !seen.has(w.node.id) && seen.add(w.node.id)).slice(0, 6); out.full = hits.full; return out;
  }
  aim(v) { const [id, role] = v.split('/').map(Number); this.goal = { id, role }; this.query = ''; this.picked = null; this.renderMoves(); const l = $('.moves', this.root); if (l) l.scrollTop = 0; }

  pick(id) {
    if (this.busy || id === this.picked) return;
    this.picked = id; const { stage } = this.app, { graph } = this, o = id && this.options().find(x => x.id === id);
    const show = () => stage.preview(perform(graph, o, this.match.at).frames); stage.clearPreview();
    if (o?.type === 'move') { if (!o.gi && !filmed(o)) this.onFilm = () => { if (this.picked !== id || this.busy || this.app.screen !== 'play') this.onFilm = null; else if (filmed(o)) { this.onFilm = null; show(); } }; else if (!o.gi || graph.gi.ready(o.gi.id, o.gi.other) || graph.gi.noWorker) show(); else graph.gi.onFilm = () => { if (this.picked !== id || this.busy || this.app.screen !== 'play') graph.gi.onFilm = null; else if (graph.gi.ready(o.gi.id, o.gi.other)) { graph.gi.onFilm = null; show(); } }; }
    this.root.querySelectorAll('.option').forEach(el => el.classList.toggle('open', el.dataset.v === id));
  }
  choose(id, e) {
    if (this.busy) return;
    if (this.touch && this.picked !== id) { this.pick(id); return; } // touch: first tap previews
    const o = this.options().find(x => x.id === id); if (o) this.commit(o);
  }

  async commit(action) {
    if (this.busy || this.match.over) return;
    const { match: m, app } = this, run = this.run, alive = () => this.run === run && app.screen === 'play', gone = () => this.run !== run;
    this.busy = true; this.query = ''; this.picked = null; this.root.classList.add('busy'); this.renderMoves();
    if (app.stage.inset) this.layout();
    const mine = m.act('p', action); this.ahead(); await this.show(mine); if (gone()) return; m.checkGoal();
    if (!m.over) {
      const still = m.options('o').find(o => o.id === this.intent.id), theirs = still || this.think();
      if (!still && this.intent.type === 'move') this.note(`Your move took away ${m.opponent.short}'s ${this.intent.name.toLowerCase()}.`);
      if (alive()) await this.rest(420 / app.stage.speed); if (gone()) return; // another match has started: this one is over
      await this.show(m.act('o', theirs)); if (gone()) return; m.checkGoal();
    }
    const rounds = m.round; await this.announce(m.endRound()); if (gone()) return; this.tension(); if (!m.over && !this.drill && m.round !== rounds && m.round === m.rounds - 2 && alive()) { app.sound.play('bell', 1); await this.banner('Last 3 rounds', this.standing(), 1300); } if (gone()) return; this.busy = false; this.root.classList.remove('busy');
    if (m.over) return this.end(run);
    this.plan(); app.career.save(); if (alive()) this.render();
  }

  /** What the card shows. Taken after each animation, so results are never given away early. */
  snap() { const m = this.match, b = m.board; this.stood = { node: m.node, at: m.at }; this.now = { score: { ...b.points }, adv: { ...b.adv }, pen: { ...b.pen }, pending: { p: [...b.pending.p], o: [...b.pending.o] }, node: m.node, hold: m.hold('p'), lock: m.lock && { ...m.lock }, grip: { ...m.grip }, mine: m.threat('p'), theirs: m.threat('o') }; }

  standing() { const { p, o } = this.now.score, a = this.now.adv; return p > o ? `You lead ${p} to ${o}` : p < o ? `You trail ${p} to ${o}. Go and get it.` : a.p !== a.o ? `${p} all, ${a.p > a.o ? 'you lead' : 'you trail'} on advantages` : `${p} all. Next score wins it.`; }
  /** Light and music follow the danger: dark for a locked submission, loud for the closing rounds. */
  tension() { const m = this.match, l = m.lock; this.stage.dimTo = m.over ? 0 : l ? 0.1 + 0.1 * l.level : 0; this.sound.feel(l && !m.over ? 'soft' : !this.drill && m.round > m.rounds - 6 ? 'peak' : 'normal'); }
  async banner(big, small, ms, tone = '') { const el = document.createElement('div'); el.className = `banner ${tone}`; el.setAttribute('role', 'status'); el.innerHTML = `<b>${esc(big)}</b><span>${esc(small)}</span>`; this.root.append(el); $('.tally', this.root)?.classList.remove('on'); this.app.stage.dice.hide(); await this.rest(ms / this.app.stage.speed); el.remove(); }

  /** Dice, then the bodies, then the words. */
  async show(ev) {
    const { stage, sound } = this, me = ev.who === 'p', who = me ? 'You' : this.match.opponent.short, a = ev.action, before = this.found();
    this.say(`${me ? 'You go' : who + ' goes'} for it.`, a.name, me);
    if (ev.rolls) { this.tally(ev, false); sound.play('dice', 1, 0.95 / stage.speed); await stage.rollDice(me ? ev.rolls : [ev.rolls[1], ev.rolls[0]]); this.tally(ev, true); sound.play('land'); sound.play(lands(ev.outcome) === me ? 'good' : 'bad'); await this.rest(1000 / stage.speed); }
    this.log.unshift(`<li class="${me ? 'me' : 'them'}"><b>${who}: ${esc(a.name)}</b> ${ev.rolls ? `${OUTCOME[ev.outcome]}. Rolled ${ev.rolls[0]} ${ev.edge ? signed(ev.edge) : ''} against ${ev.rolls[1]}.` : 'Catching breath.'}${ev.mods?.length ? `<small>${ev.mods.map(([l, n]) => `${l} ${signed(n)}`).join(', ')}</small>` : ''}</li>`);
    if (ev.path || ev.attempt) this.wear(ev.via || a);
    if (ev.path) { sound.play('move'); await stage.play(ev.path, 1, { drama: ev.outcome === 'crit' ? 0.4 : 0.08 }); sound.play('grab', 0.8); }
    else if (ev.attempt) { sound.play('move', 0.7); setTimeout(() => sound.play('grab'), 450 / stage.speed); if (flops(ev.outcome)) stage.flash(me ? this.seat : 1 - this.seat); await stage.play(ev.attempt, ev.reach); }
    else if (ev.squeeze) { const l = this.match.lock?.level || 0; stage.dimTo = 0.14 + 0.1 * l; sound.feel('soft'); sound.play('heart'); await stage.strain(lands(ev.outcome) ? 1700 : 1100, lands(ev.outcome) ? 0.8 + 0.25 * l : 0.7); if (this.match.over) sound.play('tap'); }
    else await this.rest(420 / stage.speed);
    if (ev.counter) { const c = ev.counter; this.say(`${c.who === 'p' ? 'You turn' : this.match.opponent.short + ' turns'} it into ${esc(c.action.name.toLowerCase())}.`, 'Counter', c.who === 'p'); sound.play('move'); this.wear(c.action); stage.shake = stage.impacts ? 0.5 : 0; await stage.play(c.frames, 1, { drama: 0.15 }); sound.play('grab'); }
    this.tension();
    this.snap(); this.wear(); this.explain(ev, who, before); this.renderTop(); this.renderCard(); await this.announce(ev.calls);
  }
  found() { return Object.keys(this.match.career.data.seen).length; }
  explain(ev, who, before) {
    const me = ev.who === 'p', o = ev.outcome, a = ev.action, opp = this.match.opponent.short; let t;
    if (a.type === 'brace') t = `${who} settle${me ? '' : 's'} and recover${me ? '' : 's'}.`;
    else if (a.type === 'finish' && this.match.lock) t = `The ${a.sub.name} is ${this.match.lock.level >= TAP ? 'on. That is the tap.' : 'tightening.'}`;
    else if (lands(o)) t = a.type === 'move' ? `${me ? 'You reach' : opp + ' reaches'} ${ev.path ? this.match.node.name : a.dest.name}.` : me ? 'It works.' : `${opp} gets what they wanted.`;
    else if (o === 'partial') t = `Half of it lands: better grips and momentum for ${me ? 'your' : 'their'} next try.`;
    else t = me ? `Stopped: ${worst(ev.mods)}.` : `You shut it down.`;
    for (const n of ev.notes) t += ' ' + n;
    for (const f of ['p', 'o']) for (const h of ev.reached[f]) if (this.now.pending[f].includes(h)) t += ` ${h.name}: ${f === 'p' ? 'hold on' : 'shake them off'} for one turn ${f === 'p' ? `to score ${h.points}` : `or ${opp} scores ${h.points}`}.`;
    const fresh = this.found() - before;
    this.gain((me ? { crit: 20, success: 12, partial: 7, stalemate: 4, fail: 5, countered: 5, critfail: 5 }[o] : lands(o) ? 2 : 7) + fresh * 4);
    this.say(t, a.name, me, OUTCOME[o]);
  }
  gain(n) { this.xp += n; const up = this.app.career.gain(n); if (up) this.note(`Level ${this.app.career.data.level}. You have points to spend on your fighter.`); }
  note(t) { this.log.unshift(`<li class="note">${esc(t)}</li>`); }
  say(text, title, me = null) { this.last = { text, title, me }; this.renderCard(); }
  /** The dice in plain sight: both totals side by side, who won, and what that means. */
  tally(ev, done) {
    const el = $('.tally', this.root); if (!el) return;
    const me = ev.who === 'p', opp = this.match.opponent.short, [r1, r2] = ev.rolls, x = r1 - r2 + ev.edge, o = ev.outcome, good = lands(o) === me;
    const verdict = me ? { crit: 'Perfect!', success: 'It works', partial: 'Almost', stalemate: 'No progress', fail: `${opp} stops you`, countered: `${opp} counters`, critfail: `${opp} counters` }[o]
      : { crit: `${opp} nails it`, success: `${opp} gets it`, partial: `${opp} nearly has it`, stalemate: 'You hold firm', fail: 'You stop it', countered: 'You counter!', critfail: 'You counter!' }[o];
    const why = lands(o) ? `Ahead by ${x}` : x > 0 ? 'Ahead by 1, needed 2' : x === 0 ? 'Level, needed to be 2 ahead' : `${me ? 'You were' : opp + ' was'} ${-x} short of level`;
    const side = f => { const mine = f === ev.who, roll = mine ? r1 : r2, won = lands(o) === mine; return `<div class="${f === 'p' ? 'me' : 'them'} ${done ? (won ? 'won' : 'lost') : ''}"><small>${f === 'p' ? 'You' : opp}</small><b>${done ? roll + (mine ? ev.edge : 0) : '?'}</b><small>${mine && ev.edge ? (done ? `rolled ${roll}, ${signed(ev.edge)}` : `${signed(ev.edge)} bonus`) : done ? `rolled ${roll}` : 'no bonus'}</small></div>`; };
    el.innerHTML = `${side('p')}<p><strong>${done ? verdict : `${me ? 'You try' : opp + ' tries'}`}</strong><span>${done ? why : esc(ev.action.name)}</span></p>${side('o')}`;
    const b = this.app.stage.diceBox(), r = this.root.getBoundingClientRect(); el.style.left = `${b.x + b.w / 2 - r.left}px`; el.style.top = `${b.y + b.h - r.top}px`;
    el.className = `tally on ${done ? (good ? 'good' : 'bad') : ''}`; clearTimeout(this.tallyT);
    if (done) this.tallyT = setTimeout(() => { el.classList.remove('on'); this.app.stage.dice.hide(); }, 2600 / this.app.stage.speed);
  }
  /** The referee's calls, one at a time and impossible to miss. */
  async announce(calls) {
    for (const c of calls) {
      const who = c.who === 'p' ? 'You' : this.match.opponent.short, el = $('.call', this.root);
      const [big, text] = c.type === 'points' ? [`+${c.n}`, c.name] : c.type === 'adv' ? ['Adv', c.name] : ['Pen', ['Stalling: warning', 'Stalling: advantage given away', 'Stalling: 2 points given away', 'Stalling: disqualified'][c.n - 1]];
      this.log.unshift(`<li class="${c.who === 'p' ? 'me' : 'them'}"><b>${who}: ${c.type === 'points' ? `${c.n} points` : c.type === 'adv' ? 'advantage' : 'penalty'}</b> ${esc(c.name)}.</li>`);
      this.snap(); this.renderTop(); if (!el) continue;
      $('.tally', this.root)?.classList.remove('on'); this.app.stage.dice.hide(); const { sound } = this; if (c.type === 'points') { sound.play(c.who === 'p' ? 'points' : 'bad'); sound.play('crowd', c.n / 4); } else sound.play(c.type === 'pen' ? 'whistle' : 'minor');
      el.innerHTML = `<b>${big}</b><span><strong>${esc(text)}</strong>${who}, ${this.now.score.p} to ${this.now.score.o}</span>`; el.className = `call ${c.type} ${c.who === 'p' ? 'me' : 'them'}`; void el.offsetWidth; el.classList.add('on');
      $(`.corner.${c.who} .score`, this.root)?.classList.add('bump');
      const b = this.app.stage.diceBox(), r = this.root.getBoundingClientRect(); el.style.left = `${b.x + b.w / 2 - r.left}px`; el.style.top = `${b.y + 14 - r.top}px`;
      await this.rest((c.type === 'points' ? 1500 : 1000) / this.app.stage.speed); el.classList.remove('on');
    }
  }

  async end(run) {
    const { match: m, app, drill } = this, d = app.career.data, w = m.over.winner, won = w === 'p';
    if (drill) { this.gain(won ? 60 : 15); if (won) d.drills[drill.id] = (d.drills[drill.id] || 0) + 1; }
    else if (this.spar) this.gain(won ? 20 : 10);
    else {
      this.gain(won ? 45 : w === 'd' ? 25 : 15); d[won ? 'w' : w === 'd' ? 'd' : 'l']++; if (won) d.beat[this.key] = (d.beat[this.key] || 0) + 1;
      d.history = [{ r: won ? 'Won' : w === 'd' ? 'Drew' : 'Lost', o: m.opponent.short + (this.gi ? ' (gi)' : ''), s: `${m.score.p} to ${m.score.o}`, h: m.over.how }, ...d.history].slice(0, 10);
      if (d.injury && --d.injury.left <= 0) d.injury = null;
      if (w === 'o' && m.over.sub?.kind === 'arm') d.injury = { name: 'Sore elbow', attr: 's', left: 2 };
      if (w === 'o' && m.over.sub?.kind === 'leg') d.injury = { name: 'Sore knee', attr: 't', left: 2 };
    }
    this.cupNote = null;
    if (this.event && d.cup) {
      const e = eventOf(d.cup), at = d.cup.rounds.length, medal = advance(d.cup, won); this.gain(won ? e.xp : 10);
      if (MEDALS[medal]) d.medals.push({ event: e.id, medal, belt: d.cup.belt, gi: d.cup.gi });
      this.cupNote = medal ? (MEDALS[medal] ? `${MEDALS[medal]} medal at the ${e.name}!` : `Out of the ${e.name} in the quarter-final.`) : `Through to the ${STAGES[at + 1].toLowerCase()} against ${OPPONENTS[rival(d.cup)].short}.`;
    }
    const up = !drill && app.career.promote();
    app.career.save(); app.stage.dimTo = 0;
    if (this.run === run && app.screen === 'play') { app.sound.play('bell', m.over.sub ? 1 : 3); app.sound.play('crowd', 1.4); await this.banner(m.over.sub ? (won ? 'Tap!' : 'You tap') : drill ? (won ? 'Done' : 'Not this time') : 'Time', m.over.sub ? `${m.over.how}, ${won ? 'you win' : m.opponent.short + ' wins'}` : drill ? m.over.how : won ? 'You win' : w === 'd' ? 'A draw' : `${m.opponent.short} wins`, 1900, won ? 'good' : w === 'd' ? '' : 'bad'); app.sound.feel('normal'); }
    if (up && this.run === run && app.screen === 'play') { app.sound.play('gong'); app.sound.play('crowd', 1.6); await this.banner(`${BELTS[d.belt]} belt!`, 'You have been promoted', 2600, 'good'); }
    if (this.run !== run) return; // another match has begun: this one's result is not its result
    this.promoted = up ? BELTS[d.belt] : null; this.result = true;
    if (this.run === run && app.screen === 'play') { this.render(); if (m.over.sub && m.node.tap) { await this.rest(900); if (this.run === run && app.screen === 'play') app.stage.play(traverse(this.graph, m.node.tap, m.at).frames); } }
  }

  /* ---------- drawing ---------- */
  render() {
    this.root.innerHTML = `<div class="top"></div><div class="tally" role="status"></div><div class="call" role="status"></div><section class="card" aria-live="polite"></section><section class="sheet moves" aria-label="Your options"></section>`;
    this.renderTop(); this.renderCard(); this.renderMoves(); this.layout();
  }
  layout() { if (this.root.hidden) return;
    const m = $('.moves', this.root), c = $('.card', this.root), t = $('.top', this.root); if (!m) return;
    this.root.style.setProperty('--top', `${t.offsetHeight}px`);
    this.app.stage.setInsets(wide() ? { right: taken(m), top: t.offsetHeight, bottom: sideways() ? innerHeight - c.getBoundingClientRect().top : 60 } : { top: t.getBoundingClientRect().bottom, bottom: innerHeight - c.getBoundingClientRect().top });
  }
  renderTop() {
    const el = $('.top', this.root), m = this.match; if (!el) return;
    const c = this.app.career.data, o = m.opponent, side = (w, name, kit) => { const s = m.stamina[w], tired = fatigue(s), now = this.now, due = now.pending[w].reduce((t, h) => t + h.points, 0), pen = now.pen[w]; return `<div class="corner ${w}"><i class="cloth" style="background-image:url(${swatch(kit.pattern, kit.top, kit.top2)})"></i><div><b>${esc(name)}</b><div class="stamina" role="img" aria-label="Stamina ${s}"><i style="width:${s}%"></i></div><small>${tired ? `Tired, −${tired}` : `Stamina ${s}`}</small></div><strong class="score" aria-label="${now.score[w]} points">${now.score[w]}</strong><p class="marks"><span>Advantages <b>${now.adv[w]}</b></span>${pen ? `<span class="warn">Penalties <b>${pen}</b></span>` : ''}${due ? `<em>+${due} if held</em>` : ''}</p></div>`; };
    const v = m.value('p'), share = 50 + 50 * Math.tanh(v / 3.2);
    el.innerHTML = `${side('p', 'You', this.kits.p)}<div class="clock"><span>Round ${Math.min(m.round, m.rounds)} of ${m.rounds}</span><div class="eval" role="img" aria-label="Position favours ${v > 0.3 ? 'you' : v < -0.3 ? o.short : 'nobody'}"><i style="width:${share}%"></i></div><small>${Math.abs(v) < 0.3 ? 'Even position' : `${v > 0 ? 'You are' : o.short + ' is'} ${Math.abs(v) > 2.2 ? 'winning' : 'better'} by ${Math.abs(v).toFixed(1)}`}</small></div>${side('o', o.short, this.kits.o)}<div class="tools"><button data-act="speed" aria-label="Animation speed">${c.settings.speed}×</button><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div>`;
  }
  renderCard() {
    const el = $('.card', this.root), m = this.match; if (!el) return;
    const { node: n, hold: top, lock, grip, mine, theirs } = this.now, threat = mine || theirs;
    el.innerHTML = `<h2>${esc(n.name)}</h2><p class="where">${FAMILY[n.family].name}, ${top > 1 ? 'you are in control' : top < -1 ? `${m.opponent.short} is in control` : 'nobody in control'}${grip.p || grip.o ? `. Grips ${grip.p} to ${grip.o}` : ''}</p>
      ${threat ? `<p class="danger ${mine ? 'mine' : ''}">${mine ? 'You have' : 'They have'} ${esc(an(threat.name))}${lock ? ` <span class="locks" aria-label="${lock.level} of ${TAP}">${'●'.repeat(Math.min(TAP, lock.level))}${'○'.repeat(Math.max(0, TAP - lock.level))}</span>` : ''}</p>` : ''}
      ${m.board.idle.p >= STALL - 1 && !m.over && !m.drill && top >= -1 ? '<p class="warn"><b>The referee is watching.</b> Attack now or be penalised for stalling.</p>' : ''}
      ${this.last ? `<p class="said ${this.last.me === true ? 'me' : this.last.me === false ? 'them' : ''}"><b>${esc(this.last.title)}</b> ${this.last.text}</p>` : ''}
      ${this.log.length ? `<button class="quiet" data-act="log" aria-expanded="${this.showLog}">${this.showLog ? 'Hide log' : 'Show log'}</button>` : ''}${this.showLog ? `<ol class="log">${this.log.join('')}</ol>` : ''}`;
    this.layout();
  }
  renderMoves() {
    const el = $('.moves', this.root), m = this.match; if (!el) return;
    if (this.result) {
      const w = m.over.winner, title = w === 'p' ? 'You win' : w === 'd' ? 'Draw' : this.drill ? 'Not this time' : `${m.opponent.short} wins`;
      el.innerHTML = `<div class="result"><h2>${title}</h2>${this.drill ? '' : `<p class="final"><b class="me">${m.score.p}</b><span>${m.board.adv.p} advantage${m.board.adv.p === 1 ? '' : 's'} ${m.board.adv.o}</span><b class="them">${m.score.o}</b></p>`}<p>${esc(m.over.how)}${m.over.sub ? `, from ${esc(m.node.name)}` : ''}.</p><p class="note">${m.landed.p} moves landed, ${new Set(m.history).size} positions visited, ${this.xp} experience earned.</p>
        ${this.promoted ? `<p class="medal gold"><b>Promoted to ${this.promoted.toLowerCase()} belt</b></p>` : ''}${this.cupNote ? `<p><b>${esc(this.cupNote)}</b></p><button class="go wide" data-act="bracket">See the bracket</button>` : ''}
        ${m.mistakes.length ? `<h3>Worth another look</h3><ul>${m.mistakes.slice(0, 3).map(x => `<li>Round ${x.round}: ${esc(x.name)} from ${esc(x.from)}. ${esc(x.why.charAt(0).toUpperCase() + x.why.slice(1))}.</li>`).join('')}</ul>` : ''}
        ${this.event ? '' : `<button class="go wide" data-act="again">${this.drill ? 'Try again' : 'Rematch'}</button>`}<button class="wide" data-act="study">Study this position</button><button class="wide" data-act="menu">Back to the menu</button></div>`;
      return;
    }
    const reads = this.reads.length && !this.guessed && !this.busy ? `<div class="read"><p>What is ${m.opponent.short} about to try?</p>${this.reads.map(k => `<button data-act="read" data-v="${k}">${KIND[k].name}</button>`).join('')}</div>` : '';
    el.innerHTML = `<form><label for="say">Your move</label><input id="say" autocomplete="off" placeholder="Type it, or choose below" value="${esc(this.query)}" ${this.busy ? 'disabled' : ''}></form>${reads}<div class="list"></div>`;
    this.renderList();
  }
  renderList() {
    const el = $('.list', this.root), m = this.match; if (!el) return;
    let all = this.visible(); const far = this.distant(all); if (this.query.trim() && far.length && far.full && !all.full) all = []; // an exact name further on beats a vague match here
    const way = this.route(), goal = this.goal && this.graph.nodes[this.goal.id], rest = this.query.trim() ? 0 : this.options().filter(o => o.extra && !o.way).length;
    const head = goal ? `<div class="aim"><p><b>Heading for ${esc(goal.name)}</b><span>${!way ? 'No way there from here. Change position first.' : way.count ? `${way.count} move${way.count === 1 ? '' : 's'} away. The next one is marked.` : 'You are there.'}</span></p><button data-act="unaim">Stop</button></div>` : '';
    const tail = far.length ? `<h3>Further away</h3>${far.map(w => `<button class="option k-${w.kind}" data-act="aim" data-v="${w.node.id}/${w.role}" ${this.busy ? 'disabled' : ''}><span class="name"><b>${esc(w.node.name)}</b><small>${FAMILY[w.node.family].name}, ${this.seat01(w)}. First: ${esc(w.first.name)}</small></span><span class="odds">${w.count}<small>moves</small></span></button>`).join('')}` : rest ? `<button class="wide" data-act="more" aria-expanded="${this.wide}">${this.wide ? 'Show fewer moves' : `Show ${rest} more moves`}</button>` : '';
    if (!all.length && !far.length) { el.innerHTML = `<p class="note">Nothing here matches that. From ${esc(m.node.name)} there are ${this.options().length} moves, and nothing further on has that name.</p><button data-act="clear">Show them all</button>`; return; }
    el.innerHTML = head + all.map(o => {
      const mods = m.modifiers('p', o), replies = o.dest ? o.dest.moves : null;
      const threat = o.dest?.subs[0], mine = threat && threat.by === o.destRole;
      return `<button class="option k-${o.kind}" data-act="option" data-v="${o.id}" ${this.busy ? 'disabled' : ''}><span class="name"><b>${esc(o.name)}</b><small>${o.dest ? (o.combo ? `${o.combo} steps, ` : '') + 'to ' + esc(o.dest.name) : esc(o.detail)}</small>${o.scores?.length ? `<em class="worth">+${o.scores.reduce((t, h) => t + h.points, 0)} ${esc(o.scores.map(h => h.name.toLowerCase()).join(' and '))}</em>` : ''}${m.event || m.drill ? '' : (t => (t ? `<em class="rule">${t}</em>` : ''))(illegal(o, this.app.career.belt, this.gi))}${o.way ? '<em class="worth plan">On the way</em>' : ''}${o.plan ? `<em class="worth plan">${o.plan === 'yes' ? 'In your plan' : 'Fits your plan'}</em>` : ''}</span><span class="odds">${o.type === 'brace' ? '+9' : pct(o.chance)}<small>${o.type === 'brace' ? 'stamina' : `costs ${o.cost}`}</small></span>
        <span class="more"><b class="again">Tap again to do it</b>${KIND[o.kind].name}${mods.length && o.type !== 'brace' ? ': ' + mods.map(([l, n]) => `${l} ${signed(n)}`).join(', ') : ''}${replies ? `. Opens ${replies[o.destRole].length} for you, ${replies[1 - o.destRole].length} for them` : ''}${o.combo ? `. Through ${esc(o.via.join(', then '))}` : ''}${threat ? `. ${mine ? 'You threaten' : 'Walks into'} ${esc(an(threat.name))}` : ''}.</span></button>`;
    }).join('') + tail;
  }
  seat01(w) { return w.node.key === 'standback' ? (w.role ? 'you in front' : 'you behind them') : w.node.family === 'standing' ? 'standing' : w.role ? 'you below' : 'you on top'; }
}
