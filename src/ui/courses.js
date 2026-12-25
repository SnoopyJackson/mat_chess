// Courses: choose a position, then learn every move from it, one lesson after the other. The lessons
// themselves play in Learn (without or with the gi), where strip() adds the way to the next one.
// Saved with the learning notes: mine.courses = { done: { lesson: 1 }, cards: { lesson: { box, due } }, last: { wear: page }, auto }
import { COURSES, GROUPS, SECTIONS, SIDES, Courses } from '../learn/courses.js';
import { due, fresh, mark } from '../learn/mind.js';
import { also } from '../data/aliases.js';
import { words } from '../game/language.js';
import { pick } from '../learn/shelf.js';
import { LESSONS } from '../gi/lessons.js';
import { POSITIONS } from '../gi/positions.js';
import { today } from '../learn/daily.js';
import { Gallery } from './gallery.js';
import { $, esc, onAct } from './dom.js';

const FEW = 8, ROUND = 8, MOST = 48; // cards shown per section, questions in one round of practice, and moves found by a search
const plural = (n, s, p = s + 's') => `${n} ${n === 1 ? s : p}`, uid = (id, wear, side, key) => [id, wear, side, key].join('|');
const ONE = { takedown: 'takedown', pass: 'guard pass', sweep: 'sweep', attack: 'submission', back: 'back take', escape: 'escape', guard: 'change of guard' };
const MANY = { takedown: 'takedowns', pass: 'passes', sweep: 'sweeps', attack: 'submissions', back: 'back takes', escape: 'escapes', guard: 'guard moves' };
const mix = (a, rng = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Two names for the same technique, as far as a question goes: "Set up the triangle" and "Triangle". */
const COMMON = new Set('sweep guard pass from with them into back half full closed open take takedown choke their escape turn stand over under the and hook hooks lift knee double single leg legs get out the for'.split(' ')), tell = s => s.toLowerCase().split(/[^a-z']+/).filter(w => w.length > 2 && !COMMON.has(w));
export const alike = (a, b) => { const x = tell(a), y = tell(b); return a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase()) || x.some(w => y.includes(w)); };

export class CourseRoom extends Gallery {
  constructor(root, app) {
    super(root, app); this.page = { type: 'home' }; this.q = ''; this.group = ''; this.tops = {}; this.open = new Set();
    onAct(root, {
      menu: () => app.menu(), back: () => this.turn({ type: 'home' }), wear: v => this.wear(v), group: v => { this.group = this.group === v ? '' : v; this.fill(); this.focus('group', v); }, clear: () => { this.q = this.group = ''; $('#cfind', root).value = ''; this.fill(); },
      card: v => this.choose(v), side: v => { this.page = { ...this.page, side: v === 'both' ? v : +v, sec: '' }; this.tops[this.spot()] = 0; this.render(); this.focus('side', v); }, sec: v => { this.page.sec = this.page.sec === v ? '' : v; this.fill(); this.focus('sec', v); }, more: v => { this.open.add(this.spot() + v); this.fill(); },
      go: () => { const l = this.next(this.page); if (l) this.lesson(this.page, l); }, study: () => this.study(), place: v => { this.keep(); app.go(this.page.wear === 'gi' ? { screen: 'gi', type: 'position', key: v } : { screen: 'learn', type: 'position', id: +v, role: this.seat() }); },
      practise: () => this.practise(this.page), reel: () => { const l = this.shown; if (l) this.lesson(this.page, l); }, again: () => { const c = this.data, at = this.page; for (const k of Object.keys(c.done)) if (k.startsWith(`${at.id}|${at.wear}|`)) delete c.done[k]; this.save(); this.render(); },
    });
    root.addEventListener('input', e => { if (e.target.id === 'cfind') { this.q = e.target.value; this.fill(); } });
    root.addEventListener('submit', e => { e.preventDefault(); $('#cfind', root)?.blur(); });
    // With a mouse or the keyboard, a card plays its move while you point at it.
    const live = e => { const b = e.target.closest?.('.tile3d'); if (b === this.over || (!b && e.type === 'focusin')) return; this.over = b; if (b) this.act(b); else this.reel(); };
    root.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') live(e); }); root.addEventListener('focusin', e => { if (e.target.matches('.tile3d:focus-visible')) live(e); });
  }
  get data() { const m = this.app.screens.learn.mine, c = m.courses ||= {}; c.done ||= {}; c.last ||= {}; c.cards ||= {}; return c; }
  save() { this.app.screens.learn.store(); }
  ready() {
    if (this.all) return this.all; const { learn, gi } = this.app.screens; this.all = new Courses(learn.ready(), gi.arena()); return this.all;
  }
  /** Everything you can search, made the first time you type. */
  index(wear) {
    const { all } = this; return (this.found ||= {})[wear] ||= all.list(wear).flatMap(d => [this.cover(d, wear), ...all.sides(d, wear).flatMap(s => all.lessons(d.id, wear, s).filter(l => l.section !== 'grip').map(l => this.tileOf({ id: d.id, wear, side: s }, l)))])
      .map(c => ({ ...c, names: words(c.name), also: words(also(c.name)), others: words(`${c.line} ${c.group}`) }));
  }

  /* ---------- coming and going ---------- */
  spot() { const p = this.page; return p.type === 'home' ? 'home' : [p.id, p.wear, p.side].join('|'); }
  keep() { const el = $('.shelf', this.root); if (el && this.album) this.tops[this.spot()] = el.scrollTop; }
  /** Come in from the menu, or at one course. */
  enter(page = null) { this.ready(); this.page = page ? this.course(page) : { type: 'home' }; this.show(); }
  show() { this.app.stage.setVenue('dawn'); if (!this.album) this.hang(); this.render(); }
  close() { this.keep(); this.over = null; super.close(); }
  snap() { this.keep(); return { page: this.page, last: this.last }; }
  restore(s) { this.ready(); Object.assign(this, s); this.show(); if (this.last) $(`[data-act="card"][data-v="${this.last}"]`, this.root)?.focus({ preventScroll: true }); }
  turn(page) { this.keep(); this.result = null; const was = this.page.id; this.page = page; this.over = null; this.render(); if (page.type === 'home' && was) $(`[data-act="card"][data-v="k:${was}"]`, this.root)?.focus({ preventScroll: true }); }
  /** A page of a course that exists: with this wear if it has one, and a side that has moves. */
  course({ id, wear = this.app.gi ? 'gi' : 'nogi', side }) {
    const { all } = this; if (!all.has(id, wear)) wear = wear === 'gi' ? 'nogi' : 'gi'; const sides = all.sides(all.get(id), wear); return { type: 'course', id, wear, side: sides.includes(side) ? side : sides[0], sec: '' };
  }
  wear(v) { const { career } = this.app; career.data.settings.gi = v === 'gi'; career.save(); this.group = ''; if (this.page.type === 'course') this.page = this.course({ ...this.page, wear: v }); this.render(); this.focus('wear', v); }
  focus(act, v) { $(`[data-act="${act}"][data-v="${v}"]`, this.root)?.focus({ preventScroll: true }); }
  choose(v) {
    if (v.startsWith('k:')) { this.turn(this.course({ id: v.slice(2) })); return; }
    const [id, wear, side, key] = v.split('|'), at = { id, wear, side: side === 'both' ? side : +side }, l = this.find(at, key); if (l) this.lesson(at, l, v);
  }
  /** Open a lesson in the 3D player. Back leads to this page again. */
  lesson(at, l, last = uid(at.id, at.wear, at.side, l.key)) { this.last = last; this.result = null; const c = this.data; c.last[at.wear] = { id: at.id, side: at.side }; this.save(); this.app.go({ ...l.page, course: { id: at.id, wear: at.wear, side: at.side, key: l.key } }); }
  study() { const { all, page: p } = this, d = all.get(p.id), t = p.side === 1 && d.face ? d.face : d.topic; this.keep(); this.app.go(p.wear === 'gi' ? { screen: 'gi', type: 'position', key: d.gi[0] } : { screen: 'learn', type: 'topic', id: t }); }
  /** Which body is yours at this side of the course. */
  seat() { const d = this.all.get(this.page.id); return this.page.side === 1 ? 1 - d.role : d.role; }

  /* ---------- lessons and progress ---------- */
  find(at, key) { return this.all.lessons(at.id, at.wear, at.side).find(l => l.key === key); }
  main(at) { return this.all.lessons(at.id, at.wear, at.side).filter(l => l.section !== 'grip'); }
  did(at, l) { return !!this.data.done[uid(at.id, at.wear, at.side, l.key)]; }
  /** Where to go on: the most important lessons first, then the rest. */
  next(at) { const todo = this.main(at).filter(l => !this.did(at, l)); return todo.find(l => l.first) || todo[0] || this.main(at)[0]; }
  progress(d, wear) { let n = 0, done = 0; for (const side of this.all.sides(d, wear)) for (const l of this.main({ id: d.id, wear, side })) { n++; if (this.did({ id: d.id, wear, side }, l)) done++; } return { n, done }; }
  sum(d, wear) { const n = {}; for (const side of this.all.sides(d, wear)) for (const l of this.main({ id: d.id, wear, side })) if (MANY[l.section]) n[l.section] = (n[l.section] || 0) + 1; return Object.entries(n); }

  /* ---------- drawing ---------- */
  card(v) { return this.cards?.get(v); }
  keyOf(c) { return 'course ' + super.keyOf(c); }
  cover(d, wear) { const show = this.all.cover(d, wear), top = this.sum(d, wear).sort((a, b) => b[1] - a[1]).slice(0, 2); return { id: 'k:' + d.id, name: d.name, line: d.line, group: d.group, wear, page: show.key ? { key: show.key } : {}, show, tag: top.map(([k, n]) => (n === 1 ? `1 ${ONE[k]}` : `${n} ${MANY[k]}`)).join(', '), of: this.progress(d, wear), course: true }; }
  tileOf(at, l) { const d = this.all.get(at.id); return { id: uid(at.id, at.wear, at.side, l.key), name: l.name, line: l.line, group: d.name, wear: at.wear, page: {}, show: l.show, tag: SECTIONS[l.section][0], done: this.did(at, l) }; }
  tile(c, tag = c.tag) {
    this.cards.set(c.id, c); const bar = c.course && c.of.done ? `<span class="meter" role="img" aria-label="${c.of.done} of ${c.of.n} lessons done"><i style="width:${100 * c.of.done / c.of.n}%"></i></span>` : '';
    return `<button class="tile3d" data-act="card" data-v="${c.id}"><span class="pic"><img alt="" width="384" height="288" hidden></span><span class="tag">${esc(tag)}${c.done ? '<em class="did">Done</em>' : ''}</span><b>${esc(c.name)}</b><small>${esc(c.line)}</small>${bar}</button>`;
  }
  wearNav(on, both = true) { return both ? `<nav class="wear" aria-label="Gi or no-gi">${[['nogi', 'No-gi'], ['gi', 'Gi']].map(([k, l]) => `<button data-act="wear" data-v="${k}" aria-pressed="${on === k}">${l}</button>`).join('')}</nav>` : `<p class="only">${on === 'gi' ? 'Gi only' : 'No-gi only'}</p>`; }
  render() {
    const home = this.page.type === 'home', wear = home ? (this.app.gi ? 'gi' : 'nogi') : this.page.wear, tools = '<div class="tools"><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div>';
    this.stop(); this.cards = new Map(); this.root.innerHTML = `<div class="shelf">${home ? `<header><div class="shelf-top"><h1>Courses</h1>${tools}</div><p>Pick a position. Learn every move from it, in 3D.</p></header>
      <div class="shelf-bar find"><form><input id="cfind" type="search" autocomplete="off" aria-label="Search the courses" placeholder="Search positions and moves" value="${esc(this.q)}"></form>${this.wearNav(wear)}</div>` : `<header><div class="shelf-top"><button data-act="back">All courses</button>${tools}</div></header>${this.head()}`}<div class="fill"></div></div>`;
    this.fill(); $('.shelf', this.root).scrollTop = this.tops[this.spot()] || 0;
  }
  fill() { const el = $('.fill', this.root); if (!el) return; this.over = null; this.stop(); el.innerHTML = this.page.type === 'home' ? this.home() : this.lessons(); this.look(); this.reel(); }
  home() {
    const wear = this.app.gi ? 'gi' : 'nogi', { all } = this, q = this.q.trim(), grid = a => `<div class="cards">${a.map(c => this.tile(c)).join('')}</div>`;
    if (q) {
      const hits = pick(this.index(wear), { q }), own = hits.filter(c => c.course), moves = hits.filter(c => !c.course).slice(0, MOST); if (!hits.length) return '<p class="note count">Nothing matches that. Try a shorter or more common name.</p><button data-act="clear">Show all courses</button>';
      return `<p class="note count" role="status">${plural(hits.length, 'result')}${hits.length > own.length + moves.length ? `. These are the best ${own.length + moves.length}` : ''}</p>${own.length ? `<h2>Courses</h2>${grid(own)}` : ''}${moves.length ? `<h2>Moves</h2><div class="cards">${moves.map(c => this.tile(c, c.group)).join('')}</div>` : ''}`;
    }
    const list = all.list(wear), last = this.data.last[wear], at = last && all.has(last.id, wear) && this.course({ ...last, wear }), d = at && all.get(at.id), l = at && this.next(at), of = d && this.progress(d, wear), groups = GROUPS.filter(g => list.some(c => c.group === g));
    return `${l && of.done < of.n ? `<button class="daily resume" data-act="card" data-v="${uid(at.id, wear, at.side, l.key)}"><small>Continue: ${esc(d.name)}, ${of.done} of ${of.n} done</small><b>${esc(l.name)}</b></button>` : ''}
      <div class="chips"><nav class="groups" aria-label="Group">${groups.map(g => `<button data-act="group" data-v="${g}" aria-pressed="${this.group === g}">${g}</button>`).join('')}</nav></div>
      ${groups.filter(g => !this.group || g === this.group).map(g => `<h2>${g}</h2>${grid(list.filter(c => c.group === g).map(c => this.cover(c, wear)))}`).join('')}`;
  }
  /** Your side of the position, how far you are, and what to do next. */
  head() {
    const p = this.page, d = this.all.get(p.id), { all } = this, sides = all.sides(d, p.wear), of = this.progress(d, p.wear), l = this.next(p), topic = all.lib.topics.find(t => t.id === d.topic), idea = p.wear === 'gi' ? LESSONS[d.gi[0]].when : topic?.idea, both = all.has(p.id, 'gi') && all.has(p.id, 'nogi'), again = this.waiting(p), quiz = this.askable(p).length >= 4, r = this.result, c = this.cover(d, p.wear);
    this.cards.set(c.id, c); const over = of.done === of.n;
    return `<section class="hero"><button class="tile3d reel" data-act="reel" data-v="${c.id}"><span class="pic"><img alt="" width="384" height="288" hidden></span><b class="now">${esc(d.name)}</b></button><div>
      <h1>${esc(d.name)}</h1><p>${esc(d.line)}</p>${idea ? `<p class="note">${esc(idea)}</p>` : ''}
      <div class="turns">${this.wearNav(p.wear, both)}${sides.length > 1 ? `<nav class="wear" aria-label="Your side">${sides.map(s => `<button data-act="side" data-v="${s}" aria-pressed="${p.side === s}">${SIDES[d.group][s]}</button>`).join('')}</nav>` : ''}</div>
      <div class="far"><span class="meter" role="img" aria-label="${of.done} of ${of.n} lessons done"><i style="width:${100 * of.done / of.n}%"></i></span><small>${of.done} of ${plural(of.n, 'lesson')} done</small></div>
      ${r ? `<p class="takeaway" role="status"><b>${r.right} of ${r.n} right</b>${r.missed.length ? `Look at ${r.missed.length === 1 ? 'this one' : 'these'} again: ${esc(r.missed.join(', '))}. ${r.missed.length === 1 ? 'It returns' : 'They return'} tomorrow.` : 'You know them. They return in a few days, to make them stick.'}</p>` : ''}
      <div class="acts"><button class="go" data-act="go">${over ? 'Watch it again' : of.done ? 'Continue' : 'Start'}: ${esc(l.name)}</button>${quiz ? `<button data-act="practise">Practise the names${again ? ` (${again} due)` : ''}</button>` : ''}${d.topic || p.wear === 'gi' ? '<button data-act="study">Read about the position</button>' : ''}</div>
    </div></section>`;
  }
  lessons() {
    const p = this.page, list = this.all.lessons(p.id, p.wear, p.side), by = Object.keys(SECTIONS).map(k => [k, list.filter(l => l.section === k)]).filter(([, a]) => a.length), big = by.filter(([k]) => k !== 'grip'), small = by.find(([k]) => k === 'grip')?.[1] || [], d = this.all.get(p.id), places = this.all.places(d, p.wear);
    const row = l => `<button class="option" data-act="card" data-v="${uid(p.id, p.wear, p.side, l.key)}"><span class="name"><b>${esc(l.name)}</b><small>${esc(l.line)}</small></span></button>`, titled = p.wear === 'gi' ? places : places.filter(n => !n.vague);
    return `<div class="shelf-bar kinds-bar"><nav class="kinds" aria-label="Kind of move">${big.map(([k, a]) => `<button data-act="sec" data-v="${k}" aria-pressed="${p.sec === k}">${SECTIONS[k][0]} <small>${a.length}</small></button>`).join('')}</nav></div>
      ${big.filter(([k]) => !p.sec || p.sec === k).map(([k, a]) => { const every = p.sec === k || this.open.has(this.spot() + k) || a.length <= FEW + 2; return `<h2>${SECTIONS[k][0]}</h2><p class="note">${SECTIONS[k][1]}</p><div class="cards">${(every ? a : a.slice(0, FEW)).map(l => this.tile(this.tileOf(p, l), l.first ? 'Start here' : '')).join('')}</div>${every ? '' : `<button class="all" data-act="more" data-v="${k}">Show all ${a.length}</button>`}`; }).join('')}
      ${p.sec ? '' : `${small.length ? `<details><summary>${SECTIONS.grip[0]} <small>${small.length}</small></summary><p class="note">${SECTIONS.grip[1]}</p><div class="rows">${small.map(row).join('')}</div></details>` : ''}
      <details ${titled.length < 9 ? 'open' : ''}><summary>${titled.length === 1 ? 'The position in 3D' : `Versions of this position <small>${titled.length}</small>`}</summary><div class="rows">${titled.map(n => `<button class="option" data-act="place" data-v="${p.wear === 'gi' ? n : n.id}"><span class="name"><b>${esc(p.wear === 'gi' ? POSITIONS[n].name : n.name)}</b></span></button>`).join('')}</div></details>
      ${this.progress(d, p.wear).done ? '<button class="quiet" data-act="again">Start this course over</button>' : ''}`}`;
  }

  /* ---------- moving pictures ---------- */
  /** Put a moving picture on a tile. */
  act(tile, c = this.card(tile.dataset.v), over = null) {
    if (!c || (c.course && !over)) return false; const pic = $('.pic', tile); let cv = $('canvas', this.root); if (!cv) { cv = document.createElement('canvas'); cv.width = 384; cv.height = 288; } this.stop(); if (!this.play(c, cv, over)) { cv.remove(); return false; } pic.append(cv); return true;
  }
  /** The picture at the top of a course plays its main moves in turn. */
  reel(i = 0) {
    $('canvas', this.root)?.remove(); this.stop(); this.shown = null; const el = $('.reel', this.root); if (!el || this.over) return; const p = this.page, all = this.main(p), list = all.filter(l => l.first).length ? all.filter(l => l.first) : all.slice(0, 6), l = list[i % list.length];
    const c = l && { ...this.tileOf(p, l) }; if (!c || !this.act(el, c, () => { if (!this.over) this.reel(i + 1); })) { const g = this.app.screens.gi.graph; if (g.loading) g.loading.then(() => { if (this.album && !this.over && !this.shown) this.reel(i); }); return; } this.shown = l; $('.now', el).textContent = l.name;
  }

  /* ---------- in the lesson player ---------- */
  /** The lessons before and after this one. Small steps are a list of their own. */
  row(at) { const l = this.find(at, at.key), list = this.all.lessons(at.id, at.wear, at.side).filter(x => (x.section === 'grip') === (l.section === 'grip')); return { l, list, i: list.indexOf(l) }; }
  /** Above the page of a lesson: where you are in the course, and the way on. */
  strip(at) {
    this.ready(); const d = this.all.get(at.id); if (at.ask) { const r = this.run; return `<div class="strip"><nav><button data-act="co" data-v="out">Leave</button></nav><p><b>${esc(d.name)}</b> <small>Question ${r.i + 1} of ${r.list.length}</small></p><span class="meter" role="img" aria-label="${r.i} of ${r.list.length} answered"><i style="width:${100 * r.i / r.list.length}%"></i></span></div>`; }
    const { l, list, i } = this.row(at), same = list.filter(x => x.section === l.section), end = i === list.length - 1, auto = !!this.data.auto;
    return `<div class="strip"><nav><button data-act="co" data-v="out">Back to ${esc(d.name)}</button></nav><p><b>${SECTIONS[l.section][0]}</b> <small>${same.indexOf(l) + 1} of ${same.length}</small>${this.did(at, l) ? ' <em class="did">Done</em>' : ''}</p><span class="meter" role="img" aria-label="Lesson ${i + 1} of ${list.length}"><i style="width:${100 * (i + 1) / list.length}%"></i></span>
      <nav class="on"><button data-act="co" data-v="prev" ${i ? '' : 'disabled'}>Previous</button><button class="go" data-act="co" data-v="next">${end ? 'Got it, finish' : 'Got it, next'}</button><button data-act="co" data-v="auto" aria-pressed="${auto}">Autoplay</button></nav></div>`;
  }
  /** Below the page: the same move from other versions of the position. */
  more(at) {
    const { l } = this.row(at), { learn, gi } = this.app.screens, rest = l.items.slice(1), draw = x => (at.wear === 'gi' ? gi.way(x, `${POSITIONS[x.from].name} to ${POSITIONS[x.to].name}`) : learn.row(x, `${x.from.name} to ${x.to.name}`)); if (!rest.length) return '';
    return `<details class="same"><summary>The same move from other versions <small>${rest.length}</small></summary><div class="list">${rest.map(draw).join('')}</div></details>`;
  }
  /** A button on other pages that leads to the course for a position. */
  link(place, wear) { this.ready(); const d = this.all.of(place, wear); return d ? `<button class="daily course-link" data-act="course" data-v="${d.id}|${wear}"><small>Course</small><b>${esc(d.name)}</b><small>Every move from here, step by step</small></button>` : ''; }
  now() { return this.app.screens[this.app.screen].page.course; }
  acts = { out: () => this.app.leave(), prev: at => this.step(at, -1), next: at => this.pass(at), auto: () => { this.data.auto = !this.data.auto; this.save(); const s = this.app.screens[this.app.screen]; s.render(true); if (this.data.auto && !s.playing) s.toggle(); }, on: () => this.ask(this.run.i + 1) };
  do(v) { const at = this.now(); if (!at) return; if (v.startsWith('pick')) this.answer(+v.slice(4)); else this.acts[v]?.(at); }
  pass(at) { this.data.done[uid(at.id, at.wear, at.side, at.key)] = 1; this.save(); this.step(at, 1); }
  step(at, by) { const { list, i } = this.row(at), l = list[i + by]; if (!l) { if (by > 0) this.app.leave(); return; } this.last = uid(at.id, at.wear, at.side, l.key); this.put(l.page, { ...at, key: l.key }); const p = this.app.path.at(-1); if (p?.[0] === 'courses') p[1].last = this.last; }
  /** Swap the lesson in the player, without adding to the way back. */
  put({ screen, ...page }, course) { this.app.screens[screen].visit({ ...page, course }, 'other'); if (!course.ask) this.reach('next'); }
  /** Put the keyboard on a button of the player, and bring it into view. */
  reach(v) { $(`[data-act="co"][data-v="${v}"]`, this.app.screens[this.app.screen].root)?.focus(); }
  /** The film has ended and rested. True: something else is on now. */
  ended() { const at = this.now(); if (!at || at.ask || !this.data.auto) return false; this.pass(at); return true; }

  /* ---------- practice: name the move ---------- */
  /** Moves with a name worth knowing, on every side of the course. */
  askable(at) { const d = this.all.get(at.id); return this.all.sides(d, at.wear).flatMap(side => this.main({ ...at, side }).filter(l => ONE[l.section] && (at.wear === 'gi' || l.core)).map(l => ({ at: { id: at.id, wear: at.wear, side }, l, id: uid(at.id, at.wear, side, l.key) }))); }
  waiting(at) { const day = today(), { cards } = this.data; return this.askable(at).filter(x => cards[x.id]?.due <= day).length; }
  /** First what is due, then what you have done but never been asked, then the rest in order. */
  round(at) {
    const day = today(), { cards } = this.data, all = this.askable(at), old = all.filter(x => cards[x.id]?.due <= day), young = all.filter(x => !cards[x.id]), rest = all.filter(x => cards[x.id]?.due > day).sort((a, b) => cards[a.id].due - cards[b.id].due); young.sort((a, b) => this.did(b.at, b.l) - this.did(a.at, a.l) || b.l.first - a.l.first);
    const out = [], names = new Set(); for (const x of [...old, ...young, ...rest]) if (out.length < ROUND && !names.has(x.l.name)) { names.add(x.l.name); out.push(x); } return mix(out);
  }
  /** Four names, of which one fits. The others are never another right answer: not the same way from the same place, nor nearly the same name. */
  options(x, all) {
    const ends = l => l.items.map(y => (l.wear === 'gi' ? `${y.from}>${y.to}` : `${y.from.id}>${y.to.id}`)), mine = new Set(ends(x.l)), out = [];
    const pool = mix(all).sort((a, b) => (b.l.section === x.l.section) - (a.l.section === x.l.section)); for (const o of pool) { if (out.length === 3) break; if (o.l === x.l || ends(o.l).some(e => mine.has(e)) || [x, ...out].some(y => alike(y.l.name, o.l.name))) continue; out.push(o); }
    return mix([x, ...out]).map(o => ({ name: o.l.name, section: o.l.section, right: o === x }));
  }
  practise(at) {
    const all = this.askable(at), list = this.round(at).map(x => ({ ...x, options: this.options(x, all) })).filter(x => x.options.length > 2); if (!list.length) return; this.run = { list, i: 0, pick: null, right: 0, missed: [] }; this.result = null; const x = list[0]; this.app.go({ ...x.l.page, course: { ...x.at, key: x.l.key, ask: true } });
  }
  ask(i) {
    const r = this.run; if (i >= r.list.length) { this.result = { right: r.right, n: r.list.length, missed: r.missed }; this.app.leave(); return; }
    r.i = i; r.pick = null; const x = r.list[i]; this.put(x.l.page, { ...x.at, key: x.l.key, ask: true });
  }
  answer(k) {
    const r = this.run, x = r.list[r.i]; if (r.pick != null) return; r.pick = k; const ok = x.options[k].right; if (ok) r.right++; else r.missed.push(x.l.name); const state = fresh({ cards: this.data.cards }); mark(state, x.id, ok); this.data.cards = state.cards; if (ok) this.data.done[x.id] = 1; this.save(); this.app.screens[this.app.screen].render(true); this.reach('on');
  }
  /** The move keeps its name to itself until you have answered. */
  hidden(at) { return !!at?.ask && this.run.pick == null; }
  quiz() {
    const r = this.run, x = r.list[r.i], done = r.pick != null, one = x.options.every(o => o.section === x.l.section) ? ONE[x.l.section] : 'move', ok = done && x.options[r.pick].right, [from, to] = x.l.line.split(' → ');
    return `<h2>Which ${one} is this?</h2><p class="note">${x.l.wear === 'gi' ? 'You wear white.' : 'You are the one with the numbers.'} From: ${esc(from)}.</p><div class="list answers">${x.options.map((o, i) => { const cls = done ? (o.right ? 'yes' : i === r.pick ? 'no' : '') : ''; return `<button class="answer ${cls}" data-act="co" data-v="pick${i}" ${done ? 'disabled' : ''}><b>${esc(o.name)}</b></button>`; }).join('')}</div>
      ${done ? `<div class="verdict ${ok ? 'yes' : 'no'}" role="status"><h2>${ok ? 'Right' : `It is: ${esc(x.l.name)}`}</h2><p>It ends in: ${esc(to)}.</p></div><button class="go wide" data-act="co" data-v="on">${r.i + 1 < r.list.length ? 'Next question' : 'See how you did'}</button>` : ''}`;
  }
}
export { COURSES };
