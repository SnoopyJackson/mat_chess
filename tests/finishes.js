// Makes data/MatChess.txt: techniques GrappleMap does not have, in GrappleMap's own format. Each one starts from a
// GrappleMap position and says what is different; the pose solver of the gi mode does the rest.
//   T = player 0 (GrappleMap's "top"), G = player 1. put: places in the starting position's own space, in metres.
import { place } from '../src/data/flow.js';
import { J, applyTransform, identity } from '../src/data/grapplemap.js';
import { between, solve } from '../src/gi/pose.js';
import { axes, joint } from '../src/gi/sites.js';
import { run } from './gi-films.js';
import { motion } from './motion.js';

export const POSES = {
  'americana from side control': { from: 'side ctrl w/ near open elbow and crossface', tags: 'side_control americana bottom_supine top_kneeling',
    put: [['G.LElbow', [.5, .11, .65], .3], ['G.LWrist', [.75, .05, .67], .3], ['T.LElbow', [.86, .13, .5], .1], ['T.RElbow', [.3, .06, .5], .2], ['T.RWrist', [.56, .05, .55], .2], ['T.LWrist', [.8, .12, .62], .2], ['G.LFingers', [.9, .03, .7], .1]],
    near: [['T.LHand', 'G.LWrist', .06], ['T.RHand', 'T.LWrist', .065], ['T.Core', 'G.Core', .3]] },
  'americana from mount': { from: 'mount', tags: 'mount americana bottom_supine top_kneeling',
    first: { put: [['G.LElbow', [-.5, .3, .3], .4], ['G.LWrist', [-.5, .25, .55], .4], ['T.RElbow', [-.42, .06, .06], .4], ['T.RWrist', [-.44, .05, .32], .4], ['T.RHand', [-.44, .05, .4], .3]] },
    put: [['G.LElbow', [-.48, .13, .3], .3], ['G.LWrist', [-.5, .05, .55], .3], ['G.LFingers', [-.5, .03, .7], .1], ['T.LElbow', [-.2, .14, .72], .2], ['T.LWrist', [-.42, .12, .62], .2], ['T.RElbow', [-.42, .06, .06], .3], ['T.RWrist', [-.46, .05, .36], .3], ['T.Neck', [-.18, .33, .45], .1]],
    near: [['T.LHand', 'G.LWrist', .06], ['T.RHand', 'T.LWrist', .065]] },
  'ezekiel choke from mount': { from: 'mount w/ head&arm', tags: 'mount ezekiel bottom_supine top_kneeling',
    put: [['T.LElbow', [.13, .06, .5], .1], ['T.LWrist', [-.13, .04, .5], .2], ['T.RElbow', [-.32, .15, .45], .2], ['T.RWrist', [-.08, .22, .42], .3], ['T.RHand', [0, .21, .41], .3], ['T.Neck', [-.14, .37, .42], .1]],
    near: [['T.LHand', 'T.RElbow', .13], ['T.RHand', 'G.Neck', .125]] },
  'back control w/ body triangle': { from: 'straight back w/ seatbelt', tags: 'back seatbelt body_triangle',
    put: [['T.RKnee', [.68, .42, .12], .2], ['T.RAnkle', [.2, .42, .04], .3], ['T.LKnee', [.05, .44, .02], .2], ['T.LAnkle', [.22, .46, -.3], .1]],
    near: [['T.RAnkle', 'T.LKnee', .13], ['T.RAnkle', 'G.Core', .24]] },
  'rear naked choke w/ body triangle': { from: 'back control w/ body triangle', tags: 'back rear_naked_choke body_triangle',
    put: f => { const a = axes(f, 1), n = joint(f, 1, J.Neck), h = joint(f, 1, J.Head), p = (o, l, u, w) => [0, 1, 2].map(i => o[i] + a.chestLeft[i] * l + a.chestUp[i] * u + a.chestFront[i] * w);
      return [['T.LElbow', p(n, .02, .03, .17), .4], ['T.LWrist', p(n, -.2, .05, .06), .3], ['T.RElbow', p(n, -.33, .02, .06), .3], ['T.RWrist', p(h, -.17, .04, -.08), .2], ['T.RHand', p(h, -.09, .05, -.12), .2]]; },
    near: [['T.LHand', 'T.RElbow', .14], ['T.RHand', 'G.Head', .15], ['T.LElbow', 'G.Neck', .16]] },
  'straight ankle lock': { from: 'ashi', tags: 'ashi ankle_lock footsies',
    first: { put: [['T.LKnee', [.2, .45, .24], .3], ['T.LAnkle', [.56, .48, .2], .4], ['T.LToe', [.72, .5, .2], .3], ['G.RElbow', [.62, .16, .1], .4], ['G.RWrist', [.5, .14, .3], .4], ['G.LWrist', [.42, .15, .45], .3]] },
    put: [['T.LKnee', [.18, .37, .24], .2], ['T.LAnkle', [.57, .27, .21], .4], ['T.LToe', [.74, .29, .2], .3], ['T.LHeel', [.6, .19, .21], .2], ['G.RElbow', [.62, .22, .07], .3], ['G.RWrist', [.5, .16, .28], .3], ['G.Neck', [.76, .22, .46], .2], ['G.RKnee', [.06, .5, .1], .1]],
    near: [['G.LHand', 'G.RHand', .06], ['G.RToe', 'T.LHip', .16]] },
  'peruvian necktie': { from: 'sprawl w/ head&arm vs turtle', tags: 'peruvian_necktie bottom_kneeling front_headlock',
    put: [['T.RHip', [.17, .14, .27], .4], ['T.LHip', [-.03, .13, .28], .4], ['T.RKnee', [.07, .46, -.06], .3], ['T.RAnkle', [.08, .54, -.46], .4], ['T.LKnee', [-.13, .47, -.03], .3], ['T.LAnkle', [-.03, .54, -.44], .4], ['T.Core', [.09, .2, .43], .3], ['T.Neck', [.08, .5, .62], .2], ['T.RElbow', [.3, .2, .25], .1], ['T.LElbow', [-.18, .2, .25], .1], ['G.Head', [.05, .13, .08], .1], ['G.LElbow', [.16, .1, .1], .1]],
    near: [['T.LHand', 'T.RHand', .06], ['T.LHand', 'G.Neck', .13], ['T.RHand', 'G.Neck', .13]], loose: .3 },
  'buggy choke': { from: 'side control w/ bottom underhook', tags: 'side_control buggy_choke bottom_on_side',
    put: [['G.LKnee', [-.12, .56, .38], .4], ['G.LAnkle', [.14, .54, .04], .4], ['G.LElbow', [.1, .5, .44], .3], ['G.LHand', [-.12, .44, .46], .2], ['G.RKnee', [-.4, .42, -.1], .2], ['G.RAnkle', [-.58, .1, -.05], .2], ['G.LHip', [-.22, .3, .22], .3], ['G.RHip', [-.26, .1, .12], .2], ['T.RElbow', [-.12, .14, .4], .1]],
    near: [['G.LWrist', 'G.LKnee', .13], ['G.LElbow', 'T.Neck', .2]], loose: .3 },
  // Guards and back takes. turn: the guard player is first turned (degrees) and moved (metres) as one piece.
  'k-guard': { from: 'combat base vs freshly broken guard', tags: 'k_guard bottom_supine combat_base', turn: [65, 0, .24],
    put: [['G.LHip', [-.06, .12, .25], .4], ['G.RHip', [.11, .13, .23], .4], ['G.Core', [.04, .1, .48], .3], ['G.Neck', [.06, .22, .86], .2], ['G.Head', [.05, .36, .92], .1], ['G.RKnee', [.27, .5, .1], .3], ['G.RAnkle', [.13, .52, -.3], .4], ['G.LKnee', [.2, .26, -.08], .3], ['G.LAnkle', [-.14, .34, -.24], .4], ['G.LElbow', [-.2, .13, .2], .3], ['G.LWrist', [-.2, .17, -.06], .4], ['G.RElbow', [.18, .34, .38], .2]],
    near: [['G.RHand', 'T.RKnee', .12]], loose: .3 },
  'matrix': { from: 'crab ride w/ ankles vs hand posts', tags: 'matrix bottom_seated leg_hook',
    put: [['G.RKnee', [.05, .36, .04], .3], ['G.RAnkle', [.03, .27, .45], .4], ['G.LKnee', [.24, .5, .74], .3], ['G.LAnkle', [.02, .36, .5], .4], ['G.RHip', [.32, .1, .32], .3], ['G.LHip', [.33, .1, .5], .3]],
    near: [['G.LHand', 'T.LHip', .13], ['G.RHand', 'T.RHip', .13]], loose: .3 },
  'kiss of the dragon': { from: 'standing vs reverse dlr', tags: 'reverse_de_la_riva inverted top_standing', turn: [-80, .3, .05],
    put: [['G.LHip', [.36, .36, .2], .4], ['G.RHip', [.38, .36, .03], .4], ['G.Core', [.47, .2, .06], .3], ['G.Neck', [.72, .1, -.1], .3], ['G.Head', [.84, .12, -.18], .2], ['G.RKnee', [.6, .62, -.1], .3], ['G.RAnkle', [.3, .64, -.32], .4], ['G.LKnee', [.58, .66, .34], .3], ['G.LAnkle', [.8, .62, 0], .3], ['G.LElbow', [.55, .08, .3], .1]],
    near: [['G.RHand', 'T.LAnkle', .08]], loose: .3 },
  'false reap': { from: 'kiss of the dragon', tags: 'false_reap leg_entanglement inverted top_standing',
    first: { put: [['G.LHip', [.33, .34, .3], .4], ['G.RHip', [.38, .34, .12], .4], ['G.Core', [.42, .18, .08], .3], ['G.Neck', [.6, .12, -.22], .3], ['G.Head', [.68, .13, -.36], .2], ['G.RKnee', [.6, .6, -.02], .3], ['G.RAnkle', [.28, .6, -.28], .4], ['G.LKnee', [.36, .74, .2], .4], ['G.LAnkle', [.76, .84, .02], .4], ['G.LHand', [.24, .2, .02], .2], ['G.RHand', [.34, .14, -.24], .2]], loose: .4 },
    put: [['G.LAnkle', [.76, .84, .02], .1]], near: [['G.RHand', 'T.RHeel', .09], ['G.LHand', 'T.RAnkle', .12]], loose: .2 },
  'backside 50/50': { from: 'matrix', tags: 'backside_50_50 leg_entanglement heel_hook bottom_seated top_kneeling',
    first: { put: [['T.RKnee', [.38, .33, .5], .4], ['T.RAnkle', [.78, .42, .5], .4], ['T.LKnee', [-.1, .08, .86], .3], ['T.LAnkle', [.3, .08, .95], .3], ['G.LHip', [.5, .1, .63], .3], ['G.RHip', [.5, .1, .4], .3], ['G.Core', [.7, .2, .52], .3], ['G.Neck', [.98, .46, .52], .3], ['G.LKnee', [.2, .42, .74], .4], ['G.LAnkle', [.14, .56, .33], .4], ['G.RKnee', [.2, .42, .22], .3], ['G.RAnkle', [.06, .14, .42], .3], ['G.LHand', [.82, .42, .6], .2], ['G.RHand', [.84, .44, .42], .2]], loose: .4 },
    put: [['T.RAnkle', [.78, .42, .5], .1], ['G.Neck', [.98, .46, .52], .1]], near: [['G.RHand', 'T.RHeel', .07], ['G.LHand', 'T.RAnkle', .08], ['G.LAnkle', 'G.RKnee', .13]], loose: .2 },
  'gift wrap': { from: 'rolled onto side in mount', tags: 'mount technical_mount gift_wrap bottom_on_side',
    put: f => { const a = axes(f, 1), n = joint(f, 1, J.Neck), p = (l, u, w) => [0, 1, 2].map(i => n[i] + a.chestLeft[i] * l + a.chestUp[i] * u + a.chestFront[i] * w);
      return [['G.RElbow', p(-.06, -.04, .22), .4], ['G.RWrist', p(.17, .05, .1), .4], ['T.LElbow', p(.02, .1, -.24), .3], ['T.LWrist', p(.16, .08, -.03), .3]]; },
    near: [['T.LHand', 'G.RWrist', .065], ['T.RHand', 'G.RElbow', .1]] },
};
/** Turns and moves the guard player as one piece. */
function turned(f, [deg, dx, dz]) {
  const o = Float32Array.from(f), c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), m = [0, 2].map(k => (f[(23 + J.LHip) * 3 + k] + f[(23 + J.RHip) * 3 + k]) / 2);
  for (let i = 23; i < 46; i++) { const x = f[i * 3] - m[0], z = f[i * 3 + 2] - m[1]; o[i * 3] = m[0] + dx + c * x - s * z; o[i * 3 + 2] = m[1] + dz + s * x + c * z; }
  return o;
}
const made = new Map();
/** The pose of one finish. `first`: a stage before it, to thread an arm the right way round. */
export function make(graph, name) {
  if (made.has(name)) return made.get(name); const r = POSES[name]; let f = POSES[r.from] ? make(graph, r.from) : graph.nodes.find(n => n.title.toLowerCase() === r.from)?.frame; if (!f) throw new Error('No position ' + r.from);
  const facts = (q, g) => ({ near: q.near, apart: q.apart, beside: q.beside, folded: true, put: typeof q.put === 'function' ? q.put(g) : q.put });
  if (r.turn) f = turned(f, r.turn);
  if (r.first) f = solve(f, facts(r.first, f), { steps: 700, hold: .02, loose: r.first.loose || 0 });
  f = solve(f, facts(r, f), { steps: 1400, hold: .02, loose: r.loose || 0 }); made.set(name, f); return f;
}

