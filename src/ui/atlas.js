// Every GrappleMap position and transition, free to wander. Also hosts route puzzles.
import { filmed, prepareFilms } from '../data/films.js';
import { identity, perform } from '../data/grapplemap.js';
import { FAMILY, KIND } from '../data/semantics.js';
import { exits, findNode, makeRoute, OPENING, shortest } from '../game/training.js';
import { StarMap } from './starmap.js';
import { $, esc, onAct, taken, wide } from './dom.js';

const SHOW = 60;

export class Atlas {
  constructor(root, app) {
    this.root = root; this.app = app; this.q = ''; this.family = ''; this.view = 'moves'; this.at = identity(); this.node = null; this.trail = [];
    onAct(root, {
      go: v => this.travel(+v), jump: v => { this.view = 'moves'; this.open(+v); }, view: v => { this.view = v; this.render(); }, menu: () => app.menu(), back: () => this.back(),
      again: () => this.puzzle(), replay: () => this.puzzle(this.route), quit: () => { this.route = null; this.render(); },
    });
    root.addEventListener('input', e => { if (e.target.id === 'find') this.q = e.target.value; if (e.target.id === 'fam') this.family = e.target.value; this.renderResults(); });
    const hover = e => { const b = e.target.closest?.('[data-act=go]'); if (e.pointerType === 'touch' || this.moving) return; const m = b && this.links[+b.dataset.v], show = () => app.stage.preview(perform(app.graph, m, this.at).frames); this.over = m; if (!m) app.stage.clearPreview(); else if (filmed(m)) show(); else { app.stage.clearPreview(); prepareFilms([m, ...this.links], () => { if (this.over === m && !this.moving && app.screen === 'atlas' && filmed(m)) { this.over = null; show(); } }); } };
    root.addEventListener('pointerover', hover); root.addEventListener('focusin', hover);
    root.addEventListener('pointerleave', () => app.stage.clearPreview());
  }
  open(id = null) {
    const { graph, stage, career } = this.app; if (id === null) id = this.node?.id ?? findNode(graph, OPENING).id;
    this.node = graph.nodes[id]; this.at = identity(); this.trail = []; career.data.seen[id] = 1; stage.idle = true; stage.setPose(this.node.frame); this.render();
  }
  puzzle(route = null) {
    this.route = route || makeRoute(this.app.graph, this.app.career.data.puzzles); this.steps = 0; this.done = null; this.view = 'moves'; this.open(this.route.start);
  }
  async travel(i, m = this.links[i]) {
    if (this.moving || !m || this.done) return;
    const { graph, stage, career } = this.app, path = perform(graph, m, this.at);
    this.trail.push({ node: this.node, at: this.at }); this.node = graph.nodes[path.to]; this.at = path.at; career.data.seen[path.to] = 1; this.moving = true; this.render();
    await stage.play(path.frames); this.moving = false;
    if (this.route) {
      this.steps++;
      if (this.node.id === this.route.goal) { this.done = 'won'; career.data.puzzles++; career.gain(30 + 6 * this.route.best); }
      else if (this.steps >= this.route.limit) this.done = 'lost';
    }
    career.save(); if (this.app.screen === 'atlas') this.render();
  }
  back() { const t = this.trail.pop(); if (!t || this.moving) return; this.node = t.node; this.at = t.at; this.app.stage.setPose(this.app.graphFrame(t.node, t.at)); if (this.route && !this.done) this.steps++; if (this.route && this.steps >= this.route.limit) this.done = 'lost'; this.render(); }

