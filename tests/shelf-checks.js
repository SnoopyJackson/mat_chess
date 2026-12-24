// The library: nothing on the shelf may lead nowhere.
import { CONCEPTS } from '../src/learn/concepts.js';
import { KINDS, pick, shelf } from '../src/learn/shelf.js';
import { GiGraph } from '../src/gi/graph.js';
import { GiArena } from '../src/gi/arena.js';
import { POSITIONS } from '../src/gi/positions.js';
import { MOVES } from '../src/gi/moves.js';
import { finishChecks } from './finish-checks.js';
import { Learn } from '../src/ui/learn.js';

export function shelfChecks(g, lib, check) {
  const cards = shelf(lib, new GiArena(new GiGraph(g.nodes, {}, g.edges)), t => Learn.prototype.example.call({ lib }, t)), ids = new Set(cards.map(c => c.id)), count = k => cards.filter(c => c.id.startsWith(k)).length;
  check('every topic, gi position, gi move and concept is in the library', count('t:') === lib.topics.length && count('g:') === Object.keys(POSITIONS).length && count('m:') === MOVES.length && count('c:') === CONCEPTS.length, `${cards.length} cards`);
  finishChecks(g, lib, cards, check);
  check('the chosen no-gi positions and moves are all found', count('x:') === 75, count('x:'));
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
