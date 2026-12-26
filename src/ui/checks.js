// The review room: every position and move with its state (not checked, needs work, checked), filters to find them,
// and a way to judge one after the other in the 3D player, where strip() adds the buttons.
import { SECTIONS } from '../learn/courses.js';
import { also } from '../data/aliases.js';
import { words } from '../game/language.js';
import { pick } from '../learn/shelf.js';
import { Gallery } from './gallery.js';
import { $, esc, onAct } from './dom.js';

const STATES = { all: 'All', open: 'Not checked', bad: 'Needs work', ok: 'Checked' }, WEAR = { all: 'Gi and no-gi', nogi: 'No-gi', gi: 'Gi' }, BY = { all: 'Everyone', you: 'By you', rec: 'Original recordings' }, PAGE = 48;
const NONE = { open: 'Nothing left to check here.', bad: 'Nothing here needs work.', ok: 'Nothing here is checked yet.', all: 'Nothing matches that.' };
const start = () => ({ q: '', state: 'open', wear: 'all', what: 'all', by: 'all' });

/** The cards that fit the filters. `state`: tells the state of a card. */
export function filter(cards, f, state) {
  const list = f.q.trim() ? pick(cards, { q: f.q }) : cards;
  return list.filter(c => (f.wear === 'all' || c.wear === f.wear) && (f.what === 'all' || c.what === f.what) && (f.state === 'all' || state(c) === f.state) && (f.state !== 'ok' || f.by === 'all' || (f.by === 'you') === c.mine()));
}

