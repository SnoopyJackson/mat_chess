// Learning mode: no dice, no score. Look something up, watch it in 3D at your own pace, and see
// its grips, steps, follow-ups, counters and notes.
import { applyTransform, identity, perform } from '../data/grapplemap.js';
import { FAMILY, KIND } from '../data/semantics.js';
import { captions, contacts, phrase } from '../learn/contacts.js';
import { Library, chainMove } from '../learn/library.js';
import { CATEGORIES } from '../learn/topics.js';
import { POSITIONS } from '../gi/positions.js';
import { pick } from '../learn/shelf.js';
import { TWINS } from '../learn/twins.js';
import { conceptOf } from '../learn/concepts.js';
import { GUIDE, glossary } from '../learn/guide.js';
import { ofDay, streak, studied, today } from '../learn/daily.js';
import { Mind } from './mind.js';
import { Plans } from './plans.js';
import { $, esc, onAct, taken, wide } from './dom.js';

const STEP = 1.15; // seconds per keyframe at full speed
const MIRROR = { ...identity(), a: -1 }, SPEEDS = [[0.25, '¼×'], [0.5, '½×'], [1, '1×']], KEY = 'matchess-learn', FEW = 6;
const danger = w => (w > 1.2 ? 'Big threat' : w > 0.3 ? 'Threat' : w > -0.3 ? 'Minor' : 'Good for you');
const rate = w => (w > 1.2 ? 'Big gain' : w > 0.3 ? 'Improves' : w > -0.3 ? 'Holds even' : 'Risky');
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;

