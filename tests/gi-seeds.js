// Starting poses for gi positions GrappleMap has nothing close to. Each is put together from two bodies out of known
// positions (compose.js) and led into place; the text goes to src/gi/seeds.js, and positions.js closes the grips.
//   write(graph, gi) -> the text of src/gi/seeds.js
import { body, pair, settle } from './compose.js';
import { code } from './finishes.js';
import { J } from '../src/data/grapplemap.js';
import { axes } from '../src/gi/sites.js';

export const BUILD = {
  /** Behind and across them: the collar arm round the neck, a leg over the far shoulder, the other shin on the back, the trouser knee pulled in. */
  bow: ({ N }) => settle(pair(body(N[195].frame, 1), body(N[364].frame, 0, { face: -90, x: .3, z: .42 })), [
    { put: [['T.LShoulder', [.42, .42, 0], .2], ['T.RShoulder', [.4, .12, -.02], .2], ['T.LKnee', [-.28, .5, -.02], .3], ['T.LAnkle', [-.5, .2, .1], .2], ['T.RKnee', [-.2, .1, -.38], .2], ['T.RAnkle', [-.55, .08, -.25], .2], ['G.RKnee', [.45, .66, .14], .4], ['G.RAnkle', [.36, .42, -.26], .4], ['G.LKnee', [.02, .52, .42], .3], ['G.LAnkle', [-.1, .14, .24], .3], ['G.Neck', [.3, .46, .82], .3], ['G.Core', [.3, .24, .55], .3]], loose: .4 },
    { grips: ['G.R>T.collarL', 'G.L>T.kneeL'], put: [['G.Neck', [.3, .44, .82], .1], ['G.RAnkle', [.36, .36, -.24], .1]], steps: 1200 }]),
  /** Ribs on the back of the neck, one hand across the throat, the other holding the far wrist under them; legs walked toward the head. */
  clock: ({ at }) => settle(pair(body(at('side'), 0, { head: -140, x: .68, z: .86 }), at('turtle').slice(69)), [
    { put: [['T.Neck', [.2, .5, .42], .3], ['T.Head', [.06, .46, .3], .2], ['T.Core', [.45, .42, .62], .3], ['T.LHip', [.62, .22, .95], .3], ['T.RHip', [.76, .3, .8], .3], ['T.LKnee', [.85, .06, 1.2], .2], ['T.RKnee', [1.1, .12, .9], .2], ['T.LElbow', [.52, .1, .6], .3], ['T.RElbow', [-.02, .3, .25], .3], ['G.Neck', [.3, .22, .46], .1], ['G.Core', [.28, .38, .15], .1]], loose: .3 },
    { grips: ['T.L>G.collarR', 'T.R>G.sleeveR'], put: [['T.LElbow', [.5, .1, .56], .1], ['T.Core', [.42, .42, .6], .1], ['T.LHip', [.62, .22, .95], .1]], steps: 1200 }]),
  /** Hands next to each other like on a bat, body turned toward north-south so that the forearms cross. */
  baseball: ({ at }) => settle(pair(body(at('northsouth'), 0, { head: 170, x: .92, z: .4 }), at('kob').slice(69)), [
    { put: [['T.Neck', [.34, .46, .55], .3], ['T.Core', [.68, .42, .52], .3], ['T.LHip', [.96, .34, .66], .3], ['T.RHip', [1, .36, .44], .3], ['T.LElbow', [.5, .3, .82], .3], ['T.RElbow', [.5, .3, .3], .3], ['T.Head', [.18, .4, .55], .2]], loose: .3 },
    { grips: ['T.L>G.collarR', 'T.R>G.collarL'], near: [['T.LElbow', 'T.RElbow', .36]], put: [['T.Neck', [.34, .46, .55], .1]], steps: 1200 }]),
  /** One hand threaded under the near arm to the back of the collar, the other forearm laid across the throat with the elbow going to the mat. */
  papercutter: ({ at }) => settle(at('side'), [
    { put: [['T.RElbow', [.42, .1, -.02], .3], ['T.RHand', [.62, .05, .12], .3], ['G.RElbow', [.5, .3, -.12], .3], ['G.RHand', [.3, .42, 0], .2], ['T.LElbow', [.8, .16, .12], .3], ['T.LHand', [.62, .27, .36], .3], ['T.Neck', [.52, .42, .38], .1]], loose: .2 },
    { grips: ['T.R>G.nape', 'T.L>G.collarL'], put: [['T.LElbow', [.76, .1, .06], .2]], steps: 1200 }]),
  /** Head pulled down and under the forearm of the collar hand; the free hand goes behind the neck to that wrist. */
  loop: ({ at }) => settle(at('butterfly'), [
    { put: [['T.Neck', [.1, .45, -.3], .3], ['T.Head', [.14, .32, -.16], .3], ['T.Core', [.02, .45, -.62], .2], ['G.RElbow', [.26, .5, -.2], .3], ['G.RHand', [.02, .28, -.3], .2], ['G.LElbow', [-.24, .42, -.25], .2], ['G.LHand', [.02, .52, -.26], .2], ['G.Neck', [-.12, .6, 0], .2], ['G.Core', [-.15, .28, .08], .2], ['G.Head', [-.05, .72, -.12], .2]], loose: .3 },
    { grips: ['G.R>T.collarR'], near: [['G.LHand', 'G.RWrist', .09]], put: [['T.Head', [.14, .32, -.14], .05], ['G.RElbow', [.26, .5, -.2], .1]], steps: 1200 }]),
  /** Back control as it is, with the legs of the recorded body triangle: [left, up, front] as seen from the hips they lie round. */
  bodytriangle: ({ at }) => { const f = at('back'), A = axes(f, 0), legs = { LKnee: [.26, .29, .23], RKnee: [-.28, .16, .18], LAnkle: [-.14, .15, .16], RAnkle: [-.08, -.21, .14], LHeel: [-.1, .14, .08], RHeel: [-.01, -.16, .15], LToe: [-.15, -.01, .24], RToe: [-.19, -.23, .28] };
    return settle(f, [{ put: Object.entries(legs).filter(([j]) => j in J).map(([j, l]) => ['G.' + j, A.pelvis.map((v, i) => v + A.hipLeft[i] * l[0] + A.hipUp[i] * l[1] + A.hipFront[i] * l[2]), .4]), loose: .35 }, { grips: ['G.R>T.collarL', 'G.L>T.lapelR'] }]); },
};
/** The poses, in the middle of the mat. */
export function seeds(graph, gi) {
  const from = { N: graph.nodes, at: k => gi.position(k).frame };
  return Object.fromEntries(Object.entries(BUILD).map(([k, f]) => { const p = f(from), m = [0, 2].map(a => { let s = 0; for (let i = a; i < 138; i += 3) s += p[i] / 46; return s; }); return [k, p.map((v, i) => v - (i % 3 === 0 ? m[0] : i % 3 === 2 ? m[1] : 0))]; }));
}
export const write = (graph, gi) => `// Made by tests/gi-seeds.js, do not edit: starting poses for gi positions, in GrappleMap's own code for numbers.
const C62 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const read = s => Float32Array.from({ length: 138 }, (_, i) => (C62.indexOf(s[i * 2]) * 62 + C62.indexOf(s[i * 2 + 1])) / 1000 - (i % 3 === 1 ? 0 : 2));
const made = {}, TEXT = {
${Object.entries(seeds(graph, gi)).map(([k, f]) => `  ${k}: '${code(f).replace(/\s/g, '')}',`).join('\n')}
};
export const seed = key => (made[key] ||= { frame: read(TEXT[key]) });
`;
