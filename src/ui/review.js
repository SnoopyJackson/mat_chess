// "Is this move right?" for every position and movement, with or without the gi. What comes from the original recordings
// counts as checked; everything made for this app is open until you have looked at it. Your answers stay in this browser.
import { POSITIONS } from '../gi/positions.js';
import { esc } from './dom.js';

const KINDS = { node: 'position', move: 'move', gi: 'position', gimove: 'move' };
export class Review {
  constructor(app) { this.app = app; }
  get graph() { return this.app.graph; }
  /* What can be judged: { kind, key, original, name, sub, page }. `key` stays the same between visits. */
  node(n) { return { kind: 'node', key: 'position:' + n.id, original: !n.own, name: n.name, note: 'position:' + n.old, page: { screen: 'learn', type: 'position', id: n.id } }; }
  move(m) { const { nodes, edges } = this.graph, from = nodes[m.from]; return { kind: 'move', key: 'move:' + m.id, original: !m.basic && !edges[m.edge].own, name: m.name, sub: `${from.name} to ${nodes[m.to].name}`, note: `move:${m.old}:${from.old}`, page: { screen: 'learn', type: 'move', id: `${m.id}/${m.role}` } }; }
  gi(key) { return { kind: 'gi', key, original: false, name: POSITIONS[key].name, note: key, page: { screen: 'gi', type: 'position', key } }; }
  gimove(m) { const key = `move:${m.name}|${m.from}|${m.to}|${m.by}`; return { kind: 'gimove', key, original: false, name: m.name, sub: `${POSITIONS[m.from].name} to ${POSITIONS[m.to].name}`, note: key, page: { screen: 'gi', type: 'move', id: m.id } }; }
  /** What a library card shows. Ideas have nothing to judge. */
  card(c) {
    if (c.kind === 'concept') return null; const { type, key, id } = c.page;
    if (c.wear === 'gi') return type === 'position' ? this.gi(key) : this.gimove(this.app.screens.gi.graph.moves[id]);
    return c.show.move ? this.move(c.show.move) : this.node(c.show.node);
  }

  store(ref) { return /^gi/.test(ref.kind) ? this.app.screens.gi : this.app.screens.learn; }
  verdict(ref) { return this.store(ref).mine.review[ref.key]; }
  set(ref, v) { const s = this.store(ref), all = s.mine.review; if (all[ref.key] === v) delete all[ref.key]; else all[ref.key] = v; s.store(); }
  state(ref) {
    const v = this.verdict(ref), what = KINDS[ref.kind];
    if (v === 'bad') return ['bad', 'Needs work', `You marked this ${what} as not right.`];
    if (v === 'ok') return ['ok', 'Checked', `You checked this ${what}.`];
    if (v === 'fixed') return ['ok', 'Checked', 'This is your corrected version.'];
    return ref.original ? ['ok', 'Checked', `This ${what} comes from the original recordings.`] : ['open', 'Not checked', `Nobody has confirmed this ${what} yet.`];
  }
  /** A small label for lists. Things not checked have none there: their own page says so. */
  tag(ref) { if (!ref) return ''; const [s, label] = this.state(ref); return s === 'open' ? '' : `<em class="ck ${s}">${label}</em>`; }
  status(ref) { const [s, label, line] = this.state(ref); return `<p class="status"><em class="ck ${s}">${label}</em> ${line}</p>`; }
  /** The question itself. `extra`: more buttons, such as correcting the pose. */
  ask(ref, extra = '') {
    const v = this.verdict(ref), b = (k, l) => `<button data-act="judge" data-v="${k}" aria-pressed="${v === k}">${l}</button>`;
    return `<section class="ask"><h3>Is this ${KINDS[ref.kind]} right?</h3>${this.status(ref)}<nav>${b('ok', 'Looks right')}${b('bad', 'Needs work')}</nav>${v === 'bad' ? '<p class="note">Write what is wrong in your notes below. It goes into your review.</p>' : ''}${extra}${v && this.next(ref) ? '<button class="go wide" data-act="nextcheck">Check the next one</button>' : ''}</section>`;
  }