export class Learn {
  constructor(root, app) {
    this.root = root; this.app = app; this.lib = null; this.page = { type: 'home' }; this.trail = []; this.q = ''; this.cat = CATEGORIES[0]; this.all = new Set();
    this.speed = 0.5; this.mirror = false; this.grips = true; this.clip = null; this.role = 0;
    try { this.mine = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { this.mine = {}; }
    this.mine.saved ||= []; this.mine.review ||= {}; this.mine.notes ||= {}; this.plans = new Plans(this); this.mind = new Mind(this);
    onAct(root, {
      menu: () => app.menu(), library: () => app.library(), card: v => app.card(v), courses: () => app.courses(), course: v => app.courses(v), co: v => app.screens.courses.do(v), wear: v => app.wear(v), review: () => this.go({ type: 'review' }), judge: v => { app.review.set(this.ref(), v); this.render(true); }, nextcheck: () => app.nextCheck(this.ref()), checkone: v => app.go(app.review.all()[v].page), export: () => app.review.download(), check: v => { this.checked = +v; this.render(true); }, daily: () => this.daily(), back: () => this.back(), home: () => (app.gi ? app.study() : this.go({ type: 'home' })), cat: v => { this.cat = v; this.render(); },
      topic: v => this.go({ type: 'topic', id: v }), position: v => this.go({ type: 'position', id: +v, role: this.role }), move: v => this.go({ type: 'move', id: v }),
      role: v => { this.page.role = +v; this.load(); this.render(); }, chain: () => this.go({ type: 'chain', id: this.page.id, role: this.page.role }),
      play: () => this.toggle(), step: v => this.seek(Math.max(0, Math.min(this.clip.last, +v > 0 ? Math.floor(this.clip.t + 1.001) : Math.ceil(this.clip.t - 1.001)))), seek: v => this.seek(+v),
      speed: v => { this.speed = +v; this.renderCard(); }, mirror: () => { this.mirror = !this.mirror; const t = this.clip?.t; this.load(true); if (this.clip) this.seek(t); this.renderCard(); },
      view: v => app.stage.look(v), grips: () => { this.grips = !this.grips; this.mark(); this.renderCard(); }, more: v => { this.all.add(v); this.render(true); },
      save: () => { const k = this.key(), s = this.mine.saved; if (s.some(x => x.key === k)) this.mine.saved = s.filter(x => x.key !== k); else s.push({ key: k, name: this.title(), page: { ...this.page, course: undefined } }); this.store(); this.render(true); }, open: v => this.app.go({ screen: 'learn', ...this.mine.saved[+v].page }),
    });
    root.addEventListener('input', e => {
      if (e.target.id === 'look') { this.q = e.target.value; this.renderBody(); }
      else if (e.target.id === 'scrub') { this.pause(); this.show(+e.target.value); }
      else if (e.target.id === 'mynote') { const k = this.key(); if (e.target.value.trim()) this.mine.notes[k] = e.target.value; else delete this.mine.notes[k]; this.store(); }
    });
    root.addEventListener('submit', e => { e.preventDefault(); $('.body [data-act]', root)?.click(); });
  }
  /** Open today's move. Watching it is what counts. */
  daily() { this.go(this.dailyPage()); }
  dailyPage() { const { item } = ofDay(this.ready()); this.mine.daily = studied(this.mine.daily); this.store(); return { type: 'move', id: item.key }; }
  train() { this.go({ type: 'mind' }); }
  today() {
    const { item, topic } = ofDay(this.lib), log = this.mine.daily, n = streak(log), done = log?.last === today();
    return `<button class="daily" data-act="daily"><small>Move of the day${n ? `, ${plural(n, 'day')} in a row` : ''}</small><b>${esc(item.move.name)}</b><small>${esc(topic.name)}. ${done ? 'Done for today. Watch it again.' : `From ${esc(item.from.name)}.`}</small></button>`;
  }
  ready() { if (!this.lib) { this.lib = new Library(this.app.graph); this.plans.clean(); } return this.lib; }
  store() { try { localStorage.setItem(KEY, JSON.stringify(this.mine)); } catch { /* private window: notes last until the page closes */ } }
  open() { this.ready(); if (this.from) { this.from = null; this.trail = []; this.page = { type: 'home' }; } this.role = -1; this.app.stage.idle = false; this.load(); this.render(); }
  /** Opened from somewhere else (`from`): Back leads there again. */
  visit(page, from) { this.ready(); this.role = -1; this.trail = []; this.from = from; this.q = ''; this.all.clear(); this.checked = null; this.page = page; this.app.stage.idle = false; this.load(); this.render(); }
  /** Where you are, to come back to after a look at the gi. */
  snap() { return { page: this.page, trail: this.trail, from: this.from }; }
  restore(s) { Object.assign(this, s); this.role = -1; this.q = ''; this.all.clear(); this.checked = null; this.app.stage.idle = false; this.load(); this.render(); }
  close() { this.mind.close(); this.pause(); this.app.stage.setMarks([]); }

  /* ---------- pages ---------- */
  go(page) { this.plans.sure = false; this.checked = null; this.trail.push(this.page); if (this.trail.length > 60) this.trail.shift(); this.page = page; this.q = ''; this.all.clear(); this.load(); this.render(); }
  back() { const p = this.trail.pop(); if (!p && this.from) { this.app.leave(); return; } if (p) { this.checked = null; this.page = p; this.q = ''; this.all.clear(); this.load(); this.render(); } }
  key() { const { page: p, app: { graph } } = this, x = this.item(); return p.type === 'concept' ? 'concept:' + p.id : p.type === 'topic' ? 'topic:' + p.id : p.type === 'position' ? 'position:' + graph.nodes[p.id].old : p.type === 'chain' ? `chain:${graph.nodes[p.id].old}:${p.role}` : p.type === 'move' ? `move:${x.move.old}:${x.from.old}` : ''; }
  /** What the page shows, as something you can call right or wrong. */
  ref() {
    const { page: p, app: { graph, review } } = this; if (p.type === 'move') return review.move(this.item().move); if (p.type === 'position') return review.node(graph.nodes[p.id]);
    if (p.type === 'topic') { const x = this.example(this.topic()); return x.item ? review.move(x.item.move) : review.node(x.node); } return null;
  }
  item() { return this.page.type === 'move' ? this.lib.byId.get(this.page.id) : null; }
  topic() { return this.lib.topics.find(t => t.id === this.page.id); }
  title() { const p = this.page; if (p.type === 'concept') return conceptOf(p.id).name; if (p.type === 'plan') return this.plans.get(p.id).name; if (p.type === 'plans') return 'Game plans'; if (p.type === 'review') return 'Check the moves'; const n = p.type === 'position' || p.type === 'chain' ? this.app.graph.nodes[p.id] : null; return p.type === 'topic' ? this.topic().name : p.type === 'move' ? this.item().move.name : p.type === 'chain' ? `Path to a submission from ${n.name}` : n ? n.name : 'Learn'; }
  /** The example that best shows a topic: positions for holds, movement for techniques. */
  example(t) {
    if (t.show.node || t.show.item) return t.show;
    const still = ['Guards', 'Top control', 'Back and turtle'].includes(t.cat), wants = w => w.move.kind !== 'grip' && w.move.steps > 2;
    const pos = [...t.positions].sort((a, b) => a.name.length - b.name.length)[0], mv = [...t.moves].filter(x => x.named).sort((a, b) => wants(b) - wants(a) || this.lib.worth(b.move) - this.lib.worth(a.move))[0] || t.moves[0];
    return still && pos ? { node: pos } : mv ? { item: mv } : { node: pos };
  }

  /** Put the current page's subject on the mat. */
  load(keep = false) {
    const { page: p, app, lib } = this, { graph, stage } = app; let node = null, move = null, role = p.role ?? 0; this.clip = null; this.playing = false; cancelAnimationFrame(this.raf);
    if (p.type === 'home' || p.type === 'plans' || p.type === 'review') { node = graph.nodes.find(n => n.title === 'closed guard') || graph.nodes.find(n => n.family === 'closed'); role = 1; }
    if (p.type === 'topic') { const t = this.topic(), ex = this.example(t); node = ex.node; if (ex.item) { move = ex.item.move; role = move.role; } else role = t.role ?? (node.hold < 0 ? 1 : 0); }
    if (p.type === 'concept') { const [at, r] = conceptOf(p.id).show; node = graph.nodes.find(n => n.name === at); role = r; }
    if (p.type === 'position') { node = graph.nodes[p.id]; if (p.role == null || p.role < 0) p.role = 0; role = p.role; }
    if (p.type === 'move') { move = this.item().move; role = move.role; }
    if (p.type === 'chain') { this.path = lib.chain(graph.nodes[p.id], p.role); move = chainMove(this.path); }
    if (p.type === 'mind' || this.mind.owns(p)) { const s = this.mind.scene(p); node = s.node; role = s.role; if (s.items) { this.path = s.items; move = s.items.length > 1 ? chainMove(s.items) : s.items[0].move; } }
    if (p.type === 'plan') { const s = this.plans.scene(p); node = s.node; role = s.role; if (s.items) { this.path = s.items; move = s.items.length > 1 ? chainMove(s.items) : s.items[0].move; } }
    if (role !== this.role) { this.role = role; app.castLearn(role); }
    const flip = f => (this.mirror ? applyTransform(MIRROR, f) : f);
    if (move) {
      const run = perform(graph, move, identity()), frames = run.frames.map(flip); this.clip = { frames, last: frames.length - 1, t: 0, notes: captions(frames, role), move };
      if (p.type === 'chain' || ((p.type === 'plan' || p.type === 'lesson') && this.path.length > 1)) { let i = 0; this.clip.marks = this.path.map(x => { const at = i; i += x.edge.frames.length - 1; return [at, x]; }); }
      node = null; this.frame = frames[0];
    } else this.frame = flip(node.frame);
    this.still = node; stage.setPose(this.frame); if (!keep) stage.look('side'); this.at = -1; this.mark();
    if (move && !keep) { this.playing = true; this.run(); }
  }

  /* ---------- player ---------- */
  toggle() { if (this.playing) this.pause(); else { if (this.clip.t >= this.clip.last) this.clip.t = 0; this.playing = true; this.run(); this.renderCard(); } }
  pause() { if (!this.playing) return; this.playing = false; cancelAnimationFrame(this.raf); this.renderCard(); }
  seek(t) { this.pause(); this.show(t); }
  run() {
    let last = performance.now(), rest = 0; const pace = this.page.type === 'lesson' && this.mind.run?.over ? 1.6 : this.mind.owns(this.page) ? Math.max(1, this.clip.last * 1.44 / 7) : 1; // a quiz answer takes seven seconds at half speed, however long the film
    cancelAnimationFrame(this.raf);
    const tick = now => {
      if (!this.playing || !this.clip) return;
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      if (this.clip.t >= this.clip.last) { rest += dt; if (rest > 1.6) { rest = 0; if (this.page.course && this.app.screens.courses.ended()) return; this.show(0); } } else this.show(Math.min(this.clip.last, this.clip.t + (dt * this.speed * pace) / STEP * 1.6));
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  show(t) {
    const c = this.clip; if (!c) return; c.t = t; this.app.stage.scrub(c.frames, t / c.last);
    const bar = $('#scrub', this.root); if (bar) bar.value = t;
    const step = t >= c.last ? c.last : Math.floor(t + 1e-6); if (step === this.at && Math.round(t) === this.near) return;
    this.at = step; this.near = Math.round(t); this.frame = c.frames[this.near]; this.mark(); this.caption();
    this.root.querySelectorAll('.steps button').forEach(b => { const on = +b.dataset.v <= step && step < +b.dataset.end || (step === c.last && +b.dataset.end === c.last); b.toggleAttribute('aria-current', on); });
  }
  caption() {
    const el = $('.caption', this.root), c = this.clip; if (!el || !c || this.app.screens.courses.hidden(this.page.course)) return; const i = Math.min(Math.max(0, this.at), c.last - 1);
    const part = c.marks && [...c.marks].reverse().find(([at]) => at <= i); el.innerHTML = `<b>${part ? esc(part[1].move.name) + ', ' : ''}${this.at >= c.last ? 'Finish' : `step ${i + 1} of ${c.last}`}</b> ${esc(this.at >= c.last ? 'You arrive here.' : c.notes[i])}`;
  }
  /** Numbered markers on the bodies: 1, 2, 3 for you, A, B, C for them. */
  mark() {
    const you = contacts(this.frame, this.role).slice(0, 6), them = contacts(this.frame, 1 - this.role).slice(0, 5); this.held = { you, them };
    this.app.stage.setMarks(this.grips ? [...you.map((c, i) => ({ p: this.role, j: c.joint, label: String(i + 1), tint: 'me' })), ...them.map((c, i) => ({ p: 1 - this.role, j: c.joint, label: 'ABCDE'[i], tint: 'them' }))] : []);
    const el = $('.held', this.root); if (el) el.innerHTML = this.gripList();
  }
  gripList() {
    const { you, them } = this.held, row = (c, l, w) => `<li><i class="${w}">${l}</i>${esc(phrase(c, w === 'me' ? 'their' : 'your'))}</li>`;
    return `<div><h4>You</h4><ul>${you.map((c, i) => row(c, i + 1, 'me')).join('') || '<li>No contact yet</li>'}</ul></div><div><h4>Them</h4><ul>${them.map((c, i) => row(c, 'ABCDE'[i], 'them')).join('') || '<li>No contact yet</li>'}</ul></div>`;
  }

  /* ---------- drawing ---------- */
  render(stay = false) {
    const own = this.mind.owns(this.page), { courses } = this.app.screens, at = this.page.course, quiz = own || !!at?.ask; this.root.classList.toggle('quiz', quiz); this.root.classList.toggle('asking', (this.page.type === 'lesson' && this.mind.asking) || courses.hidden(at));
    const top = stay ? $('.moves', this.root)?.scrollTop : 0;
    this.root.innerHTML = `<div class="top"><div class="tools"><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div></div><section class="card player"></section>
      <section class="sheet moves">${own ? '<nav><button data-act="leave">Leave</button></nav>' : ''}${at ? courses.strip(at) : ''}<form ${quiz || at ? 'hidden' : ''}><label for="look">Look up</label><input id="look" type="search" autocomplete="off" placeholder="A guard, move or submission" value="${esc(this.q)}"></form>
      ${!quiz && !at && (this.trail.length || this.from || this.page.type !== 'home') ? `<nav>${this.trail.length || this.from ? `<button data-act="back">${this.trail.length || this.from !== 'library' ? 'Back' : 'Back to the library'}</button>` : ''}${this.page.type !== 'home' ? '<button data-act="home">All topics</button>' : ''}</nav>` : ''}<div class="body"></div></section>`;
    this.renderCard(); this.renderBody(); if (stay) $('.moves', this.root).scrollTop = top; this.layout();
  }
  layout() { if (this.root.hidden) return;
    const m = $('.moves', this.root), c = $('.card', this.root); if (!m) return;
    this.app.stage.setInsets(wide() ? { right: taken(m), top: 20, bottom: c.offsetHeight } : { top: 8, bottom: innerHeight - c.getBoundingClientRect().top });
  }
  renderCard() {
    const el = $('.card', this.root), c = this.clip; if (!el) return;
    const name = this.app.screens.courses.hidden(this.page.course) ? 'What is this?' : this.page.type === 'mind' || this.mind.owns(this.page) ? this.mind.heading(this.page) : ['home', 'plans', 'review'].includes(this.page.type) ? this.still.name : this.page.type === 'plan' ? (c && this.path.length === 1 ? c.move.name : c ? this.title() : this.still.name) : this.page.type === 'topic' || this.page.type === 'concept' ? (c ? c.move.name : this.still.name) : this.title(), press = on => `aria-pressed="${on}"`;
    el.innerHTML = `<h2>${esc(name)}</h2>${c ? `<p class="caption"></p><input id="scrub" type="range" min="0" max="${c.last}" step="0.01" value="${c.t}" aria-label="Position in the move">
      <div class="row"><button data-act="step" data-v="-1" aria-label="Previous step">Prev</button><button class="go" data-act="play">${this.playing ? 'Pause' : 'Play'}</button><button data-act="step" data-v="1" aria-label="Next step">Next</button><span>${SPEEDS.map(([v, l]) => `<button data-act="speed" data-v="${v}" ${press(this.speed === v)}>${l}</button>`).join('')}</span></div>` : ''}
      <div class="row looks"><span>${[['side', 'Side'], ['front', 'Front'], ['top', 'Above']].map(([v, l]) => `<button data-act="view" data-v="${v}">${l}</button>`).join('')}</span><button data-act="mirror" ${press(this.mirror)}>Mirror</button><button data-act="grips" ${press(this.grips)}>Grips</button></div>`;
    this.caption(); this.layout();
  }
  renderBody() {
    const el = $('.body', this.root); if (!el) return;
    if (this.q.trim()) { el.innerHTML = this.results(); return; }
    const p = this.page, { courses } = this.app.screens; if (p.course?.ask) { el.innerHTML = courses.quiz(); return; } el.innerHTML = p.type === 'plan' ? this.plans.page() : p.type === 'plans' ? this.plans.listPage() : p.type === 'home' ? this.home() : p.type === 'review' ? this.app.review.page(this.all) : p.type === 'mind' || this.mind.owns(p) ? this.mind[p.type + 'Page']() : (this[p.type + 'Page']()) + (p.course ? courses.more(p.course) : '') + this.personal();
  }
  row(x, note = '', say = rate) { return `<button class="option k-${x.move.kind}" data-act="move" data-v="${x.key}"><span class="name"><b>${esc(x.move.name)}</b><small>${esc(note || `to ${x.to.name}`)}</small></span><span class="odds"><small>${say(this.lib.worth(x.move))}</small>${this.app.review.tag(this.app.review.move(x.move))}</span></button>`; }
  spot(n) { return `<button class="option" data-act="position" data-v="${n.id}"><span class="name"><b>${esc(n.name)}</b><small>${FAMILY[n.family].name}</small></span><span class="odds">${this.app.review.tag(this.app.review.node(n))}</span></button>`; }
  subject(t) { return `<button class="option" data-act="topic" data-v="${t.id}"><span class="name"><b>${esc(t.name)}</b><small>${esc(t.idea.split(/(?<=\.) /)[0])}</small></span></button>`; }
  list(id, title, items, draw, few = FEW) { return items.length ? `<h3>${title}</h3><div class="list">${items.slice(0, this.all.has(id) ? 200 : few).map(draw).join('')}</div>${items.length > few && !this.all.has(id) ? `<button class="quiet" data-act="more" data-v="${id}">Show all ${items.length}</button>` : ''}` : ''; }

  results() {
    const h = this.lib.search(this.q), gi = this.cards(this.q, 'gi'), none = !h.topic.length && !h.position.length && !h.move.length && !gi.length;
    return none ? '<p class="note">Nothing matches that. Try a shorter or more common name, like “single leg” or “side control”.</p>' : this.list('q1', 'Topics', h.topic, t => this.subject(t), 5) + this.list('q2', 'Moves', h.move, x => this.row(x, `${x.from.name} to ${x.to.name}`), 8) + this.list('q3', 'Positions', h.position, n => this.spot(n), 8) + this.list('q4', 'In the gi', gi, c => this.cardRow(c), 5);
  }
  /** The same first page with and without the gi: only what you browse differs. */
  top(gi) { return `<nav class="wear" aria-label="Gi or no-gi">${[['nogi', 'No-gi'], ['gi', 'Gi']].map(([k, l]) => `<button data-act="wear" data-v="${k}" aria-pressed="${(k === 'gi') === gi}">${l}</button>`).join('')}</nav><button class="daily course-link" data-act="courses"><b>Courses</b><small>Pick a position and learn every move from it</small></button><button class="daily shelf-link" data-act="library"><b>Library</b><small>Every position, technique and idea, with pictures</small></button>${this.mind.card()}${this.today()}`; }
  rest() {
    const s = this.mine.saved;
    return `${s.length ? `<h3>Saved</h3><div class="list">${s.map((x, i) => `<button class="option" data-act="open" data-v="${i}"><span class="name"><b>${esc(x.name)}</b></span>${x.page.screen === 'gi' ? '<span class="odds"><small>Gi</small></span>' : ''}</button>`).join('')}</div>` : ''}${this.plans.home()}
      <h3>Check the moves</h3><button class="option" data-act="review"><span class="name"><b>Is it right?</b><small>${this.app.review.line()}</small></span></button>`;
  }
  home() { return `${this.top(false)}<h3>Browse</h3><nav>${CATEGORIES.map(c => `<button data-act="cat" data-v="${c}" aria-pressed="${this.cat === c}">${c}</button>`).join('')}</nav><div class="list">${this.lib.topics.filter(t => t.cat === this.cat).map(t => this.subject(t)).join('')}</div>${this.rest()}`; }
  /** Library cards that fit a search, for the other half of the results. */
  cards(q, wear) { const shelf = this.app.screens.library; return pick(shelf.ready().filter(c => c.wear === wear), { q }); }
  cardRow(c) { return `<button class="option" data-act="card" data-v="${c.id}"><span class="name"><b>${esc(c.name)}</b><small>${esc(c.line)}</small></span><span class="odds">${this.app.review.tag(this.app.review.card(c))}</span></button>`; }
  twins(t) { const keys = TWINS[t?.id]; return keys ? `<h3>In the gi</h3><div class="list">${keys.map(k => `<button class="option" data-act="card" data-v="g:${k}"><span class="name"><b>${esc(POSITIONS[k].name)}</b></span><span class="odds">${this.app.review.tag(this.app.review.gi(k))}</span></button>`).join('')}</div>` : ''; }
  notes(t, whole = true) {
    const ul = (h, a, c = '') => (a?.length ? `<h4>${h}</h4><ul class="tips ${c}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    const g = GUIDE[t.id], all = JSON.stringify([t.idea, t.grips, t.do, t.avoid, t.counters, g]), terms = glossary(all, t.name);
    return `${whole ? '' : `<h3>${esc(t.name)}</h3>`}<p>${esc(t.idea)}</p>${g ? `<p><b>When to use it.</b> ${esc(g.when)}</p><h4>How to do it</h4><ol class="how">${g.how.map(([a, why]) => `<li><b>${esc(a)}</b>${why ? `<span>${esc(why)}</span>` : ''}</li>`).join('')}</ol>` : ''}${ul('Best grips', t.grips)}${ul('Do', t.do, 'yes')}${ul('Avoid', t.avoid, 'no')}${g ? `<h4>If it is not working</h4><dl class="fixes">${g.fix.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}${ul('How they counter it', t.counters)}${g ? `<h4>Drill it</h4><p>${esc(g.drill)}</p>` : ''}${g?.safe ? `<p class="safe"><b>Safety.</b> ${esc(g.safe)}</p>` : ''}${terms.length ? `<details><summary>Words used here</summary><dl class="fixes">${terms.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>` : ''}<p class="note">Written notes. Compare them with what your coach says.</p>`;
  }
  now() { return `<h3>Grips in this ${this.clip ? 'frame' : 'position'}</h3><div class="held">${this.gripList()}</div>`; }
  steps() { const c = this.clip; return `<h3>What the bodies do</h3><p class="note">Read from the 3D animation. Click a line to jump there.</p><ol class="steps">${(c.marks ? c.marks.map(([at, x], i) => [at, c.marks[i + 1]?.[0] ?? c.last, `<b>${esc(x.move.name)}</b> to ${esc(x.to.name)}`]) : c.notes.map((n, i) => [i, i + 1, esc(n)])).map(([a, b, h]) => `<li><button data-act="seek" data-v="${a}" data-end="${b}">${h}</button></li>`).join('')}</ol>`; }
  sources(refs, tags) { const T = tags.map(t => t.replace(/_/g, ' ')); return `${refs.length ? `<h3>Where to study it</h3><ul class="tips">${refs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}${T.length ? `<p class="note">Also filed under: ${esc(T.join(', '))}</p>` : ''}`; }

  topicPage() {
    const t = this.topic(), by = (a, b) => this.lib.worth(b.move) - this.lib.worth(a.move);
    return `<h2>${esc(t.name)}</h2>${this.app.review.status(this.ref())}${this.notes(t)}${this.now()}${this.clip ? this.steps() : ''}
      ${this.list('t1', 'Moves to watch', [...t.moves].sort((a, b) => b.named - a.named || by(a, b)), x => this.row(x, `${x.from.name} to ${x.to.name}`))}${this.list('t2', 'Positions', t.positions, n => this.spot(n))}${this.twins(t)}`;
  }
  conceptPage() {
    const t = conceptOf(this.page.id), ul = (h, a, c) => `<h4>${h}</h4><ul class="tips ${c}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, [ask, ...answers] = t.ask, turn = t.id.length % answers.length, order = answers.map((_, i) => (i + turn) % answers.length), at = this.checked, card = this.app.screens.library.card, words = glossary(JSON.stringify([t.what, t.points, t.mistakes]), t.name);
    return `<h2>${esc(t.name)}</h2><p>${esc(t.what)}</p>${ul('Key points', t.points, 'yes')}${ul('Common mistakes', t.mistakes, 'no')}${t.safe ? `<p class="safe"><b>Safety.</b> ${esc(t.safe)}</p>` : ''}
      <h3>Check yourself</h3><p>${esc(ask)}</p><div class="list answers">${order.map(i => { const [say, why] = answers[i], shown = at != null && (i === at || i === 0); return `<button class="answer ${shown ? (i === 0 ? 'yes' : 'no') : ''}" data-act="check" data-v="${i}" aria-pressed="${i === at}"><b>${esc(say)}</b>${shown ? `<small>${i === 0 ? 'Right. ' : ''}${esc(why)}</small>` : ''}</button>`; }).join('')}</div>
      <h3>Read next</h3><div class="list">${t.see.map(id => card(id)).filter(Boolean).map(c => `<button class="option" data-act="card" data-v="${c.id}"><span class="name"><b>${esc(c.name)}</b><small>${esc(c.line)}</small></span>${c.wear === 'gi' ? '<span class="odds"><small>Gi</small></span>' : ''}</button>`).join('')}</div>
      ${words.length ? `<details><summary>Words used here</summary><dl class="fixes">${words.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>` : ''}<p class="note">Compare this with what your coach says.</p>`;
  }
  positionPage() {
    const { lib, page: p, app: { graph } } = this, n = graph.nodes[p.id], mine = lib.options(n, p.role), theirs = lib.options(n, 1 - p.role), up = n.family === 'standing', topics = lib.topicsFor('position', n), t = topics.find(x => x.role === p.role) || topics.find(x => x.role == null), chain = lib.chain(n, p.role), sub = n.subs.map(s => `${s.by === p.role ? 'You have' : 'They have'} ${/^[aeiou]/i.test(s.name) ? 'an' : 'a'} ${s.name.toLowerCase()}.`).join(' ');
    return `<h2>${esc(n.name)}</h2><nav>${(up ? ['Fighter 1', 'Fighter 2'] : ['On top', 'On bottom']).map((l, r) => `<button data-act="role" data-v="${r}" aria-pressed="${p.role === r}">${l}</button>`).join('')}</nav>${this.app.review.status(this.ref())}${this.app.screens.courses.link(n, 'nogi')}${sub ? `<p><b>${esc(sub)}</b></p>` : ''}
      ${this.now()}${this.list('p1', 'Your best options', mine, x => this.row(x)) || `<p class="note">${n.subs.some(s => s.by === p.role) ? 'Stay here and finish it.' : 'There is no move for you from here.'}</p>`}
      ${chain ? `<button class="go wide" data-act="chain">Show a path to a submission (${plural(chain.length, 'move')})</button>` : ''}
      ${this.list('p2', 'What they will try', theirs, x => this.row(x, '', danger))}${t ? this.notes(t, false) : ''}${this.list('p3', 'Ways to get here', lib.entries(n), x => this.row(x, `from ${x.from.name}`), 4)}${this.twins(t)}${this.sources(n.refs, n.tags)}`;
  }
  movePage() {
    const { lib } = this, x = this.item(), m = x.move, d = m.destRole, topics = lib.topicsFor('move', x), t = topics.find(q => q.role === m.role) || topics.find(q => q.role == null) || topics[0];
    return `<h2>${esc(m.name)}</h2><p>${KIND[m.kind].name}, from <button class="quiet" data-act="position" data-v="${x.from.id}">${esc(x.from.name)}</button> to <button class="quiet" data-act="position" data-v="${x.to.id}">${esc(x.to.name)}</button>.</p>${this.app.review.status(this.ref())}
      ${t ? this.notes(t, false) : ''}${this.steps()}${this.now()}
      ${this.list('m1', 'Their answers once you arrive', lib.options(x.to, 1 - d), y => this.row(y, '', danger), 4)}${this.list('m2', 'What they can do before you start', lib.options(x.from, 1 - m.role), y => this.row(y, '', danger), 3)}${this.list('m3', 'Follow it with', lib.options(x.to, d), y => this.row(y), 4)}${this.twins(t)}${this.sources(x.edge.refs, x.edge.tags)}`;
  }
  chainPage() { return `<h2>${esc(this.title())}</h2><p>The shortest run of your own moves that leads from here to a submission. It assumes they do not stop you.</p>${this.steps()}${this.now()}<h3>Study each part</h3><div class="list">${this.path.map(x => this.row(x)).join('')}</div>`; }
  personal() { const k = this.key(), on = this.mine.saved.some(x => x.key === k); const ref = this.ref(); return `${ref ? this.app.review.ask(ref) : ''}${this.plans.offer()}<h3>Your notes</h3><textarea id="mynote" rows="3" aria-label="Your notes" placeholder="What your coach said, what worked">${esc(this.mine.notes[k] || '')}</textarea><button class="wide" data-act="save" aria-pressed="${on}">${on ? 'Saved' : 'Save to your list'}</button>`; }
}
