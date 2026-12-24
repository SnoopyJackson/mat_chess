// Gi mode: a small, separate graph of positions with a kimono. Every grip is named, shown on the
// bodies and explained. Any pose can be corrected by hand, reviewed, and exported.
import * as THREE from 'three';
import { J, PLAYER } from '../data/grapplemap.js';
import { GiArena } from '../gi/arena.js';
import { loadFilms } from '../gi/films.js';
import { GiGraph } from '../gi/graph.js';
import { GiBody } from '../gi/kimono.js';
import { GI_KITS } from '../gi/kits.js';
import { LESSONS, SURE } from '../gi/lessons.js';
import { inspect, solve } from '../gi/pose.js';
import { POSITIONS } from '../gi/positions.js';
import { WHO, readGrip, sayGrip, SITES } from '../gi/sites.js';
import { $, esc, onAct, taken, wide } from './dom.js';

const KEY = 'matchess-gi', SPEEDS = [[0.25, '¼×'], [0.5, '½×'], [1, '1×']], RATE = 6, LONGEST = 5; // film frames per second at full speed, and the most seconds a film may take
const GROUPS = [...new Set(Object.values(POSITIONS).map(p => p.group))], owner = key => (POSITIONS[key].finish === 'T' || key === 'single' || key === 'turtle' || ['Passing', 'Pins'].includes(POSITIONS[key].group) ? 'T' : 'G'), other = w => (w === 'G' ? 'T' : 'G');
const HANDLES = ['Head', 'Neck', 'Core', 'LShoulder', 'RShoulder', 'LElbow', 'RElbow', 'LHand', 'RHand', 'LHip', 'RHip', 'LKnee', 'RKnee', 'LAnkle', 'RAnkle', 'LToe', 'RToe'];
const SOURCES = [['De La Riva, Grapplearts', 'https://www.grapplearts.com/what-is-de-la-riva-guard/'], ['Lasso, Evolve MMA', 'https://evolve-mma.com/blog/complete-guide-to-the-bjj-lasso-guard/'], ['Lasso, BJJ Atlas', 'https://bjj-atlas.pages.dev/guard-system/lasso-guard'], ['Collar-sleeve, Digitsu', 'https://digitsu.com/t/collar-sleeve-guard'], ['Collar-sleeve, Sensō', 'https://sensobjj.com/blogs/graciemag-1/how-to-play-collar-sleeve-the-breakdown-series'], ['Worm guard, Keenan Online', 'https://keenanonline.com/?p=3252'], ['Worm guard, Low Kick MMA', 'https://lowkickmma.com/worm-guard'], ['Lapel guards, Digitsu', 'https://digitsu.com/a/overview-of-modern-lapel-guards-including-worm-guard'], ['Toreando, BJJ Atlas', 'https://bjj-atlas.pages.dev/guard-passing/toreando'], ['Knee on belly, BJJ Atlas', 'https://bjj-atlas.pages.dev/immobilizations/knee-on-belly']];

