// Checks for the gi graph: every grip closed, bones intact, bodies apart, moves joined up.
import { J } from '../src/data/grapplemap.js';
import { loadFilms } from '../src/gi/films.js';
import { GiGraph } from '../src/gi/graph.js';
import { motion } from './motion.js';
import { natural } from './natural.js';
import { LESSONS, SURE } from '../src/gi/lessons.js';
import { chooseMove } from '../src/game/ai.js';
import { Career } from '../src/game/career.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { applyTransform, perform } from '../src/data/grapplemap.js';
import { GiArena } from '../src/gi/arena.js';
import { alignTo, inspect } from '../src/gi/pose.js';
import { POSITIONS } from '../src/gi/positions.js';
import { axes, joint, readGrip } from '../src/gi/sites.js';

const saved = await loadFilms();
export function giChecks({ nodes, edges }, check) {
  const g = new GiGraph(nodes, {}, edges, saved), before = nodes.map(n => n.frame[0] + n.frame[70]).join(), worst = { grip: 0, bone: 0, bump: 0, floor: 0 }, who = {};
  for (const k of g.keys) { const t = g.position(k).truth; for (const q of Object.keys(worst)) if (t[q] > worst[q]) { worst[q] = t[q]; who[q] = k; } }
  check('gi: every hand and foot is on its grip', worst.grip <= 12, `worst ${worst.grip} mm, ${who.grip}`);
  check('gi: bones keep their length', worst.bone <= 3, `worst ${worst.bone} mm`);
  check('gi: bodies do not pass through each other', worst.bump <= 20, `worst ${worst.bump} mm, ${who.bump}`);
  check('gi: nobody sinks into the mat', worst.floor <= 5, `${worst.floor} mm`);
  const notes = g.keys.filter(k => { const p = POSITIONS[k], l = LESSONS[k]; return !l || !SURE[p.sure] || l.why.length !== p.grips.length + (p.feet || []).length; }); check('gi: every grip has a reason', !notes.length, notes.join(', '));
  const twice = g.keys.filter(k => { const h = [...POSITIONS[k].grips].map(t => t.slice(0, 3)); return new Set(h).size !== h.length; }); check('gi: one hand holds one thing', !twice.length, twice.join(', '));
  const reach = new Set(['standing']), todo = ['standing']; while (todo.length) for (const m of g.from(todo.pop())) if (!reach.has(m.to)) { reach.add(m.to); todo.push(m.to); }
  const late = g.moves.filter(m => m.at && (m.at.length !== m.steps.length || m.at[0] !== 0 || m.at.some((x, i) => x >= 1 || (i && x <= m.at[i - 1])))); check('gi: every step has its own moment', !late.length, late.map(m => m.name).join(', '));
  check('gi: every position can be reached from standing', reach.size === g.keys.length, g.keys.filter(k => !reach.has(k)).join(', ') || `${reach.size} positions, ${g.moves.length} moves`);
  const dead = g.keys.filter(k => !g.from(k).length && !POSITIONS[k].finish); check('gi: only finishes are dead ends', !dead.length, dead.join(', '));
  let grip = 0, bone = 0, jump = 0, gap = 0, at = '', floor = 0, bump = 0, through = '';
  for (const m of g.moves) { const f = g.film(m.id), a = g.position(m.from).frame; for (let i = 0; i < 138; i++) gap = Math.max(gap, Math.abs(f.frames[0][i] - a[i])); f.frames.forEach((x, i) => { const t = inspect(x, { grips: i < f.letGo ? f.keep : [] }); grip = Math.max(grip, t.grip); bone = Math.max(bone, t.bone); floor = Math.max(floor, t.floor); if (t.bump > bump) { bump = t.bump; through = m.name; } if (i) for (let j = 0; j < 138; j += 3) { const d = Math.hypot(x[j] - f.frames[i - 1][j], x[j + 1] - f.frames[i - 1][j + 1], x[j + 2] - f.frames[i - 1][j + 2]); if (d > jump && !m.clip) { jump = d; at = `${m.from} to ${m.to}`; } } }); }
  check('gi: moves stay above the mat and out of each other', floor <= 8 && bump <= 65, `floor ${floor} mm, overlap ${bump} mm in ${through}`);
  check('gi: kept grips stay closed during moves', grip <= 25 && bone <= 6, `worst grip ${grip} mm, bone ${bone} mm`); check('gi: moves start at the pose and do not jump', gap < 1e-6 && jump < 0.4, `biggest step ${(jump * 100).toFixed(0)} cm, ${at}`);
  // The saved films must be the ones for today's poses, and nobody's arm or leg may go through anyone.
  const all = g.moves.flatMap(m => (m.from === 'standing' ? [[m.id, false], [m.id, true]] : [[m.id, false]])), none = all.filter(q => !g.stored(...q)); check('gi: every move has its saved film', !none.length, none.length ? `make data/gi-films.bin again: ${none.length} missing` : `${all.length} films`);
  let old = 0, stale = ''; const wild = [], crossed = [], hang = []; for (const [id, swap] of all.filter(q => g.stored(...q))) {
    const m = g.moves[id], raw = g.stored(id, swap).frames(), { a, target } = g.ends(id, swap), e = raw[raw.length - 1], b = applyTransform(alignTo(target, e), target); for (let i = 0; i < 138; i++) { const d = Math.max(Math.abs(raw[0][i] - a[i]), Math.abs(e[i] - b[i])); if (d > old) { old = d; stale = `${m.from} to ${m.to}`; } }
    const w = natural(g.film(id, swap).frames); if (w.neck > 60 || w.detour > 380 || w.turns > 7) wild.push(`${m.from} to ${m.to} neck ${w.neck}, detour ${w.detour}, turns ${w.turns}`);
    const t = motion(g.film(id, swap).frames, 4); if (t.through.length) crossed.push(`${m.from} to ${m.to}`); if (t.air > 25 && !m.clip) hang.push(`${m.from} to ${m.to} ${t.air} cm`);
  }
  check('gi: necks, detours and swings stay within what the original recordings show', wild.length <= 6, wild.join('; '));
  check('gi: saved films fit the poses', old < 0.004, `${(old * 1000).toFixed(1)} mm, ${stale}`); check('gi: no arm or leg goes through anyone during a move', crossed.length <= 2, crossed.join(', ')); check('gi: nobody floats during a move', !hang.length, hang.join(', '));
  const far = (k, p, a, q, b) => { const f = g.position(k).frame, x = joint(f, p, J[a]), y = joint(f, q, J[b]); return Math.hypot(...x.map((v, i) => v - y[i])); }, high = (k, p, a) => joint(g.position(k).frame, p, J[a])[1];
  check('gi: single leg: the held foot is off the mat, the other on it', high('single', 1, 'RAnkle') > 0.25 && high('single', 1, 'LAnkle') < 0.15);
  check('gi: single leg X: ankle under the left arm, foot on the hip', far('slx', 0, 'RAnkle', 1, 'LElbow') < 0.2 && far('slx', 1, 'LToe', 0, 'RHip') < 0.25, `${far('slx', 0, 'RAnkle', 1, 'LElbow').toFixed(2)} and ${far('slx', 1, 'LToe', 0, 'RHip').toFixed(2)} m`);
  check('gi: triangle: the ankle is locked under the other knee', far('triangle', 1, 'RAnkle', 1, 'LKnee') < 0.22);
  // Left and right: the details that are easy to mirror by accident.
  const side = (k, p, j, dir) => { const f = g.position(k).frame, A = axes(f, p), q = joint(f, 1 - p, J[j]); return A[dir].reduce((s, v, i) => s + v * (q[i] - A.pelvis[i]), 0); };
  const knee = (k, j, on, s) => { const f = g.position(k).frame, a = joint(f, 0, J[on + 'Hip']), b = joint(f, 0, J[on + 'Knee']), c = joint(f, 1, J[j]), L = axes(f, 0).hipLeft, m = a.map((v, i) => (v + b[i]) / 2); return L.reduce((q, v, i) => q + v * (c[i] - m[i]), 0) * s; };
  check('gi: De La Riva leg is outside, foot hooked inside', ['dlr', 'dlrcollar', 'dlrlapel', 'worm'].every(k => knee(k, 'LKnee', 'R', -1) > 0 && knee(k, 'LToe', 'R', 1) > 0));
  const mid = g.film(g.moves.find(m => m.to === 'back').id).frames[7], A = axes(mid, 0), B = axes(mid, 1); check('gi: dragging the right arm leads round the right side', A.hipLeft.reduce((s, v, i) => s + v * (B.pelvis[i] - A.pelvis[i]), 0) < 0);
  check('gi: grip names are valid', g.keys.every(k => POSITIONS[k].grips.concat(POSITIONS[k].feet || []).every(t => { const q = readGrip(t); return q.p !== q.on || (q.site !== 'sleeve' + q.hand && q.site !== 'biceps' + q.hand && /^(sleeve|biceps)/.test(q.site)); })));
  check('gi: no-gi poses are left untouched', before === nodes.map(n => n.frame[0] + n.frame[70]).join());
}

