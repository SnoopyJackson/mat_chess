// "Train your mind": lessons (see the position, choose, watch what each choice leads to, read why),
// exchanges (questions that follow each other like a real roll) and visualization (see it, close your
// eyes and picture it, compare). Pages of the learning mode.
import { captions } from '../learn/contacts.js';
import { ALL, ROLLS, finish, fresh, lesson, mark, mistakes, picture, progress, question, roll, summary, weakest } from '../learn/mind.js';
import { BELT_NAMES } from '../game/legal.js';
import { perform, identity } from '../data/grapplemap.js';
import { $, esc, onAct } from './dom.js';

const TIMES = [20, 40, 60], cap = s => s.charAt(0).toUpperCase() + s.slice(1), plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
const CUES = ['Feel where your hands hold.', 'Feel your weight and their weight.', 'Move slowly, one step at a time.', 'Breathe out as you finish.', 'Now do it again, a little faster.'];
const TAG = { name: 'Recognise it', order: 'Step by step', idea: 'The idea behind it', points: 'Points' };
const GOOD = { name: 'That is it', order: 'All in order', idea: 'Right', points: 'Right', choose: 'Good choice' }, BAD = { name: 'Not that one', order: 'Not quite in order', idea: 'Not quite', points: 'Not quite', choose: 'Not the best option' };

export class Mind {
  constructor(learn) {
    this.learn = learn; this.run = null; this.pic = null; learn.mine.mind = fresh(learn.mine.mind);
    onAct(learn.root, {
      mind: () => learn.go({ type: 'mind' }), lesson: () => this.begin(), theme: v => this.begin(v), mistakes: () => this.begin(null, mistakes(this.state, learn.lib).slice(0, 8)), roll: v => this.enter(v),
      answer: v => this.answer(+v), choice: v => this.view(+v), next: () => this.next(), hint: () => this.hint(), study: v => this.study(+v), leave: () => this.leave(),
      picture: () => this.imagine(), watch: () => { this.pic.watch = !this.pic.watch; this.redraw(); }, secs: v => { this.state.secs = +v; learn.store(); learn.render(true); }, shut: () => this.shut(), rate: v => this.rate(v),
    });
  }
  get state() { return this.learn.mine.mind; }
  get busy() { return !!this.run && !this.run.over; }
  get asking() { return this.busy && this.run.pick == null; }
  owns(p) { return p.type === 'lesson' || p.type === 'picture'; }
  redraw(top = false) { this.learn.load(); this.learn.render(!top); }
  sound(name) { this.learn.app.sound.play(name); }
  focus(sel) { $(sel, this.learn.root)?.focus({ preventScroll: true }); }
  /** To the start page of the training, wherever it was opened from. */
  leave() { const { learn } = this; learn.trail = learn.trail.filter(p => !this.owns(p) && p.type !== 'mind'); learn.page = { type: 'mind' }; this.redraw(true); }

