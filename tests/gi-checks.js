// Checks for the gi graph: every grip closed, bones intact, bodies apart, moves joined up.
import { J } from '../src/data/grapplemap.js';
import { GiGraph } from '../src/gi/graph.js';
import { LESSONS, SURE } from '../src/gi/lessons.js';
import { chooseMove } from '../src/game/ai.js';
import { Career } from '../src/game/career.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { perform } from '../src/data/grapplemap.js';
import { GiArena } from '../src/gi/arena.js';
import { inspect } from '../src/gi/pose.js';
import { POSITIONS } from '../src/gi/positions.js';
import { axes, joint, readGrip } from '../src/gi/sites.js';

export function giChecks({ nodes, edges }, check) {
  const g = new GiGraph(nodes, {}, edges), before = nodes.map(n => n.frame[0] + n.frame[70]).join(), worst = { grip: 0, bone: 0, bump: 0, floor: 0 }, who = {};
  for (const k of g.keys) { const t = g.position(k).truth; for (const q of Object.keys(worst)) if (t[q] > worst[q]) { worst[q] = t[q]; who[q] = k; } }
  check('gi: every hand and foot is on its grip', worst.grip <= 12, `worst ${worst.grip} mm, ${who.grip}`);
  check('gi: bones keep their length', worst.bone <= 3, `worst ${worst.bone} mm`);
  check('gi: bodies do not pass through each other', worst.bump <= 20, `worst ${worst.bump} mm, ${who.bump}`);
  check('gi: nobody sinks into the mat', worst.floor <= 5, `${worst.floor} mm`);
  const notes = g.keys.filter(k => { const p = POSITIONS[k], l = LESSONS[k]; return !l || !SURE[p.sure] || l.why.length !== p.grips.length + (p.feet || []).length; }); check('gi: every grip has a reason', !notes.length, notes.join(', '));
  const twice = g.keys.filter(k => { const h = [...POSITIONS[k].grips].map(t => t.slice(0, 3)); return new Set(h).size !== h.length; }); check('gi: one hand holds one thing', !twice.length, twice.join(', '));
  const reach = new Set(['standing']), todo = ['standing']; while (todo.length) for (const m of g.from(todo.pop())) if (!reach.has(m.to)) { reach.add(m.to); todo.push(m.to); }
  check('gi: every position can be reached from standing', reach.size === g.keys.length, g.keys.filter(k => !reach.has(k)).join(', ') || `${reach.size} positions, ${g.moves.length} moves`);
  const dead = g.keys.filter(k => !g.from(k).length && !POSITIONS[k].finish); check('gi: only finishes are dead ends', !dead.length, dead.join(', '));
  let grip = 0, bone = 0, jump = 0, gap = 0, at = '', floor = 0, bump = 0, through = '';
  for (const m of g.moves) { const f = g.film(m.id), a = g.position(m.from).frame; for (let i = 0; i < 138; i++) gap = Math.max(gap, Math.abs(f.frames[0][i] - a[i])); f.frames.forEach((x, i) => { const t = inspect(x, { grips: i < f.letGo ? f.keep : [] }); grip = Math.max(grip, t.grip); bone = Math.max(bone, t.bone); floor = Math.max(floor, t.floor); if (t.bump > bump) { bump = t.bump; through = m.name; } if (i) for (let j = 0; j < 138; j += 3) { const d = Math.hypot(x[j] - f.frames[i - 1][j], x[j + 1] - f.frames[i - 1][j + 1], x[j + 2] - f.frames[i - 1][j + 2]); if (d > jump && !m.clip) { jump = d; at = `${m.from} to ${m.to}`; } } }); }
  check('gi: moves stay above the mat and out of each other', floor <= 8 && bump <= 65, `floor ${floor} mm, overlap ${bump} mm in ${through}`);
  check('gi: kept grips stay closed during moves', grip <= 25 && bone <= 6, `worst grip ${grip} mm, bone ${bone} mm`); check('gi: moves start at the pose and do not jump', gap < 1e-6 && jump < 0.4, `biggest step ${(jump * 100).toFixed(0)} cm, ${at}`);
  // Left and right: the details that are easy to mirror by accident.
  const side = (k, p, j, dir) => { const f = g.position(k).frame, A = axes(f, p), q = joint(f, 1 - p, J[j]); return A[dir].reduce((s, v, i) => s + v * (q[i] - A.pelvis[i]), 0); };
  const knee = (k, j, on, s) => { const f = g.position(k).frame, a = joint(f, 0, J[on + 'Hip']), b = joint(f, 0, J[on + 'Knee']), c = joint(f, 1, J[j]), L = axes(f, 0).hipLeft, m = a.map((v, i) => (v + b[i]) / 2); return L.reduce((q, v, i) => q + v * (c[i] - m[i]), 0) * s; };
  check('gi: De La Riva leg is outside, foot hooked inside', ['dlr', 'dlrcollar', 'dlrlapel', 'worm'].every(k => knee(k, 'LKnee', 'R', -1) > 0 && knee(k, 'LToe', 'R', 1) > 0));
  const mid = g.film(g.moves.find(m => m.to === 'back').id).frames[7], A = axes(mid, 0), B = axes(mid, 1); check('gi: dragging the right arm leads round the right side', A.hipLeft.reduce((s, v, i) => s + v * (B.pelvis[i] - A.pelvis[i]), 0) < 0);
  check('gi: grip names are valid', g.keys.every(k => POSITIONS[k].grips.concat(POSITIONS[k].feet || []).every(t => readGrip(t).p !== readGrip(t).on)));
  check('gi: no-gi poses are left untouched', before === nodes.map(n => n.frame[0] + n.frame[70]).join());
}

