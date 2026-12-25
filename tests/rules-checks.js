// Checks for IBJJF scoring details, legal techniques, names, tournaments, belts and the move of the day.
import { Career } from '../src/game/career.js';
import { EVENTS, advance, enter, pairs, promotable, rival, terms } from '../src/game/cup.js';
import { understandMove } from '../src/game/language.js';
import { illegal, needs } from '../src/game/legal.js';
import { Match, growth } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { Scoring, clinched, zone } from '../src/game/scoring.js';
import { OPENING, findNode } from '../src/game/training.js';
import { KIND } from '../src/data/semantics.js';
import { ofDay, pool, streak, studied } from '../src/learn/daily.js';
import { ALL, ROLLS, fresh, lesson, mark, mistakes, picture, progress, question, roll, weakest } from '../src/learn/mind.js';
import { COACH, ORDERED, THEMES } from '../src/learn/coach.js';
import { POINTS } from '../src/learn/rolls.js';

const blank = saved => new Career({ getItem: () => (saved ? JSON.stringify(saved) : null), setItem() {} });
const total = c => c.filter(x => x.type === 'points').reduce((s, x) => s + x.n, 0);

export function rulesChecks(g, lib, check) {
  const at = t => { const n = findNode(g, t); if (!n) throw new Error('no position ' + t); return n; }, free = { p: false, o: false };
  /** p acts from one position into another; then o has a turn there. Returns the points called. */
  const play = (from, r0, to, r1, then = to, r2 = r1, trapped = free) => {
    const b = new Scoring(at(from), { p: r0, o: 1 - r0 }), rolesAt = r => ({ p: r, o: 1 - r });
    for (const w of ['p', 'o']) b.arrive(w, at(to), rolesAt(r1)[w], { node: at(from), role: rolesAt(r0)[w] }, w === 'p'); b.settle('p', { p: [], o: [] }, at(to), rolesAt(r1), free, false);
    const due = { p: [...b.pending.p], o: [...b.pending.o] };
    if (then !== to || r2 !== r1) for (const w of ['p', 'o']) b.arrive(w, at(then), rolesAt(r2)[w], { node: at(to), role: rolesAt(r1)[w] }, false);
    const calls = b.settle('o', due, at(then), rolesAt(r2), trapped, false); return { b, pts: total(calls), adv: b.adv.p, calls };
  };
  const stand = 'staredown', pin = 'loose traditional side control';
  check('takedown to side control: 2', play(stand, 0, pin, 0).pts === 2);
  const sat = play('standing vs seated', 0, pin, 0); check('someone already seated: a guard pass, not a takedown', sat.pts === 3, sat.calls.map(c => c.name).join(', '));
  const front = g.nodes.find(n => n.family === 'turtle' && !clinched(n) && !n.vague), behind = g.nodes.find(n => n.family === 'turtle' && clinched(n) && !n.vague && !zone(n));
  check('all fours, in front: no takedown yet', play(stand, 0, front.title, 0).pts === 0, front.name);
  check('all fours, from behind: takedown 2', play(stand, 0, behind.title, 0).pts === 2, behind.name);
  const late = new Scoring(at(stand), { p: 0, o: 1 }), R = { p: 0, o: 1 };
  for (const w of ['p', 'o']) late.arrive(w, front, R[w], { node: at(stand), role: R[w] }, w === 'p'); for (const w of ['p', 'o']) late.arrive(w, behind, R[w], { node: front, role: R[w] }, w === 'p');
  check('getting behind later completes the takedown', late.pending.p.some(h => h.key === 'down'));
  check('mounted triangle is not mount', zone(at('mounted triangle')) === null); check('reverse knee on belly does not score as knee on belly', zone(at('reverse knee on belly')).what === 'side');
  const hook = g.nodes.find(n => zone(n)?.what === 'hook' && zone(n).by === 0), h = play(stand, 0, hook.title, 0); h.b.close();
  check('back with one hook: advantage, not 4', h.b.points.p <= 2 && h.b.adv.p === 1, `${hook.name}: ${h.b.points.p} points, ${h.b.adv.p} advantage`);
  check('caught in a submission: no points and no advantage', (x => x.pts === 0 && x.adv === 0)(play('half guard shell', 0, pin, 0, 'half guard shell', 0, { p: true, o: false })));
  const bell = new Scoring(at(stand), R); bell.pending.p = [{ key: 'down', name: 'Takedown', points: 2 }, { key: 'pass', name: 'Guard pass', points: 3 }]; bell.close({ p: true, o: false }); check('time up while caught: one advantage only', bell.adv.p === 1);

  const still = (title, side) => { const m = new Match({ graph: g, career: blank(), opponent: OPPONENTS.kenji, start: at(title).id, side }); m.stamina.p = 50; for (let i = 0; i < 9; i++) m.act('p', m.options('p').find(a => a.type === 'brace')); return m; };
  check('holding mount is not stalling', still('mount', 0).board.pen.p === 0); check('holding side control is stalling', still(pin, 0).board.pen.p === 3);

  const fin = name => ({ type: 'finish', sub: { name } });
  check('heel hook: brown belt without the gi, never in it', needs(fin('Heel hook'), false) === 3 && !!illegal(fin('Heel hook'), 4, true));
  check('neck crank and twister: never', [0, 4].every(b => illegal(fin('Neck crank'), b) && illegal(fin('Twister'), b))); check('kneebar and toe hold: from brown', !!illegal(fin('Kneebar'), 2) && !illegal(fin('Toe hold'), 3)); check('armbar and choke: every belt', !illegal(fin('Armbar'), 0) && !illegal(fin('Rear naked choke'), 0));
  let slip = 0, empty = 0; for (const n of g.nodes) for (const side of [0, 1]) { const m = new Match({ graph: g, career: blank(), opponent: OPPONENTS.kenji, start: n.id, side, event: { belt: 0, rounds: 12, skill: 0 } }), o = m.options('p', true); slip += o.filter(x => illegal(x, 0)).length; empty += !o.length; }
  check('white belt tournaments offer legal techniques only', !slip && !empty, `${slip} illegal`);
  check('rivals grow more slowly than you', [2, 4, 7, 13, 25].every(l => growth(l) * 6 <= (l - 1) * 2));

  /* names */
  const names = g.nodes.map(n => n.name); check('every position has its own name', new Set(names.map(x => x.toLowerCase())).size === names.length);
  const dup = g.nodes.flatMap(n => [0, 1].filter(r => { const a = [...n.moves[r], ...n.extra[r]].map(m => m.name.toLowerCase()); return new Set(a).size !== a.length; })); check('no two moves share a name in one place', !dup.length, dup.length);
  const all = [...names, ...lib.moves.map(x => x.move.name)], raw = all.filter(x => /\bw\/|\bvs\b|\bctrl\b|\bkob\b|scramble|undefined|\\|^undo/i.test(x)); check('no shorthand left in names', !raw.length, raw.slice(0, 5).join(', '));
  check('old names still find things', ['closed guard homie', 'side ctrl', 'kob', 'rnc'].every(q => { const r = lib.search(q); return Object.values(r).some(l => l.length); }));
  const m0 = new Match({ graph: g, career: blank(), opponent: OPPONENTS.kenji, start: findNode(g, OPENING).id }); check('typing finds renamed moves', understandMove('pull guard', m0.options('p', true), KIND)[0]?.name.startsWith('Pull'));
  check('original names are kept for saved notes', lib.moves.every(x => x.move.old) && g.nodes.every(n => n.old));

  /* tournaments and belts */
  let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647, runCup = (id, belt, wins) => { const c = enter(id, { belt, gi: false }, rng); for (const w of wins) { if (!rival(c)) break; advance(c, w, rng); } return c; };
  check('three wins is gold', runCup('local', 0, [true, true, true]).place === 'gold'); check('losing the final is silver, the semi-final bronze, the first match nothing', runCup('local', 0, [true, true, false]).place === 'silver' && runCup('local', 0, [true, false]).place === 'bronze' && runCup('local', 0, [false]).place === 'out');
  const odd = []; for (const e of EVENTS) for (let i = 0; i < 40; i++) { const c = enter(e.id, { belt: 4, gi: false }, rng), ok = new Set(c.draw).size === 8 && c.draw.every(k => k === 'you' || OPPONENTS[k]) && pairs(c, 0).length === 4 && terms(c).rounds === 20; advance(c, i % 2 > 0, rng); if (!ok || (c.place && c.rounds.map(r => r.length).join() !== '4,2,1') || c.rounds[0].some(k => !c.draw.includes(k))) odd.push(e.id); } check('every bracket fills up and finishes', !odd.length, odd.join());
  check('belts limit which events you can enter', enter('worlds', { belt: 2 }) === null && !!enter('worlds', { belt: 3 }));
  const old = blank({ level: 8, xp: 5, points: 0 }); check('an older save keeps its belt', old.belt === 2 && old.stripes === 1, `belt ${old.belt}, stripes ${old.stripes}`);
  const c = blank(); c.data.level = 5; check('four stripes alone is not a promotion', !c.promote()); c.data.medals.push({ event: 'local', medal: 'bronze', belt: 0 }, { event: 'local', medal: 'silver', belt: 0 }); check('two medals are not enough', !promotable(c.data, c.stripes)); c.data.medals.push({ event: 'local', medal: 'gold', belt: 0 }); check('stripes and gold earn a belt', c.promote() && c.belt === 1 && c.stripes === 0 && !c.promote());

  /* train your mind */
  const qs = ALL.map(q => [q, question('s:' + q.id, lib)]), lostq = qs.filter(([q, x]) => !x.node || x.options.length !== 4 || x.options.filter(o => o.right).length !== 1 || [q.ok, ...q.no].some(a => a.length > 2 && !x.options.find(o => o.text === a[0]).path)).map(([q]) => q.id); check('every situation has a position, four answers and its films', !lostq.length && qs.length === 58, lostq.join(', ') || `${qs.length} situations`);
  /** How good things are for you at the end of a run of moves, compared with the start. */
  const swing = (x, path) => { let role = x.role, at = x.node; const good = (n, r) => (r ? -1 : 1) * n.hold + n.subs.reduce((t, s) => t + (s.by === r ? 3 : -3), 0), a = good(at, role); for (const y of path) { role = y.move.role === role ? y.move.destRole : 1 - y.move.destRole; at = y.to; } return good(at, role) - a; };
  // 0.6 is what the position score puts between any half guard and any open guard, even one that is half passed: too coarse to count.
  // A takedown still under way has no score that says who is winning, so those are left out.
  const wrongway = qs.flatMap(([q, x]) => { const best = x.options.find(o => o.right); const mid = p => p[p.length - 1].to.family === 'shot'; return x.options.filter(o => !o.right && o.path && best.path && !mid(o.path) && !mid(best.path) && swing(x, o.path) >= swing(x, best.path) + 0.7).map(o => `${q.id}: ${o.text} (${swing(x, o.path).toFixed(1)} against ${swing(x, best.path).toFixed(1)})`); }); check('no wrong answer ends clearly better than the best one', !wrongway.length, wrongway.join('; '));
  const shot = g.nodes.find(n => n.title === 'low double leg'), own = r => [...shot.moves[r], ...shot.extra[r]].filter(m => /sprawl/i.test(m.old)).length; check('the sprawl belongs to the defender', own(0) === 0 && own(1) > 0, `${own(0)} and ${own(1)}`);
  const days = pool(lib), st = fresh(), D = 500, L1 = lesson(st, lib, D); check('a first lesson: five new questions, white belt situations with other kinds between them', L1.length === 5 && L1.filter(id => id[0] === 's').length === 3 && L1.filter(id => id[0] === 's').every(id => ALL.find(q => 's:' + q.id === id).belt === 0), L1.join(', '));
  mark(st, L1[0], false, D); L1.slice(1).forEach(id => mark(st, id, true, D)); mark(st, L1[1], true, D); check('answers come back after growing gaps', st.cards[L1[0]].due === D + 1 && st.cards[L1[1]].due === D + 1 && mark(st, L1[1], true, D + 1).due === D + 4 && mark(st, L1[1], true, D + 4).due === D + 11 && mark(st, L1[1], false, D + 11).due === D + 12);
  const s2 = fresh(); let double = 0, short = 0, repeat = 0; for (let d = D; d < D + 90; d++) { const l = lesson(s2, lib, d); if (l.length !== 5) short++; if (new Set(l).size !== l.length) double++; l.forEach((id, i) => mark(s2, id, (d + i) % 6 > 0, d)); repeat += l.filter(id => s2.cards[id].seen > 1).length; } check('90 days of lessons stay full, varied and mixed with reviews', !double && !short && repeat > 60 && ALL.every(q => s2.cards['s:' + q.id]), `${Object.keys(s2.cards).length} different cards, ${repeat} reviews`);
  const mixed = qs.flatMap(([q, x]) => x.options.filter(o => o.path && (o.path[0].move.role === x.role) !== o.right && !/^Release leg/.test(o.path[0].move.name)).map(o => `${q.id}: ${o.text}`)); check('you make the right move, they punish the wrong one', !mixed.length, mixed.join('; '));
  const tell = ALL.filter(q => q.ok[0].length > Math.max(...q.no.map(a => a[0].length))); check('the right answer is not given away by its length', tell.length <= ALL.length * 0.4, `longest in ${tell.length} of ${ALL.length}`);
  check('every situation has a theme, a hint and something to read', ALL.every(q => THEMES[COACH[q.id]?.[0]] && COACH[q.id][2] && lib.topics.some(t => t.id === COACH[q.id][1])) && new Set(ALL.map(q => q.id)).size === ALL.length);
  const jumble = ORDERED.map(t => question('o:' + t, lib)).filter(q => q.steps.length !== 4 || !q.node || q.options.every((o, i) => o === q.steps[i]) || q.options.some(o => !q.steps.includes(o))); check('step questions have four steps, mixed up', !jumble.length, `${ORDERED.length} techniques`);
  const sums = POINTS.map(p => { const q = question('r:' + p[0], lib); let role = q.role, at = q.node; for (const y of q.items || []) { role = y.move.role === role ? y.move.destRole : 1 - y.move.destRole; at = y.to; } return [p[0], p[5], new Scoring(q.node, { p: q.role, o: 1 - q.role }).worth('p', at, role, { node: q.node, role: q.role }, true).reduce((t, h) => t + h.points, 0), q.options.filter(o => o.right).length]; }); check('points questions agree with the scoring', sums.every(([, a, b, n]) => a === b && n === 1), sums.filter(([, a, b]) => a !== b).join('; '));
  const runs = ROLLS.map(r => roll(r.id, lib)), torn = runs.flatMap(r => r.steps.filter(s => !s.joined || (s.moves.length && !s.lead)).map(s => `${r.id}: ${s.id}`)); check('exchanges: each question starts where the last answer ended', torn.join() === 'hipbump: s:bumpguillotine,hipbump: s:bumpsweep,legs: s:heel' && runs.every(r => r.steps.every(s => ALL.some(q => 's:' + q.id === s.id))), torn.join(', '));
  const s4 = fresh(), only = lesson(s4, lib, D, 'legs'); check('practising one theme asks about that theme', only.length === 5 && Object.keys(THEMES).every(t => lesson(fresh(), lib, D, t).length === 5), only.join(', '));
  mark(s4, only[0], false, D); mark(s4, only[1], true, D, true); check('a hint helps without counting as known for days, a miss is listed', s4.cards[only[1]].due === D + 1 && !s4.cards[only[1]].miss && mistakes(s4, lib).join() === only[0]);
  for (let i = 0; i < 4; i++) mark(s4, only[0], false, D); check('the weakest theme is found', weakest(progress(s4, lib))?.id === 'legs' && weakest(progress(fresh(), lib)) === null && progress(s4, lib).every(r => r.of > 0));
  const vague = days.filter((x, i) => { const q = question('n:' + x.item.key, lib); return q.options.length !== 4 || new Set(q.options.map(o => o.text)).size !== 4 || q.options.filter(o => o.right).length !== 1; }); check('techniques to recognise have one right answer', !vague.length, vague.length);
  const s3 = fresh(), p1 = picture(s3, lib, D); mark(s3, p1, true, D); const p2 = picture(s3, lib, D); check('visualization brings new moves, then repeats', p1 !== p2 && picture(s3, lib, D + 1) === p1);

  /* move of the day */
  const seen = new Set(days.map((_, i) => ofDay(lib, 20000 + i).item.key)); check('move of the day: no repeats until all are shown', seen.size === days.length && days.length > 60, `${days.length} days`);
  check('move of the day can be opened', days.every(x => lib.byId.get(x.item.key)));
  const a = studied({}, 10), b = studied(a, 11); check('daily streak counts, holds and breaks', b.streak === 2 && studied(b, 11) === b && streak(b, 12) === 2 && streak(b, 13) === 0 && studied(b, 14).streak === 1);
}