  /* ---------- lesson ---------- */
  open() { const { learn } = this; if (learn.page.type !== 'lesson') learn.go({ type: 'lesson' }); else this.redraw(true); }
  start(ids, more = {}) { this.run = { ids, left: [...ids], again: new Set(), right: 0, asked: [], missed: new Set(), ...more }; this.ask(); this.open(); }
  /** Today's lesson, or the one that is under way. `theme`: practise only that. `ids`: exactly these. */
  begin(theme = null, ids = null) {
    if (this.busy && !theme && !ids) { this.open(); return; }
    ids ||= lesson(this.state, this.learn.lib, undefined, theme); if (ids.length) this.start(ids, { theme });
  }
  /** An exchange: the questions follow each other, and only the right answer leads on. */
  enter(id) { const r = roll(id, this.learn.lib); this.start(r.steps.map(s => s.id), { roll: r }); }
  ask() { const r = this.run; r.q = question(r.left[0], this.learn.lib); r.pick = r.view = null; r.helped = false; r.order = []; r.slips = 0; r.wrong = null; r.out = new Set(); if (!r.asked.some(q => q.id === r.q.id)) r.asked.push(r.q); }
  hint() { this.run.helped = true; this.learn.render(true); this.focus('[data-act=answer]:not(:disabled)'); }
  answer(i) {
    const r = this.run; if (!r || r.pick != null) return; const { q } = r;
    if (q.kind !== 'order') { this.settle(i, q.options[i].right); return; }
    const o = q.options[i]; if (r.order.includes(o)) return;
    if (o !== q.steps[r.order.length]) { r.slips++; r.wrong = i; this.sound('minor'); this.learn.render(true); this.focus('[data-act=answer]:not(:disabled)'); return; }
    r.order.push(o); r.wrong = null; if (r.order.length < q.steps.length - 1) { this.learn.render(true); this.focus('[data-act=answer]:not(:disabled)'); return; } // the last one places itself
    this.settle(i, !r.slips);
  }
  settle(i, right) {
    const r = this.run, { id } = r.q; r.pick = r.view = i; r.good = right;
    if (!r.again.has(id)) { mark(this.state, id, right, undefined, r.helped); if (right) r.right++; else r.missed.add(id); } // only the first try counts
    if (!right) r.again.add(id);
    if (right || !r.roll) r.left.shift(); if (!right && !r.roll) r.left.push(id); // asked again before the lesson ends; in an exchange at once
    if (!r.left.length) { finish(this.state); if (r.roll) this.state.rolls[r.roll.id] = Math.max(this.state.rolls[r.roll.id] || 0, r.right); }
    this.learn.store(); this.sound(right ? 'good' : 'minor'); this.redraw(true); this.focus('[data-act=next]');
  }
  view(i) { this.run.view = i; this.redraw(); this.focus(`[data-act=choice][data-v="${i}"]`); }
  next() {
    const r = this.run;
    if (r.roll && !r.good) { r.out.add(r.pick); r.pick = r.view = null; r.good = null; } // the same question, without the answer that did not work
    else if (r.left.length) this.ask(); else { r.over = true; this.sound('bell'); }
    this.redraw(true);
  }
  /** Read about it, then come back with Back. */
  study(i) { this.learn.go({ ...this.run.asked[i].study }); }

  /** What the mat shows for the current page. */
  scene(p) {
    const { lib } = this.learn, rest = { node: lib.graph.nodes.find(n => n.title === 'closed guard w/ overhook + collar tie'), role: 1 };
    if (p.type === 'picture' && this.pic) { const { item, phase, watch } = this.pic; return phase === 'compare' || watch ? { items: [item], role: item.move.role } : { node: item.from, role: item.move.role }; }
    const r = p.type === 'lesson' && this.run; if (!r) return rest; if (r.over) return r.roll?.film ? { items: r.roll.film, role: r.asked[0].role } : rest;
    const { q } = r, still = { node: q.node, role: q.role };
    if (q.kind === 'name') return { items: [q.item], role: q.role }; if (q.kind === 'points') return { items: q.items, role: q.role };
    if (q.kind === 'order') return r.pick != null && q.item ? { items: [q.item], role: q.role } : still;
    const lead = r.view == null && !r.out.size && this.lead(); if (lead) return { items: lead, role: q.role };
    const path = r.view == null ? null : q.options[r.view].path; return path ? { items: path, role: q.role } : still;
  }
  /** In an exchange: what they did after your last answer, if there is a movement for it. */
  lead() { const r = this.run; return r.roll?.steps.find(s => s.id === r.q.id).lead || null; }
  /** The heading over the player. A technique to recognise keeps its name to itself. */
  heading(p) {
    if (p.type === 'picture' && this.pic) return this.pic.item.move.name;
    const r = p.type === 'lesson' && this.run; if (!r) return 'Train your mind'; if (r.over) return r.roll?.film ? 'The whole exchange' : 'Train your mind';
    const { q } = r; if (q.kind === 'name') return r.pick == null ? 'What is this?' : q.item.move.name;
    if (q.kind === 'points') return q.items.map(x => x.move.name).join(', then '); if (q.kind === 'order') return r.pick != null && q.item ? q.item.move.name : 'Where it starts';
    const o = r.view == null ? null : q.options[r.view]; return o ? (o.path ? (o.right ? 'Best answer: ' : 'It leads to: ') + o.path.map(x => x.move.name).join(', then ') : 'The position') : this.lead() && !r.out.size ? 'What they just did' : q.node.name;
  }

