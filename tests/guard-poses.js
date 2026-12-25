// Guards of the fourth round, without the gi. Written like more-poses.js; more.js explains how places are written.
export const GUARDS = {
  'half butterfly': { from: 155, tags: 'half_guard butterfly half_butterfly bottom_supine top_kneeling', stages: [
    { put: [['G.RAnkle', 'T.LKnee', -.06, .2, -.1, .4], ['G.RKnee', 'G.Core', -.3, .0, .42, .3], ['G.LAnkle', 'T.RKnee', -.02, -.1, -.14, .3], ['G.LHand', '~T.RShoulder', .1, -.12, -.13, .3], ['G.LElbow', 'T.RShoulder', -.08, -.2, .0, .3], ['G.RHand', 'T.LElbow', .03, .03, .06, .2]] }] },
  'low knee shield': { from: 520, tags: 'half_guard knee_shield low_knee_shield bottom_on_side top_kneeling', stages: [
    { put: [['G.LKnee', 'T.RHip', .06, .0, .13, .4], ['G.RAnkle', '~T.RKnee', -.1, .16, -.16, .3], ['G.LAnkle', '~T.RKnee', -.16, .1, -.1, .3], ['G.LHand', 'T.RElbow', .02, .1, .07, .4], ['G.LElbow', 'G.Core', .3, .14, .26, .2], ['G.RHand', 'T.LElbow', .07, -.03, .03, .4]], near: [['G.LAnkle', 'G.RAnkle', .11]] }] },
  'shin on shin': { from: 435, tags: 'open_guard shin_on_shin bottom_seated standing', stages: [
    { T: { lean: [-28, 0], pivot: ['T.LAnkle', 'T.RAnkle'] }, put: [['G.LKnee', 'G.Core', .25, .2, .34, .3], ['G.LAnkle', 'T.RAnkle', .05, .1, .1, .4], ['G.LHand', '~T.RKnee', .02, -.04, -.1, .3], ['G.LElbow', 'T.RKnee', -.12, -.02, .08, .2], ['G.RHand', '~T.RKnee', .06, .04, -.08, .3]] }] },
  'reverse x-guard': { from: 392, tags: 'x_guard reverse_x_guard bottom_supine standing', stages: [
    { round: { at: 'LKnee', off: 0 } }] },
};
