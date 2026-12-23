// The game plan pages of the learning mode.
import { asText, choices, draft, extend, newPlan, tidy, trace, walk } from '../learn/plan.js';
import { FAMILY } from '../data/semantics.js';
import { OPPONENTS } from '../game/opponents.js';
import { $, esc, onAct } from './dom.js';

const STARTS = [['Standing', 'standing', 0], ['Closed guard, bottom', 'closed', 1], ['Half guard, bottom', 'half', 1], ['Half guard, top', 'half', 0], ['Butterfly guard, bottom', 'butterfly', 1], ['Open guard, bottom', 'open', 1], ['Open guard, passing', 'open', 0], ['Side control, top', 'side', 0], ['Side control, bottom', 'side', 1], ['Mount, top', 'mount', 0], ['Turtle, on top', 'turtle', 0], ['Back control, attacking', 'back', 0]];

export class Plans {
  constructor(learn) {
    this.learn = learn; this.say = ''; learn.mine.plans ||= [];
    onAct(learn.root, {
      plans: () => learn.go({ type: 'plans' }), plan: v => learn.go({ type: 'plan', id: v, path: [] }),
      begin: v => { const [name, fam, role] = STARTS[+v]; this.create(name, this.startIn(fam, role), role); },
      planhere: () => { const p = learn.page, n = learn.app.graph.nodes[p.id]; this.create(n.name, n.id, p.role); },
      planmove: () => { const x = learn.item(); this.create(x.move.name, x.from.id, x.move.role, x); },
      planadd: v => { const [id, path] = v.split('|'), plan = this.get(id), way = path ? path.split('.').map(Number) : [], s = trace(plan, way).pop(), k = extend(s, learn.item(), 'you'); learn.store(); learn.go({ type: 'plan', id, path: [...way, s.kids.indexOf(k)] }); },
      at: v => this.select(v ? v.split('.').map(Number) : []), grow: v => { const [by, key] = v.split('|'), s = this.step(), k = extend(s, learn.lib.byId.get(key), by); learn.store(); this.select([...learn.page.path, s.kids.indexOf(k)]); },
      cut: () => { const path = learn.page.path, up = trace(this.plan(), path.slice(0, -1)).pop(); up.kids.splice(path[path.length - 1], 1); learn.store(); this.select(path.slice(0, -1)); },
      draft: () => { draft(this.plan(), learn.lib, this.step()); learn.store(); learn.render(true); }, whole: () => { learn.page.whole = !learn.page.whole; learn.load(); learn.render(true); },
      copy: async () => { try { await navigator.clipboard.writeText(asText(this.plan(), learn.lib)); this.say = 'Copied. Paste it anywhere.'; } catch { this.say = 'Your browser did not allow copying.'; } learn.render(true); this.say = ''; },
      drop: () => { if (!this.sure) { this.sure = true; learn.render(true); return; } this.sure = false; const id = learn.page.id; learn.mine.plans = learn.mine.plans.filter(p => p.id !== id); if (learn.mine.active === id) delete learn.mine.active; learn.trail = learn.trail.filter(p => p.id !== id); learn.store(); learn.page = { type: 'plans' }; learn.load(); learn.render(); },
      active: () => { const id = learn.page.id; if (learn.mine.active === id) delete learn.mine.active; else learn.mine.active = id; learn.store(); learn.render(true); },
      spar: () => { const p = this.plan(); learn.mine.active = p.id; learn.mine.rival = $('#rival', learn.root).value; learn.store(); learn.app.spar(learn.mine.rival, p); },
    });
    learn.root.addEventListener('input', e => { if (e.target.id === 'planname') { this.plan().name = e.target.value.trim() || 'My game plan'; learn.store(); } else if (e.target.id === 'stepnote') { this.step().note = e.target.value.trim(); learn.store(); } });
  }
  get(id) { return this.learn.mine.plans.find(p => p.id === id); }
  plan() { return this.get(this.learn.page.id); }
  step() { return trace(this.plan(), this.learn.page.path).pop(); }
  /** The plan shown as hints during matches. */
  get active() { return this.get(this.learn.mine.active) || null; }
  clean() { const { learn } = this; learn.mine.plans = learn.mine.plans.filter(p => tidy(p, learn.lib)); }
  create(name, pos, role, first = null) {
    const { learn } = this, n = learn.mine.plans.filter(p => p.name.startsWith(name)).length, plan = newPlan(n ? `${name} ${n + 1}` : name, pos, role); if (first) extend(plan.root, first, 'you');
    learn.mine.plans.push(plan); learn.mine.active ||= plan.id; learn.store(); learn.go({ type: 'plan', id: plan.id, path: first ? [0] : [] });
  }
  /** A well connected, plainly named position to begin from. */
  startIn(fam, role) { const { lib } = this.learn, known = { closed: 'closed guard', side: 'side control', mount: 'mount', half: 'half guard' }[fam]; const n = lib.graph.nodes.filter(x => x.family === fam && !x.vague && !x.subs.length), score = x => Math.min(6, lib.options(x, role).length) * 2 + Math.min(5, lib.options(x, 1 - role).length) - x.name.length * 0.12 + (x.title.toLowerCase() === known ? 5 : 0); return n.sort((a, b) => score(b) - score(a))[0].id; }
  select(path) { const { learn } = this; learn.page.path = path; learn.load(); learn.render(true); const sel = $('.tree [aria-current]', learn.root); sel?.scrollIntoView({ block: 'nearest' }); }
  /** What goes on the mat: the start position, the chosen move, or everything up to it. */
  scene(p) {
    const line = trace(this.plan(), p.path), { lib } = this.learn, item = s => lib.byId.get(s.via), last = line[line.length - 1];
    if (line.length === 1) return { node: lib.graph.nodes[last.pos], role: last.role };
    return p.whole ? { items: line.slice(1).map(item), role: line[0].role } : { items: [item(last)], role: line[line.length - 2].role };
  }

