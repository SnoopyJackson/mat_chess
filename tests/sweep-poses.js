// Guards found on the owner's own guard list and missing here: high guard, Williams guard, deep De La Riva. Written like guard-poses.js.
export const SWEEPS = {
  'high guard': { from: 540, tags: 'closed_guard high_guard bottom_supine top_kneeling', stages: [
    { put: [['G.LKnee', '~T.Neck', -.3, -.1, -.02, .3], ['G.RKnee', '~T.Neck', .3, -.1, -.02, .3], ['G.LKnee', 'T.Neck', -.3, -.04, .0, .4], ['G.RKnee', 'T.Neck', .3, -.04, .0, .4], ['G.LAnkle', 'T.Neck', .02, -.2, -.2, .4], ['G.RAnkle', 'T.Neck', -.02, -.2, -.28, .4], ['G.LHand', 'T.Neck', -.06, .12, -.03, .2], ['G.RHand', 'T.LElbow', .03, .04, .05, .2]] }] },
  'williams guard': { from: 264, tags: 'closed_guard williams_guard bottom_supine top_kneeling', stages: [
    { put: [['G.LKnee', 'T.Neck', -.24, -.1, -.14, .3], ['G.LAnkle', 'T.Neck', .13, .03, -.09, .3], ['G.RKnee', 'T.Neck', .36, -.16, .06, .4], ['G.RAnkle', 'T.Neck', .1, -.4, -.12, .4], ['G.LHand', 'T.Neck', .0, .12, -.1, .3], ['G.RHand', 'T.Neck', .06, .14, -.06, .3], ['G.LElbow', 'T.RElbow', -.1, .06, .0, .2]], near: [['G.LHand', 'G.RHand', .08]] }] },
  'deep de la riva': { from: 21, tags: 'open_guard de_la_riva deep_de_la_riva bottom_supine standing', stages: [
    { put: [['G.Core', '~T.RHip', -.12, -.42, .36, .3], ['G.LKnee', '~T.RKnee', -.2, .14, .06, .3], ['G.LAnkle', 'T.LHip', .02, -.07, .13, .4], ['G.RAnkle', 'T.LKnee', .06, .05, -.12, .4], ['G.RKnee', 'T.LKnee', -.2, .02, .25, .2], ['G.LHand', '~T.RAnkle', -.03, .08, -.06, .3], ['G.RHand', 'T.RHand', .02, .04, .05, .1]] }] },
};
