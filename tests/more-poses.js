// The poses of more.js. See there for how places are written.
export const MORE = {
  'high-elbow guillotine': { from: 399, tags: 'guillotine butterfly bottom_seated top_kneeling top_posture_broken', stages: [
    { both: { lean: [14, 0], pivot: ['G.LHip', 'G.RHip'] }, put: [['G.LElbow', 'T.RShoulder', -.06, .1, -.12, .5], ['G.LHand', 'T.Neck', -.09, -.08, .12, .3], ['G.RHand', 'T.Neck', -.05, -.05, .13, .3], ['G.RElbow', 'T.Neck', .17, .1, .02, .3]], near: [['G.LHand', 'G.RHand', .07]] }] },
  'rear triangle': { from: 501, tags: 'back triangle rear_triangle bottom_supine', stages: [
    { put: [['T.RHand', 'G.Head', .02, .1, .1, .4], ['T.LHand', 'G.LWrist', .02, .02, .05, .3]], near: [['T.RAnkle', 'T.LKnee', .13]] }] },
  'tarikoplata': { from: 274, tags: 'tarikoplata bottom_supine top_seated', stages: [
    { put: [['G.RElbow', 'G.Neck', -.42, -.2, .1, .4], ['G.RWrist', 'G.Neck', -.42, -.46, .06, .4], ['T.LHip', 'G.Neck', -.52, .06, .05, .3], ['T.RHip', 'G.Neck', -.57, -.16, .05, .3], ['T.RKnee', 'G.Neck', -.26, -.36, .3, .4], ['T.Core', 'G.Neck', -.8, -.02, .15, .3], ['T.Neck', 'G.Neck', -1.12, .02, .3, .3], ['T.LKnee', 'G.Neck', -.18, .12, .28, .3], ['T.LAnkle', 'G.Neck', .22, .02, .12, .2]] },
    { put: [['T.RKnee', 'G.Neck', -.22, -.36, .24, .4], ['T.RAnkle', 'G.Neck', -.52, -.62, .08, .4], ['G.RWrist', 'G.RWrist', 0, 0, -.03, .3]], near: [['T.RHand', 'T.RKnee', .3]] }] },
  'baratoplata': { from: 98, tags: 'baratoplata full_guard bottom_supine top_kneeling', stages: [
    { put: [['T.RElbow', 'G.Core', -.05, .02, .17, .3], ['T.RWrist', 'G.Core', .02, .3, .27, .3], ['G.LElbow', 'G.Core', .13, .08, .2, .3], ['G.LWrist', 'G.Core', -.13, .16, .22, .4], ['G.LHand', 'G.Core', -.21, .17, .24, .4], ['G.RHand', 'G.Core', -.02, .32, .2, .3]], near: [['G.RHand', 'T.RWrist', .07]] }] },
  'gogoplata': { from: 107, tags: 'gogoplata rubber_guard bottom_supine top_kneeling top_posture_broken', stages: [
    { put: [['G.LKnee', 'T.Neck', -.3, .02, .1, .4], ['G.LAnkle', 'T.Head', .05, .1, .2, .4], ['G.LHand', 'T.Head', -.03, .1, -.12, .2]] },
    { put: [['G.LKnee', 'T.Neck', -.24, 0, .16, .3], ['G.LAnkle', 'T.Neck', .17, .02, .13, .4], ['G.LHand', 'T.Head', -.04, .02, -.12, .3], ['G.RHand', 'T.Head', .04, .02, -.13, .3], ['G.RAnkle', '~T.Core', .02, -.1, -.2, .3]] }] },
  'belly-down armbar': { tags: 'armbar bottom_prone top_prone', scene: {
    G: { Head: [.76, .2, 0], Neck: [.6, .17, 0], Core: [.27, .2, 0], LHip: [0, .25, -.11], RHip: [0, .25, .11], LKnee: [-.4, .34, -.17], RKnee: [-.4, .34, .16], LAnkle: [-.68, .62, -.1], RAnkle: [-.68, .62, .1], LElbow: [.46, .07, -.3], RElbow: [.46, .07, .3], LWrist: [.3, .09, -.1], RWrist: [.34, .09, .09], LToe: [-.84, .62, -.1], RToe: [-.84, .62, .1] },
    T: { Head: [-.5, .13, -.24], Neck: [-.5, .14, -.06], Core: [-.52, .15, .31], RHip: [-.42, .13, .56], LHip: [-.65, .13, .56], RKnee: [-.36, .06, .98], LKnee: [-.86, .06, .9], RAnkle: [-.36, .08, 1.4], LAnkle: [-1.0, .08, 1.3], RShoulder: [-.33, .13, -.02], LShoulder: [-.66, .13, -.02], RElbow: [-.05, .1, 0], RWrist: [.21, .13, 0], LElbow: [-.92, .06, -.12], LWrist: [-.86, .04, -.36], RToe: [-.36, .03, 1.55], LToe: [-1.05, .03, 1.45] } },
    stages: [{ near: [['G.LHand', 'T.RWrist', .07], ['G.RHand', 'T.RWrist', .07]] }] },
  'choi bar': { from: 98, tags: 'choi_bar armbar bottom_on_side top_kneeling', stages: [
    { put: [['T.RElbow', 'G.Core', .0, .1, .14, .3], ['T.RWrist', 'G.Neck', .24, -.1, -.02, .4], ['G.LElbow', 'G.Neck', .34, -.22, .1, .4], ['G.LWrist', 'G.Core', .1, .14, .12, .4], ['G.RHand', 'G.Core', -.02, .16, .2, .3], ['G.RKnee', 'G.Core', -.34, .12, .36, .2], ['G.RAnkle', '~T.Core', .1, -.18, .18, .3]], near: [['G.LHand', 'G.RHand', .09]] }] },
  'estima lock': { from: 7, tags: 'estima_lock leg_lock bottom_supine combat_base', stages: [
    { put: [['G.LKnee', '~T.Core', -.24, .02, .5, .3], ['G.LAnkle', '~T.Core', -.07, -.03, .2, .5], ['G.LToe', '~T.Core', .1, .0, .16, .5], ['G.LHeel', '~T.Core', -.13, -.05, .16, .4], ['T.LElbow', 'T.Core', .27, .05, .12, .3], ['T.RElbow', 'T.Core', -.27, .05, .12, .3], ['T.LHand', 'T.Core', .03, .0, .28, .4], ['T.RHand', 'T.Core', -.05, .02, .28, .4]], near: [['T.LHand', 'T.RHand', .07]] }] },
  'aoki lock': { from: 730, tags: 'aoki_lock ankle_lock ashi footsies', stages: [
    { put: [['T.LToe', 'G.Core', -.34, .24, .06, .5], ['T.LHeel', 'G.Core', -.1, .12, .04, .4], ['G.RElbow', 'G.Core', -.32, .16, -.12, .4], ['G.RHand', 'G.Core', -.05, .05, .1, .3], ['G.LHand', 'G.Core', 0, .05, .12, .3], ['G.LShoulder', 'G.LShoulder', -.03, 0, .08, .2]], near: [['G.LHand', 'G.RHand', .06]] }] },
  'banana split': { from: 269, tags: 'banana_split truck', stages: [
    { put: [['G.RKnee', '~G.Core', -.42, -.24, .3, .25], ['G.RAnkle', '~G.Core', -.56, -.62, .3, .2], ['T.LHand', '~G.Core', -.4, -.22, .3, .3], ['T.RHand', '~G.Core', -.44, -.3, .3, .3]], near: [['T.LHand', 'T.RHand', .07], ['T.LHand', 'G.RKnee', .16]] }] },
  'suloev stretch': { from: 244, tags: 'suloev_stretch back bottom_supine', stages: [
    { put: [['G.RKnee', 'T.Core', -.27, .1, .46, .4], ['G.RAnkle', 'T.Core', -.3, .5, .42, .4], ['T.RKnee', 'T.Core', -.26, -.3, .36, .4], ['T.RAnkle', 'T.Core', .1, -.62, .62, .4], ['T.RHand', 'T.Core', -.3, .42, .34, .3], ['T.LHand', 'T.Core', -.24, .4, .4, .3]] },
    { near: [['T.RHand', 'G.RAnkle', .1], ['T.LHand', 'G.RAnkle', .12]] }] },
  'gogoplata from mount': { from: 419, tags: 'gogoplata mount bottom_supine', stages: [
    { put: [['T.LHand', 'G.Head', .05, .04, -.1, .4], ['T.RHand', 'G.Head', .0, .0, -.12, .4], ['T.LAnkle', 'G.Neck', .02, 0, .14, .3]], near: [['T.LHand', 'T.RHand', .08], ['T.LHand', 'G.Head', .14]] }] },
  'headquarters': { from: 48, tags: 'headquarters bottom_supine combat_base', stages: [
    { put: [['T.Core', 'G.Core', -.12, -.24, .82, .3], ['T.Neck', 'G.Core', -.04, -.1, 1.14, .3], ['T.LAnkle', 'G.RHip', -.32, -.02, -.02, .4], ['T.LKnee', 'G.RHip', -.36, .14, .4, .3], ['T.RAnkle', 'G.LHip', -.14, -.36, -.04, .4], ['T.RKnee', 'G.Core', .0, -.06, .42, .3], ['G.LAnkle', '~T.RHip', -.02, .02, .14, .3], ['G.LKnee', 'G.Core', .3, .05, .45, .2], ['T.RHand', 'G.LKnee', .02, .02, .09, .3], ['T.LHand', 'G.RKnee', -.02, .04, .09, .3]], near: [['T.RHand', 'G.LKnee', .12], ['T.LHand', 'G.RKnee', .13]] }] },
};
