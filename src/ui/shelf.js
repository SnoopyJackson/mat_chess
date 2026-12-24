// The library: every position, technique and idea as a card with a small picture. A card opens its
// page in Learn or Gi, and Back from there returns to the same place on the shelf.
import { identity, perform } from '../data/grapplemap.js';
import { GiBody } from '../gi/kimono.js';
import { GI_KITS } from '../gi/kits.js';
import { swapText } from '../gi/graph.js';
import { POSITIONS } from '../gi/positions.js';
import { swapped } from '../gi/pose.js';
import { readGrip } from '../gi/sites.js';
import { wrapOf } from '../gi/wrap.js';
import { KINDS, pick, shelf } from '../learn/shelf.js';
import { $, esc, onAct } from './dom.js';

const WEAR = { all: 'Gi and no-gi', nogi: 'No-gi', gi: 'Gi' }, MID = 0.55; // how far into a movement its picture is taken
const ONE = { position: 'Position', technique: 'Technique', concept: 'Concept' };

export class Shelf {
  constructor(root, app) {
    this.root = root; this.app = app; this.f = { q: '', kind: 'all', wear: 'all', group: '' }; this.top = 0;
    const set = k => v => { this.f[k] = v; if (k !== 'group') this.f.group = ''; this.bar(); this.fill(); $('.shelf', root).scrollTop = 0; $(`[data-act="${k}"][data-v="${v}"]`, root)?.focus({ preventScroll: true }); };
    onAct(root, { menu: () => { this.keep(); app.menu(); }, kind: set('kind'), wear: set('wear'), group: v => set('group')(this.f.group === v ? '' : v), card: v => this.open(v), clear: () => { this.f = { q: '', kind: 'all', wear: 'all', group: '' }; $('#find', root).value = ''; this.bar(); this.fill(); } });
    root.addEventListener('input', e => { if (e.target.id === 'find') { this.f.q = e.target.value; this.bar(); this.fill(); } });
    root.addEventListener('submit', e => { e.preventDefault(); $('#find', root).blur(); }); // puts a phone's keyboard away
  }
  ready() { if (!this.cards) { const { learn, gi } = this.app.screens; this.cards = shelf(learn.ready(), gi.arena(), t => learn.example(t)); this.byId = new Map(this.cards.map(c => [c.id, c])); } return this.cards; }
  card = id => { this.ready(); return this.byId.get(id); };
  open(id) { const c = this.card(id); if (!c) return; this.keep(); this.last = id; this.app.study(c.page); }

  /** Remember the place on the shelf. */
  keep() { if (this.album) this.top = $('.shelf', this.root).scrollTop; }
  enter() {
    const { stage } = this.app; this.ready(); stage.setVenue('dawn'); this.album = stage.openAlbum();
    if (!$('.shelf', this.root)) this.render(); else this.look();
    const el = $('.shelf', this.root); el.scrollTop = this.top; if (this.last) $(`[data-act="card"][data-v="${this.last}"]`, this.root)?.focus({ preventScroll: true });
  }
  close() { if (!this.album) return; this.eye?.disconnect(); this.eye = this.album = null; this.app.stage.closeAlbum(); }

  render() {
    this.root.innerHTML = `<div class="shelf"><header><div class="shelf-top"><h1>Library</h1><div class="tools"><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div></div>
      <p>Look around, or search. Every card opens in 3D.</p></header>
      <div class="shelf-bar"><form><input id="find" type="search" autocomplete="off" aria-label="Search the library" placeholder="Search positions, techniques, ideas" value="${esc(this.f.q)}"></form><nav class="kinds" aria-label="Kind"></nav></div><div class="chips"></div><p class="note count" role="status"></p><div class="shelves"></div></div>`;
    this.bar(); this.fill();
  }
  bar() {
    const { kind, wear, group, q } = this.f, found = pick(this.cards, { q, wear }), n = k => (k === 'all' ? found.length : found.filter(c => c.kind === k).length), chip = (act, v, label, on, count) => `<button data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}${count == null ? '' : ` <small>${count}</small>`}</button>`;
    const groups = kind === 'all' ? [] : [...new Set(pick(this.cards, { kind, wear }).map(c => c.group))];
    $('.kinds', this.root).innerHTML = chip('kind', 'all', 'All', kind === 'all', n('all')) + Object.entries(KINDS).map(([k, l]) => chip('kind', k, l, kind === k, n(k))).join('');
    $('.chips', this.root).innerHTML = `<nav aria-label="Gi or no-gi">${Object.entries(WEAR).map(([k, l]) => chip('wear', k, l, wear === k)).join('')}</nav>${groups.length > 1 ? `<nav aria-label="Group" class="groups">${groups.map(g => chip('group', g, g, group === g)).join('')}</nav>` : ''}`;
  }
  fill() {
    const list = pick(this.cards, this.f), el = $('.shelves', this.root), grid = a => `<div class="cards">${a.map(c => this.tile(c)).join('')}</div>`;
    $('.count', this.root).textContent = this.f.q.trim() ? `${list.length} found` : '';
    if (!list.length) el.innerHTML = '<p class="note">Nothing matches that. Try a shorter or more common name.</p><button data-act="clear">Show everything</button>';
    else if (this.f.q.trim()) el.innerHTML = grid(list);
    else { const parts = new Map(); for (const c of list) { const k = c.kind + '|' + c.group; if (!parts.has(k)) parts.set(k, []); parts.get(k).push(c); } let was = ''; el.innerHTML = [...parts.values()].map(a => { const head = this.f.kind === 'all' && a[0].kind !== was ? `<h2>${KINDS[was = a[0].kind]}</h2>` : ''; return `${head}<h3>${a[0].group}</h3>${grid(a)}`; }).join(''); }
    this.look();
  }
  tile(c) { return `<button class="tile3d" data-act="card" data-v="${c.id}"><span class="pic"><img alt="" width="384" height="288" hidden></span><span class="tag">${this.f.kind === 'all' && !this.f.q.trim() || c.kind === 'concept' ? ONE[c.kind] : esc(c.group)}${c.wear === 'gi' ? '<em>Gi</em>' : ''}</span><b>${esc(c.name)}</b><small>${esc(c.line)}</small></button>`; }

