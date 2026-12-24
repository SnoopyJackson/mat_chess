// "Train your mind": daily lesson (see the position, choose, watch what each choice leads to) and
// visualization (see it, close your eyes and picture it, compare). Pages of the learning mode.
import { captions } from '../learn/contacts.js';
import { SITUATIONS } from '../learn/situations.js';
import { belts, finish, fresh, lesson, mark, picture, question, summary } from '../learn/mind.js';
import { BELT_NAMES } from '../game/legal.js';
import { perform, identity } from '../data/grapplemap.js';
import { $, esc, onAct } from './dom.js';

const TIMES = [20, 40, 60], cap = s => s.charAt(0).toUpperCase() + s.slice(1), plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
const CUES = ['Feel where your hands hold.', 'Feel your weight and their weight.', 'Move slowly, one step at a time.', 'Breathe out as you finish.', 'Now do it again, a little faster.'];

export class Mind {
  constructor(learn) {
    this.learn = learn; this.run = null; this.pic = null; learn.mine.mind = fresh(learn.mine.mind);
    onAct(learn.root, {
      mind: () => learn.go({ type: 'mind' }), lesson: () => this.begin(), answer: v => this.answer(+v), choice: v => this.view(+v), next: () => this.next(), leave: () => this.leave(),
      picture: () => this.imagine(), watch: () => { this.pic.watch = !this.pic.watch; this.redraw(); }, secs: v => { this.state.secs = +v; learn.store(); learn.render(true); }, shut: () => this.shut(), rate: v => this.rate(v),
    });
  }
  get state() { return this.learn.mine.mind; }
  owns(p) { return p.type === 'lesson' || p.type === 'picture'; }
  redraw(top = false) { this.learn.load(); this.learn.render(!top); }
  sound(name) { this.learn.app.sound.play(name); }
  /** To the start page of the training, wherever it was opened from. */
  leave() { const { learn } = this; learn.trail = learn.trail.filter(p => !this.owns(p) && p.type !== 'mind'); learn.page = { type: 'mind' }; this.redraw(true); }

  /* ---------- lesson ---------- */
  begin() {
    const { learn } = this; if (!this.run || this.run.over) { const ids = lesson(this.state, learn.lib); this.run = { ids, left: [...ids], again: new Set(), right: 0, missed: [] }; this.ask(); }
    if (learn.page.type !== 'lesson') learn.go({ type: 'lesson' }); else this.redraw(true);
  }
  ask() { const r = this.run; r.q = question(r.left[0], this.learn.lib); r.pick = r.view = null; }
  answer(i) {
    const r = this.run; if (!r || r.pick != null) return; const { learn } = this, id = r.q.id, right = r.q.options[i].right; r.pick = r.view = i;
    if (!r.again.has(id)) { mark(this.state, id, right); if (right) r.right++; else r.missed.push(r.q); } // only the first try counts
    r.left.shift(); if (!right) { r.again.add(id); r.left.push(id); } // asked again before the lesson ends
    if (!r.left.length) { finish(this.state); }
    learn.store(); this.sound(right ? 'good' : 'minor'); this.redraw(true); $('[data-act=next]', learn.root)?.focus({ preventScroll: true });
  }
  view(i) { this.run.view = i; this.redraw(); $(`[data-act=choice][data-v="${i}"]`, this.learn.root)?.focus({ preventScroll: true }); }
  next() { const r = this.run; if (r.left.length) this.ask(); else { r.over = true; this.sound('bell'); } this.redraw(true); }

