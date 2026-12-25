// Open http://localhost:8377/tests/ to run. Checks the graph and plays simulated matches.
import { loadGraph } from '../src/data/load.js';
import { applyTransform, identity, perform } from '../src/data/grapplemap.js';
import { Match } from '../src/game/match.js';
import { Career } from '../src/game/career.js';
import { chooseMove } from '../src/game/ai.js';
import { OPPONENTS, isBest } from '../src/game/opponents.js';
import { KITS } from '../src/render/kits.js';
import { VENUES } from '../src/render/venues.js';
import { GUIDE } from '../src/learn/guide.js';
import { asText, choices, draft, extend, newPlan, planned, tidy, walk } from '../src/learn/plan.js';
import * as synth from '../src/audio/synth.js';
import { TRACKS, playBar } from '../src/audio/tracks.js';
import { DRILLS, OPENING, findNode, makeRoute, shortest } from '../src/game/training.js';
import { zone } from '../src/game/scoring.js';
import { Library } from '../src/learn/library.js';
import { captions, contacts } from '../src/learn/contacts.js';
import { understandMove } from '../src/game/language.js';
import { KIND } from '../src/data/semantics.js';
import { STRIKE } from '../src/data/sense.js';
import { crew } from './crew.js';
import { rulesChecks } from './rules-checks.js';
import { shelfChecks } from './shelf-checks.js';
import { courseChecks } from './course-checks.js';

