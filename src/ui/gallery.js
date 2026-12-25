// Pages of cards with small 3D pictures: the library and the courses. A picture is drawn when its card
// comes near the screen. A card can also play its movement on the spot.
import { identity, perform } from '../data/grapplemap.js';
import { swapText } from '../gi/graph.js';
import { POSITIONS } from '../gi/positions.js';
import { swapped } from '../gi/pose.js';
import { readGrip } from '../gi/sites.js';
import { wrapOf } from '../gi/wrap.js';
import { giPair } from './gi.js';
import { $ } from './dom.js';

const MID = 0.55; // how far into a movement its picture is taken

export class Gallery {
  constructor(root, app) { this.root = root; this.app = app; }
  /** The card behind a tile. */
  card(id) { return null; }
  hang() { this.album = this.app.stage.openAlbum(); }
  close() { if (!this.album) return; this.eye?.disconnect(); this.eye = this.album = null; this.app.stage.closeAlbum(); }
  /** Play a card's movement in `canvas`. `over`: called at the end of each round. False when the film is not there yet. */
  play(c, canvas, over) {
    const s = c.show, g = this.app.screens.gi.graph; let frames, grips = () => [], wrap = null; if (!this.album || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (s.move) frames = perform(this.app.graph, s.move, identity()).frames;
    else if (s.film != null) { const m = g.moves[s.film], film = !g.loading && g.stored(m.id); if (!film) return false; frames = film.frames(); const keep = this.kept(m, film).keep.map(readGrip); grips = i => (i < film.letGo ? keep : []); }
    else return false;
    const job = this.job(c); this.album.play({ cast: job.cast, people: job.people, frames, grips, wrap, canvas, over }); return true;
  }
  stop() { this.album?.play(null); }

  /* ---------- pictures ---------- */
  /** Ask for the pictures of the cards on screen, and just below it. */
  look() {
    this.eye?.disconnect(); if (!this.album) return; const album = this.album; album.jobs = [];
    this.eye = new IntersectionObserver(all => { for (const e of all) { const c = this.card(e.target.dataset.v); if (!c) continue; const key = this.keyOf(c); if (e.isIntersecting) album.want({ key, ...this.job(c), done: url => { const img = $('img', e.target); img.src = url; img.hidden = false; this.eye?.unobserve(e.target); } }); else album.drop(key); } }, { root: $('.shelf', this.root), rootMargin: '250px 0px' });
    for (const b of this.root.querySelectorAll('.tile3d')) if ($('img', b).hidden || !$('img', b).src || this.dressed !== this.outfit()) this.eye.observe(b);
    this.dressed = this.outfit();
  }
  outfit() { const c = this.app.career, d = c.data; return [d.kit, d.body, d.wt, c.belt].join(); }
  keyOf(c) { return c.id + (c.wear === 'gi' ? '|' + (this.app.screens.gi.graph.version) : '|' + this.outfit()); }
  job(c) {
    const s = c.show; if (c.wear === 'gi') { const move = s.film != null && this.app.screens.gi.graph.moves[s.film], me = move ? move.by : c.page.key && this.app.screens.gi.owner(c.page.key); return { cast: 'gi' + me, people: () => { const { you, them } = giPair(); return me === 'G' ? [them, you] : [you, them]; }, make: () => (move ? this.film(move, s.end) : this.hold(s.key)) }; }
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