  lessonPage() {
    const r = this.run; if (!r) return this.mindPage(); if (r.over) return this.endPage();
    const { q } = r, open = r.pick == null, done = r.ids.length - new Set(r.left).size, at = Math.min(r.ids.length, done + (open || (r.roll && !r.good) ? 1 : 0)), bar = `<div class="meter" role="img" aria-label="${done} of ${r.ids.length} done"><i style="width:${100 * done / r.ids.length}%"></i></div>`;
    if (!open) return bar + this.verdict();
    const step = r.roll?.steps.find(s => s.id === q.id), tag = r.out.size ? 'Try again' : r.roll ? esc(r.roll.name) : r.again.has(q.id) ? 'Once more' : TAG[q.kind] || `${cap(BELT_NAMES[q.belt])} belt`;
    const how = { name: 'Watch it, then choose.', points: 'Watch it. IBJJF points, if you hold it for three seconds.', order: 'Tap what comes first, then the next one.', idea: '' }[q.kind] ?? `You are ${this.seat(q.node, q.role)}, in your own kit. What do you do?`;
    const slip = r.wrong != null ? '<p class="note" role="status"><b>Not yet.</b> Something has to come before that.</p>' : '';
    const button = (o, i) => { const n = r.order.indexOf(o) + 1, off = n || r.out.has(i); return `<button class="answer ${n ? 'yes' : r.wrong === i || r.out.has(i) ? 'no' : ''}" data-act="answer" data-v="${i}" ${off ? 'disabled' : ''}>${n ? `<b>${n}. ${esc(o.text)}</b>` : esc(o.text)}</button>`; };
    return `${bar}<p class="note">${at} of ${r.ids.length}. ${tag}</p>${step?.text && !r.out.size ? `<p>${esc(step.text)}</p>` : ''}<h2>${esc(q.ask)}</h2>${how ? `<p class="note">${how}</p>` : ''}${slip}<div class="list answers ${q.kind === 'points' ? 'short' : ''}">${q.options.map(button).join('')}</div>${r.helped ? `<p class="hint" role="status"><b>Hint.</b> ${esc(q.hint)}</p>` : '<button class="quiet" data-act="hint">Give me a hint</button>'}`;
  }
  /** After the answer: what happened, why, what to take with you, and where to read more. */
  verdict() {
    const r = this.run, { q } = r, mine = q.options[r.pick], best = q.options.find(o => o.right), i = r.asked.findIndex(x => x.id === q.id), retry = r.roll && !r.good;
    const text = q.kind === 'order' ? `<p>${esc(q.why)}</p>` : `${mine.right ? (q.kind === 'choose' || q.kind === 'idea' ? `<p>${esc(mine.leads)}</p>` : '') : mine.leads ? `<p>${q.kind === 'name' ? `${esc(mine.text)} looks different: ` : ''}${esc(mine.leads)}</p>` : ''}${retry ? '' : `${mine.right ? '' : `<p><b>${q.kind === 'choose' ? 'Better' : 'It is'}: ${esc(best.text)}.</b>${q.kind === 'idea' || q.kind === 'choose' ? ` ${esc(best.leads)}` : ''}</p>`}${q.kind === 'choose' ? '' : `<p>${esc(q.why)}</p>`}`}`;
    const rule = q.kind === 'choose' && !retry ? `<p class="takeaway"><b>Remember</b>${esc(q.why)}</p>` : '', look = q.kind === 'choose' ? `<p class="note"><b>What to look at:</b> ${esc(q.hint)}</p>` : '';
    const more = q.kind === 'name' ? `${q.when ? `<h3>When to use it</h3><p>${esc(q.when)}</p>` : ''}${q.slip ? `<h3>What often goes wrong</h3><p><b>${esc(q.slip[0])}.</b> ${esc(q.slip[1])}</p>` : ''}` : '';
    const still = q.kind === 'choose' && !q.options[r.view].path ? '<p class="note">There is no movement to show for this one. The position stays on the mat.</p>' : '';
    return `<div class="verdict ${r.good ? 'yes' : 'no'}" role="status"><h2>${r.good ? GOOD[q.kind] : BAD[q.kind]}</h2>${text}</div>${rule}
      <button class="go wide" data-act="next">${retry ? 'Try again' : r.left.length ? 'Continue' : 'Finish'}</button>${retry ? look : ''}
      ${q.kind === 'choose' ? (retry ? still : `<h3>See where each choice leads</h3>${this.list(q, r)}${still}${look}`) : q.kind === 'order' ? `<h3>The order, and why</h3><ol class="how">${q.steps.map(s => `<li><b>${esc(s.text)}</b><span>${esc(s.why)}</span></li>`).join('')}</ol>` : q.kind === 'points' ? '' : `${more}<h3>The answers</h3>${this.list(q, r)}`}
      ${retry ? '' : `<button class="wide" data-act="study" data-v="${i}">Read more: ${esc(this.about(q))}</button>`}`;
  }
  about(q) { const { type, id } = q.study; return type === 'concept' ? { points: 'points and scoring' }[id] || this.learn.app.screens.library.card('c:' + id)?.name || 'the idea' : this.learn.lib.topics.find(t => t.id === id).name; }
  list(q, r) { return `<div class="list answers">${q.options.map((o, i) => (q.kind !== 'choose' ? `<p class="answer ${o.right ? 'yes' : i === r.pick ? 'no' : ''}"><b>${esc(o.text)}</b><small>${esc(o.leads)}</small></p>` : `<button class="answer ${o.right ? 'yes' : i === r.pick ? 'no' : ''}" data-act="choice" data-v="${i}" aria-pressed="${r.view === i}"><b>${esc(o.text)}</b><small>${o.right ? 'Best. ' : i === r.pick ? 'Your choice. ' : ''}${esc(o.leads)}</small></button>`)).join('')}</div>`; }
  seat(n, role) { return n.family === 'standing' ? 'standing' : n.family === 'shot' ? (role ? 'the one being taken down' : 'the one shooting') : n.family === 'back' ? (role ? 'in front, with your back taken' : 'behind them') : n.family === 'legs' && n.subs.length ? (n.subs[0].by === role ? 'the one attacking' : 'the one being attacked') : role ? 'underneath' : 'on top'; }
  endPage() {
    const r = this.run, s = summary(this.state), all = r.right === r.ids.length, rows = r.asked.map((q, i) => [q, i]).sort((a, b) => r.missed.has(b[0].id) - r.missed.has(a[0].id));
    const line = q => (q.kind === 'choose' ? q.why : q.kind === 'order' ? `${q.ask.split(':')[0]}: ${q.steps.map(x => x.text.charAt(0).toLowerCase() + x.text.slice(1)).join('; ')}.` : q.kind === 'name' ? `${q.options.find(o => o.right).text}: ${q.why}` : q.kind === 'idea' ? q.hint : `${q.ask.replace(' How many points?', '')} ${q.options.find(o => o.right).text}.`);
    return `<h2>${all ? 'All right, first try' : r.roll ? 'Exchange done' : 'Lesson done'}</h2><p>${r.right} of ${r.ids.length} right on the first try. ${plural(s.streak, 'day')} in a row.</p>
      <h3>Take this with you</h3><div class="list">${rows.map(([q, i]) => `<button class="option take ${r.missed.has(q.id) ? 'missed' : ''}" data-act="study" data-v="${i}"><span class="name"><b>${esc(line(q))}</b><small>${r.missed.has(q.id) ? 'Coming back tomorrow. ' : ''}Read: ${esc(this.about(q))}</small></span></button>`).join('')}</div>
      ${r.roll ? `<button class="go wide" data-act="roll" data-v="${r.roll.id}">Do it again</button><button class="wide" data-act="leave">Done</button>` : `<button class="go wide" data-act="picture">Now picture a move</button><button class="wide" data-act="${r.theme ? 'theme' : 'lesson'}" ${r.theme ? `data-v="${r.theme}"` : ''}>${r.theme ? 'More of this' : 'Another lesson'}</button><button class="wide" data-act="leave">Done</button>`}`;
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
  line() { const s = summary(this.state), news = ALL.filter(q => !this.state.cards['s:' + q.id]).length; return this.busy && this.run.left.length ? 'You are in the middle of a lesson.' : s.done ? `Done for today${s.due ? `. ${s.due} left to review` : ''}.` : [s.due ? `${s.due} to review` : '', news ? `${news} new situation${news === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ') || 'Five questions, about two minutes'; }
  card() { const s = summary(this.state); return `<button class="daily mind" data-act="mind"><small>${s.streak ? `${plural(s.streak, 'day')} in a row` : 'Daily lesson'}</small><b>Train your mind</b><small>${esc(this.line())}</small></button>`; }
  mindPage() {
    const { lib } = this.learn, s = summary(this.state), on = this.busy && this.run.left.length, rows = progress(this.state, lib), weak = weakest(rows), wrong = mistakes(this.state, lib).length;
    return `<h2>Train your mind</h2><p>${s.streak ? `${plural(s.streak, 'day')} in a row. ` : ''}${esc(this.line())}${/[.]$/.test(this.line()) ? '' : '.'}</p>
      <button class="go wide" data-act="lesson">${on ? 'Continue the lesson' : s.done ? 'Another lesson' : 'Start today’s lesson'}</button>${wrong ? `<button class="wide" data-act="mistakes">Fix your mistakes (${wrong})</button>` : ''}
      <p class="note">Five questions with a reason for every answer. What you miss comes back tomorrow, what you know after longer and longer breaks.</p>
      <h3>Play an exchange</h3><p class="note">One situation after the other, like a real roll. Only the right answer leads on.</p><div class="list">${ROLLS.map(x => { const n = x.steps.length, best = this.state.rolls[x.id]; return `<button class="option" data-act="roll" data-v="${x.id}"><span class="name"><b>${esc(x.name)}</b><small>${esc(x.line)}</small></span><span class="odds"><small>${best == null ? `${cap(BELT_NAMES[x.belt])}, ${n} steps` : `Best ${best} of ${n}`}</small></span></button>`; }).join('')}</div>
      <h3>Practise one thing</h3>${weak ? `<p><b>${esc(weak.name)}</b> needs work: ${Math.round(weak.right * 100)}% right so far.</p>` : ''}<div class="list">${rows.map(x => `<button class="option" data-act="theme" data-v="${x.id}"><span class="name"><b>${esc(x.name)}</b><small>${esc(x.line)}</small></span><span class="odds"><small>${x.known} of ${x.of} known</small></span></button>`).join('')}</div>
      <h3>Picture it</h3><button class="wide" data-act="picture"><b>Picture a move</b></button><p class="note">Watch a move, close your eyes and do it in your head, then compare.${s.pictures ? ` ${plural(s.pictures, 'move')} to repeat.` : ''}</p>
      <p class="note">A study aid, not a substitute for coaching. Tap early.</p>`;
  }
}
