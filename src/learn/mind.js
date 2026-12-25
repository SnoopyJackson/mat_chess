// "Train your mind": which questions come up and when. Plain data and functions, no drawing.
//   state = { cards: { id: { box, due, seen, miss } }, rolls: { id: best }, log, secs }   saved with the learning notes.
// Every card you know comes back after a longer gap; one you miss comes back tomorrow.
// The first two letters of an id say what kind of card it is:
//   s: a situation, what do you do?   o: put the steps of a technique in order   c: an idea or a rule
//   r: how many points is this?       n: which technique is this?                p: a move to picture
import { CONCEPTS } from './concepts.js';
import { COACH, ORDERED, THEMES, themeOf } from './coach.js';
import { pool, streak, studied, today } from './daily.js';
import { GUIDE } from './guide.js';
import { MORE, POINTS, ROLLS } from './rolls.js';
import { SITUATIONS } from './situations.js';

export const GAPS = [1, 3, 7, 14, 30, 60]; // days until a card returns, by box
export const SIZE = 5, OLD = 3; // questions in a lesson, and how many of them may be reviews while new ones are left
const ASKED = ['s:', 'o:', 'c:', 'r:', 'n:'], STEPS = 4;
/** All situations, easiest belt first. */
export const ALL = [...SITUATIONS, ...MORE].map((q, i) => [q, i]).sort((a, b) => a[0].belt - b[0].belt || a[1] - b[1]).map(x => x[0]);
const BY = new Map(ALL.map(q => [q.id, q])), POINT = new Map(POINTS.map(p => [p[0], p])), IDEA = new Map(CONCEPTS.map(c => [c.id, c]));
const DECK = { 's:': ALL.map(q => 's:' + q.id), 'o:': ORDERED.map(t => 'o:' + t), 'c:': CONCEPTS.map(c => 'c:' + c.id), 'r:': POINTS.map(p => 'r:' + p[0]) };

export const fresh = (saved = {}) => ({ cards: {}, rolls: {}, log: {}, secs: 40, ...saved });
/**
 * Record an answer. Right answers only count for more once the card was due, so cramming does not skip days.
 * `hint`: right, but with help. It is not a miss, and it comes back tomorrow.
 */
export function mark(state, id, right, day = today(), hint = false) {
  const c = state.cards[id], n = c ? { ...c } : { box: -1, due: day, seen: 0, miss: 0 }; n.seen++;
  if (!right) { n.box = 0; n.due = day + 1; n.miss++; } else if (day >= n.due) { n.box = hint ? 0 : Math.min(GAPS.length - 1, n.box + 1); n.due = day + GAPS[n.box]; }
  state.cards[id] = n; return n;
}
const kind = id => id.slice(0, 2), bare = id => id.slice(2);
export const due = (state, sort, day = today()) => Object.entries(state.cards).filter(([id, c]) => sort.includes(kind(id)) && c.due <= day).sort((a, b) => a[1].due - b[1].due || a[1].box - b[1].box).map(([id]) => id);
const names = lib => (lib.daily ||= pool(lib)), exists = (lib, id) => (kind(id) === 'n:' || kind(id) === 'p:' ? lib.byId.has(bare(id)) : !!DECK[kind(id)]?.includes(id));

/** Which theme a card belongs to. */
export function theme(id, lib) {
  const k = kind(id); if (k === 'c:' || k === 'r:') return 'ideas'; if (k === 's:') return COACH[bare(id)]?.[0];
  if (k === 'o:') return themeOf(lib.topics.find(t => t.id === bare(id))); const x = names(lib).find(d => d.item.key === bare(id)); return x && themeOf(x.topic);
}
/**
 * Today's questions: some reviews, then new ones, mostly situations with one or two of the other kinds between them.
 * `only`: a theme to practise. Then everything that is due in it comes first, and what you missed most after the new ones.
 */
