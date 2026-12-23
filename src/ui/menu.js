// Title screen: choose a fight, a drill, the atlas, or look after your fighter.
import { ATTR, BELTS, BODY, WEIGHTS } from '../game/career.js';
import { LEVELS } from '../game/match.js';
import { OPPONENTS, tier } from '../game/opponents.js';
import { DRILLS } from '../game/training.js';
import { KITS, PLAYER_KITS } from '../render/kits.js';
import { VENUES } from '../render/venues.js';
import { swatch } from '../render/patterns.js';
import { $, esc, onAct } from './dom.js';

const cloth = k => `background-image:url(${swatch(KITS[k].pattern, KITS[k].top, KITS[k].top2)})`;

export class Menu {
  constructor(root, app) {
    this.root = root; this.app = app; this.tab = 'fight'; this.sure = false;
    const career = app.career, d = () => career.data, redo = fn => v => { fn(v); career.save(); app.showcase(false); this.render(); };
    onAct(root, {
      tab: v => { this.tab = v; this.sure = false; this.render(); $(`[data-v="${v}"]`, root)?.focus(); },
      fight: v => app.fight(v, !!d().settings.gi), rules: v => { d().settings.gi = v === 'gi'; career.save(); this.render(); this.warm(); $(`[data-act=rules][data-v="${v}"]`, root)?.focus(); }, drill: v => app.drill(v), atlas: () => app.atlas(), learn: () => app.learn(), gi: () => app.gi(), route: () => app.route(), resume: () => app.resume(),
      kit: redo(v => { d().kit = v; }), body: redo(v => { d().body = v; }), wt: redo(v => { d().wt = +v; }),
      group: v => { this.group = v; this.render(); $(`[data-act=group][data-v="${v}"]`, root)?.focus(); }, level: v => { d().settings.level = v; career.save(); this.render(); $(`[data-act=level][data-v="${v}"]`, root)?.focus(); },
      raise: v => { career.raise(v); this.render(); },
      reset: () => { if (this.sure) { career.reset(); app.showcase(false); } this.sure = !this.sure; this.render(); },
    });
  }
  /** Getting the gi animations ready while you are still choosing an opponent. */
  warm() { if (this.app.career.data.settings.gi) this.app.screens.gi?.start().prepare(); }
  render() {
    const c = this.app.career, d = c.data, seen = Object.keys(d.seen).length, landed = Object.keys(d.moves).length, g = this.app.graph;
    const tabs = [['fight', 'Fight'], ['train', 'Train'], ['you', d.points ? `Your fighter (${d.points})` : 'Your fighter']];
    this.root.innerHTML = `<div class="sheet menu">
      <header><button class="music" data-sound>Music</button><h1>Mat Chess</h1><p class="rank"><i class="belt" style="--belt:var(--belt${c.belt})"></i>${BELTS[c.belt]} belt, level ${d.level}</p>
        <div class="meter" role="img" aria-label="${d.xp} of ${c.need} experience"><i style="width:${100 * d.xp / c.need}%"></i></div></header>
      ${this.app.paused ? `<button class="go wide" data-act="resume">Back to the match against ${esc(this.app.paused)}</button>` : ''}
      <button class="atlas-link gi-link" data-act="gi"><b>Gi mode</b><span>De La Riva, spider, lasso, lapel guards and more, in a kimono. Study them here. To fight in the gi, choose Gi below.</span></button>
      <nav>${tabs.map(([k, n]) => `<button data-act="tab" data-v="${k}" aria-pressed="${this.tab === k}">${n}</button>`).join('')}</nav>
      <div class="body">${this[this.tab](d, c)}</div>
      <button class="atlas-link learn-link" data-act="learn"><b>Learn</b><span>Not a game: look up any guard, move or submission, watch it in 3D and read grips, steps, counters and tips.</span></button>
      <button class="atlas-link" data-act="atlas"><b>Open the atlas</b><span>${g.nodes.length} positions, ${g.edges.length.toLocaleString('en')} transitions. You have reached ${seen} and landed ${landed}.</span></button>
    </div>`;
  }
  fight() {
    const d = this.app.career.data, now = d.settings.level, group = this.group || 'house', set = (act, list, on) => `<span class="set">${list.map(([k, n]) => `<button data-act="${act}" data-v="${k}" aria-pressed="${on === k}">${n}</button>`).join('')}</span>`;
    return `<div class="choose">${set('rules', [['nogi', 'No-gi'], ['gi', 'Gi']], d.settings.gi ? 'gi' : 'nogi')}${set('group', [['house', 'House rivals'], ['real', 'Real athletes']], group)}${set('level', Object.entries(LEVELS).map(([k, l]) => [k, l.label]), now)}</div>${group === 'real' ? '<p class="note">An unofficial tribute. Styles are simplified, weights approximate and kits invented.</p>' : ''}
      <div class="rivals">${Object.entries(OPPONENTS).filter(([, o]) => !!o.real === (group === 'real')).sort((a, b) => tier(a[1]) - tier(b[1])).map(([k, o]) => `<button class="rival" data-act="fight" data-v="${k}"><i class="cloth" style="${cloth(o.kit)}"></i><span><b>${esc(o.name)}</b><em>${o.style}, ${o.wt} kg</em><small>${esc(o.about)}</small><small class="place">${['Contender', 'Expert', 'World class'][tier(o) - 1]}${o.best ? `. Best at: ${esc(o.best.name.charAt(0).toLowerCase() + o.best.name.slice(1))}` : ''}${d.beat[k] ? `. Beaten ${d.beat[k]} time${d.beat[k] > 1 ? 's' : ''}` : ''}</small></span></button>`).join('')}</div>`;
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
      <h2>Record</h2><p class="note">${d.w} won, ${d.l} lost, ${d.d} drawn</p>
      ${d.history.length ? `<ul class="history">${d.history.map(h => `<li><b>${h.r}</b> ${esc(h.o)}, ${h.s}. ${esc(h.h)}</li>`).join('')}</ul>` : ''}
      <button class="quiet" data-act="reset">${this.sure ? 'Click again to erase your career' : 'Erase career'}</button>`;
  }
}
