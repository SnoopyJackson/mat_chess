// The library: nothing on the shelf may lead nowhere.
import { CONCEPTS } from '../src/learn/concepts.js';
import { KINDS, pick, shelf } from '../src/learn/shelf.js';
import { GiGraph } from '../src/gi/graph.js';
import { GiArena } from '../src/gi/arena.js';
import { POSITIONS } from '../src/gi/positions.js';
import { MOVES } from '../src/gi/moves.js';
import { finishChecks } from './finish-checks.js';
import { Learn } from '../src/ui/learn.js';
import { CATEGORIES } from '../src/learn/topics.js';
import { TWINS } from '../src/learn/twins.js';
import { Review } from '../src/ui/review.js';
import { ReviewRoom, filter } from '../src/ui/checks.js';
import { SECTIONS, Courses } from '../src/learn/courses.js';

export function shelfChecks(g, lib, check) {
  reviewChecks(g, lib, check);
  const cards = shelf(lib, new GiArena(new GiGraph(g.nodes, {}, g.edges)), t => Learn.prototype.example.call({ lib }, t)), ids = new Set(cards.map(c => c.id)), count = k => cards.filter(c => c.id.startsWith(k)).length;
  check('every topic, gi position, gi move and concept is in the library', count('t:') === lib.topics.length && count('g:') === Object.keys(POSITIONS).length && count('m:') === MOVES.length && count('c:') === CONCEPTS.length, `${cards.length} cards`);
  finishChecks(g, lib, cards, check);
  check('the chosen no-gi positions and moves are all found', count('x:') === 128, count('x:'));
  check('no library card is there twice', ids.size === cards.length);
  const bare = cards.filter(c => !KINDS[c.kind] || !c.group || !c.name || !c.line); check('every library card has a kind, a group and a line', !bare.length, bare.map(c => c.id).join(' '));
  const lost = cards.filter(({ page: p }) => !(p.screen === 'gi' ? (p.type === 'move' ? MOVES[p.id] : POSITIONS[p.key]) : p.type === 'topic' ? lib.topics.some(t => t.id === p.id) : p.type === 'position' ? g.nodes[p.id] : p.type === 'move' ? lib.byId.has(p.id) : CONCEPTS.some(c => c.id === p.id))); check('every library card opens a page that exists', !lost.length, lost.map(c => c.id).join(' '));
  const blank = cards.filter(({ show: s }) => !(s.node?.frame || s.move || POSITIONS[s.key] || MOVES[s.film])); check('every library card has something to picture', !blank.length, blank.map(c => c.id).join(' '));
  const taker = cards.filter(c => c.id.startsWith('x:') && c.group === 'Submissions' && c.show.node && !c.show.node.subs.some(s => s.by === c.show.role)); check('submissions are shown from the side of the one finishing', !taker.length, taker.map(c => c.id).join(' '));
  const dead = CONCEPTS.flatMap(c => c.see.filter(id => !ids.has(id) || id === 'c:' + c.id).map(id => `${c.id}>${id}`)); check('concepts point to cards that exist', !dead.length, dead.join(' '));
  check('each concept asks a question with three answers', CONCEPTS.every(c => c.ask.length === 4 && c.ask.slice(1).every(a => a.length === 2)));
  const top = q => pick(cards, { q })[0]?.name || '', wants = [['armbar', /Armbar/], ['de la riva', /De La Riva/], ['heel hook', /Heel hook/], ['upa', /upa/], ['points', /Points/], ['triangel', /Triangle/]], off = wants.filter(([q, re]) => !re.test(top(q))); check('the library search finds the obvious', !off.length, off.map(([q]) => `${q}: ${top(q)}`).join(', '));
  check('the gi filters keep the two apart', pick(cards, { wear: 'nogi' }).every(c => c.wear !== 'gi') && pick(cards, { wear: 'gi' }).every(c => c.wear !== 'nogi'));
}

/** What counts as checked, and the links between gi and no-gi. */
function reviewChecks(g, lib, check) {
  const gi = new GiGraph(g.nodes, {}, g.edges), side = () => ({ mine: { review: {}, notes: {} }, store() {}, lib, ready: () => lib, graph: gi, start: () => gi }), app = { graph: g, screens: { learn: side(), gi: side() } }, r = new Review(app), all = r.all();
  check('only the original recordings count as checked', all.every(x => !x.original && r.state(x)[1] === 'Not checked') && g.nodes.filter(n => !n.own).every(n => r.state(r.node(n))[1] === 'Checked') && lib.moves.every(x => r.move(x.move).original === (!x.move.basic && !x.edge.own)), `${all.length} positions and moves to check`);
  check('everything to check has its own key', new Set(all.map(x => x.kind + x.key)).size === all.length && all.every(x => x.name && x.page));
  let x = null, n = 0; while ((x = r.next(x)) && n < 9999) { r.set(x, n++ % 5 ? 'ok' : 'bad'); } check('checking one after the other reaches everything', n === all.length && r.marked().length === n, `${n} of ${all.length}`);
  roomChecks(app, r, gi, lib, check);
  r.set(all[0], 'bad'); check('an answer can be taken back', !r.verdict(all[0]) && r.next() === all[0]);
  check('gi and no-gi pages point to each other', Object.entries(TWINS).every(([id, keys]) => lib.topics.some(t => t.id === id) && keys.every(k => POSITIONS[k])) && CATEGORIES.length > 3);
}

/** The review room: its filters split everything there is, and leave nothing out. */
function roomChecks(app, r, gi, lib, check) {
  app.review = r; app.screens.courses = { ready: () => new Courses(lib, new GiArena(gi)) }; const kept = app.screens.courses.ready(); app.screens.courses.ready = () => kept;
  const room = Object.create(ReviewRoom.prototype); room.app = app; const cards = room.ready(), state = c => r.state(c.ref)[0], base = { q: '', state: 'all', wear: 'all', what: 'all', by: 'all' }, n = o => filter(cards, { ...base, ...o }, state).length, sum = (k, vs) => vs.reduce((s, v) => s + n({ [k]: v }), 0);
  check('review: all positions and moves are listed once', new Set(cards.map(c => c.id)).size === cards.length && r.all().every(x => room.byId.has(x.kind + ' ' + x.key)) && MOVES.every((m, i) => cards.some(c => c.ref.kind === 'gimove' && c.page.id === i)), `${cards.length} cards`);
  check('review: the filters leave nothing out', [sum('state', ['open', 'bad', 'ok']), sum('wear', ['gi', 'nogi']), sum('what', ['place', ...Object.keys(SECTIONS)])].every(x => x === cards.length) && n({ state: 'ok', by: 'you' }) + n({ state: 'ok', by: 'rec' }) === n({ state: 'ok' }), `${n({ state: 'open' })} open, ${n({ state: 'bad' })} need work, ${n({ state: 'ok' })} checked, ${n({ state: 'ok', by: 'you' })} by you`);
  check('review: every card has a picture and a page', cards.every(c => c.name && c.page.screen && (c.show.node?.frame || c.show.move || POSITIONS[c.show.key] || MOVES[c.show.film])));
  check('review: search and filters work together', n({ q: 'armbar', wear: 'gi' }) > 0 && n({ q: 'armbar', wear: 'gi' }) < n({ q: 'armbar' }));
}