  /* ---------- pictures ---------- */
  /** Ask for the pictures of the cards on screen, and just below it. */
  look() {
    this.eye?.disconnect(); if (!this.album) return; const album = this.album; album.jobs = [];
    this.eye = new IntersectionObserver(all => { for (const e of all) { const c = this.byId.get(e.target.dataset.v), key = this.keyOf(c); if (e.isIntersecting) album.want({ key, ...this.job(c), done: url => { const img = $('img', e.target); img.src = url; img.hidden = false; this.eye?.unobserve(e.target); } }); else album.drop(key); } }, { root: $('.shelf', this.root), rootMargin: '250px 0px' });
    for (const b of this.root.querySelectorAll('.tile3d')) if ($('img', b).hidden || !$('img', b).src || this.dressed !== this.outfit()) this.eye.observe(b);
    this.dressed = this.outfit();
  }
  outfit() { const c = this.app.career, d = c.data; return [d.kit, d.body, d.wt, c.belt].join(); }
  keyOf(c) { return c.id + (c.wear === 'gi' ? '|' + (this.app.screens.gi.graph.version) : '|' + this.outfit()); }
  job(c) {
    const s = c.show; if (c.wear === 'gi') { const move = s.film != null && this.app.screens.gi.graph.moves[s.film], me = move ? move.by : c.page.key && this.app.screens.gi.owner(c.page.key); return { cast: 'gi' + me, people: () => { const you = { kit: GI_KITS.white, belt: '#6f3f9c', BodyType: GiBody }, them = { kit: GI_KITS.blue, belt: '#181512', BodyType: GiBody, girth: 1.04 }; return me === 'G' ? [them, you] : [you, them]; }, make: () => (move ? this.film(move, s.end) : this.hold(s.key)) }; }
    const role = s.move ? s.move.role : s.role;
    return { cast: 'nogi' + role, people: () => { const p = this.app.pair(); return role ? p.reverse() : p; }, make: () => { if (!s.move) return { frame: s.node.frame }; const f = perform(this.app.graph, s.move, identity()).frames, end = s.move.kind === 'attack' || this.app.graph.nodes[s.move.to].subs.length > 0; return { frame: f[end ? f.length - 1 : Math.round((f.length - 1) * MID)] }; } };
  }
  /** A gi position. The saved films already contain most of them, which is much quicker than solving the pose again. */
  hold(key) {
    const g = this.app.screens.gi.graph; if (g.loading) return null; const p = POSITIONS[key]; let frame = g.solved[key]?.frame;
    if (!frame) { const out = g.moves.find(m => m.from === key && g.stored(m.id)), into = !out && g.moves.find(m => m.to === key && g.stored(m.id)); if (out) frame = g.stored(out.id).frames()[0]; else if (into) { frame = g.stored(into.id).frames().pop(); if (into.flip) frame = swapped(frame); } else frame = g.position(key).frame; }
    return { frame, grips: p.grips.map(readGrip), wrap: wrapOf(p.wrap, p.grips) };
  }
  film(m, end) {
    const g = this.app.screens.gi.graph; if (g.loading) return null; const s = g.stored(m.id), { frames, letGo } = s ? { frames: s.frames(), letGo: s.letGo } : g.film(m.id), i = end ? frames.length - 1 : Math.round((frames.length - 1) * MID), { keep } = this.kept(m, s);
    return end ? { ...this.hold(m.to), frame: frames[i], ...(m.flip ? { grips: POSITIONS[m.to].grips.map(t => readGrip(swapText(t))) } : {}) } : { frame: frames[i], grips: i < letGo ? keep.map(readGrip) : [] };
  }
  kept(m, s) { if (m.clip) return { keep: m.clip.hold }; if (s?.free) return { keep: [] }; const after = POSITIONS[m.to].grips.map(t => (m.flip ? swapText(t) : t)); return { keep: POSITIONS[m.from].grips.filter(t => after.includes(t) && !/tail/.test(t)) }; }
}