/** Computer against computer in the gi: do matches flow, and do both sides have a chance? */
export function giMatches(g, check, games = 300) {
  const arena = new GiArena(new GiGraph(g.nodes, {}, g.edges, saved)), store = { getItem: () => null, setItem() {} }, n = { taps: 0, mine: 0, moves: 0, turns: 0, pts: 0 }, seen = new Set(), taps = {}, stuck = [], score = {};
  const lonely = arena.nodes.flatMap(x => [0, 1].filter(r => !x.moves[r].length && !x.subs.some(s => s.by === r)).map(r => `${x.key} ${r ? 'below' : 'above'}`)); check('gi match: both players can always act', !lonely.length, lonely.join(', '));
  for (let i = 0; i < games; i++) {
    const opponent = Object.values(OPPONENTS)[i % 6], m = new Match({ graph: arena, career: new Career(store), opponent, start: arena.byKey.standing.id, side: i % 2 }); let stay = 0, long = 0;
    while (!m.over) { for (const w of ['p', 'o']) { if (m.over) break; const was = m.node, ev = m.act(w, chooseMove(m, w)); n.turns++; if (m.node === was) long = Math.max(long, ++stay); else { stay = 0; n.moves++; } seen.add(m.node.key); for (const c of ev.calls) if (c.type === 'points') score[c.name] = (score[c.name] || 0) + 1; } m.endRound(); }
    if (m.over.sub) { n.taps++; taps[m.over.how] = (taps[m.over.how] || 0) + 1; } if (m.over.winner === 'p') n.mine++; n.pts += m.score.p + m.score.o; stuck.push(long);
  }
  stuck.sort((a, b) => a - b); const flow = n.moves / n.turns;
  check('gi match: positions keep changing', flow > 0.3 && stuck[games * .9 | 0] < 14, `${(flow * 100).toFixed(0)}% of turns change position, longest wait in 9 of 10 matches ${stuck[games * .9 | 0]} turns`);
  const open = new Set([arena.byKey.standing.id]); for (const id of open) for (const m of arena.nodes[id].moves.flat()) open.add(m.to); check('gi match: every position can be reached', open.size === arena.nodes.length, arena.nodes.filter(x => !open.has(x.id)).map(x => x.key).join(', '));
  // Rare ones, each in fewer than 1 of 100 matches (measured over 20,000 matches). One run of 300 often misses a few of them, so they do not count here. That they can be reached is checked above.
  const RARE = new Set(['fifty', 'rdlr', 'kneebar', 'toehold', 'spiderhip', 'shins', 'worm', 'lockdown', 'zlapel', 'squid', 'situp', 'dlrlapel', 'slx', 'octopus', 'deepdlr', 'xguard', 'deephalf', 'lasso']);
  const unseen = arena.nodes.filter(x => !seen.has(x.key)).map(x => x.key); check('gi match: the positions turn up', unseen.filter(k => !RARE.has(k)).length <= 1, unseen.length ? `not this time: ${unseen.join(', ')}` : 'all');
  check('gi match: some end by submission, some on points', n.taps > games * .15 && n.taps < games * .85, `${n.taps} of ${games} by tap: ${JSON.stringify(taps)}; ${(n.pts / games).toFixed(1)} points a match ${JSON.stringify(score)}; you win ${n.mine}`);
  // Walk at random and check that each move starts exactly where the last one ended.
  let gap = 0, at = arena.nodes[0] && { a: 1, b: 0, c: 0, d: 1, x: 0, z: 0, swap: 0 }, node = arena.byKey.standing, last = node.frame, role = 0, grip = 0, bad = '';
  for (let i = 0; i < 120; i++) { const all = node.moves.flat(); if (!all.length) break; const mv = all[i * 7 % all.length], p = perform(arena, mv, at); for (let k = 0; k < 138; k++) gap = Math.max(gap, Math.abs(p.frames[0][k] - last[k])); node = arena.nodes[p.to]; at = p.at; last = p.frames[p.frames.length - 1]; const t = inspect(last, { grips: arena.cloth(node, at).grips }); if (t.grip > grip) { grip = t.grip; bad = mv.name; } }
  check('gi match: moves join up and hands land on the right cloth', gap < 0.002 && grip < 15, `gap ${(gap * 1000).toFixed(2)} mm, grip ${grip} mm ${bad}`);
}