  /** What the mat shows for the current page. */
  scene(p) {
    const { lib } = this.learn, rest = { node: lib.graph.nodes.find(n => n.title === 'closed guard w/ overhook + collar tie'), role: 1 };
    if (p.type === 'picture' && this.pic) { const { item, phase, watch } = this.pic; return phase === 'compare' || watch ? { items: [item], role: item.move.role } : { node: item.from, role: item.move.role }; }
    const r = p.type === 'lesson' && this.run; if (!r || r.over) return rest;
    if (r.q.kind === 'name') return { items: [r.q.item], role: r.q.role };
    const path = r.view == null ? null : r.q.options[r.view].path; return path ? { items: path, role: r.q.role } : { node: r.q.node, role: r.q.role };
  }
  /** The heading over the player. A technique to recognise keeps its name to itself. */
  heading(p) {
    if (p.type === 'picture' && this.pic) return this.pic.item.move.name;
    const r = p.type === 'lesson' && this.run; if (!r || r.over) return 'Train your mind';
    if (r.q.kind === 'name') return r.pick == null ? 'What is this?' : r.q.item.move.name;
    const o = r.view == null ? null : r.q.options[r.view]; return o ? (o.path ? (o.right ? 'Best answer: ' : 'It leads to: ') + o.path.map(x => x.move.name).join(', then ') : 'The position') : r.q.node.name;
  }

  lessonPage() {
    const r = this.run; if (!r) return this.mindPage(); if (r.over) return this.endPage();
    const { q } = r, done = r.ids.length - new Set(r.left).size, again = r.again.has(q.id) && r.pick == null, at = Math.min(r.ids.length, done + (r.pick == null ? 1 : 0)), bar = `<div class="meter" role="img" aria-label="${done} of ${r.ids.length} done"><i style="width:${100 * done / r.ids.length}%"></i></div>`;
    const tag = again ? 'Once more' : q.kind === 'name' ? 'Recognise it' : `${cap(BELT_NAMES[q.belt])} belt`;
    if (r.pick == null) return `${bar}<p class="note">${at} of ${r.ids.length}. ${tag}</p><h2>${esc(q.ask)}</h2><p class="note">${q.kind === 'name' ? 'Watch it, then choose.' : `You are ${this.seat(q.node, q.role)}, in your own kit. What do you do?`}</p><div class="list answers">${q.options.map((o, i) => `<button class="answer" data-act="answer" data-v="${i}">${esc(o.text)}</button>`).join('')}</div>`;
    const mine = q.options[r.pick], best = q.options.find(o => o.right), shown = q.options[r.view], still = q.kind === 'choose' && !shown.path;
    return `${bar}<div class="verdict ${mine.right ? 'yes' : 'no'}" role="status"><h2>${q.kind === 'name' ? (mine.right ? 'That is it' : 'Not that one') : mine.right ? 'Good choice' : 'Not the best option'}</h2>${mine.right ? '' : `<p>${q.kind === 'name' ? `${esc(mine.text)} looks different: ` : ''}${esc(mine.leads)}</p>`}<p>${mine.right ? '' : `<b>${q.kind === 'name' ? 'It is' : 'Better'}: ${esc(best.text)}.</b> `}${esc(q.why)}</p></div>
      <button class="go wide" data-act="next">${r.left.length ? 'Continue' : 'Finish'}</button>
      ${q.kind === 'name' ? this.list(q, r) : `<h3>See where each choice leads</h3>${this.list(q, r)}${still ? '<p class="note">There is no movement to show for this one. The position stays on the mat.</p>' : ''}`}`;
  }
  list(q, r) { return `<div class="list answers">${q.options.map((o, i) => (q.kind === 'name' ? `<p class="answer ${o.right ? 'yes' : i === r.pick ? 'no' : ''}"><b>${esc(o.text)}</b>${o.right || i === r.pick ? `<small>${esc(o.leads)}</small>` : ''}</p>` : `<button class="answer ${o.right ? 'yes' : i === r.pick ? 'no' : ''}" data-act="choice" data-v="${i}" aria-pressed="${r.view === i}"><b>${esc(o.text)}</b><small>${o.right ? 'Best. ' : i === r.pick ? 'Your choice. ' : ''}${esc(o.leads)}</small></button>`)).join('')}</div>`; }
  seat(n, role) { return n.family === 'standing' ? 'standing' : n.family === 'shot' ? (role ? 'the one being taken down' : 'the one shooting') : n.family === 'back' ? (role ? 'in front, with your back taken' : 'behind them') : n.family === 'legs' && n.subs.length ? (n.subs[0].by === role ? 'the one attacking' : 'the one being attacked') : role ? 'underneath' : 'on top'; }
  endPage() {
    const r = this.run, s = summary(this.state);
    return `<h2>${r.right === r.ids.length ? 'All right, first try' : 'Lesson done'}</h2><p>${r.right} of ${r.ids.length} right on the first try. ${plural(s.streak, 'day')} in a row.</p>${r.missed.length ? `<h3>Coming back tomorrow</h3><ul class="tips">${r.missed.map(q => `<li>${esc(q.kind === 'name' ? q.options.find(o => o.right).text : q.ask)}</li>`).join('')}</ul>` : ''}
      <button class="go wide" data-act="picture">Now picture a move</button><button class="wide" data-act="lesson">Another lesson</button><button class="wide" data-act="leave">Done</button>`;
  }