export function lesson(state, lib, day = today(), only = null) {
  const fits = id => exists(lib, id) && (!only || theme(id, lib) === only), old = due(state, ASKED, day).filter(fits), size = SIZE, out = old.slice(0, OLD);
  const left = {}; for (const k in DECK) left[k] = DECK[k].filter(id => !state.cards[id] && fits(id)); left['n:'] = names(lib).map(x => 'n:' + x.item.key).filter(id => !state.cards[id] && fits(id));
  const side = ['o:', 'c:', 'r:', 'n:'], turn = Object.keys(state.cards).length; // the other kinds take turns
  const take = k => { const id = left[k].shift(); if (id) out.push(id); return !!id; }, other = i => side.some((_, j) => take(side[(turn + i + j) % side.length]));
  for (let i = 0; out.length < size && i < 12; i++) if (i % 2 ? !other(i >> 1) : !take('s:')) { if (!(i % 2 ? take('s:') : other(i >> 1))) break; }
  for (const id of old.slice(OLD)) if (out.length < size) out.push(id);
  if (out.length < size) out.push(...Object.entries(state.cards).filter(([id]) => ASKED.includes(kind(id)) && fits(id) && !out.includes(id)).sort((a, b) => a[1].due - b[1].due || b[1].miss - a[1].miss).slice(0, size - out.length).map(([id]) => id)); // everything is known: the next ones early
  return out;
}
/** What you got wrong and have not got right since. */
export const mistakes = (state, lib) => Object.entries(state.cards).filter(([id, c]) => ASKED.includes(kind(id)) && c.box === 0 && c.miss && exists(lib, id)).sort((a, b) => b[1].miss - a[1].miss).map(([id]) => id);
/** The next move to picture: one that is due, else the first not pictured yet. `skip`: just done. */
export function picture(state, lib, day = today(), skip = null) {
  const all = names(lib), old = due(state, ['p:'], day).find(id => id !== skip && lib.byId.has(bare(id))); if (old) return old;
  const next = all.find(x => !state.cards['p:' + x.item.key]); if (next) return 'p:' + next.item.key;
  return Object.entries(state.cards).filter(([id]) => kind(id) === 'p:' && id !== skip && lib.byId.has(bare(id))).sort((a, b) => a[1].due - b[1].due)[0]?.[0] || 'p:' + all[0].item.key;
}
const sure = c => !!c && (c.box > 0 || (c.box === 0 && !c.miss)); // answered right, and not missed since
/** Per theme: how many cards there are, how many you know, and how often you were right. */
export function progress(state, lib) {
  const rows = Object.entries(THEMES).map(([id, [name, line]]) => ({ id, name, line, of: 0, known: 0, seen: 0, miss: 0 })), by = Object.fromEntries(rows.map(r => [r.id, r]));
  for (const id of Object.values(DECK).flat()) { const r = by[theme(id, lib)], c = state.cards[id]; r.of++; if (sure(c)) r.known++; if (c) { r.seen += c.seen; r.miss += c.miss; } }
  for (const r of rows) r.right = r.seen ? 1 - r.miss / r.seen : null; return rows;
}
/** The theme that needs work: the most mistakes, once there are enough answers to say so. */
export const weakest = rows => rows.filter(r => r.seen >= 4 && r.right < 0.8).sort((a, b) => a.right - b.right)[0] || null;
export function summary(state, day = today()) { return { due: due(state, ASKED, day).length, pictures: due(state, ['p:'], day).length, streak: streak(state.log, day), done: state.log?.last === day }; }
export const finish = (state, day = today()) => { state.log = studied(state.log, day); };

const mix = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/**
 * The run of moves an answer shows, from the question's position on. Null if one is missing.
 * `role`: whose moves they should be. Where both players could do it, as in a collar tie, theirs is taken.
 */
export function follow(lib, node, names, role) {
  const path = []; let at = node, who = role;
  for (const n of names) {
    const x = [...at.moves.flat(), ...at.extra.flat()].filter(m => m.old === n).sort((a, b) => (b.role === who) - (a.role === who)).map(m => lib.byId.get(`${m.id}/${m.role}`)).find(Boolean); if (!x) return null;
    path.push(x); at = x.to; who = x.move.role === who ? x.move.destRole : 1 - x.move.destRole;
  }
  return path;
}
/** A position by its GrappleMap title, or [title, ...moves] for the one those moves lead to. */
export function place(lib, at) {
  const [title, ...moves] = [at].flat(), n = lib.graph.nodes.find(n => n.title.toLowerCase() === title); if (!n || !moves.length) return n;
  const p = follow(lib, n, moves, 0); return p && p[p.length - 1].to;
}
const topic = (lib, id) => lib.topics.find(t => t.id === id), first = s => s.split(/(?<=\.) /)[0];
/**
 * Everything the screen needs to ask one question: { id, kind, ask, node or item(s), role, options: [{ text, right, leads, path }], why }.
 *   hint: what to look at.   study: the page to read next.   steps: for "put in order", in the right order.
 */
