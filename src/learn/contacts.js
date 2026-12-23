// Reads grips, hooks and movement off the 3D bodies, and puts them into words.
import { at, dist, mix, toSegment } from '../data/anatomy.js';
import { J } from '../data/grapplemap.js';

const SIDES = [['L', 'left'], ['R', 'right']];
// What a hand, foot or knee can be holding: [name, kind, reach in metres]. Points beat the segments between them.
const POINTS = [['Wrist', 'wrist', 0.12], ['Elbow', 'elbow', 0.13], ['Ankle', 'ankle', 0.13], ['Toe', 'foot', 0.11], ['Knee', 'knee', 0.15], ['Shoulder', 'shoulder', 0.15], ['Hip', 'hip', 0.16]];
const LIMBS = [['Elbow', 'Wrist', 'forearm', 0.1], ['Shoulder', 'Elbow', 'upper arm', 0.11], ['Hip', 'Knee', 'thigh', 0.15], ['Knee', 'Ankle', 'shin', 0.12]];

function touching(f, q, point, slack = 1) {
  let best = null; const offer = (name, d, reach) => { const k = d / (reach * slack); if (k < 1 && (!best || k < best.k)) best = { name, k }; };
  for (const [s, side] of SIDES) {
    for (const [j, name, r] of POINTS) offer(`${side} ${name}`, dist(point, at(f, q, J[s + j])), r);
    for (const [a, b, name, r] of LIMBS) offer(`${side} ${name}`, toSegment(point, at(f, q, J[s + a]), at(f, q, J[s + b])) + 0.02, r);
  }
  offer('neck', dist(point, at(f, q, J.Neck)), 0.16); offer('head', dist(point, at(f, q, J.Head)), 0.17);
  offer('body', toSegment(point, at(f, q, J.Core), at(f, q, J.Neck)) + 0.02, 0.2);
  return best?.name || null;
}

/** Everything body p is holding on the other body: [{ id, part, verb, target, joint }]. */
export function contacts(f, p) {
  const q = 1 - p, out = [], hand = s => mix(at(f, p, J[s + 'Wrist']), at(f, p, J[s + 'Hand']), 0.6);
  const locked = Math.min(dist(hand('L'), hand('R')), dist(hand('L'), at(f, p, J.RWrist)), dist(hand('R'), at(f, p, J.LWrist))) < 0.11;
  const neck = s => toSegment(at(f, q, J.Neck), at(f, p, J[s + 'Elbow']), at(f, p, J[s + 'Wrist'])) < 0.13;
  if (locked) {
    const t = neck('L') || neck('R') ? 'neck' : touching(f, q, mix(hand('L'), hand('R'), 0.5), 1.7);
    if (t) out.push({ id: 'hands', part: 'Both hands', verb: 'locked together at', target: t, joint: J.RHand });
  } else for (const [s, side] of SIDES) {
    if (neck(s)) { out.push({ id: s + 'hand', part: `${side} arm`, verb: 'around', target: 'neck', joint: J[s + 'Wrist'] }); continue; }
    const t = touching(f, q, hand(s)); if (t) out.push({ id: s + 'hand', part: `${side} hand`, verb: 'on', target: t, joint: J[s + 'Hand'] });
  }
  for (const [s, side] of SIDES) {
    const foot = touching(f, q, at(f, p, J[s + 'Ankle']), 1.05), knee = touching(f, q, at(f, p, J[s + 'Knee']), 0.95);
    if (foot) out.push({ id: s + 'foot', part: `${side} foot`, verb: /thigh|knee|hip|shin/.test(foot) ? 'hooked on' : 'against', target: foot, joint: J[s + 'Ankle'] });
    if (knee && /body|hip|shoulder|head|neck|upper arm/.test(knee)) out.push({ id: s + 'knee', part: `${side} knee`, verb: 'against', target: knee, joint: J[s + 'Knee'] });
  }
  return out;
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const phrase = (c, whose = 'their') => `${cap(c.part)} ${c.verb} ${whose} ${c.target}`;

const GROUPS = [['hips', J.Core], ['head', J.Head], ['left foot', J.LAnkle], ['right foot', J.RAnkle], ['left hand', J.LHand], ['right hand', J.RHand]];
function biggest(a, b, p) {
  let best = null;
  for (const [name, j] of GROUPS) {
    const from = at(a, p, j), to = at(b, p, j), d = dist(from, to) * (name === 'hips' ? 1.6 : 1);
    if (d < 0.14 || (best && d <= best.d)) continue;
    const up = to[1] - from[1], c = at(b, 1 - p, J.Core), near = Math.hypot(to[0] - c[0], to[2] - c[2]) - Math.hypot(from[0] - c[0], from[2] - c[2]);
    const s = name === 'hips' ? '' : 's', how = Math.abs(up) > 0.45 * dist(from, to) ? (up > 0 ? `lift${s}` : `drop${s}`) : near < -0.08 ? `move${s} in close` : near > 0.08 ? `move${s} away` : `circle${s} around`;
    best = { d, text: `${name} ${how}` };
  }
  return best;
}

/** What changes for body p between two keyframes, most telling first. */
function changes(a, b, p, mine) {
  const was = new Map(contacts(a, p).map(c => [c.id, c])), now = new Map(contacts(b, p).map(c => [c.id, c])), out = [], poss = mine ? 'their' : 'your', own = mine ? 'your' : 'their';
  for (const [id, c] of now) { const o = was.get(id); if (!o || (o.target !== c.target && o.target.split(' ').pop() !== c.target.split(' ').pop())) out.push(`${own} ${c.part.toLowerCase()} ${id === 'hands' ? 'lock at' : /foot/.test(id) ? (c.verb === 'hooked on' ? 'hooks' : 'presses') : /knee/.test(id) ? 'presses' : c.verb === 'around' ? 'goes around' : 'takes'} ${poss} ${c.target}`); }
  if (out.length < 2) for (const [id, c] of was) if (!now.has(id) && /hand/.test(id) && !(id !== 'hands' && now.has('hands'))) { out.push(`${own} ${c.part.toLowerCase()} let${id === 'hands' ? '' : 's'} go of ${poss} ${c.target}`); break; }
  const big = biggest(a, b, p); if (big && out.length < 3) out.push(`${own} ${big.text}`);
  return out;
}

/** One caption per keyframe after the first, from the view of the player doing the move. */
export function captions(frames, p) {
  return frames.slice(1).map((b, i) => {
    const mine = changes(frames[i], b, p, true).slice(0, 3), theirs = changes(frames[i], b, 1 - p, false).slice(0, mine.length ? 1 : 2);
    const all = [...mine, ...theirs]; return all.length ? cap(all.join('; ')) + '.' : 'Small adjustment.';
  });
}