  /* ---------- visualization ---------- */
  imagine(skip = null) {
    const { learn } = this, id = picture(this.state, learn.lib, undefined, skip), item = learn.lib.byId.get(id.slice(2)), known = !!this.state.cards[id];
    this.pic = { id, item, phase: 'look', watch: !known, known, notes: captions(perform(learn.app.graph, item.move, identity()).frames, item.move.role) };
    if (learn.page.type !== 'picture') learn.go({ type: 'picture' }); else this.redraw(true);
  }
  picturePage() {
    const p = this.pic; if (!p) return this.mindPage(); const { item, notes } = p, times = `<nav aria-label="How long">${TIMES.map(t => `<button data-act="secs" data-v="${t}" aria-pressed="${this.state.secs === t}">${t} seconds</button>`).join('')}</nav>`, quiet = !this.learn.app.sound.set.effects;
    const steps = `<h3>Step by step</h3><ol class="how">${notes.map(n => `<li><span>${esc(n)}</span></li>`).join('')}</ol>`;
    if (p.phase === 'compare') return `<h2>Compare</h2><p>Watch the real one. Was it what you saw?</p><div class="list answers"><button class="answer" data-act="rate" data-v="clear"><b>Clear</b><small>I saw every step.</small></button><button class="answer" data-act="rate" data-v="blurry"><b>Blurry</b><small>I missed some of it.</small></button><button class="answer" data-act="rate" data-v="lost"><b>Lost it</b><small>I could not picture it.</small></button></div>${steps}`;
    return `<h2>Picture it: ${esc(item.move.name)}</h2><p>From ${esc(item.from.name)} to ${esc(item.to.name)}. You are ${this.seat(item.from, item.move.role)}, in your own kit.</p>
      <p>${p.watch ? 'Watch it a few times. Then close your eyes and do it yourself, from the inside.' : 'You have done this one before. Try to remember it from the starting position.'}</p><button class="go wide" data-act="shut">Close my eyes</button>${times}
      <p class="note">${quiet ? 'Sound effects are off, so no gong will tell you when time is up.' : 'A gong tells you when to open your eyes.'}</p><button class="wide" data-act="watch">${p.watch ? 'Hide the move' : 'Show me the move'}</button>${p.watch ? steps : ''}`;
  }
  async shut() {
    const p = this.pic, { root } = this.learn, secs = this.state.secs; if (this.dark) return; this.learn.pause(); p.phase = 'dark';
    const el = this.dark = document.createElement('div'); el.className = 'eyes'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Close your eyes');
    el.innerHTML = `<h2>Close your eyes</h2><p>${esc(p.item.move.name)}</p><p class="cue">See the starting position.</p><b class="left">${secs}</b><button>I am done</button>`;
    root.append(el); let stop; const early = new Promise(r => { stop = r; }), btn = $('button', el); btn.onclick = () => stop(); el.onkeydown = e => { if (e.key === 'Escape') stop(); if (e.key === 'Tab') e.preventDefault(); }; btn.focus(); this.stop = stop;
    let lock = null; navigator.wakeLock?.request('screen').then(l => { if (this.dark === el) lock = l; else l.release(); }).catch(() => {}); // keep a phone awake while nobody touches it
    const t0 = performance.now(), clock = setInterval(() => { const gone = (performance.now() - t0) / 1000, left = Math.max(0, Math.ceil(secs - gone)); $('.left', el).textContent = left; const i = Math.floor(gone / secs * (CUES.length + 1)); if (i > 0) $('.cue', el).textContent = CUES[Math.min(CUES.length, i) - 1]; if (!left) stop(true); }, 250);
    const full = await early; clearInterval(clock); lock?.release().catch(() => {}); el.remove(); this.dark = this.stop = null; if (this.pic !== p || this.learn.app.screen !== 'learn' || this.learn.page.type !== 'picture') { p.phase = 'look'; return; }
    if (full) { this.sound('gong'); navigator.vibrate?.([200, 100, 200]); } p.phase = 'compare'; this.redraw(true); $('[data-act=rate]', root)?.focus({ preventScroll: true });
  }
  rate(v) {
    const { id } = this.pic, { cards } = this.state;
    if (v === 'blurry') { const c = cards[id]; mark(this.state, id, false); if (c) cards[id].box = Math.max(0, c.box - 1); } else mark(this.state, id, v === 'clear');
    finish(this.state); this.learn.store(); this.sound('minor'); this.pic = null; this.leave();
  }
  close() { this.stop?.(); }