export function question(id, lib, rng = Math.random) {
  const k = kind(id), key = bare(id);
  if (k === 's:') {
    const q = BY.get(key), node = place(lib, q.at[0]), [, study, hint] = COACH[key], opt = ([text, leads, ...moves], right) => ({ text, right, leads, path: moves.length ? follow(lib, node, moves, right ? q.at[1] : 1 - q.at[1]) : null });
    return { id, kind: 'choose', belt: q.belt, ask: q.ask, node, role: q.at[1], why: q.why, hint, study: { type: 'topic', id: study }, options: mix([opt(q.ok, true), ...q.no.map(a => opt(a, false))], rng) };
  }
  if (k === 'o:') {
    const t = topic(lib, key), steps = GUIDE[key].how.slice(0, STEPS).map(([text, why]) => ({ text, why })), item = t.show.item || t.moves.filter(x => x.named).sort((a, b) => b.move.steps - a.move.steps)[0] || null, node = t.show.node || t.positions[0]; let jumbled = mix(steps, rng); if (jumbled.every((x, i) => x === steps[i])) jumbled = [...steps.slice(1), steps[0]];
    return { id, kind: 'order', ask: `${t.name}: put the steps in order.`, item, node: item ? item.from : node, role: item ? item.move.role : t.role ?? 0, steps, options: jumbled, why: first(t.idea), hint: `Start with this one: ${steps[0].text.charAt(0).toLowerCase() + steps[0].text.slice(1)}.`, study: { type: 'topic', id: key } };
  }
  if (k === 'c:') {
    const c = IDEA.get(key), [ask, ...answers] = c.ask;
    return { id, kind: 'idea', ask, node: lib.graph.nodes.find(n => n.name === c.show[0]), role: c.show[1], why: c.what.split(/(?<=\.) /).slice(0, 2).join(' '), hint: c.line, study: { type: 'concept', id: key }, options: mix(answers.map(([text, leads], i) => ({ text, leads, right: !i, path: null })), rng) };
  }
  if (k === 'r:') {
    const [, belt, [at, role], ask, moves, n, why] = POINT.get(key), node = place(lib, at);
    return { id, kind: 'points', belt, ask: `${ask} How many points?`, node, role, items: follow(lib, node, moves, role), why, hint: 'Where did you start: standing, in a guard, or already under or over them?', study: { type: 'concept', id: 'points' }, options: [0, 2, 3, 4, 6].map(v => ({ text: v ? `${v} points` : 'No points', right: v === n, leads: '', path: null })) };
  }
  // Recognise a technique: three other topics that do not cover this move, from the same category first.
  const item = lib.byId.get(key), { topic: own } = names(lib).find(x => x.item === item) || { topic: lib.topicsFor('move', item)[0] }, covers = new Set(lib.topicsFor('move', item));
  const rest = mix(lib.topics.filter(t => !covers.has(t) && !t.moves.includes(item) && t.kind !== 'grip'), rng).sort((a, b) => (b.cat === own.cat) - (a.cat === own.cat)).slice(0, 3);
  return { id, kind: 'name', ask: 'Which technique is this? You are the one doing it.', role: item.move.role, item, why: first(own.idea), when: GUIDE[own.id]?.when, slip: GUIDE[own.id]?.fix?.[0], hint: `It starts here: ${item.from.name}.`, study: { type: 'topic', id: own.id }, options: mix([own, ...rest].map(t => ({ text: t.name, right: t === own, leads: t === own ? `${item.move.name}, from ${item.from.name}.` : first(t.idea), path: null })), rng) };
}

/** An exchange as questions that follow each other: [{ id, text, lead: what they did since, as moves, or null }]. `film`: all of it in one run, if it holds together. */
export function roll(id, lib) {
  const r = ROLLS.find(x => x.id === id), steps = r.steps.map(([q, text = '', ...moves]) => ({ id: 's:' + q, text, moves })), film = []; let end = null, whole = true;
  for (const s of steps) {
    const q = BY.get(bare(s.id)), node = place(lib, q.at[0]), role = q.at[1]; s.lead = end && s.moves.length ? follow(lib, end.node, s.moves, 1 - end.role) : null; s.joined = !end || (s.lead ? s.lead[s.lead.length - 1].to : end.node) === node;
    const best = q.ok.length > 2 ? follow(lib, node, q.ok.slice(2), role) : []; let at = node, who = role; for (const x of best) { who = x.move.role === who ? x.move.destRole : 1 - x.move.destRole; at = x.to; }
    if (!s.joined || (!best.length && s !== steps[steps.length - 1])) whole = false; film.push(...(s.lead || []), ...best); end = { node: at, role: who };
  }
  return { ...r, steps, film: whole ? film : null };
}
export { ROLLS, THEMES };