const out = [], check = (name, ok, info = '') => out.push([ok, `${ok ? 'ok  ' : 'FAIL'} ${name}${info !== '' ? '  (' + info + ')' : ''}`]);
const blank = () => new Career({ getItem: () => null, setItem() {} });
export function simulate(graph, opp, n, career = blank(), drill = null) {
  const r = { p: 0, o: 0, d: 0, subs: 0, rounds: 0, pts: 0, nodes: new Set(), kinds: {}, how: {}, landed: 0, tries: 0, end: 0 };
  for (let i = 0; i < n; i++) {
    const m = new Match({ graph, career, opponent: OPPONENTS[opp], start: findNode(graph, drill ? drill.start : OPENING).id, side: drill ? drill.side : i % 2, drill });
    while (!m.over) {
      for (const w of ['p', 'o']) {
        if (m.over) break;
        const saved = m.opponent; if (w === 'p') m.opponent = { ...saved, likes: {}, loves: {} };
        const a = chooseMove(m, w); m.opponent = saved;
        const ev = m.act(w, a); m.checkGoal(); r.tries++; r.kinds[a.type === 'move' ? a.kind : a.type] = (r.kinds[a.type === 'move' ? a.kind : a.type] || 0) + 1;
        if (['crit', 'success'].includes(ev.outcome)) r.landed++;
      }
      m.endRound();
    }
    r[m.over.winner]++; if (m.over.sub) { r.subs++; r.how[m.over.how] = (r.how[m.over.how] || 0) + 1; }
    r.rounds += m.round - 1; r.pts += m.score.p + m.score.o; r.end += (m.stamina.p + m.stamina.o) / 2; m.history.forEach(x => r.nodes.add(x));
  }
  return { ...r, nodes: r.nodes.size, rounds: r.rounds / n, pts: r.pts / n, end: r.end / n, landed: r.landed / r.tries };
}
/** Walk one match by hand with fixed dice and look at what the referee calls. */
function scoringChecks(g) {
  const HI = 0.999, LO = 0.3, start = (title, side) => new Match({ graph: g, career: blank(), opponent: OPPONENTS.kenji, start: findNode(g, title).id, side });
  const roll = (m, ...r) => { m.rng = () => r.shift() ?? 0.5; }, land = (m, w, test) => { const a = m.options(w).find(test); roll(m, HI, LO); return a && m.act(w, a); };
  const seek = test => { for (const n of g.nodes) for (const role of [0, 1]) for (const mv of n.moves[role]) if (!mv.undo && test(n, role, mv, g.nodes[mv.to])) return [n, role, mv]; };
  const run1 = (name, pts, find) => {
    const [n, role, mv] = seek(find), m = new Match({ graph: g, career: blank(), opponent: OPPONENTS.kenji, start: n.id, side: role });
    land(m, 'p', a => a.id === mv.id); const early = m.score.p; m.act('o', m.options('o').find(a => a.type === 'brace'));
    check(`${name} scores ${pts} once held`, early === 0 && m.score.p === pts, `${mv.name}: ${early} then ${m.score.p}`);
  };
  const plain = n => !n.subs.length, side = n => zone(n)?.what === 'side' && zone(n).by === 0;
  run1('takedown', 2, (n, r, mv, to) => n.family === 'standing' && mv.destRole === 0 && side(to) && plain(to));
  run1('guard pass', 3, (n, r, mv, to) => r === 0 && n.family === 'half' && mv.destRole === 0 && side(to) && plain(to));
  run1('mount', 4, (n, r, mv, to) => r === 0 && n.family === 'side' && mv.destRole === 0 && zone(to)?.what === 'mount' && plain(to));
  run1('sweep', 2, (n, r, mv, to) => r === 1 && n.family === 'butterfly' && mv.destRole === 0 && to.family === 'half');
  const m = start('loose traditional side control', 0); m.stamina.p = 50; for (let i = 0; i < 9; i++) m.act('p', m.options('p').find(a => a.type === 'brace'));
  check('stalling is penalised', m.board.pen.p === 3 && m.score.o === 2 && m.board.adv.o === 1, `penalties ${m.board.pen.p}, gave ${m.score.o} points`);
  const e = seek((n, r, mv, to) => r === 0 && n.family === 'half' && mv.destRole === 0 && side(to) && plain(to) && to.moves[1].some(x => ['half', 'closed', 'open'].includes(g.nodes[x.to].family)));
  if (e) { const k = new Match({ graph: g, career: blank(), opponent: OPPONENTS.kenji, start: e[0].id, side: 0 }); land(k, 'p', a => a.id === e[2].id); land(k, 'o', a => ['half', 'closed', 'open'].includes(a.dest?.family)); check('an escaped pass is only an advantage', k.score.p === 0 && k.board.adv.p === 1, `${k.score.p} points, ${k.board.adv.p} advantage`); }
}
/** A slow part on its own worker: resolves with its results. */
const part = name => new Promise((done, fail) => { const w = new Worker(new URL('part-worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { w.terminate(); done(data); }; w.onerror = e => { w.terminate(); fail(new Error(`${name}: ${e.message || 'worker failed'}`)); }; w.postMessage(name); });
export async function run() {
  const parts = ['extra', 'gi', 'matches'].map(part); parts.forEach(p => p.catch(() => {})); // awaited at the end
  const matches = crew([...Object.keys(OPPONENTS).map(opp => ({ opp, n: 150 })), ...[0, 2, 4].map(belt => ({ opp: 'gordon', n: 60, event: { belt, rounds: 12 + belt * 2, skill: 0 } })), ...[1, 13].flatMap(level => ['marcos', 'luiza', 'kenji'].map(opp => ({ opp, level, n: 100 })))]); // in the background while the rest runs
  const g = await loadGraph(new URL('../data/GrappleMap.txt', import.meta.url));
  check('every position loaded', g.nodes.length > 700, g.nodes.length);
  check('every transition loaded', g.edges.length > 1400, g.edges.length);
  const playable = new Set(g.nodes.flatMap(n => [...n.moves.flat(), ...n.extra.flat()].map(m => m.edge)).filter(e => typeof e === 'number'));
  check('transitions playable', playable.size >= g.edges.length - g.edges.filter(e => e.title === 'tap' || STRIKE.test(e.title)).length - 5, `${playable.size}/${g.edges.length}, taps and strikes left out`);
  let gap = 0, roleBad = 0;
  for (const n of g.nodes) for (const m of n.moves.flat()) {
    const t = perform(g, m, identity()), end = applyTransform(t.at, g.nodes[t.to].frame);
    for (let i = 0; i < 138; i++) gap = Math.max(gap, Math.abs(t.frames[0][i] - n.frame[i]), Math.abs(t.frames[t.frames.length - 1][i] - end[i]));
    if (m.destRole !== (m.role ^ t.at.swap)) roleBad++;
  }
  check('poses join up between moves', gap < 0.05, `worst gap ${(gap * 100).toFixed(1)} cm`);
  check('roles follow the bodies', roleBad === 0, roleBad);
  // Finishing moves must be offered to the player who ends up applying them.
  let right = 0, wrong = 0;
  for (const n of g.nodes) if (!n.subs.length) for (const m of n.moves.flat()) { const s = g.nodes[m.to].subs[0]; if (!m.undo && s?.tight > 0.6) (s.by === m.destRole ? right++ : wrong++); }
  check('attacks belong to the attacker', wrong < right * 0.2, `${right} right, ${wrong} walk into one`);
  const stuck = g.nodes.flatMap(n => [0, 1].filter(r => n.moves[r].length < 2).map(() => n.name)), side = g.nodes.filter(n => n.family === 'side' && !n.subs.length);
  const idle = g.nodes.flatMap(n => [0, 1].filter(r => !n.moves[r].length && !n.subs.length).map(r => `/`)), dead = g.nodes.filter(n => !n.moves[0].length && !n.moves[1].length && !n.subs.length);
  check('somebody can always move', !dead.length && idle.length < g.nodes.length * 0.09, `${idle.length} of ${g.nodes.length * 2} seats have to wait, ${stuck.length} have fewer than two ways on; nobody can move in ${dead.length} places`);
  check('top side control can advance', side.filter(n => n.moves[0].some(m => m.gain > 0.3)).length > side.length * 0.85, `${side.filter(n => n.moves[0].some(m => m.gain > 0.3)).length} of ${side.length}`);
  scoringChecks(g);
  for (const d of DRILLS) check(`drill start exists: ${d.name}`, !!findNode(g, d.start));
  for (let i = 0; i < 20; i++) { const r = makeRoute(g, i); if (shortest(g, r.start).get(r.goal) !== r.best) check('route is solvable', false); }
  check('routes are solvable', true);
  const lib = new Library(g), empty = lib.topics.filter(t => !t.positions.length && !t.moves.length), gone = lib.topics.filter(t => t.show.node === null || ('node' in t.show && !t.show.node) || ('item' in t.show && !t.show.item));
  check('every learning topic has something to watch', !empty.length && !gone.length, [...empty, ...gone].map(t => t.id).join(', ') || lib.topics.length + ' topics');
  rulesChecks(g, lib, check);
  shelfChecks(g, lib, check); courseChecks(g, lib, check);
  const asks = ['knee slice', 'armbar', 'de la riva', 'half guard', 'single leg', 'rnc', 'kimura', 'mount escape', 'heel hook'], lost = asks.filter(q => !lib.search(q).topic.length);
  check('common searches find a topic', !lost.length, lost.join(', '));
  check('steps can be described', lib.moves.every(x => captions(x.edge.frames, 0).every(s => s.length > 5)));
  const swap = s => s.replace(/left|right/g, w => (w === 'left' ? 'right' : 'left')), say = f => contacts(f, 0).map(c => c.part + c.target).sort().join();
  const flipped = g.nodes.filter(n => say(applyTransform({ ...identity(), a: -1 }, n.frame)) !== contacts(n.frame, 0).map(c => swap(c.part + c.target)).sort().join());
  check('mirror view swaps left and right', flipped.length < g.nodes.length * 0.05, `${flipped.length} differ`);
  const bare = lib.topics.filter(t => { const q = GUIDE[t.id]; return !q || q.how.length < 4 || q.fix.length < 2 || !q.when || !q.drill; });
  check('every topic is explained step by step', !bare.length, bare.map(t => t.id).join(', '));
  const odd = Object.entries(OPPONENTS).filter(([, o]) => !KITS[o.kit] || !VENUES[o.venue] || !o.best).map(([k]) => k); check('every opponent has a kit, a venue and a signature', !odd.length, odd.join(', ') || Object.keys(OPPONENTS).length + ' opponents');
  const named = lib.moves.map(x => ({ type: 'move', name: x.move.name, old: x.move.old, dest: x.to })), few = Object.entries(OPPONENTS).map(([k, o]) => [k, named.filter(a => isBest(o, a)).length / named.length]).filter(([, s]) => s < 0.01 || s > 0.3);
  check('signature moves exist but stay special', !few.length, few.map(([k, s]) => `${k} ${(s * 100).toFixed(0)}%`).join(', '));
  let bad = 0, longest = 0;
  for (const n of g.nodes.filter(n => !n.vague)) for (const role of [0, 1]) {
    const plan = newPlan('Test', n.id, role); draft(plan, lib); const all = walk(plan); longest = Math.max(longest, all.length);
    for (const [s] of all) for (const k of s.kids) { const x = lib.byId.get(k.via); if (x.from.id !== s.pos || x.to.id !== k.pos || x.move.role !== (k.by === 'you' ? s.role : 1 - s.role)) bad++; }
    const again = tidy(JSON.parse(JSON.stringify(plan)), lib); if (walk(again).length !== all.length) bad++;
  }
  check('suggested game plans connect and survive saving', bad === 0 && longest > 4, `${bad} broken, longest ${longest}`);
  const p0 = newPlan('Broken', 5, 0); p0.root.kids.push({ pos: 9, role: 0, via: 'nope/0', by: 'you', kids: [] }); check('a damaged plan is repaired', walk(tidy(p0, lib)).length === 1);
  const p1 = newPlan('Hints', findNode(g, OPENING).id, 0), pick = choices(lib, p1.root, 'you')[0]; extend(p1.root, pick, 'you');
  const hm = new Match({ graph: g, career: blank(), opponent: OPPONENTS.gordon, start: p1.root.pos, side: 0 }); check('plan moves are recognised in a match', hm.options('p', true).some(o => planned(p1, lib, hm.node, 0, o) === 'yes'), asText(p1, lib).split('\n').pop().trim());
  for (const tr of TRACKS) {
    const misfit = tr.sections.filter(s => [...(s.lead || []), ...(s.flute || [])].some(e => e.at + e.len > s.bars * 4 + 1e-6)); let peak = 0, sum = 0, n = 0, nan = 0;
    const s = tr.sections.find(q => q.peak) || tr.sections[0], c = new OfflineAudioContext(1, 22050 * 8, 22050), out = c.createGain(); out.gain.value = 0.6; out.connect(c.destination); const r = synth.rack(c, out, 60 / tr.bpm); let at = 0; for (let b = 0; at < 8; b++) at += playBar(r, synth, tr, s, b % s.bars, at);
    for (const v of (await c.startRendering()).getChannelData(0)) { if (v !== v) nan++; peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; }
    check(`music plays: ${tr.name}`, !nan && !misfit.length && sum / n > 1e-4 && peak < 1.6, `peak ${peak.toFixed(2)}, loudness ${Math.sqrt(sum / n).toFixed(2)}`);
  }
  const m = new Match({ graph: g, career: blank(), opponent: OPPONENTS.dmitri, start: findNode(g, OPENING).id });
  const said = understandMove('I shoot for a dubble leg', m.options('p'), KIND)[0];
  check('plain words are understood', !!said, said?.name);
  for (const p of parts) for (const c of await p) check(...c);
  const all = await matches, wins = l => all.filter(r => r.level === l).reduce((s, r) => s + r.win, 0); check('levelling up makes you win more', wins(13) > wins(1) * 1.15, `level 1: ${wins(1)} of 300, level 13: ${wins(13)} of 300`);
  for (const r of all) if (r.level) continue; else if (r.id < Object.keys(OPPONENTS).length) check(`simulated matches vs ${r.opp} all finish`, r.win + r.lose + r.draw === 150, `you ${r.win}, them ${r.lose}, submissions ${r.subs}, ${(r.pts / 150).toFixed(1)} points a match`);
    else check('tournament matches stay legal', r.games === 60 && !r.banned, JSON.stringify(r.how));
  return out;
}
const pre = document.getElementById('out');
if (pre) run().then(o => { pre.innerHTML = o.map(([ok, t]) => `<span class="${ok ? '' : 'bad'}">${t.replace(/</g, '&lt;')}</span>`).join('\n'); }, e => { pre.textContent = e.stack; });