/** Computer against computer in the gi: do matches flow, and do both sides have a chance? */
export function giMatches(g, check, games = 300) {
  const arena = new GiArena(new GiGraph(g.nodes, {}, g.edges)), store = { getItem: () => null, setItem() {} }, n = { taps: 0, mine: 0, moves: 0, turns: 0, pts: 0 }, seen = new Set(), taps = {}, stuck = [], score = {};
  const lonely = arena.nodes.flatMap(x => [0, 1].filter(r => !x.moves[r].length && !x.subs.some(s => s.by === r)).map(r => `${x.key} ${r ? 'below' : 'above'}`)); check('gi match: both players can always act', !lonely.length, lonely.join(', '));
  for (let i = 0; i < games; i++) {
    const opponent = Object.values(OPPONENTS)[i % 6], m = new Match({ graph: arena, career: new Career(store), opponent, start: arena.byKey.standing.id, side: i % 2 }); let stay = 0, long = 0;
    while (!m.over) { for (const w of ['p', 'o']) { if (m.over) break; const was = m.node, ev = m.act(w, chooseMove(m, w)); n.turns++; if (m.node === was) long = Math.max(long, ++stay); else { stay = 0; n.moves++; } seen.add(m.node.key); for (const c of ev.calls) if (c.type === 'points') score[c.name] = (score[c.name] || 0) + 1; } m.endRound(); }
    if (m.over.sub) { n.taps++; taps[m.over.how] = (taps[m.over.how] || 0) + 1; } if (m.over.winner === 'p') n.mine++; n.pts += m.score.p + m.score.o; stuck.push(long);
  }
  stuck.sort((a, b) => a - b); const flow = n.moves / n.turns;
  check('gi match: positions keep changing', flow > 0.3 && stuck[games * .9 | 0] < 14, `${(flow * 100).toFixed(0)}% of turns change position, longest wait in 9 of 10 matches ${stuck[games * .9 | 0]} turns`);
  check('gi match: every position turns up', seen.size === arena.nodes.length, arena.nodes.filter(x => !seen.has(x.key)).map(x => x.key).join(', '));
  check('gi match: some end by submission, some on points', n.taps > games * .15 && n.taps < games * .85, `${n.taps} of ${games} by tap: ${JSON.stringify(taps)}; ${(n.pts / games).toFixed(1)} points a match ${JSON.stringify(score)}; you win ${n.mine}`);
  // Walk at random and check that each move starts exactly where the last one ended.
  let gap = 0, at = arena.nodes[0] && { a: 1, b: 0, c: 0, d: 1, x: 0, z: 0, swap: 0 }, node = arena.byKey.standing, last = node.frame, role = 0, grip = 0, bad = '';
  for (let i = 0; i < 120; i++) { const all = node.moves.flat(); if (!all.length) break; const mv = all[i * 7 % all.length], p = perform(arena, mv, at); for (let k = 0; k < 138; k++) gap = Math.max(gap, Math.abs(p.frames[0][k] - last[k])); node = arena.nodes[p.to]; at = p.at; last = p.frames[p.frames.length - 1]; const t = inspect(last, { grips: arena.cloth(node, at).grips }); if (t.grip > grip) { grip = t.grip; bad = mv.name; } }
  check('gi match: moves join up and hands land on the right cloth', gap < 0.002 && grip < 15, `gap ${(gap * 1000).toFixed(2)} mm, grip ${grip} mm ${bad}`);
}
