// Positions the owner's own sites have and the app did not. Written like guard-poses.js.
export const GAPS = {
  'dead orchard': { from: 756, tags: 'closed_guard rubber_guard dead_orchard bottom_supine top_kneeling', stages: [
    { put: [['G.LKnee', 'T.Neck', -.28, -.02, .06, .4], ['G.LAnkle', 'T.Neck', .12, .02, -.15, .4], ['G.RKnee', 'T.Neck', .27, -.06, .04, .4], ['G.RAnkle', 'T.Neck', .03, -.32, -.18, .4], ['T.LHand', 'G.Neck', -.02, -.1, .2, .3], ['T.RHand', 'G.Neck', .04, -.02, .22, .3], ['G.LHand', 'T.RElbow', .03, .02, .06, .3], ['G.RHand', 'T.LElbow', -.03, .02, .06, .3]] }] },
  'mir lock': { from: 540, tags: 'closed_guard overhook mir_lock bottom_supine top_kneeling', stages: [
    { put: [['G.LHand', 'T.RShoulder', .02, -.02, -.12, .4], ['G.RHand', 'T.RShoulder', .05, .06, -.1, .4], ['G.LElbow', 'T.RElbow', -.06, .08, .0, .3], ['T.RHand', 'G.LShoulder', .1, -.18, -.06, .2]], near: [['G.LHand', 'G.RHand', .08]] }] },
  'shotgun armbar': { from: 756, tags: 'closed_guard bottom_supine top_kneeling shotgun_armbar', stages: [
    { put: [['T.RElbow', 'G.Neck', .08, -.16, .16, .4], ['T.RHand', 'G.LShoulder', .06, .16, .04, .4], ['G.LHand', 'T.RElbow', .02, .0, -.07, .4], ['G.RHand', 'T.RElbow', .0, .05, -.07, .4], ['G.LKnee', 'T.Neck', -.3, -.08, -.04, .3], ['G.RKnee', 'T.Neck', .32, -.12, .0, .3]] }] },
  'von flue choke': { from: 225, tags: 'side_control von_flue bottom_supine', stages: [
    { put: [['G.LHand', 'T.Neck', .05, .06, -.1, .3], ['G.LElbow', 'T.Neck', -.2, .1, .1, .2], ['T.RShoulder', 'G.Neck', .02, .0, .12, .4], ['T.LHand', 'T.RHand', .04, .02, .02, .3]] }] },
  'shoulder crunch': { from: 310, tags: 'butterfly shoulder_crunch overhook bottom_seated top_kneeling', stages: [
    { put: [['G.LHand', 'T.RShoulder', .02, -.04, -.12, .4], ['G.RHand', 'T.RShoulder', .06, .05, -.12, .4], ['G.LElbow', 'T.RElbow', -.08, .08, .02, .3], ['G.Head', 'T.Head', -.18, .02, .06, .1]], near: [['G.LHand', 'G.RHand', .08]] }] },
  mermaid: { from: 265, tags: 'closed_guard mermaid_guard bottom_supine top_post_hand', stages: [
    { put: [['T.LKnee', 'T.RKnee', .15, .0, .0, .4], ['G.LKnee', 'T.RKnee', -.16, .1, .12, .4], ['G.RKnee', 'T.LKnee', .16, .1, .12, .4], ['G.LAnkle', 'T.LKnee', .03, .04, -.12, .4], ['G.RAnkle', 'T.RKnee', -.02, .1, -.14, .4], ['T.LHand', 'G.RShoulder', -.22, .15, -.1, .3], ['T.RHand', 'G.LShoulder', .22, .15, -.1, .3]] }] },
  'ninja choke': { from: 154, tags: 'sprawl front_headlock ninja_choke', stages: [
    { put: [['T.RHand', 'T.LElbow', .02, .04, .04, .4], ['T.RElbow', 'G.Neck', -.18, .06, .06, .3], ['T.LHand', 'G.Head', .0, .04, -.13, .4]] }] },
  'cartwheel over the guard': { tags: 'open_guard cartwheel bottom_supine', scene: {
    G: { LHip: [0, .13, .1], RHip: [0, .13, -.1], Neck: [-.5, .16, 0], Head: [-.68, .2, 0], LKnee: [.3, .42, .17], RKnee: [.3, .42, -.17], LAnkle: [.62, .2, .2], RAnkle: [.62, .2, -.2], LElbow: [-.32, .16, .3], RElbow: [-.32, .16, -.3], LWrist: [-.1, .32, .25], RWrist: [-.1, .32, -.25] },
    T: { LHip: [.12, 1.02, .2], RHip: [.12, 1.02, .4], Neck: [.0, .52, .42], Head: [.05, .36, .46], LKnee: [.05, 1.36, -.02], RKnee: [.2, 1.36, .55], LAnkle: [-.1, 1.62, -.25], RAnkle: [.3, 1.7, .75], LElbow: [-.2, .28, .3], RElbow: [.12, .28, .62], LWrist: [-.18, .06, .4], RWrist: [.12, .06, .62] } }, stages: [{ put: [] }] },
  'can opener': { from: 265, tags: 'closed_guard can_opener bottom_supine top_kneeling', stages: [
    { put: [['T.LHand', 'G.Head', .04, .06, -.09, .4], ['T.RHand', 'G.Head', -.04, .02, -.1, .4], ['T.LElbow', 'G.Neck', -.13, -.08, .14, .3], ['T.RElbow', 'G.Neck', .13, -.08, .14, .3], ['G.Head', 'G.Neck', .0, .14, .14, .3]] }] },
  'tani otoshi in the air': { tags: 'standing tani_otoshi', scene: {
    T: { LHip: [.0, .26, .12], RHip: [.0, .22, -.08], Neck: [.02, .74, .04], Head: [.06, .92, .08], LKnee: [-.28, .42, .3], RKnee: [.36, .12, -.18], LAnkle: [-.42, .06, .34], RAnkle: [.74, .07, -.22], LElbow: [.18, .62, .3], RElbow: [.2, .56, -.26], LWrist: [.42, .62, .2], RWrist: [.42, .6, -.04] },
    G: { LHip: [.36, .5, .14], RHip: [.4, .5, -.1], Neck: [.24, .98, .06], Head: [.26, 1.16, .06], LKnee: [.76, .56, .18], RKnee: [.8, .54, -.1], LAnkle: [.96, .18, .2], RAnkle: [1.0, .16, -.08], LElbow: [.44, .86, .38], RElbow: [.46, .84, -.26], LWrist: [.62, .9, .24], RWrist: [.64, .9, -.1] } }, stages: [{ put: [] }] },
};