  render() {
    this.map?.stop(); this.map = null;
    const { graph, career } = this.app, n = this.node, r = this.route, goal = r && graph.nodes[r.goal]; this.links = exits(n);
    const left = r && !this.done ? shortest(graph, n.id).get(r.goal) : 0;
    this.root.innerHTML = `<div class="top"><div class="tools"><button data-sound aria-label="Music and sound">Music</button><button data-act="menu">Menu</button></div></div>
      <section class="card"><h2>${esc(n.name)}</h2><p class="where">${FAMILY[n.family].name}${(t => (t.length ? ': ' + esc(t.join(', ')) : ''))(n.tags.map(t => t.replace(/_/g, ' ')).filter(t => t !== FAMILY[n.family].name.toLowerCase()))}</p>
        ${r ? `<p class="goal"><b>Reach ${esc(goal.name)}</b> ${this.done === 'won' ? `Solved in ${this.steps}. The shortest route is ${r.best}.` : this.done ? `Out of moves. It can be done in ${r.best}.` : `${r.limit - this.steps} moves left. ${left === undefined ? 'You cannot get there from here: step back.' : left <= r.limit - this.steps ? 'It is still possible.' : 'Too far now.'}`}</p>` : ''}</section>
      <section class="sheet moves"><nav>${r ? '' : [['moves', 'Moves'], ['find', 'Find'], ['map', 'Map']].map(([k, l]) => `<button data-act="view" data-v="${k}" aria-pressed="${this.view === k}">${l}</button>`).join('')}${this.trail.length ? '<button data-act="back">Step back</button>' : ''}${r ? '<button data-act="quit">Leave puzzle</button>' : ''}</nav>
      ${this.done ? `<div class="result"><button class="go wide" data-act="again">New puzzle</button><button class="wide" data-act="replay">Try this one again</button></div>` : this.view === 'find' && !r ? `<form onsubmit="return false"><label for="find">Find a position</label><input id="find" autocomplete="off" placeholder="Name or tag, like kimura" value="${esc(this.q)}"><label for="fam">Family</label><select id="fam"><option value="">All families</option>${Object.entries(FAMILY).map(([k, f]) => `<option value="${k}" ${this.family === k ? 'selected' : ''}>${f.name}</option>`).join('')}</select></form><div class="list" id="found"></div>`
        : this.view === 'map' && !r ? `<p class="note">Each dot is a position. Filled ones you have reached: ${Object.keys(career.data.seen).length} of ${graph.nodes.length}. Click one to go there.</p><canvas id="stars" aria-label="Map of all positions"></canvas><p class="note" id="star-name">&nbsp;</p>`
        : `<div class="list">${this.links.length ? this.links.map((m, i) => `<button class="option k-${m.kind}" data-act="go" data-v="${i}" ${this.moving ? 'disabled' : ''}><span class="name"><b>${esc(m.name)}</b><small>to ${esc(graph.nodes[m.to].name)}</small></span><span class="odds"><small>${m.role ? 'Bottom' : 'Top'}<br>${KIND[m.kind].name}</small></span></button>`).join('') : '<p class="note">GrappleMap has nothing leading on from here. Step back or find another position.</p>'}</div>`}</section>`;
    this.renderResults(); if (this.view === 'map' && !r) this.map = new StarMap($('#stars'), graph, { seen: career.data.seen, here: n.id, onPick: id => { this.view = 'moves'; this.open(id); }, onHover: x => { $('#star-name').textContent = x ? x.name : '\u00a0'; } });
    const m = $('.moves', this.root); this.app.stage.setInsets(wide() ? { right: taken(m), top: 50, bottom: 60 } : { top: 50, bottom: innerHeight - $('.card', this.root).getBoundingClientRect().top });
  }
  renderResults() {
    const el = $('#found'); if (!el) return;
    const words = this.q.toLowerCase().split(/\s+/).filter(Boolean), seen = this.app.career.data.seen;
    const hits = this.app.graph.nodes.filter(n => (!this.family || n.family === this.family) && words.every(w => (n.name + ' ' + n.title + ' ' + n.tags.join(' ').replace(/_/g, ' ')).toLowerCase().includes(w)));
    el.innerHTML = `<p class="note">${hits.length} position${hits.length === 1 ? '' : 's'}${hits.length > SHOW ? `, showing the first ${SHOW}` : ''}</p>` + hits.slice(0, SHOW).map(n => `<button class="option" data-act="jump" data-v="${n.id}"><span class="name"><b>${esc(n.name)}</b><small>${FAMILY[n.family].name}, ${exits(n).length} ways on${seen[n.id] ? ', reached' : ''}</small></span></button>`).join('');
  }
  close() { this.map?.stop(); this.map = null; }
}
