// Title screen. Home offers fight, courses, learn and the library, with or without the gi. Behind Fight are single matches,
// tournaments and training; your fighter and the atlas have their own buttons.
import { ATTR, BELTS, BODY, WEIGHTS } from '../game/career.js';
import { EVENTS, MEDALS, STAGES, enter, eventOf, pairs, rival, terms, toGo } from '../game/cup.js';
import { LEVELS } from '../game/match.js';
import { ofDay, streak, today } from '../learn/daily.js';
import { OPPONENTS, tier } from '../game/opponents.js';
import { DRILLS } from '../game/training.js';
import { KITS, PLAYER_KITS } from '../render/kits.js';
import { VENUES } from '../render/venues.js';
import { swatch } from '../render/patterns.js';
import { $, esc, onAct } from './dom.js';

const cloth = k => `background-image:url(${swatch(KITS[k].pattern, KITS[k].top, KITS[k].top2)})`;

export class Menu {
  constructor(root, app) {
    this.root = root; this.app = app; this.tab = 'home'; this.sure = false;
    const career = app.career, d = () => career.data, redo = fn => v => { fn(v); career.save(); app.showcase(false); this.render(); };
    onAct(root, {
      tab: v => { this.open(v); $(v === 'home' ? '.tile' : `[data-v="${v}"]`, root)?.focus(); },
      fight: v => app.fight(v, !!d().settings.gi), daily: () => app.daily(), mind: () => app.mind(),
      enter: v => { d().cup = enter(v, { belt: career.belt, gi: !!d().settings.gi }); career.save(); this.sure = false; this.render(); this.top(); },
      bout: () => { const c = d().cup; app.fight(rival(c), c.gi, terms(c)); }, close: () => { d().cup = null; career.save(); this.render(); },
      withdraw: () => { if (this.sure) d().cup = null; this.sure = !this.sure; career.save(); this.render(); }, drill: v => app.drill(v), atlas: () => app.atlas(), learn: () => app.learn(), wear: v => { d().settings.gi = v === 'gi'; career.save(); app.showcase(false); this.render(); this.warm(); }, library: () => app.library(), courses: () => app.courses(), checks: () => app.checks(), route: () => app.route(), resume: () => app.resume(),
      kit: redo(v => { d().kit = v; }), body: redo(v => { d().body = v; }), wt: redo(v => { d().wt = +v; }),
      raise: v => { career.raise(v); this.render(); },
      reset: () => { if (this.sure) { career.reset(); app.showcase(false); } this.sure = !this.sure; this.render(); },
    });
    root.addEventListener('change', e => {
      const { id, value } = e.target; if (id === 'rules') { d().settings.gi = value === 'gi'; app.showcase(false); this.warm(); } else if (id === 'level') d().settings.level = value; else if (id === 'group') this.group = value; else return;
      career.save(); this.render(); $('#' + id, root)?.focus();
    });
  }
  open(tab) { this.tab = tab; this.sure = false; this.render(); this.top(); }
  top() { const m = $('.menu', this.root); if (m) m.scrollTop = 0; this.app.insetMenu(); }
  /** Getting the gi animations ready while you are still choosing an opponent. */
  warm() { if (this.app.career.data.settings.gi) this.app.screens.gi?.start().prepare(); }
  render() {
    const c = this.app.career, d = c.data, home = this.tab === 'home', tabs = [['fight', 'Rivals'], ['cup', 'Tournament'], ['train', 'Training']], inFight = tabs.some(([k]) => k === this.tab);
    this.root.innerHTML = `<div class="sheet menu ${home ? '' : 'deep'}">
      <header>${home ? `<button class="music" data-sound>Music</button><h1>Mat Chess</h1>` : `<button class="music" data-act="tab" data-v="home">Back</button><h1>${inFight ? 'Fight' : 'Your fighter'}</h1>`}<p class="rank">${this.belt(c.belt, c.stripes)}${BELTS[c.belt]} belt, level ${d.level}</p>
        <div class="meter" role="img" aria-label="${d.xp} of ${c.need} experience"><i style="width:${100 * d.xp / c.need}%"></i></div></header>
      ${this.app.paused && this.tab !== 'you' ? `<button class="go wide" data-act="resume">Back to the match against ${esc(this.app.paused)}</button>` : ''}
      ${inFight ? `<nav class="tabs">${tabs.map(([k, n]) => `<button data-act="tab" data-v="${k}" aria-pressed="${this.tab === k}">${n}</button>`).join('')}</nav>` : ''}
      <div class="body">${this[this.tab](d, c)}</div></div>`;
    if (home) this.showDaily();
  }
  belt(b, stripes = 0) { return `<i class="belt ${b === 4 ? 'black' : ''}" style="--belt:var(--belt${b})" role="img" aria-label="${stripes} of 4 stripes"><u>${'<s></s>'.repeat(b === 4 ? 0 : stripes)}</u></i>`; }
  home(d) {
    const next = !this.app.paused && rival(d.cup), seen = Object.keys(d.seen).length, g = this.app.graph;
    return `${next ? `<button class="go wide" data-act="tab" data-v="cup">${esc(eventOf(d.cup).name)}: ${STAGES[d.cup.rounds.length].toLowerCase()} next</button>` : ''}
      <nav class="wear" aria-label="Gi or no-gi">${[['nogi', 'No-gi'], ['gi', 'Gi']].map(([k, l]) => `<button data-act="wear" data-v="${k}" aria-pressed="${(k === 'gi') === !!d.settings.gi}">${l}</button>`).join('')}</nav>
      <button class="tile t-fight" data-act="tab" data-v="fight"><b>Fight</b><span>Single matches, tournaments and training</span></button>
      <button class="tile t-learn" data-act="courses"><b>Courses</b><span>Pick a position and learn every move from it</span></button>
      <div class="tiles"><button class="tile t-gi" data-act="learn"><b>Learn</b><span>Look anything up in 3D</span></button><button class="tile t-gi" data-act="library"><b>Library</b><span>Browse it in pictures</span></button></div>
      ${this.app.screens.learn ? this.app.screens.learn.mind.card() : ''}
      <button class="daily" data-act="daily" hidden></button>
      <div class="pair-row"><button data-act="tab" data-v="you">Your fighter${d.points ? ` (${d.points} to spend)` : ''}</button><button data-act="atlas">Atlas <small>${seen} of ${g.nodes.length} positions</small></button></div>
      <button data-act="checks">Review the moves <small>Say which are right and which need work</small></button>`;
  }
  /** The library takes a moment to build, so the move of the day arrives after the menu does. */
  showDaily() {
    const fill = () => { const el = $('[data-act=daily]', this.root); if (!el) return; const { learn } = this.app.screens, { item } = ofDay(learn.ready()), log = learn.mine.daily, n = streak(log); el.innerHTML = `<small>Move of the day${n ? `, ${n} day${n > 1 ? 's' : ''} in a row` : ''}</small><b>${esc(item.move.name)}</b><small>${log?.last === today() ? 'Done for today. Watch it again.' : `From ${esc(item.from.name)}`}</small>`; el.hidden = false; };
    if (this.app.screens.learn?.lib) fill(); else { clearTimeout(this.later); this.later = setTimeout(() => { if (this.app.screen === 'menu') fill(); }, 350); }
  }
  choices(group = true) {
    const d = this.app.career.data, pick = (id, label, list, on) => `<label>${label}<select id="${id}">${list.map(([k, n]) => `<option value="${k}" ${k === on ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    return `<div class="choose">${pick('rules', 'Wear', [['nogi', 'No-gi'], ['gi', 'Gi']], d.settings.gi ? 'gi' : 'nogi')}${group ? pick('group', 'Rivals', [['house', 'House'], ['real', 'Athletes']], this.group || 'house') : ''}${pick('level', 'Level', Object.entries(LEVELS).map(([k, l]) => [k, l.label]), d.settings.level)}</div>`;
  }
  fight() {
    const d = this.app.career.data, group = this.group || 'house';
    return `${this.choices()}${group === 'real' ? '<p class="note">An unofficial tribute. Styles are simplified, weights approximate and kits invented.</p>' : ''}
      <div class="rivals">${Object.entries(OPPONENTS).filter(([, o]) => !!o.real === (group === 'real')).sort((a, b) => tier(a[1]) - tier(b[1])).map(([k, o]) => `<button class="rival" data-act="fight" data-v="${k}"><i class="cloth" style="${cloth(o.kit)}"></i><span><b>${esc(o.name)}</b><em>${o.style}, ${o.wt} kg</em><small>${esc(o.about)}</small><small class="place">${['Contender', 'Expert', 'World class'][tier(o) - 1]}${o.best ? `. Best at: ${esc(o.best.name.charAt(0).toLowerCase() + o.best.name.slice(1))}` : ''}${d.beat[k] ? `. Beaten ${d.beat[k]} time${d.beat[k] > 1 ? 's' : ''}` : ''}</small></span></button>`).join('')}</div>`;
  }
  /** What stands between you and the next belt, in words. */
  goal(d, c) {
    const t = toGo(d, c.stripes); if (!t) return d.medals.some(m => m.event === 'worlds' && m.belt === 4 && m.medal === 'gold') ? 'Black belt and world champion.' : 'Black belt. Next: gold at the World Championship.';
    const need = [t.stripes ? `${t.stripes} more stripe${t.stripes > 1 ? 's' : ''} (one per level)` : '', t.medals ? `gold at a tournament${t.medals < 3 ? `, or ${t.medals} more medal${t.medals > 1 ? 's' : ''}` : ', or three medals of any colour'}` : ''].filter(Boolean);
    return `For your ${BELTS[d.belt + 1].toLowerCase()} belt: ${need.join(', and ')}.`;
  }
  cup(d, c) {
    const { cup } = d; if (cup) return this.bracket(cup);
    return `<p><b>${this.goal(d, c)}</b></p>${this.choices(false)}
      <div class="drills">${EVENTS.map(e => { const own = d.medals.filter(m => m.event === e.id), shut = c.belt < e.belt; return `<button data-act="enter" data-v="${e.id}" ${shut ? 'disabled' : ''}><b>${e.name}</b><small>${e.about}</small><small class="place">${shut ? `From ${BELTS[e.belt].toLowerCase()} belt` : own.length ? own.map(m => MEDALS[m.medal]).join(', ') : 'No medal yet'}</small></button>`; }).join('')}</div>
      <p class="note">Eight fighters, open weight, single elimination. Both fighters may only use techniques that IBJJF rules allow at your belt.</p>`;
  }
  bracket(cup) {
    const e = eventOf(cup), next = rival(cup), name = k => (k === 'you' ? 'You' : k ? OPPONENTS[k].short : ''), stage = cup.rounds.length;
    const col = i => `<div><h3>${STAGES[i]}</h3>${(i <= stage || cup.place ? pairs(cup, i) : Array.from({ length: 4 >> i }, () => ['', ''])).map(p => `<p>${p.map(k => `<span class="${k === 'you' ? 'you' : ''} ${cup.rounds[i] ? (cup.rounds[i].includes(k) ? 'won' : 'lost') : ''}">${esc(name(k)) || '&nbsp;'}</span>`).join('')}</p>`).join('')}</div>`;
    return `<h2>${e.name}</h2><p class="note">${BELTS[cup.belt]} belt, ${cup.gi ? 'gi' : 'no-gi'}, ${terms(cup).rounds} rounds a match.</p>
      ${cup.place ? `<p class="medal ${cup.place}"><b>${MEDALS[cup.place] ? `${MEDALS[cup.place]} medal` : 'Out in the quarter-final'}</b></p><button class="go wide" data-act="close">Choose another tournament</button>`
        : `<button class="go wide" data-act="bout">${STAGES[stage]}: fight ${esc(OPPONENTS[next].name)}</button>`}
      <div class="bracket">${[0, 1, 2].map(col).join('')}</div>${cup.place ? '' : `<button class="quiet" data-act="withdraw">${this.sure ? 'Click again to withdraw. You get no medal.' : 'Withdraw'}</button>`}`;
  }
  train(d) {
    return `<button class="rival route" data-act="route"><span><b>Route puzzle</b><small>No dice. Find a path between two positions in the fewest moves. New one every time.</small><small class="place">${d.puzzles} solved</small></span></button>
      <div class="drills">${DRILLS.map(t => `<button data-act="drill" data-v="${t.id}"><b>${t.name}</b><small>${t.goal} ${t.rounds} rounds against ${OPPONENTS[t.opp].short}.</small>${d.drills[t.id] ? `<small class="place">Done ${d.drills[t.id]} time${d.drills[t.id] > 1 ? 's' : ''}</small>` : ''}</button>`).join('')}</div>`;
  }
  you(d) {
    const pick = (act, list, cur, label) => `<div class="pick">${list.map(k => `<button data-act="${act}" data-v="${k}" aria-pressed="${String(cur) === String(k)}">${label(k)}</button>`).join('')}</div>`;
    return `<h2>Kit</h2>${pick('kit', PLAYER_KITS, d.kit, k => `<i class="cloth" style="${cloth(k)}"></i>${KITS[k].label}`)}
      <h2>Build</h2>${pick('body', Object.keys(BODY), d.body, k => BODY[k].label)}
      <p class="note">${Object.entries(BODY[d.body].bonus).map(([k, v]) => `+${v} ${ATTR[k]}`).join(', ')}</p>
      <h2>Weight</h2>${pick('wt', WEIGHTS, d.wt, k => k + ' kg')}
      <p class="note">Every 10 kg over your opponent adds to takedowns, passing and control. Being lighter helps your guard.</p>
      <h2>Attributes${d.points ? ` <em>${d.points} to spend</em>` : ''}</h2>
      <dl class="attrs">${Object.entries(ATTR).map(([k, n]) => `<div><dt>${n}</dt><dd>${d.a[k]}${d.points ? `<button data-act="raise" data-v="${k}" aria-label="Raise ${n}">+</button>` : ''}</dd></div>`).join('')}</dl>
      ${d.injury ? `<p class="note warn">${d.injury.name}: −1 ${ATTR[d.injury.attr]} for ${d.injury.left} more match${d.injury.left > 1 ? 'es' : ''}.</p>` : ''}
      <h2>Belt and medals</h2><p>${this.goal(d, this.app.career)}</p>${d.medals.length ? `<ul class="history">${[...d.medals].reverse().slice(0, 12).map(m => `<li><b>${MEDALS[m.medal]}</b> ${esc(EVENTS.find(e => e.id === m.event)?.name || '')}, ${BELTS[m.belt].toLowerCase()} belt${m.gi ? ', gi' : ''}</li>`).join('')}</ul>` : '<p class="note">No medals yet. Enter a tournament from the Fight page.</p>'}
      <h2>Record</h2><p class="note">${d.w} won, ${d.l} lost, ${d.d} drawn</p>
      ${d.history.length ? `<ul class="history">${d.history.map(h => `<li><b>${h.r}</b> ${esc(h.o)}, ${h.s}. ${esc(h.h)}</li>`).join('')}</ul>` : ''}
      <button class="quiet" data-act="reset">${this.sure ? 'Click again to erase your career' : 'Erase career'}</button>`;
  }
}
