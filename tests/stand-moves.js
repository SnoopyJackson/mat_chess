// The key poses of the takedowns in stand.js.
export const TAKEDOWNS = {
  'body lock takedown': { start: 80, keys: [
    { name: 'step round', n: 4, T: { shift: [.04, 0, .1] }, put: { 'T.RAnkle': ['G.LAnkle', .12, '=.09', .24], 'T.RKnee': ['G.LKnee', -.02, 0, .22], 'T.LAnkle': ['T.LAnkle', .12, 0, .05] } },
    { name: 'hook', n: 3, both: { lean: [10, 0], pivot: 'G.LAnkle' }, put: { 'T.RAnkle': ['G.LAnkle', .16, .1, -.06], 'T.RKnee': ['G.LKnee', .06, -.03, .17], 'G.LAnkle': ['G.LAnkle', -.08, .02, 0] } },
    { name: 'fall', n: 3, both: { lean: [32, 8], pivot: 'G.RAnkle' }, put: { 'T.RAnkle': ['T.RAnkle', -.1, .05, 0], 'G.LAnkle': ['G.LAnkle', -.12, .1, 0], 'T.LAnkle': ['T.LAnkle', .1, '=.12', 0, .4] } },
    { name: 'down', n: 3, both: { lean: [30, 8], pivot: 'G.RAnkle', shift: [0, -.06, 0] }, put: { 'T.LAnkle': ['T.LAnkle', .1, '=.1', 0, .4] } },
    { name: 'land', n: 3, clip: [1129, 3] }, { n: 3, clip: [1129, 5] }, { n: 3, land: 538 },
  ] },
  'kouchi gari': { start: 54, keys: [
    { name: 'step in', n: 4, T: { shift: [.12, 0, .05] }, put: { 'T.RAnkle': ['T.RAnkle', .38, '=.1', .05] } },
    { name: 'hook', n: 3, both: { lean: [8, 0] }, put: { 'T.LAnkle': ['G.LAnkle', .12, '=.1', -.08], 'T.LKnee': ['G.LKnee', -.08, -.06, -.12] } },
    { name: 'reap', n: 3, G: { lean: [26, 10], pivot: 'G.RAnkle' }, T: { lean: [16, 0] }, put: { 'G.LAnkle': ['G.LAnkle', -.3, .1, .08], 'T.LAnkle': ['G.LAnkle', -.18, .1, -.04], 'T.RAnkle': ['T.RAnkle', 0, '=.09', .04, .6], 'T.RKnee': ['T.RKnee', .08, -.05, .03] } },
    { name: 'fall', n: 3, G: { lean: [34, 6], pivot: 'G.RAnkle', shift: [0, -.08, 0] }, T: { lean: [20, 0], shift: [.12, -.1, 0] }, put: { 'T.RAnkle': ['T.RAnkle', .02, '=.09', .04, .6], 'T.LAnkle': ['T.LAnkle', 0, '=.14', 0, .4], 'T.RKnee': ['T.RKnee', .1, -.05, .03] } },
    { name: 'land', n: 4, land: 307, mirror: true, with: 'G' },
  ] },
  'kosoto gari': { start: 54, keys: [
    { name: 'step out', n: 4, T: { shift: [.08, 0, .12] }, put: { 'T.LAnkle': ['T.LAnkle', .02, 0, .2], 'T.RAnkle': ['T.RAnkle', .25, '=.1', .1] } },
    { name: 'reap', n: 3, G: { lean: [10, 25] }, put: { 'T.RAnkle': ['G.LAnkle', .14, '=.1', .08], 'T.RKnee': ['G.LKnee', 0, -.03, .2] } },
    { name: 'off', n: 3, G: { lean: [28, 25], pivot: 'G.RAnkle' }, T: { lean: [8, 0] }, put: { 'G.LAnkle': ['G.LAnkle', -.35, .22, -.08], 'T.RAnkle': ['G.LAnkle', -.25, .2, 0] } },
    { name: 'fall', n: 3, G: { lean: [38, 15], pivot: 'G.RAnkle', shift: [0, -.08, 0] }, T: { lean: [18, 10], shift: [.1, -.08, .1] } },
    { name: 'land', n: 5, land: 193, mirror: true, with: 'G' },
  ] },
  'foot sweep': { start: 407, keys: [
    { name: 'step', n: 4, T: { shift: [.22, 0, -.05] }, put: { 'T.RAnkle': ['T.RAnkle', .3, '=.09', .05], 'T.LAnkle': ['T.LAnkle', .2, '=.15', 0] } },
    { name: 'sweep', n: 3, put: { 'T.LAnkle': ['G.RAnkle', -.02, '=.1', -.12], 'T.LKnee': ['T.LKnee', .15, -.05, -.05], 'G.RAnkle': ['G.RAnkle', 0, .03, .08] } },
    { name: 'through', n: 3, G: { lean: [22, -95], pivot: 'G.LAnkle' }, T: { turn: -12 }, put: { 'G.RAnkle': ['G.RAnkle', 0, .15, .42], 'T.LAnkle': ['G.RAnkle', -.02, .12, .28] } },
    { name: 'fall', n: 3, clip: [839, 2], only: 'G', with: 'G', G: { shift: [-.05, 0, .05] }, T: { lean: [10, -20] }, put: { 'T.LAnkle': ['T.LAnkle', -.05, '=.1', -.15] } },
    { name: 'land', n: 5, land: 193, with: 'G' },
  ] },
  'low single': { start: 94, keys: [
    { name: 'drop', n: 4, T: { shift: [.25, -.3, .05], lean: [30, 0], pivot: 'T.Core' }, put: { 'T.LKnee': ['T.LKnee', .2, '=.12', .1], 'T.LAnkle': ['T.LAnkle', .02, '=.1', .1] } },
    { name: 'catch', n: 3, T: { shift: [.3, -.3, .05], lean: [28, 0], pivot: 'T.Core' }, put: { 'T.RKnee': ['G.LAnkle', -.55, '=.07', .2], 'T.LKnee': ['G.LAnkle', -.5, '=.07', -.2], 'T.RShoulder': ['G.LAnkle', -.2, '=.36', .06], 'T.Neck': ['G.LAnkle', -.14, '=.42', .2], 'T.LShoulder': ['G.LAnkle', -.26, '=.4', -.15] }, near: [['T.RHand', 'G.LHeel', .09], ['T.LHand', 'G.LAnkle', .12]] },
    { name: 'drive', n: 3, G: { lean: [32, 5], pivot: 'G.RAnkle', shift: [0, -.12, 0] }, T: { shift: [.12, 0, 0] }, put: { 'G.LAnkle': ['G.LAnkle', -.05, .12, 0] }, near: [['T.RHand', 'G.LHeel', .09], ['T.LHand', 'G.LAnkle', .12]] },
    { name: 'sit', n: 5, clip: [1022, 2, { swap: true }] }, { n: 3, clip: [1022, 3, { swap: true }] }, { name: 'stand', n: 3, land: 443 },
  ] },
  'run the pipe': { start: 452, keys: [
    { name: 'leg in', n: 3, T: { shift: [-.05, .03, 0] }, put: { 'G.RAnkle': ['G.RAnkle', -.25, .12, 0], 'T.RAnkle': ['T.RAnkle', -.1, 0, .1] } },
    { name: 'back step', n: 4, T: { turn: 40, shift: [-.15, -.08, .05] }, G: { lean: [6, 180] }, put: { 'T.LAnkle': ['T.LAnkle', -.35, '=.09', .1] }, near: [['T.LHand', 'G.RKnee', .14], ['T.RHand', 'G.RKnee', .14]] },
    { name: 'circle', n: 4, clip: [1094, 2] }, { n: 3, clip: [1094, 3] }, { n: 3, clip: [1094, 4] }, { name: 'down', n: 3, land: 663 },
  ] },
  'tree top': { start: 442, keys: [
    { name: 'lift', n: 4, T: { lean: [-8, 0], shift: [0, .03, 0] }, put: { 'G.RAnkle': ['T.Core', .1, '=1.05', -.1], 'G.RKnee': ['G.RKnee', .05, .12, 0] }, near: [['T.LHand', 'G.RAnkle', .1], ['T.RHand', 'G.RHeel', .1]] },
    { name: 'high', n: 3, T: { lean: [-6, 0], shift: [.05, .04, 0] }, G: { lean: [14, 0], pivot: 'G.LAnkle' }, put: { 'G.RAnkle': ['T.Core', .16, '=1.35', 0] }, near: [['T.LHand', 'G.RAnkle', .1], ['T.RHand', 'G.RHeel', .1]] },
    { name: 'walk', n: 3, T: { shift: [.2, 0, 0] }, G: { lean: [34, 0], pivot: 'G.LAnkle', shift: [.1, -.1, 0] }, put: { 'G.RAnkle': ['T.Core', .2, '=1.3', 0], 'T.LAnkle': ['T.LAnkle', .3, '=.1', 0] }, near: [['T.LHand', 'G.RAnkle', .1], ['T.RHand', 'G.RHeel', .1]] },
    { name: 'down', n: 5, land: 443, mirror: true, with: 'G' },
  ] },
  'uchi mata from the whizzer': { start: 78, as: { swap: true, mirror: true }, keys: [
    { name: 'turn in', n: 4, clip: [1383, 3] }, { n: 2, clip: [1383, 4] }, { n: 2, clip: [1383, 5] }, { name: 'lift', n: 2, clip: [1383, 6] }, { n: 2, clip: [1383, 7] }, { n: 2, clip: [1383, 8] }, { n: 2, clip: [1383, 9] }, { n: 2, clip: [1383, 10] }, { n: 2, clip: [1383, 11] }, { name: 'land', n: 2, land: 558 },
  ] },
  'slide by': { start: 407, keys: [
    { name: 'pull', n: 4, G: { shift: [-.2, 0, .12], lean: [10, 180] }, T: { shift: [.12, 0, -.12], turn: -35 }, put: { 'T.LAnkle': ['G.RAnkle', -.05, '=.09', -.28], 'G.LAnkle': ['G.LAnkle', -.4, '=.1', .1] } },
    { name: 'past', n: 4, G: { shift: [-.25, 0, .12], lean: [6, 180] }, T: { shift: [.2, 0, -.05], turn: -60 }, put: { 'T.RAnkle': ['T.RAnkle', .4, '=.1', -.15] } },
    { name: 'behind', n: 6, land: 64, with: 'G' },
  ] },
  'lift and return': { start: 64, keys: [
    { name: 'hips under', n: 3, T: { shift: [.12, -.1, 0], lean: [-8, 0] } },
    { name: 'lift', n: 4, G: { shift: [0, .22, 0], lean: [-20, 0], pivot: 'G.Core' }, T: { shift: [.02, .12, 0], lean: [-14, 0] }, put: { 'T.LAnkle': ['T.LAnkle', 0, '=.09', 0, .5], 'T.RAnkle': ['T.RAnkle', .08, '=.09', 0, .5], 'G.LKnee': ['G.Core', .3, -.35, -.1], 'G.RKnee': ['G.Core', .3, -.35, .12] } },
    { name: 'turn', n: 3, G: { shift: [.03, -.12, .06], lean: [30, 90], pivot: 'G.Core' }, T: { shift: [.05, -.14, .03], lean: [10, 20] } },
    { name: 'return', n: 5, land: 242, with: 'G', shift: [.05, .05] },
  ] },
  'trip from behind': { start: 64, keys: [
    { name: 'block', n: 4, T: { shift: [.06, -.05, .08] }, put: { 'T.RAnkle': ['G.RAnkle', .02, '=.08', .16], 'T.RKnee': ['G.RKnee', -.18, -.12, .12] } },
    { name: 'pull', n: 3, both: { lean: [24, 90], pivot: 'G.RAnkle' }, put: { 'T.RAnkle': ['T.RAnkle', 0, '=.08', .05, .5], 'G.LAnkle': ['G.LAnkle', 0, .12, .1], 'T.LAnkle': ['T.LAnkle', .05, '=.09', .1, .4] } },
    { name: 'fall', n: 3, both: { lean: [34, 90], pivot: 'G.RAnkle', shift: [0, -.04, 0] } },
    { name: 'land', n: 4, land: 258 },
  ] },
  'standing seoi nage': { start: 54, keys: [
    { name: 'pull', n: 3, clip: [539, 2] }, { n: 2, clip: [539, 3] }, { name: 'turn in', n: 2, clip: [539, 4], both: { shift: [0, .02, 0] } },
    ...[[5, .24], [6, .34], [7, .36], [8, .34], [9, .28], [10, .14]].map(([i, y]) => ({ n: 2, clip: [539, i], name: i === 6 ? 'load' : i === 9 ? 'over' : '', both: { shift: [0, y, 0] }, stand: true })),
    { n: 2, clip: [539, 11] }, { n: 2, clip: [539, 12] }, { n: 2, clip: [539, 13] }, { n: 2, clip: [539, 15] }, { n: 2, clip: [539, 17] }, { name: 'land', n: 2, land: 0 },
  ] },
  'sasae': { start: 90, keys: [
    { name: 'step', n: 4, T: { shift: [.05, 0, .1], turn: 15 }, put: { 'T.RAnkle': ['T.RAnkle', .15, '=.1', .15] } },
    { name: 'block', n: 3, G: { lean: [10, -150] }, put: { 'T.LAnkle': ['G.RAnkle', -.13, '=.12', -.03], 'T.LKnee': ['T.LKnee', .12, .05, -.02] } },
    { name: 'wheel', n: 4, G: { lean: [32, -140], pivot: 'G.RAnkle', turn: 10 }, T: { turn: 25, lean: [-6, 0] }, put: { 'T.LAnkle': ['G.RAnkle', -.13, '=.12', -.03], 'T.RAnkle': ['T.RAnkle', 0, '=.09', 0, .5], 'G.LAnkle': ['G.LAnkle', .1, .1, .1] }, near: [['T.RHand', 'G.LShoulder', .12], ['T.LHand', 'G.RElbow', .1]] },
    { name: 'over', n: 4, G: { lean: [50, -130], pivot: 'G.Core', turn: 25, shift: [-.2, -.35, -.2] }, T: { turn: 25 }, put: { 'T.LAnkle': ['T.LAnkle', -.1, '=.1', -.1], 'G.LAnkle': ['G.Core', .45, .25, .3], 'G.RAnkle': ['G.Core', .55, 0, .1] }, near: [['T.LHand', 'G.RElbow', .1]] },
    { name: 'land', n: 5, land: 193, with: 'G' },
  ] },
};
