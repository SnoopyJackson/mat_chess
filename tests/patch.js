// Puts better films into data/MatChess.txt in the place of the ones they replace. Everything else in the file stays as it is,
// so the numbers of all movements and positions stay the same.
import { code } from './finishes.js';
import { middle } from './stand.js';

/** The file cut into entries: { head: lines of text, body: lines of code }. A position has four lines of code, a movement more. */
export function entries(text) {
  const list = []; let e = null;
  for (const l of text.split('\n')) { if (l.startsWith('    ')) e.body.push(l); else if (l) { if (!e || e.body.length) list.push(e = { head: [], body: [] }); e.head.push(l); } }
  return list;
}
const lines = f => code(f).split('\n').filter(Boolean), plain = t => t.replace(/\\n|\n/g, ' ').trim();
/** films: { number of the movement in the app: frames }, names: { number: new name }, who: { number: 'top' or 'bottom' }, poses: { name of a position: frame }. Gives { text, notes }. */
export function patched(text, graph, { films = {}, names = {}, who = {}, poses = {} }) {
  const list = entries(text), moves = list.filter(e => e.body.length > 4), places = list.filter(e => e.body.length === 4), own = graph.edges.filter(e => e.own), notes = [];
  if (moves.length !== own.length) throw new Error(`${moves.length} movements in the file, ${own.length} in the app`);
  moves.forEach((m, i) => { if (plain(m.head[0]) !== plain(own[i].title)) throw new Error(`Movement ${own[i].id} is "${own[i].title}" in the app and "${m.head[0]}" in the file`); });
  const entry = id => { const i = own.findIndex(e => e.id === +id); if (i < 0) throw new Error('No movement of ours has number ' + id); return moves[i]; };
  for (const [id, frames] of Object.entries(films)) entry(id).body = middle(frames).flatMap(lines);
  for (const [id, name] of Object.entries(names)) { const e = entry(id); notes.push(`${id}: ${e.head[0]} > ${name}`); e.head[0] = name; }
  for (const [id, by] of Object.entries(who)) { const e = entry(id), i = e.head.findIndex(l => /^properties: (top|bottom)$/.test(l)); if (i < 0) throw new Error('Nobody does movement ' + id); if (e.head[i] !== 'properties: ' + by) notes.push(`${id}: now done by the ${by} one`); e.head[i] = 'properties: ' + by; }
  for (const [name, frame] of Object.entries(poses)) { const e = places.find(p => p.head[0] === name); if (!e) throw new Error('No position ' + name); e.body = lines(middle([frame])[0]); }
  notes.push(`${Object.keys(films).length} films, ${Object.keys(poses).length} positions put in`); return { text: list.map(e => [...e.head, ...e.body].join('\n')).join('\n') + '\n', notes };
}
/** What must not change by accident: where every movement starts and ends, who does it, and what it is called. */
export const links = graph => graph.edges.map(e => [e.id, e.from, e.to, e.actor, e.title].join('|'));
/** Runs in a page opened after the file was written: everything that is not as it was. */
export const changed = (was, graph) => { const now = links(graph); return [now.length !== was.length ? `${was.length} > ${now.length} movements` : '', ...now.map((l, i) => (l !== was[i] ? `${was[i]}  >  ${l}` : ''))].filter(Boolean); };
