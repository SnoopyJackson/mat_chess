// The courses: every position and every move belongs to one, and every lesson and question can be played.
import { GiArena } from '../src/gi/arena.js';
import { GiGraph } from '../src/gi/graph.js';
import { MOVES } from '../src/gi/moves.js';
import { POSITIONS } from '../src/gi/positions.js';
import { COURSES, Courses, GROUPS, SECTIONS } from '../src/learn/courses.js';
import { CourseRoom, alike } from '../src/ui/courses.js';

export function courseChecks(g, lib, check) {
  const t0 = performance.now(), all = new Courses(lib, new GiArena(new GiGraph(g.nodes, {}, g.edges))), every = [], short = a => a.slice(0, 5).join('; ');
  for (const wear of ['nogi', 'gi']) for (const d of all.list(wear)) for (const side of all.sides(d, wear)) every.push({ d, wear, side, at: { id: d.id, wear, side }, list: all.lessons(d.id, wear, side) });
  const ms = performance.now() - t0, lessons = every.flatMap(e => e.list);
  check('courses: ids are unique and complete', new Set(COURSES.map(d => d.id)).size === COURSES.length && COURSES.every(d => GROUPS.includes(d.group) && d.name && d.line && all.at && (all.has(d.id, 'gi') || all.has(d.id, 'nogi'))), `${COURSES.length} courses, ${all.list('nogi').length} no-gi, ${all.list('gi').length} gi, ${ms.toFixed(0)} ms`);
  const home = new Set(all.at.flat()), lost = g.nodes.filter(n => !home.has(n)); check('courses: every no-gi position is in one', !lost.length, short(lost.map(n => n.name)));
  const keys = new Set(COURSES.flatMap(d => d.gi || [])), none = Object.keys(POSITIONS).filter(k => !keys.has(k)), wrong = [...keys].filter(k => !POSITIONS[k]); check('courses: every gi position is in one', !none.length && !wrong.length, short([...none, ...wrong]));
  const taught = new Set(every.filter(e => e.wear === 'nogi').flatMap(e => e.list.flatMap(l => l.items.map(x => x.key)))), missing = lib.moves.filter(x => !taught.has(x.key)); check('courses: every named no-gi move is a lesson', !missing.length, `${taught.size} moves; ${short(missing.map(x => x.move.name))}`);
  const gi = new Set(every.filter(e => e.wear === 'gi').flatMap(e => e.list.flatMap(l => l.items.map(m => m.id)))), gone = MOVES.filter((m, i) => !gi.has(i)); check('courses: every gi move is a lesson', !gone.length, `${gi.size} of ${MOVES.length}; ${short(gone.map(m => m.name))}`);
  const topics = COURSES.flatMap(d => [d.topic, d.from, d.face]).filter(t => t && !lib.topics.some(x => x.id === t)); check('courses: notes exist', !topics.length, short(topics));
  const cover = COURSES.filter(d => d.at && !g.nodes.some(n => n.name === d.at)); check('courses: the position on the picture exists', !cover.length, short(cover.map(d => d.at)));
  const twice = every.filter(e => new Set(e.list.map(l => l.key)).size !== e.list.length || new Set(e.list.map(l => l.name.toLowerCase())).size !== e.list.length || e.list.some(l => !l.key)); check('courses: no lesson is there twice', !twice.length, short(twice.map(e => e.d.id + e.side)));
  const odd = lessons.filter(l => !SECTIONS[l.section] || !l.name || (l.wear === 'gi' ? !MOVES[l.page.id] : !lib.byId.has(l.page.id))); check('courses: every lesson opens a move', !odd.length, `${lessons.length} lessons; ${short(odd.map(l => l.name))}`);
  const mine = every.filter(e => e.wear === 'nogi' && e.side !== 'both').filter(e => e.list.some(l => l.items.some(x => x.move.role !== (e.side ? 1 - e.d.role : e.d.role)))); check('courses: the moves of a side are made by that side', !mine.length, short(mine.map(e => e.d.id)));
  const start = every.filter(e => e.side !== 1 && e.list.length > 3 && !e.list.some(l => l.first)); check('courses: there is a place to start', !start.length, short(start.map(e => e.d.id + ' ' + e.wear)));
  // A round of practice, without a screen.
  const room = Object.create(CourseRoom.prototype); room.all = all; const bad = [], few = []; let asked = 0;
  Object.defineProperty(room, 'data', { value: { done: {}, cards: {}, last: {} } });
  for (const e of every) { if (e.side === 1) continue; const pool = room.askable(e.at); if (pool.length < 4) { few.push(e.d.id); continue; } for (const x of pool) { const o = room.options(x, pool); asked++; if (o.filter(q => q.right).length !== 1 || new Set(o.map(q => q.name)).size !== o.length || o.some((a, i) => o.some((b, j) => i !== j && alike(a.name, b.name)))) bad.push(`${e.d.id}: ${o.map(q => q.name)}`); } const r = room.round(e.at); if (!r.length || r.length > 8) bad.push(e.d.id + ' round'); }
  check('courses: every question has one right answer and no near twins', !bad.length, `${asked} questions; too few to ask: ${new Set(few).size}; ${short(bad)}`);
}