  /** Everything made for this app, in the order it is worth looking at. */
  all() {
    if (this.queue) return this.queue; const { learn, gi } = this.app.screens, lib = learn.ready(), g = gi.start(), seen = new Set();
    const list = [...this.graph.nodes.filter(n => n.own).map(n => this.node(n)), ...lib.moves.map(x => this.move(x.move)).filter(r => !r.original), ...g.keys.map(k => this.gi(k)), ...g.moves.map(m => this.gimove(m))];
    return this.queue = list.filter(r => !seen.has(r.kind + r.key) && seen.add(r.kind + r.key));
  }
  next(after = null) { const all = this.all(), i = after ? all.findIndex(r => r.kind === after.kind && r.key === after.key) : -1; return [...all.slice(i + 1), ...all.slice(0, Math.max(0, i))].find(r => !this.verdict(r)); }
  counts() { const all = this.all(), done = all.filter(r => this.verdict(r)); return { all: all.length, done: done.length }; }
  line() { const { all, done } = this.counts(); return done === all ? 'Everything has been looked at' : done ? `${all - done} left to check` : `${all} positions and moves to check`; }

  page(open) {
    const all = this.all(), { done } = this.counts(), row = r => `<button class="option" data-act="checkone" data-v="${all.indexOf(r)}"><span class="name"><b>${esc(r.name)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span><span class="odds">${this.tag(r)}</span></button>`;
    const block = (id, title, list) => { const few = open.has(id) ? 999 : 6; return list.length ? `<h3>${title} <small>${list.length}</small></h3><div class="list">${list.slice(0, few).map(row).join('')}</div>${list.length > few ? `<button class="quiet" data-act="more" data-v="${id}">Show all ${list.length}</button>` : ''}` : ''; };
    const marked = this.marked(), wrong = marked.filter(r => this.verdict(r) === 'bad'), left = k => all.filter(r => r.kind === k && !this.verdict(r));
    return `<h2>Check the moves</h2><p>Moves from the original recordings count as checked. The others were made for this app: watch each one and say if it looks right.</p>
      <div class="meter" role="img" aria-label="${done} of ${all.length} checked"><i style="width:${100 * done / all.length}%"></i></div><p>${done} of ${all.length} looked at${wrong.length ? `, ${wrong.length} need${wrong.length === 1 ? 's' : ''} work` : ''}.</p>
      ${this.next() ? `<button class="go wide" data-act="nextcheck">${done ? 'Check the next one' : 'Start checking'}</button>` : ''}<button class="wide" data-act="export" ${marked.length ? '' : 'disabled'}>Download my review</button>
      ${wrong.length ? `<h3>Needs work <small>${wrong.length}</small></h3><div class="list">${wrong.map(r => (all.includes(r) ? row(r) : `<button class="option" data-act="${r.kind === 'node' ? 'position' : 'move'}" data-v="${r.page.id}"><span class="name"><b>${esc(r.name)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span><span class="odds">${this.tag(r)}</span></button>`)).join('')}</div>` : ''}
      ${block('r1', 'Positions to check', left('node'))}${block('r2', 'Moves to check', left('move'))}${block('r3', 'Gi positions to check', left('gi'))}${block('r4', 'Gi moves to check', left('gimove'))}`;
  }
  /** Everything you gave an answer for, originals included. */
  marked() {
    const all = this.all(), has = new Set(all.map(r => r.kind + r.key)), { learn } = this.app.screens, more = [];
    for (const key of Object.keys(learn.mine.review)) {
      const id = key.slice(key.indexOf(':') + 1), n = key.startsWith('position:') && this.graph.nodes[id], x = key.startsWith('move:') && (learn.lib.byId.get(id + '/0') || learn.lib.byId.get(id + '/1')), r = n ? this.node(n) : x ? this.move(x.move) : null;
      if (r && !has.has(r.kind + r.key)) more.push(r);
    }
    return [...all.filter(r => this.verdict(r)), ...more];
  }
  download() {
    const { gi } = this.app.screens, list = this.marked().map(r => ({ what: r.kind, name: r.name, ...(r.sub ? { from_to: r.sub } : {}), key: r.key, verdict: this.verdict(r), note: this.store(r).mine.notes[r.note] })), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ made: new Date().toISOString().slice(0, 10), review: list, poses: gi.graph.corrections }, null, 1)], { type: 'application/json' }));
    a.download = 'mat-chess-review.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
}
