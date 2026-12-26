// How much do arms and legs wave about in a movement? A limb that goes out and comes back travels much further than it has to.
import { J } from '../src/data/grapplemap.js';
import { axes } from '../src/gi/sites.js';

const at = (f, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]], sub = (a, b) => a.map((v, n) => v - b[n]), len = v => Math.hypot(...v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const LIMBS = [0, 1].flatMap(p => ['L', 'R'].flatMap(s => [[p, s + 'Hand', s + 'Shoulder', 'chest'], [p, s + 'Ankle', s + 'Hip', 'hip']]));
const way = l => l.slice(1).reduce((s, v, i) => s + len(sub(v, l[i])), 0), extra = l => way(l) - len(sub(l[l.length - 1], l[0]));
/** For each limb: cm it travels too much, seen in the room and seen from its own body, whichever is less. up: how far it rises above both ends, in cm. */
export function limbs(frames) {
  return LIMBS.map(([p, e, r, k]) => {
    const room = frames.map(f => at(f, p * 23 + J[e])), body = frames.map(f => { const a = axes(f, p), v = sub(at(f, p * 23 + J[e]), at(f, p * 23 + J[r])); return [a[k + 'Left'], a[k + 'Up'], a[k + 'Front']].map(d => dot(d, v)); });
    const ys = room.map(v => v[1]), top = Math.max(...ys);
    return { limb: 'TG'[p] + '.' + e, extra: Math.round(Math.min(extra(room), extra(body)) * 100), up: Math.round((top - Math.max(ys[0], ys[ys.length - 1])) * 100), when: +(ys.indexOf(top) / (ys.length - 1)).toFixed(2) };
  });
}
/** One number for a whole movement: the worst limb counts most, one that also rises into the air counts more. */
export function wave(frames) { const l = limbs(frames).map(x => ({ ...x, bad: x.extra + Math.max(0, x.up) * .8 })).sort((a, b) => b.bad - a.bad); return { score: Math.round(l[0].bad + l[1].bad * .5 + l[2].bad * .25), worst: l.slice(0, 3).map(x => `${x.limb} +${x.extra} up ${x.up}@${x.when}`).join(', ') }; }
