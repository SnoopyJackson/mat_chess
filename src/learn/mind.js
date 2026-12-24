// "Train your mind": which questions come up and when. Plain data and functions, no drawing.
//   state = { cards: { id: { box, due, seen, miss } }, log, secs }   saved with the learning notes.
// Every card you know comes back after a longer gap; one you miss comes back tomorrow.
import { SITUATIONS } from './situations.js';
import { pool, streak, studied, today } from './daily.js';

export const GAPS = [1, 3, 7, 14, 30, 60]; // days until a card returns, by box
export const SIZE = 5, OLD = 3; // questions in a lesson, and how many of them may be reviews while new ones are left
const BY = new Map(SITUATIONS.map(q => [q.id, q]));

export const fresh = (saved = {}) => ({ cards: {}, log: {}, secs: 40, ...saved });
/** Record an answer. Right answers only count for more once the card was due, so cramming does not skip days. */
export function mark(state, id, right, day = today()) {
  const c = state.cards[id], n = c ? { ...c } : { box: -1, due: day, seen: 0, miss: 0 }; n.seen++;
  if (!right) { n.box = 0; n.due = day + 1; n.miss++; } else if (day >= n.due) { n.box = Math.min(GAPS.length - 1, n.box + 1); n.due = day + GAPS[n.box]; }
  state.cards[id] = n; return n;
}
const kind = id => id.slice(0, 2);
export const due = (state, sort, day = today()) => Object.entries(state.cards).filter(([id, c]) => sort.includes(kind(id)) && c.due <= day).sort((a, b) => a[1].due - b[1].due || a[1].box - b[1].box).map(([id]) => id);

/** Today's questions: some reviews, then situations not seen yet in belt order, then moves to recognise. */
export function lesson(state, lib, day = today()) {
  const known = id => (id[0] === 's' ? BY.has(id.slice(2)) : lib.byId.has(id.slice(2))), old = due(state, ['s:', 'n:'], day).filter(known), unseen = SITUATIONS.map(q => 's:' + q.id).filter(id => !state.cards[id]);
  const out = old.slice(0, OLD); for (const id of [...unseen, ...old.slice(OLD)]) if (out.length < SIZE) out.push(id);
  if (out.length < SIZE) { const names = (lib.daily ||= pool(lib)).map(x => 'n:' + x.item.key).filter(id => !state.cards[id]); out.push(...names.slice(0, SIZE - out.length)); }
  if (out.length < SIZE) out.push(...Object.entries(state.cards).filter(([id]) => kind(id) !== 'p:' && known(id) && !out.includes(id)).sort((a, b) => a[1].due - b[1].due).slice(0, SIZE - out.length).map(([id]) => id)); // everything is known: the next ones early
  return out;
}
/** The next move to picture: one that is due, else the first not pictured yet. `skip`: just done. */
export function picture(state, lib, day = today(), skip = null) {
  const all = (lib.daily ||= pool(lib)), old = due(state, ['p:'], day).find(id => id !== skip && lib.byId.has(id.slice(2))); if (old) return old;
  const next = all.find(x => !state.cards['p:' + x.item.key]); if (next) return 'p:' + next.item.key;
  return Object.entries(state.cards).filter(([id]) => kind(id) === 'p:' && id !== skip && lib.byId.has(id.slice(2))).sort((a, b) => a[1].due - b[1].due)[0]?.[0] || 'p:' + all[0].item.key;
}
/** Per belt: situations answered right at least once, and how many there are. */
export const belts = state => [0, 1, 2, 3, 4].map(b => { const all = SITUATIONS.filter(q => q.belt === b); return { of: all.length, known: all.filter(q => state.cards['s:' + q.id]?.box > 0 || (state.cards['s:' + q.id]?.box === 0 && !state.cards['s:' + q.id].miss)).length }; });
export function summary(state, day = today()) { return { due: due(state, ['s:', 'n:'], day).length, pictures: due(state, ['p:'], day).length, streak: streak(state.log, day), done: state.log?.last === day }; }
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
export const place = (lib, title) => lib.graph.nodes.find(n => n.title.toLowerCase() === title);
/** Everything the screen needs to ask one question: { id, ask, node, role, options: [{ text, right, leads, path }], why }. */
export function question(id, lib, rng = Math.random) {
  if (id[0] === 's') {
    const q = BY.get(id.slice(2)), node = place(lib, q.at[0]), opt = ([text, leads, ...moves], right) => ({ text, right, leads, path: moves.length ? follow(lib, node, moves, right ? q.at[1] : 1 - q.at[1]) : null });
    return { id, kind: 'choose', belt: q.belt, ask: q.ask, node, role: q.at[1], why: q.why, options: mix([opt(q.ok, true), ...q.no.map(a => opt(a, false))], rng) };
  }
  // Recognise a technique: three other topics that do not cover this move, from the same category first.
  const item = lib.byId.get(id.slice(2)), { topic } = (lib.daily ||= pool(lib)).find(x => x.item === item) || { topic: lib.topicsFor('move', item)[0] }, covers = new Set(lib.topicsFor('move', item));
  const rest = mix(lib.topics.filter(t => !covers.has(t) && !t.moves.includes(item) && t.kind !== 'grip'), rng).sort((a, b) => (b.cat === topic.cat) - (a.cat === topic.cat)).slice(0, 3);
  return { id, kind: 'name', ask: 'Which technique is this? You are the one doing it.', role: item.move.role, item, why: topic.idea.split(/(?<=\.) /)[0], options: mix([topic, ...rest].map(t => ({ text: t.name, right: t === topic, leads: t === topic ? `${item.move.name}, from ${item.from.name}.` : t.idea.split(/(?<=\.) /)[0], path: null })), rng) };
}