  home() {
    const { plans } = this.learn.mine;
    return `<h3>Game plans</h3>${plans.length ? `<div class="list">${plans.map(p => this.row(p)).join('')}</div>` : '<p class="note">Plan your own game: your first move, what they might do, and your answer to each.</p>'}<button class="go wide" data-act="plans">New game plan</button>`;
  }
  row(p) { const n = walk(p).length - 1; return `<button class="option" data-act="plan" data-v="${p.id}"><span class="name"><b>${esc(p.name)}</b><small>${n} move${n === 1 ? '' : 's'}${this.learn.mine.active === p.id ? '. Shown in matches' : ''}</small></span></button>`; }
  listPage() { const { plans } = this.learn.mine; return `<h2>New game plan</h2><p>Where does it start? You can also start one from any position or move page.</p><div class="list pair">${STARTS.map(([n], i) => `<button data-act="begin" data-v="${i}">${n}</button>`).join('')}</div>${plans.length ? `<h3>Your plans</h3><div class="list">${plans.map(p => this.row(p)).join('')}</div>` : ''}`; }
  page() {
    const { learn } = this, { lib, page: p, all } = learn, plan = this.plan(), s = this.step(), here = p.path.join('.'), node = lib.graph.nodes[s.pos], name = x => esc(lib.byId.get(x.via).move.name), taken = new Set(s.kids.map(k => k.by + k.via));
    const tree = walk(plan).map(([k, path]) => { const id = path.join('.'); return `<li style="--d:${Math.min(path.length, 7)}"><button data-act="at" data-v="${id}" class="${k.by || 'start'}" ${id === here ? 'aria-current="true"' : ''}>${k.by ? `<small>${k.by === 'you' ? 'You' : 'If they'}</small><b>${name(k)}</b>` : '<small>Start</small>'}<span>${k.by ? 'to ' : ''}${esc(lib.graph.nodes[k.pos].name)}</span>${k.note ? `<em>${esc(k.note)}</em>` : ''}</button></li>`; }).join('');
    const add = (by, title) => { const list = choices(lib, s, by).filter(x => !taken.has(by + x.key)), id = 'g' + by, few = all.has(id) ? 99 : 5; return list.length ? `<h3>${title}</h3><div class="list">${list.slice(0, few).map(x => `<button class="option k-${x.move.kind}" data-act="grow" data-v="${by}|${x.key}"><span class="name"><b>${esc(x.move.name)}</b><small>to ${esc(x.to.name)}</small></span><span class="odds">+</span></button>`).join('')}</div>${list.length > few ? `<button class="quiet" data-act="more" data-v="${id}">Show all ${list.length}</button>` : ''}` : `<h3>${title}</h3><p class="note">GrappleMap has nothing more here.</p>`; };
    const mine = node.subs.find(q => q.by === s.role), on = learn.mine.active === plan.id, best = learn.mine.rival || 'marcos';
    return `<label class="planname">Game plan<input id="planname" maxlength="60" value="${esc(plan.name)}"></label>
      <ol class="tree">${tree}</ol>
      ${p.path.length ? `<div class="row"><button data-act="whole" aria-pressed="${!!p.whole}">Play from the start</button><button data-act="cut">Remove this step${s.kids.length ? ' and what follows' : ''}</button></div>` : ''}
      <label class="planname">Note for this step<textarea id="stepnote" rows="2" placeholder="Grip, cue or reminder">${esc(s.note)}</textarea></label>
      ${mine ? `<p><b>You are in a ${esc(mine.name.toLowerCase())} here. Finish it.</b></p>` : ''}
      <p class="note">From ${esc(node.name)} (${FAMILY[node.family].name.toLowerCase()}), add what happens next.</p>${!s.kids.length ? '<button class="wide" data-act="draft">Suggest the next steps for me</button>' : ''}
      ${add('you', 'Your next move')}${add('them', 'If they do this')}
      <h3>Use it</h3><button class="wide" data-act="active" aria-pressed="${on}">${on ? 'Shown in your matches' : 'Show it in my matches'}</button>
      <label class="planname">Practise it against<select id="rival">${['', 'real'].map(g => `<optgroup label="${g ? 'Real athletes' : 'House rivals'}">${Object.entries(OPPONENTS).filter(([, o]) => !!o.real === !!g).map(([k, o]) => `<option value="${k}" ${k === best ? 'selected' : ''}>${esc(o.name)}, ${o.style.toLowerCase()}</option>`).join('')}</optgroup>`).join('')}</select></label><button class="go wide" data-act="spar">Spar from the start of this plan</button>
      <div class="row"><button data-act="copy">Copy as text</button><button data-act="drop">${this.sure ? 'Click again to delete' : 'Delete plan'}</button></div>${this.say ? `<p class="note" role="status">${this.say}</p>` : ''}`;
  }
  /** Buttons for position and move pages. */
  offer() {
    const { learn } = this, p = learn.page; if (p.type === 'position') return '<button class="wide" data-act="planhere">Start a game plan here</button>'; if (p.type !== 'move') return '';
    const x = learn.item(), spots = learn.mine.plans.flatMap(q => walk(q).filter(([s]) => s.pos === x.from.id && s.role === x.move.role && !s.kids.some(k => k.via === x.key)).slice(0, 1).map(([, path]) => [q, path]));
    return `${spots.map(([q, path]) => `<button class="wide" data-act="planadd" data-v="${q.id}|${path.join('.')}">Add to “${esc(q.name)}”</button>`).join('')}<button class="wide" data-act="planmove">Start a game plan with this move</button>`;
  }
}