  /* ---------- start page and the cards that lead to it ---------- */
  line() { const s = summary(this.state), news = SITUATIONS.filter(q => !this.state.cards['s:' + q.id]).length; return this.run && !this.run.over && this.run.left.length ? 'You are in the middle of a lesson.' : s.done ? `Done for today${s.due ? `. ${s.due} left to review` : ''}.` : [s.due ? `${s.due} to review` : '', news ? `${news} new situation${news === 1 ? "" : "s"}` : ''].filter(Boolean).join(', ') || 'Five questions, about two minutes'; }
  card() { const s = summary(this.state); return `<button class="daily mind" data-act="mind"><small>${s.streak ? `${plural(s.streak, 'day')} in a row` : 'Daily lesson'}</small><b>Train your mind</b><small>${esc(this.line())}</small></button>`; }
  mindPage() {
    const s = summary(this.state), on = this.run && !this.run.over && this.run.left.length, all = belts(this.state);
    return `<h2>Train your mind</h2><p>${s.streak ? `${plural(s.streak, 'day')} in a row. ` : ''}${esc(this.line())}${/[.]$/.test(this.line()) ? '' : '.'}</p>
      <button class="go wide" data-act="lesson">${on ? 'Continue the lesson' : s.done ? 'Another lesson' : 'Start today’s lesson'}</button><p class="note">See a position, choose, and watch what each choice leads to. What you miss comes back tomorrow, what you know after longer and longer breaks.</p>
      <button class="wide" data-act="picture"><b>Picture a move</b></button><p class="note">Watch a move, close your eyes and do it in your head, then compare.${s.pictures ? ` ${plural(s.pictures, 'move')} to repeat.` : ''}</p>
      <h3>What you know</h3><div class="known">${all.map((b, i) => `<p><i class="belt ${i === 4 ? 'black' : ''}" style="--belt:var(--belt${i})"></i>${cap(BELT_NAMES[i])}<span>${b.known} of ${b.of}</span></p>`).join('')}</div>
      <p class="note">The questions come from your Mat IQ quiz. No coach has checked them: a study aid, not a substitute for coaching. Tap early.</p>`;
  }
}