export class ReviewRoom extends Gallery {
  constructor(root, app) {
    super(root, app); this.f = start(); this.shown = PAGE; this.top = 0; this.run = null;
    const set = k => v => { this.f[k] = v; this.shown = PAGE; this.fill(); $('.shelf', root).scrollTop = 0; $(`[data-act="${k}"][data-v="${v}"]`, root)?.focus({ preventScroll: true }); };
    onAct(root, { menu: () => app.menu(), state: set('state'), wear: set('wear'), by: set('by'), what: v => set('what')(this.f.what === v ? 'all' : v), card: v => this.open(v), go: () => this.open(this.list()[0]?.id), more: () => { this.shown += PAGE; this.fill(); }, export: () => app.review.download(), clear: () => { this.f = { ...start(), state: 'all' }; $('#rfind', root).value = ''; this.fill(); } });
    root.addEventListener('input', e => { if (e.target.id === 'rfind') { this.f.q = e.target.value; this.shown = PAGE; this.fill(); } });
    root.addEventListener('submit', e => { e.preventDefault(); $('#rfind', root).blur(); });
    // In the player: arrows to go on or back, 1 and 2 to answer.
    addEventListener('keydown', e => { if (!this.now() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return; const v = { ArrowRight: 'next', ArrowLeft: 'prev', 1: 'ok', 2: 'bad' }[e.key]; if (v) { e.preventDefault(); this.do(v); } });
  }
  /** A card for everything there is to judge. What you judged elsewhere since the last visit joins the list. */
  ready() {
    this.byId ||= new Map(); const { review } = this.app; return this.cards = review.every().map(ref => { const id = ref.kind + ' ' + ref.key; if (!this.byId.has(id)) this.byId.set(id, this.make(id, ref)); return this.byId.get(id); });
  }
  make(id, ref) {
    const { screens, graph, review } = this.app, { page } = ref, gi = /^gi/.test(ref.kind), move = ref.kind === 'move' && screens.learn.lib.byId.get(page.id).move, kind = move ? move.kind : ref.kind === 'gimove' ? screens.courses.ready().kind[page.id] || 'control' : 'place', what = kind === 'standup' ? 'escape' : kind;
    return { id, ref, name: ref.name, line: ref.sub || '', wear: gi ? 'gi' : 'nogi', what, page, show: move ? { move } : ref.kind === 'node' ? { node: graph.nodes[page.id], role: 0 } : ref.kind === 'gimove' ? { film: page.id, end: kind === 'attack' } : { key: page.key }, mine: () => !!review.verdict(ref), names: words(ref.name), also: words(also(ref.name)), others: words(ref.sub || '') };
  }
  card(id) { return this.byId?.get(id); }
  keyOf(c) { return 'review ' + super.keyOf(c); }
  state = c => this.app.review.state(c.ref)[0];
  list() { return filter(this.cards, this.f, this.state); }
  enter() { this.ready(); this.app.stage.setVenue('dawn'); if (!this.album) this.hang(); this.render(); const el = $('.shelf', this.root); el.scrollTop = this.top; if (this.last) $(`[data-act="card"][data-v="${CSS.escape(this.last)}"]`, this.root)?.focus({ preventScroll: true }); }
  close() { if (this.album) this.top = $('.shelf', this.root)?.scrollTop || 0; super.close(); }
  snap() { return {}; }
  restore() { this.enter(); }

  render() {
    this.root.innerHTML = `<div class="shelf"><header><div class="shelf-top"><h1>Review</h1><div class="tools"><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div></div><p>Watch each move and say if it is right. The original recordings count as checked.</p></header>
      <div class="shelf-bar"><form><input id="rfind" type="search" autocomplete="off" aria-label="Search the moves" placeholder="Search positions and moves" value="${esc(this.f.q)}"></form><nav class="kinds states" aria-label="State"></nav></div><div class="chips"></div><div class="fill"></div></div>`; this.fill();
  }
  fill() {
    const { f } = this, all = this.cards, count = o => filter(all, { ...f, by: 'all', ...o }, this.state).length, chip = (act, v, label, on, n) => `<button data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}${n == null ? '' : ` <small>${n}</small>`}</button>`, list = this.list();
    $('.states', this.root).innerHTML = Object.entries(STATES).map(([k, l]) => chip('state', k, l, f.state === k, count({ state: k }))).join('');
    const kinds = [['place', 'Positions'], ...Object.entries(SECTIONS).map(([k, v]) => [k, v[0]])].map(([k, l]) => [k, l, count({ what: k })]).filter(([k, , n]) => n || f.what === k);
    $('.chips', this.root).innerHTML = `<nav aria-label="Gi or no-gi">${Object.entries(WEAR).map(([k, l]) => chip('wear', k, l, f.wear === k)).join('')}</nav>${f.state === 'ok' ? `<nav aria-label="Checked by">${Object.entries(BY).map(([k, l]) => chip('by', k, l, f.by === k)).join('')}</nav>` : ''}<nav aria-label="Kind" class="groups">${kinds.map(([k, l, n]) => chip('what', k, l, f.what === k, n)).join('')}</nav>`;
    const some = list.slice(0, this.shown), yours = this.app.review.marked().length;
    $('.fill', this.root).innerHTML = `<div class="acts">${list.length ? `<button class="go" data-act="go">Go through ${list.length === 1 ? 'it' : `these ${list.length}`}</button>` : ''}<button data-act="export" ${yours ? '' : 'disabled'}>Download my review${yours ? ` (${yours})` : ''}</button></div>
      ${list.length ? `<div class="cards">${some.map(c => this.tile(c)).join('')}</div>${list.length > some.length ? `<button class="all" data-act="more">Show more (${list.length - some.length} left)</button>` : ''}` : `<p class="note" role="status">${NONE[f.q.trim() ? 'all' : f.state]}</p><button data-act="clear">Show everything</button>`}`; this.look();
  }
  tile(c) { const [s, label] = this.app.review.state(c.ref); return `<button class="tile3d" data-act="card" data-v="${esc(c.id)}"><span class="pic"><img alt="" width="384" height="288" hidden></span><span class="tag">${c.what === 'place' ? 'Position' : SECTIONS[c.what][0]}${c.wear === 'gi' ? '<em>Gi</em>' : ''}</span><b>${esc(c.name)}</b><small>${esc(c.line)}</small><em class="ck ${s}">${label}</em></button>`; }

  /* ---------- one after the other, in the player ---------- */
  /** The list stays as it was when you opened it, so an answer does not make it jump. */
  open(id) { const list = this.list(), i = list.findIndex(c => c.id === id); if (i < 0) return; this.run = { list, i, label: STATES[this.f.state] }; this.last = id; this.app.go({ ...list[i].page, check: true }); }
  now() { return !!this.app.screens[this.app.screen]?.page?.check && this.run; }
  strip() {
    const { list, i, label } = this.run, { review } = this.app, { ref } = list[i], v = review.verdict(ref), [s, say, line] = review.state(ref), b = (k, l) => `<button data-act="ch" data-v="${k}" class="say ${k}" aria-pressed="${k === (v === 'fixed' ? 'ok' : v)}">${l}</button>`;
    return `<div class="strip"><nav><button data-act="ch" data-v="out">Back to the list</button></nav><p><b>${label}</b> <small>${i + 1} of ${list.length}</small></p><span class="meter" role="img" aria-label="${i + 1} of ${list.length}"><i style="width:${100 * (i + 1) / list.length}%"></i></span>
      <p class="status" role="status"><em class="ck ${s}">${say}</em> ${line}</p><nav class="on">${b('ok', 'Looks right')}${b('bad', 'Needs work')}</nav>${v === 'bad' ? '<p class="note">Write what is wrong in your notes below. It is saved with your review.</p>' : ''}
      <nav class="on"><button data-act="ch" data-v="prev" ${i ? '' : 'disabled'}>Previous</button><button class="go" data-act="ch" data-v="next">${i + 1 < list.length ? (v ? 'Next' : 'Skip') : 'Finish'}</button></nav></div>`;
  }
  /** "Looks right" goes straight on to the next one. "Needs work" stays, so that you can write down why. */
  do(v) {
    const r = this.now(), s = this.app.screens[this.app.screen]; if (!r) return; const { ref } = r.list[r.i];
    if (v === 'out') this.app.leave(); else if (v === 'next') this.step(1); else if (v === 'prev') this.step(-1);
    else { this.app.review.set(ref, v); const now = this.app.review.verdict(ref); if (now === 'ok') { this.step(1); return; } s.render(true); if (now === 'bad') $('#mynote, #ginote', s.root)?.focus(); }
  }
  step(by) {
    const r = this.run, c = r.list[r.i + by]; if (!c) { if (by > 0) this.app.leave(); return; } r.i += by; this.last = c.id;
    const { screen, ...page } = c.page; if (screen !== this.app.screen) this.app.show(screen); this.app.screens[screen].visit({ ...page, check: true }, 'other'); $('.strip .go', this.app.screens[screen].root)?.focus();
  }
}