/* ---------- getting in and out ---------- */
// from, to, title, who does it
const SIDE = 'side ctrl w/ near open elbow and crossface', CROSS = 'side control w/ head&arm', OPEN = 'straight back w/ seatbelt', HEAD = 'sprawl w/ head&arm vs turtle', UNDER = 'side control w/ bottom underhook',
  BROKEN = 'combat base vs freshly broken guard', SLX = 'single leg x w/ overhook', CRAB = 'crab ride w/ ankles vs hand posts', RDLR = 'standing vs reverse dlr', UNDERNEATH = 'crab ride w/ ankle control', ROLLED = 'rolled onto side in mount', LAP = 'seated back w/ seatbelt';
export const MOVES = [
  [SIDE, 'americana from side control', 'americana', 'top'], [CROSS, 'americana from side control', 'americana', 'top'],
  ['americana from side control', SIDE, 'escape, elbow back to the ribs', 'bottom'],
  ['mount', 'americana from mount', 'americana', 'top'], ['mount w/ head&arm', 'americana from mount', 'americana', 'top'],
  ['americana from mount', 'mount', 'escape, elbow back to the ribs', 'bottom'],
  ['mount w/ head&arm', 'ezekiel choke from mount', 'ezekiel choke', 'top'], ['mount', 'ezekiel choke from mount', 'ezekiel choke', 'top'],
  ['ezekiel choke from mount', 'mount w/ head&arm', 'escape, peel the choking hand', 'bottom'],
  [OPEN, 'back control w/ body triangle', 'body triangle', 'top'],
  ['back control w/ body triangle', 'closed guard w/ arm trapped', 'turn in to their guard', 'bottom', 'swap'],
  ['back control w/ body triangle', 'rear naked choke w/ body triangle', 'rear naked choke', 'top'],
  ['rear naked choke w/ body triangle', 'back control w/ body triangle', 'escape, strip the choking arm', 'bottom'],
  ['ashi', 'straight ankle lock', 'straight ankle lock', 'bottom'],
  ['straight ankle lock', 'ashi', 'escape, push the foot through', 'top'],
  [HEAD, 'peruvian necktie', 'peruvian necktie', 'top'],
  ['peruvian necktie', 'combat base vs butterfly', 'drive forward into their guard', 'bottom', 'swap'],
  [UNDER, 'buggy choke', 'buggy choke', 'bottom'],
  ['buggy choke', UNDER, 'escape, pull the head out', 'top'],
  ['back control w/ body triangle', OPEN, 'back to the hooks', 'top'],
  ['americana from side control', SIDE, 'back to side control', 'top'], ['americana from side control', CROSS, 'back to the crossface', 'top'],
  ['americana from mount', 'mount', 'back to mount', 'top'], ['americana from mount', 'mount w/ head&arm', 'back to the crossface', 'top'],
  ['ezekiel choke from mount', 'mount w/ head&arm', 'back to the crossface', 'top'], ['ezekiel choke from mount', 'mount', 'back to mount', 'top'],
  [BROKEN, 'k-guard', 'k-guard', 'bottom'], ['k-guard', BROKEN, 'escape, pull the knee back', 'top'],
  ['k-guard', 'matrix', 'matrix', 'bottom'], ['matrix', 'k-guard', 'escape, turn and face them', 'top'],
  [SLX, 'matrix', 'matrix', 'bottom'],
  ['matrix', CRAB, 'second hook, to crab ride', 'bottom'],
  [RDLR, 'kiss of the dragon', 'kiss of the dragon', 'bottom'], ['kiss of the dragon', 'standing vs supine w/ legs extended', 'step out and turn to face them', 'top'],
  ['kiss of the dragon', UNDERNEATH, 'come out behind', 'bottom'],
  [ROLLED, 'gift wrap', 'gift wrap', 'top'], ['mount', 'gift wrap', 'gift wrap', 'top'], ['gift wrap', '¼ clinch', 'knee in, to quarter guard', 'bottom'],
  ['gift wrap', 'back w/ arm trapped', 'take the back', 'top'], ['gift wrap', 'mount', 'back to mount', 'top'],
  // One group: K-guard, reverse De La Riva, false reap, matrix, backside 50/50.
  [RDLR, 'false reap', 'false reap', 'bottom'], ['k-guard', 'false reap', 'they stand up: false reap', 'bottom'], ['kiss of the dragon', 'false reap', 'leg over the hip, false reap', 'bottom'],
  ['false reap', 'standing vs supine w/ legs extended', 'step back and turn to face them', 'top'],
  ['false reap', 'backside 50/50', 'backside 50/50', 'bottom'], ['matrix', 'backside 50/50', 'backside 50/50', 'bottom'],
  ['false reap', 'kiss of the dragon', 'spin under to the back', 'bottom'], ['backside 50/50', 'matrix', 'back to the matrix', 'bottom'],
  ['backside 50/50', 'combat base vs butterfly', 'kick the leg free and face them', 'top'],
  // Coming out on top: the guard player ends in the other seat.
  ['matrix', 'turtle w/ seatbelt and near hook', 'climb to the back', 'bottom', 'swap'],
  [CRAB, 'turtle w/ seatbelt and near hook', 'climb up to the back', 'bottom', 'swap'], [UNDERNEATH, LAP, 'pull them down, to the back', 'bottom', 'swap'],
];
const at = (graph, name) => (POSES[name] ? make(graph, name) : graph.nodes.find(n => n.title.toLowerCase() === name).frame);
/** The frames of one move. The way out is the way in, backwards. */
export function film(graph, [from, to, title, , swap], n = 12) {
  const back = !!POSES[from] && /^(escape|back to)/.test(title), [a, b] = back ? [to, from] : [from, to], A = at(graph, a), B = at(graph, b);
  const start = POSES[b]?.from === a ? A : applyTransform(place({ frame: B }, { frame: A }, !!swap).t, A), r = POSES[b];
  const key = a + '>' + b; if (!films.has(key)) { const mid = r?.first && !POSES[a] ? solve(start, { put: r.first.put, folded: true }, { steps: 700, hold: .02 }) : null; films.set(key, mid ? [...between(start, mid, [], { n: Math.round(n * .55), folded: true }), ...between(mid, B, [], { n: Math.round(n * .55), folded: true }).slice(1)] : between(start, B, [], { n, folded: true })); }
  const f = films.get(key); return back ? [...f].reverse() : f;
}
const films = new Map();
/** Leads limbs round bodies where a film needs it (about ten seconds, in parallel), then keeps only the key frames. */
export async function polish(graph, ms = 9000, only = () => true) {
  const list = MOVES.filter(m => !/^(escape|back to)/.test(m[2]) && only(m)), jobs = list.map((m, id) => { const f = film(graph, m); return { id, a: f[0], target: f[f.length - 1], keep: [], routes: [], direct: { frames: f, keep: [], align: identity(), letGo: Infinity }, ms }; });
  for (const r of await run(jobs, 8)) films.set(list[r.id][0] + '>' + list[r.id][1], thin(r.frames));
  return MOVES.filter(m => !/^(escape|back to)/.test(m[2]) && only(m)).map(m => { const f = film(graph, m), q = motion(f); return `${m[0]} > ${m[1]}: ${f.length} frames, ${q.depth} mm ${q.where}, step ${q.step}, spin ${q.spin}, through: ${q.through}`; });
}
/** Drops frames that say nothing new: what is left still moves the same way and goes through nothing. */
export function thin(list, few = 8) {
  const first = motion(list), ok = f => { const q = motion(f); return !q.through.length && q.depth <= Math.max(100, first.depth + 8) && q.step <= 42; };
  const gap = (a, m, b) => { let d = 0; for (let k = 0; k < m.length; k += 3) d = Math.max(d, Math.hypot(...[0, 1, 2].map(n => m[k + n] - (a[k + n] + b[k + n]) / 2))); return d; };
  let f = list, left = new Set(list.slice(1, -1)); while (f.length > few && left.size) { const i = f.map((x, i) => [i, left.has(x) ? gap(f[i - 1], x, f[i + 1]) : 9]).sort((p, q) => p[1] - q[1])[0][0], x = f[i], next = f.filter(y => y !== x); left.delete(x); if (ok(next)) f = next; }
  return f;
}
const C62 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export const code = f => { let s = ''; if (f.some((v, i) => i % 3 !== 1 && Math.abs(v) > 1.84)) throw new Error('Too far from the middle of the mat'); for (let i = 0; i < f.length; i++) { const v = Math.max(0, Math.min(3843, Math.round((f[i] + (i % 3 === 1 ? 0 : 2)) * 1000))); s += C62[Math.floor(v / 62)] + C62[v % 62]; } return s.match(/.{69}/g).map(l => '    ' + l).join('\n'); };
/** The text of data/MatChess.txt. */
export function write(graph, only = () => true) {
  return [...Object.keys(POSES).filter(k => only([k, k])).map(k => `${k}\ntags: ${POSES[k].tags}\n${code(make(graph, k))}`),
    ...MOVES.filter(only).map(m => `${m[2]}\nproperties: ${m[3]}\n${film(graph, m).map(code).join('\n')}`)].join('\n') + '\n';
}