export class Gi {
  constructor(root, app) {
    this.root = root; this.app = app; this.page = { type: 'home' }; this.trail = []; this.me = 'G'; this.q = ''; this.speed = 0.5; this.labels = true; this.edit = null; this.clip = null;
    try { this.mine = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { this.mine = {}; }
    this.mine.poses ||= {}; this.mine.review ||= {}; this.mine.notes ||= {};
    onAct(root, {
      menu: () => app.menu(), library: () => app.library(), fight: () => { app.career.data.settings.gi = true; app.career.save(); app.screens.menu.tab = 'fight'; app.menu(); }, back: () => this.back(), home: () => this.go({ type: 'home' }), position: v => this.go({ type: 'position', key: v }), move: v => this.go({ type: 'move', id: +v }),
      arrive: () => { const m = this.move(); this.go({ type: 'position', key: m.to, keep: true }, m.flip ? other(this.me) : this.me); },
      seat: v => { this.me = v; this.dress(); this.load(true); this.render(true); }, view: v => app.stage.look(v), labels: () => { this.labels = !this.labels; this.mark(); this.card(); },
      play: () => this.toggle(), step: v => { const n = this.move().steps.length, s = this.clip.last / n; this.seek(Math.max(0, Math.min(this.clip.last, +v > 0 ? (Math.floor(this.clip.t / s + 1.001)) * s : (Math.ceil(this.clip.t / s - 1.001)) * s))); }, seek: v => this.seek(+v), speed: v => { this.speed = +v; this.card(); },
      judge: v => { const k = this.page.key; if (this.mine.review[k] === v) delete this.mine.review[k]; else this.mine.review[k] = v; this.store(); this.render(true); },
      edit: () => this.startEdit(), undo: () => { const e = this.edit; if (e.past.length) { e.frame = e.past.pop(); this.showEdit(); } }, hold: () => { this.edit.hold = !this.edit.hold; if (this.edit.hold) this.relax(); this.showEdit(); },
      cancel: () => { this.edit = null; this.load(true); this.render(true); }, save: () => { const k = this.page.key, f = this.edit.frame; this.graph.correct(k, f); this.mine.review[k] = 'fixed'; this.edit = null; this.store(); this.load(true); this.render(true); },
      original: () => { this.graph.correct(this.page.key, null); if (this.mine.review[this.page.key] === 'fixed') delete this.mine.review[this.page.key]; this.edit = null; this.store(); this.load(true); this.render(true); }, export: () => this.exportAll(),
    });
    root.addEventListener('input', e => {
      if (e.target.id === 'gilook') { this.q = e.target.value; this.body(); }
      else if (e.target.id === 'giscrub') { this.pause(); this.show(+e.target.value); }
      else if (e.target.id === 'ginote') { const k = this.page.key; if (e.target.value.trim()) this.mine.notes[k] = e.target.value; else delete this.mine.notes[k]; this.store(); }
    });
    root.addEventListener('submit', e => { e.preventDefault(); $('.body [data-act]', root)?.click(); });
  }
  store() { this.mine.poses = this.graph.corrections; try { localStorage.setItem(KEY, JSON.stringify(this.mine)); } catch { /* private window: kept until the page closes */ } }
  start() { return this.graph ||= new GiGraph(this.app.graph.nodes, this.mine.poses, this.app.graph.edges, loadFilms()); }
  /** The same positions and moves as a graph for matches. */
  arena() { return this.ring ||= new GiArena(this.start()); }
  open(key = null) { this.start(); if (this.from) { this.from = null; this.trail = []; this.page = { type: 'home' }; } if (key) { this.page = { type: 'position', key }; this.me = owner(key); this.trail = []; } this.ready(); }
  ready() { this.app.stage.idle = false; this.app.stage.setVenue('dawn'); this.app.stage.grab = e => this.grab(e); this.dress(); this.load(); this.render(); }
  /** Opened from a card in the library: Back leads there again. */
  visit(page) { this.start(); this.page = page; this.me = page.type === 'move' ? this.graph.moves[page.id].by : owner(page.key); this.trail = []; this.from = 'library'; this.q = ''; this.edit = null; this.ready(); }
  close() { this.stop(); this.edit = null; this.app.stage.grab = null; if (this.dressed) { this.dressed = false; this.app.stage.setMarks([]); } }
  /** You always wear white, whichever side of the position you take. */
  dress() {
    const you = { kit: GI_KITS.white, belt: '#6f3f9c', BodyType: GiBody }, them = { kit: GI_KITS.blue, belt: '#181512', BodyType: GiBody, girth: 1.04 };
    this.app.stage.setCast(this.me === 'G' ? [them, you] : [you, them]); this.dressed = true; document.body.style.setProperty('--me', '#e2703a'); document.body.style.setProperty('--them', '#2d5f9e');
  }

  go(page, me = this.me) { this.trail.push([this.page, this.me]); if (this.trail.length > 60) this.trail.shift(); this.me = me; this.enter(page); }
  back() { const x = this.trail.pop(); if (!x && this.from) { this.app.library(); return; } if (x) { this.me = x[1]; this.enter({ ...x[0], keep: true }); } }
  enter(page) {
    this.stop(); this.page = page; this.q = ''; this.edit = null; const was = this.dressedAs;
    if (page.type === 'position' && !page.keep) this.me = owner(page.key); this.dressedAs = this.me; if (was !== this.me) this.dress(); this.load(); this.render();
  }
  owner(key) { return owner(key); }
  move() { return this.graph.moves[this.page.id]; }
  load(keep = false) {
    const { stage } = this.app, p = this.page; this.stop(); this.clip = null; this.at = -1;
    if (p.type === 'move') { const f = this.graph.film(p.id); this.clip = { ...f, last: f.frames.length - 1, t: 0 }; this.cloth(); stage.setPose(f.frames[0]); }
    else { this.pos = this.graph.position(p.key || 'dlr'); this.cloth(); stage.setPose(this.pos.frame); }
    if (!keep) stage.look('side'); this.mark(); if (this.clip && !keep) { this.playing = true; this.run(); }
  }
  /** Which grips are closed right now, and how the loose lapel runs. */
  cloth() {
    const c = this.clip; let list = this.pos?.grips || [], wrap = this.pos?.wrap || null;
    if (c) { const t = c.t / c.last, from = this.graph.position(this.move().from); list = t >= 0.93 ? c.after : t <= 0.07 ? from.grips : c.t < c.letGo ? c.keep : []; wrap = c.wrapA && c.wrapB ? (t < 0.5 ? c.wrapA : c.wrapB) : t < 0.2 ? c.wrapA : t > 0.9 ? c.wrapB : null; if (wrap && t > 0.07 && t < 0.93) list = [...new Set([...list, ...(wrap === c.wrapA ? from.grips : c.after).filter(g => /tail/.test(g))])]; }
    this.live = list.map(readGrip); for (const f of this.app.stage.fighters) { f.body.grips = this.live; f.body.wrap = wrap; }
  }
  /** Rows of { who, text, why, p, j }: hands first, then feet. */
  rows() {
    const me = WHO[this.me], P = this.page.type === 'move' ? null : this.pos, out = [], feet = P ? (P.feet || []).map(readGrip) : [];
    this.live.forEach((g, i) => out.push({ mine: g.p === me, p: g.p, j: J[g.hand + 'Hand'], text: sayGrip(g, me), why: P?.why[i] }));
    feet.forEach((g, i) => out.push({ mine: g.p === me, p: g.p, j: J[g.hand + 'Toe'], text: `${g.p === me ? 'Your' : 'Their'} ${g.hand === 'L' ? 'left' : 'right'} foot on ${g.p === me ? 'their' : 'your'} ${SITES[g.site].label}`, why: P.why[this.live.length + i] }));
    let a = 0, b = 0; for (const r of out) r.label = r.mine ? String(++a) : 'ABCDEF'[b++]; return out;
  }
  mark() {
    const { stage } = this.app; if (this.edit) { stage.setMarks([0, 1].flatMap(p => HANDLES.map(h => ({ p, j: J[h], label: '•', tint: p === WHO[this.me] ? 'me' : 'them' })))); return; }
    this.held = this.rows(); stage.setMarks(this.labels ? this.held.map(r => ({ p: r.p, j: r.j, label: r.label, tint: r.mine ? 'me' : 'them' })) : []);
  }

  /* ---------- player ---------- */
  toggle() { if (this.playing) this.pause(); else { if (this.clip.t >= this.clip.last) this.show(0); this.playing = true; this.run(); this.card(); } }
  stop() { this.playing = false; cancelAnimationFrame(this.raf); }
  pause() { if (!this.playing) return; this.stop(); this.card(); }
  seek(t) { this.pause(); this.show(t); }
  run() {
    let last = performance.now(), rest = 0; cancelAnimationFrame(this.raf);
    const tick = now => { if (!this.playing || !this.clip) return; const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; if (this.clip.t >= this.clip.last) { rest += dt; if (rest > 1.8) { rest = 0; this.show(0); } } else this.show(Math.min(this.clip.last, this.clip.t + dt * Math.max(RATE, this.clip.last / LONGEST) * this.speed)); this.raf = requestAnimationFrame(tick); };
    this.raf = requestAnimationFrame(tick);
  }
  show(t) {
    const c = this.clip; c.t = t; this.app.stage.scrub(c.frames, t / c.last); const was = this.live.map(g => g.text).join(); this.cloth(); if (was !== this.live.map(g => g.text).join()) this.mark();
    const bar = $('#giscrub', this.root); if (bar) bar.value = t; const n = this.move().steps.length, at = Math.min(n - 1, Math.floor(t / c.last * n + 1e-6)); if (at !== this.at) { this.at = at; this.caption(); }
  }
  caption() { const el = $('.caption', this.root); if (!el || !this.clip) return; const s = this.move().steps, i = Math.max(0, this.at); el.innerHTML = `<b>${i + 1} of ${s.length}</b> ${esc(s[i])}`; this.root.querySelectorAll('.steps button').forEach((b, k) => b.toggleAttribute('aria-current', k === i)); }

  /* ---------- correcting a pose by hand ---------- */
  startEdit() { this.edit = { frame: Float32Array.from(this.pos.frame), past: [], hold: true }; this.mark(); this.render(true); }
  facts() { const p = this.pos.facts || POSITIONS[this.page.key]; return this.edit.hold ? { grips: p.grips, feet: p.feet } : {}; }
  relax(put) { const e = this.edit; e.frame = solve(e.frame, { ...this.facts(), put }, { steps: 70, hold: 0.1 }); }
  showEdit() { this.app.stage.frame.set(this.edit.frame); this.card(); }
  /** The stage asks before turning the camera: was a handle under the pointer? */
  grab(e) {
    const ed = this.edit; if (!ed) return false; const { camera, root, frame, canvas } = this.app.stage, box = canvas.getBoundingClientRect(), v = new THREE.Vector3(); let best = null, near = 24 ** 2;
    const at = (p, j) => v.set(frame[(p * PLAYER) + j * 3], frame[p * PLAYER + j * 3 + 1], frame[p * PLAYER + j * 3 + 2]).add(root.position);
    for (const p of [0, 1]) for (const h of HANDLES) { const d = at(p, J[h]).project(camera), dx = (d.x + 1) / 2 * box.width - e.clientX, dy = (1 - d.y) / 2 * box.height - e.clientY, q = dx * dx + dy * dy; if (q < near || (best && q < 14 ** 2 && d.z < best.z)) { near = Math.min(near, q); best = { p, h, z: d.z }; } }
    if (!best) return false; ed.past.push(Float32Array.from(ed.frame)); if (ed.past.length > 40) ed.past.shift();
    const name = 'TG'[best.p] + '.' + best.h; let last = e, busy = false;
    const step = () => { busy = false; if (this.edit !== ed) return; const to = new THREE.Vector3(last.clientX / box.width * 2 - 1, 1 - last.clientY / box.height * 2, at(best.p, J[best.h]).project(camera).z).unproject(camera).sub(root.position); this.relax([[name, [to.x, Math.max(0.02, to.y), to.z], 0.5]]); this.app.stage.frame.set(ed.frame); };
    const move = m => { last = m; if (!busy) { busy = true; requestAnimationFrame(step); } }, up = () => { canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); this.card(); };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); return true;
  }
  health(f) { const t = inspect(f, { grips: this.pos.grips, feet: this.pos.feet }), g = t.worst && readGrip(t.worst), out = []; if (t.grip > 25) out.push(`${sayGrip(g, WHO[this.me]).replace(/ holds /, ' is ' + Math.round(t.grip / 10) + ' cm away from ')}`); if (t.bump > 45) out.push(`bodies overlap by ${Math.round(t.bump / 10)} cm`); return out; }
  async exportAll() {
    const text = JSON.stringify({ made: new Date().toISOString().slice(0, 10), review: this.mine.review, notes: this.mine.notes, poses: this.graph.corrections }), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = 'gi-review.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  /* ---------- drawing ---------- */
  render(stay = false) {
    const top = stay ? $('.moves', this.root)?.scrollTop : 0;
    this.root.innerHTML = `<div class="top"><div class="tools"><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div></div><section class="card player"></section>
      <section class="sheet moves"><form><label for="gilook">Gi mode</label><input id="gilook" type="search" autocomplete="off" placeholder="A guard, grip or move" value="${esc(this.q)}"></form>
      ${this.page.type !== 'home' ? `<nav>${this.trail.length || this.from ? `<button data-act="back">${this.trail.length ? 'Back' : 'Back to the library'}</button>` : ''}<button data-act="home">All positions</button></nav>` : ''}<div class="body"></div></section>`;
    this.card(); this.body(); if (stay) $('.moves', this.root).scrollTop = top; this.layout();
  }
  layout() { if (this.root.hidden) return; const m = $('.moves', this.root), c = $('.card', this.root); if (!m) return; this.app.stage.setInsets(wide() ? { right: taken(m), top: 20, bottom: c.offsetHeight } : { top: 8, bottom: innerHeight - c.getBoundingClientRect().top }); }
  card() {
    const el = $('.card', this.root), c = this.clip, press = on => `aria-pressed="${on}"`; if (!el) return;
    if (this.edit) {
      const bad = this.health(this.edit.frame);
      el.innerHTML = `<h2>Correct this pose</h2><p>Drag a dot to move that joint. Drag anywhere else to turn the view. Bones keep their length.</p>${bad.length ? `<p class="warn"><b>Check:</b> ${esc(bad.join(', '))}.</p>` : ''}
        <div class="row"><button data-act="hold" ${press(this.edit.hold)}>Keep grips closed</button><button data-act="undo" ${this.edit.past.length ? '' : 'disabled'}>Undo</button></div><div class="row"><button class="go" data-act="save">Save my version</button><button data-act="cancel">Cancel</button></div><div class="row looks"><span>${this.looks()}</span></div>`;
      this.layout(); return;
    }
    el.innerHTML = `<h2>${esc(c ? this.move().name : this.pos.name)}</h2>${c ? `<p class="caption"></p><input id="giscrub" type="range" min="0" max="${c.last}" step="0.01" value="${c.t}" aria-label="Position in the move">
      <div class="row"><button data-act="step" data-v="-1" aria-label="Previous step">Prev</button><button class="go" data-act="play">${this.playing ? 'Pause' : 'Play'}</button><button data-act="step" data-v="1" aria-label="Next step">Next</button><span>${SPEEDS.map(([v, l]) => `<button data-act="speed" data-v="${v}" ${press(this.speed === v)}>${l}</button>`).join('')}</span></div>` : ''}
      <div class="row looks"><span>${this.looks()}</span><button data-act="labels" ${press(this.labels)}>Grip labels</button></div>`;
    this.caption(); this.layout();
  }
  looks() { return [['side', 'Side'], ['front', 'Front'], ['top', 'Above']].map(([v, l]) => `<button data-act="view" data-v="${v}">${l}</button>`).join(''); }
  body() { const el = $('.body', this.root); if (el) el.innerHTML = this.q.trim() ? this.results() : this[this.page.type + 'Page'](); }

  spot(k) { const p = POSITIONS[k], r = this.mine.review[k]; return `<button class="option" data-act="position" data-v="${k}"><span class="name"><b>${esc(p.name)}</b><small>${SURE[p.sure][0]}</small></span><span class="odds"><small>${{ ok: 'Looks right', bad: 'Needs work', fixed: 'Your version' }[r] || ''}</small></span></button>`; }
  way(m, note) { return `<button class="option k-${m.by === 'G' ? 'guard' : 'pass'}" data-act="move" data-v="${m.id}"><span class="name"><b>${esc(m.name)}</b><small>${esc(note || 'to ' + POSITIONS[m.to].name)}</small></span></button>`; }
  results() {
    const words = this.q.toLowerCase().split(/\s+/).filter(Boolean), has = s => words.every(w => s.toLowerCase().includes(w)), pos = this.graph.keys.filter(k => has(POSITIONS[k].name + ' ' + POSITIONS[k].group + ' ' + POSITIONS[k].grips.map(g => sayGrip(readGrip(g), 1)).join(' '))), mv = this.graph.moves.filter(m => has(m.name + ' ' + m.steps.join(' ')));
    return pos.length || mv.length ? `${pos.length ? `<h3>Positions</h3><div class="list">${pos.map(k => this.spot(k)).join('')}</div>` : ''}${mv.length ? `<h3>Moves</h3><div class="list">${mv.map(m => this.way(m, `${POSITIONS[m.from].name} to ${POSITIONS[m.to].name}`)).join('')}</div>` : ''}` : '<p class="note">Nothing matches that. Try “lasso”, “collar” or “worm”.</p>';
  }
  homePage() {
    const seen = Object.keys(this.mine.review).length;
    return `<p>A separate graph for the gi: ${this.graph.keys.length} positions and ${this.graph.moves.length} moves, with every grip named. You wear white.</p><button class="go wide" data-act="fight">Fight in the gi</button>
      ${GROUPS.map(g => `<h3>${g}</h3><div class="list">${this.graph.keys.filter(k => POSITIONS[k].group === g).map(k => this.spot(k)).join('')}</div>`).join('')}
      <h3>Your review</h3><p>${seen} of ${this.graph.keys.length} positions reviewed. Open a position to mark it, correct it, or add a note.</p><button class="wide" data-act="export" ${seen || Object.keys(this.mine.notes).length ? '' : 'disabled'}>Download my review</button>
      <details><summary>Sources for the grips</summary><ul class="tips">${SOURCES.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></details>
      <p class="note">Poses and notes were made by Claude for this app, starting from GrappleMap poses. No coach has checked them yet.</p>`;
  }
  gripRows(rows) { return `<ul class="gigrips">${rows.map(r => `<li><i class="${r.mine ? 'me' : 'them'}">${r.label}</i><span><b>${esc(r.text)}</b>${r.why ? `<small>${esc(r.why)}</small>` : ''}</span></li>`).join('')}</ul>`; }
  positionPage() {
    const k = this.page.key, p = this.pos, own = owner(k), mine = this.me === own, ways = this.graph.from(k), my = ways.filter(m => m.by === this.me), their = ways.filter(m => m.by !== this.me), r = this.mine.review[k], ul = (h, a, c) => `<h4>${h}</h4><ul class="tips ${c}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `<h2>${esc(p.name)}</h2><nav>${[[own, 'You hold it'], [other(own), 'You face it']].map(([v, l]) => `<button data-act="seat" data-v="${v}" aria-pressed="${this.me === v}">${l}</button>`).join('')}</nav>
      <p class="sure s${p.sure}"><b>${SURE[p.sure][0]}.</b> ${SURE[p.sure][1]}</p>${mine ? '' : '<p class="note">The notes below speak to the person holding the position. Read them as what to take away.</p>'}
      <h3>Grips</h3>${this.gripRows(this.held?.length ? this.held : this.rows())}${p.extra ? `<p>${esc(p.extra)}</p>` : ''}
      <p><b>When to use it.</b> ${esc(p.when)}</p>${ul('Common mistakes', p.fix, 'no')}<p><b>Tip.</b> ${esc(p.tip)}</p>${p.safe ? `<p class="safe"><b>Safety.</b> ${esc(p.safe)}</p>` : ''}
      ${my.length ? `<h3>Your moves</h3><div class="list">${my.map(m => this.way(m)).join('')}</div>` : ''}${their.length ? `<h3>What they will try</h3><div class="list">${their.map(m => this.way(m)).join('')}</div>` : ''}${!ways.length ? '<p class="note">This is a finish. There is nowhere further to go.</p>' : ''}
      ${this.graph.into(k).length ? `<h3>Ways to get here</h3><div class="list">${this.graph.into(k).map(m => this.way(m, 'from ' + POSITIONS[m.from].name)).join('')}</div>` : ''}
      <h3>Is this pose right?</h3><nav><button data-act="judge" data-v="ok" aria-pressed="${r === 'ok'}">Looks right</button><button data-act="judge" data-v="bad" aria-pressed="${r === 'bad'}">Needs work</button></nav><button class="wide" data-act="edit">Correct this pose</button>${p.corrected ? '<button class="quiet" data-act="original">Go back to the original pose</button>' : ''}
      <label for="ginote"><b>Notes</b></label><textarea id="ginote" rows="3" placeholder="What is wrong, what your coach said">${esc(this.mine.notes[k] || '')}</textarea>`;
  }
  movePage() {
    const m = this.move(), c = this.clip, me = WHO[this.me], say = a => a.map(g => sayGrip(readGrip(g), me)), block = (h, a, cls) => (a.length ? `<h4>${h}</h4><ul class="tips ${cls}">${say(a).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''), n = m.steps.length;
    return `<h2>${esc(m.name)}</h2><p>${m.by === this.me ? 'Your move' : 'Their move'}, from <button class="quiet" data-act="position" data-v="${m.from}">${esc(POSITIONS[m.from].name)}</button> to <button class="quiet" data-act="position" data-v="${m.to}">${esc(POSITIONS[m.to].name)}</button>.</p>
      <h3>Steps</h3>${m.by === this.me ? '' : '<p class="note">Written for the person doing it.</p>'}<ol class="steps">${m.steps.map((s, i) => `<li><button data-act="seek" data-v="${i / n * c.last}">${esc(s)}</button></li>`).join('')}</ol>
      <h3>What happens to the grips</h3>${block('Never let go', c.keep, 'yes')}${block('Released', c.lost, 'no')}${block('New at the end', c.made, '')}
      <h3>How it is stopped</h3><p>${esc(m.counter)}</p><button class="go wide" data-act="arrive">Continue from where this ends</button>
      <p class="note">The movement between the two poses is calculated. Trust the start, the end and the steps more than the frames in between.</p>`;
  }
}
