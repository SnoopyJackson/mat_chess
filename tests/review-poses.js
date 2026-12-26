// Positions that did not hold up when the owner went through them. Each is drawn from nothing after footage of people
// doing it, joint by joint, instead of bending a recorded position. Metres: x and z on the mat, y up. T = player 0, G = player 1.
const none = [{}];
export const REVIEWED = {
  // Kneeling K-guard. The bottom arm goes under the lead thigh, the shin of that side lies over it, the other foot climbs to the far armpit.
  'k-guard': { flipped: true, tags: 'k_guard bottom_supine combat_base', scene: {
    T: { LHip: [0, .46, .11], RHip: [0, .46, -.11], Neck: [-.2, 1.02, 0], Head: [-.3, 1.15, 0], LKnee: [-.24, .08, .24], LAnkle: [.17, .07, .22], LToe: [.33, .03, .22], RKnee: [-.24, .08, -.26], RAnkle: [.17, .07, -.22], RToe: [.33, .03, -.22], LElbow: [-.28, .78, .3], LWrist: [-.46, .62, .2], RElbow: [-.4, .84, -.38], RWrist: [-.55, .66, -.26] },
    G: { RHip: [-.22, .14, .03], LHip: [-.24, .28, -.15], Neck: [-.74, .17, .16], Head: [-.9, .22, .2], RKnee: [-.38, .5, .12], RAnkle: [-.02, .58, .3], RToe: [.13, .66, .33], LKnee: [-.42, .62, -.3], LAnkle: [-.06, .82, -.3], LToe: [.08, .88, -.24], RShoulder: [-.68, .1, .32], LShoulder: [-.74, .3, .04], RElbow: [-.42, .14, .16], RWrist: [-.17, .15, .2], LElbow: [-.54, .42, .16], LWrist: [-.32, .5, .28] } },
    stages: none },
  // Top player in a low lunge; the outside leg crosses over the lead thigh, the other lies between their legs, both arms hug the knee.
  'false reap': { tags: 'false_reap leg_entanglement bottom_seated top_standing', scene: {
    T: { RHip: [-.02, .6, -.12], LHip: [.02, .6, .11], Neck: [-.28, 1.12, 0], Head: [-.4, 1.24, 0], RKnee: [-.42, .42, -.1], RAnkle: [-.22, .09, -.12], RToe: [-.38, .03, -.12], LKnee: [.36, .36, .2], LAnkle: [.72, .12, .24], LToe: [.62, .03, .26], RElbow: [-.48, .9, -.26], RWrist: [-.7, .76, -.22], LElbow: [-.26, .86, .26], LWrist: [-.28, .66, .14] },
    G: { LHip: [-.52, .24, -.2], RHip: [-.52, .12, 0], Neck: [-1.0, .4, .1], Head: [-1.12, .53, .1], LKnee: [-.36, .64, -.25], LAnkle: [-.16, .64, .1], LToe: [-.12, .54, .2], RKnee: [-.12, .1, .06], RAnkle: [.29, .08, .04], RToe: [.42, .14, .04], RElbow: [-.76, .16, .2], RWrist: [-.52, .2, .1], LElbow: [-.76, .46, -.2], LWrist: [-.52, .52, -.12] } },
    stages: [{ near: [['G.RHand', 'T.RAnkle', .16], ['G.LHand', 'T.RKnee', .1]] }] },
  // Sitting beside them as for an armbar. The wrist is caught in the crook of a knee, the elbow in the crook of an arm, the free hand posts.
  'tarikoplata': { tags: 'tarikoplata bottom_supine top_seated', scene: {
    G: { LHip: [-.11, .11, -.55], RHip: [.11, .11, -.55], Neck: [0, .1, 0], Head: [0, .13, .17], LKnee: [-.16, .46, -.76], RKnee: [.16, .46, -.76], LAnkle: [-.16, .08, -.95], RAnkle: [.16, .08, -.95], RElbow: [.34, .34, -.1], RWrist: [.32, .2, -.33], LElbow: [-.36, .1, -.2], LWrist: [-.18, .26, -.32] },
    T: { LHip: [.5, .11, .02], RHip: [.52, .12, -.21], Neck: [.68, .66, -.12], Head: [.62, .82, -.12], RKnee: [.16, .48, -.3], RAnkle: [.2, .08, -.42], RToe: [.06, .03, -.46], LKnee: [.16, .37, .12], LAnkle: [-.22, .14, .16], LToe: [-.34, .06, .16], RElbow: [.5, .38, -.2], RWrist: [.38, .22, -.12], LElbow: [.84, .38, .16], LWrist: [.92, .1, .2] } },
    stages: [{ near: [['T.RHand', 'T.LKnee', .3]] }] },
  // Both face down, at a right angle. The arm goes out sideways between the thighs, hips on the elbow, one leg over the neck, one over the back.
  'belly-down armbar': { tags: 'armbar bottom_prone top_prone', scene: {
    T: { LHip: [-.46, .12, .58], RHip: [-.24, .12, .58], Neck: [-.35, .13, 0], Head: [-.36, .12, -.17], RShoulder: [-.19, .13, .04], LShoulder: [-.51, .13, .04], RElbow: [.1, .13, .02], RWrist: [.36, .12, .01], LElbow: [-.7, .06, -.14], LWrist: [-.62, .04, -.38], RKnee: [-.2, .07, 1.0], LKnee: [-.52, .07, 1.0], RAnkle: [-.18, .08, 1.42], LAnkle: [-.56, .08, 1.42], RToe: [-.18, .03, 1.58], LToe: [-.57, .03, 1.58] },
    G: { LHip: [.02, .28, -.11], RHip: [.02, .28, .11], Neck: [.62, .3, 0], Head: [.78, .37, 0], LKnee: [-.38, .3, -.12], RKnee: [-.38, .32, .22], LAnkle: [-.78, .2, -.16], RAnkle: [-.78, .2, .24], LToe: [-.9, .08, -.16], RToe: [-.9, .08, .24], LElbow: [.5, .07, -.26], RElbow: [.5, .07, .26], LWrist: [.36, .1, -.09], RWrist: [.36, .1, .09] } },
    stages: [{ near: [['G.LHand', 'T.RWrist', .07], ['G.RHand', 'T.RWrist', .07]] }] },
  // Lying on the side, back to their head. One leg over the shoulder and down to the hip, the other under the chest; the arm lies along the belly.
  'choi bar': { tags: 'choi_bar armbar bottom_on_side top_kneeling', scene: {
    T: { LHip: [-.1, .5, -.11], RHip: [-.1, .5, .11], Neck: [.42, .42, 0], Head: [.54, .32, -.14], RShoulder: [.4, .38, .165], LShoulder: [.38, .38, -.165], LKnee: [-.05, .08, -.2], RKnee: [-.05, .08, .22], LAnkle: [-.46, .07, -.2], RAnkle: [-.46, .07, .22], LToe: [-.62, .03, -.2], RToe: [-.62, .03, .22], RElbow: [.68, .3, .2], RWrist: [.93, .25, .2], LElbow: [.4, .24, -.36], LWrist: [.52, .05, -.42] },
    G: { LHip: [.64, .12, .04], RHip: [.64, .35, .04], Neck: [1.2, .22, 0], Head: [1.36, .26, .02], RKnee: [.26, .57, .14], RAnkle: [-.02, .32, .32], RToe: [-.14, .24, .28], LKnee: [.24, .16, .1], LAnkle: [-.14, .16, -.04], LToe: [-.28, .2, -.04], RElbow: [1.1, .42, .26], RWrist: [.95, .3, .32], LElbow: [1.02, .08, .22], LWrist: [.9, .14, .3] } },
    stages: [{ near: [['G.LHand', 'T.RWrist', .08], ['G.RHand', 'T.RWrist', .08]] }] },
  // Squatting over one of their legs: that knee stands between both knees, the other leg lies flat outside the inside knee.
  'headquarters': { tags: 'headquarters bottom_supine combat_base', scene: {
    G: { LHip: [0, .11, .11], RHip: [0, .11, -.11], Neck: [.56, .15, 0], Head: [.72, .24, 0], RKnee: [-.16, .5, -.07], RAnkle: [-.32, .12, -.08], RToe: [-.46, .06, -.08], LKnee: [-.2, .13, .48], LAnkle: [-.6, .1, .42], LToe: [-.74, .06, .38], LElbow: [.32, .14, .28], LWrist: [.12, .3, .22], RElbow: [.3, .28, -.28], RWrist: [.08, .42, -.22] },
    T: { RHip: [-.46, .44, .08], LHip: [-.46, .44, -.14], Neck: [-.28, 1.0, -.04], Head: [-.2, 1.15, -.04], RKnee: [-.1, .34, .17], RAnkle: [-.49, .12, .22], RToe: [-.4, .03, .24], LKnee: [-.1, .44, -.34], LAnkle: [-.3, .09, -.38], LToe: [-.14, .03, -.4], RElbow: [-.24, .74, .26], RWrist: [-.08, .54, .2], LElbow: [-.24, .74, -.32], LWrist: [-.12, .6, -.12] } },
    stages: [{ near: [['T.LHand', 'G.RKnee', .1], ['T.RHand', 'T.RKnee', .11]] }] },
  // One leg wraps their near leg, the other instep lifts inside the far thigh. Sitting into them with the underhook on the hook side.
  'half butterfly': { tags: 'half_guard butterfly half_butterfly bottom_seated top_kneeling', scene: {
    T: { LHip: [-.3, .44, -.11], RHip: [-.3, .44, .11], Neck: [.04, .92, 0], Head: [.17, 1.03, .04], RKnee: [.0, .08, .2], LKnee: [.0, .08, -.24], RAnkle: [-.42, .07, .18], LAnkle: [-.42, .07, -.22], RToe: [-.58, .03, .18], LToe: [-.58, .03, -.22], LElbow: [.24, .8, -.44], LWrist: [.42, .62, -.34], RElbow: [.2, .68, .3], RWrist: [.42, .54, .34] },
    G: { LHip: [.22, .13, .12], RHip: [.22, .13, -.11], Neck: [.6, .55, .06], Head: [.52, .7, .0], LKnee: [.04, .32, .42], LAnkle: [-.28, .16, .18], LToe: [-.38, .12, .06], RKnee: [.2, .5, -.27], RAnkle: [-.1, .2, -.1], RToe: [-.2, .26, -.18], RElbow: [.36, .6, -.3], RWrist: [.12, .72, -.32], LElbow: [.7, .28, .3], LWrist: [.52, .44, .36] } },
    stages: [{ near: [['G.LHand', 'T.RWrist', .07], ['G.RHand', 'T.LShoulder', .16]] }] },
  // Lying across, under a wide stance: both feet on the same thigh, one behind the knee, one high; the arms hold the other shin.
  'reverse x-guard': { tags: 'x_guard reverse_x_guard bottom_supine standing', scene: {
    T: { LHip: [.11, .78, -.1], RHip: [-.11, .78, -.1], Neck: [-.02, 1.2, .3], Head: [-.02, 1.28, .45], LKnee: [.38, .46, .1], LAnkle: [.52, .09, .06], LToe: [.6, .03, .18], RKnee: [-.34, .47, .16], RAnkle: [-.44, .09, .18], RToe: [-.5, .03, .32], RElbow: [-.27, .94, .28], RWrist: [-.34, .69, .28], LElbow: [.28, .92, .34], LWrist: [.26, .66, .24] },
    G: { RHip: [.2, .12, .0], LHip: [.2, .14, -.22], Neck: [-.36, .15, -.08], Head: [-.52, .22, -.06], RKnee: [.2, .53, .03], RAnkle: [.6, .5, -.06], RToe: [.7, .56, .04], LKnee: [.04, .52, -.24], LAnkle: [.34, .74, -.2], LToe: [.46, .78, -.1], RElbow: [-.24, .12, .22], RWrist: [-.38, .28, .28], LElbow: [-.16, .34, -.2], LWrist: [-.34, .36, .02] } },
    stages: [{ near: [['G.RHand', 'T.RAnkle', .24], ['G.LHand', 'T.RKnee', .16]] }] },
  // The outside leg wraps the lead thigh from behind until the toes catch the far hip. One hand on the heel, one on the wrist, the free foot at the far knee.
  'deep de la riva': { flipped: true, tags: 'open_guard de_la_riva deep_de_la_riva bottom_supine standing', scene: {
    T: { LHip: [.02, .88, .1], RHip: [.08, .88, -.12], Neck: [-.2, 1.4, 0], Head: [-.32, 1.5, 0], LKnee: [-.28, .5, .18], LAnkle: [-.2, .09, .2], LToe: [-.36, .03, .22], RKnee: [.32, .48, -.2], RAnkle: [.52, .1, -.2], RToe: [.38, .03, -.24], LElbow: [-.36, 1.1, .28], LWrist: [-.44, .84, .24], RElbow: [-.32, 1.1, -.24], RWrist: [-.46, .88, -.14] },
    G: { RHip: [-.42, .15, .36], LHip: [-.42, .2, .13], Neck: [-.92, .32, .26], Head: [-1.05, .43, .26], RKnee: [-.05, .46, .33], RAnkle: [0, .72, -.05], RToe: [-.1, .82, -.12], LKnee: [-.1, .42, -.02], LAnkle: [.22, .44, -.12], LToe: [.3, .5, -.2], RElbow: [-.6, .11, .48], RWrist: [-.34, .1, .4], LElbow: [-.68, .56, .2], LWrist: [-.5, .74, .24] } },
    stages: [{ near: [['G.RHand', 'T.LHeel', .09], ['G.LHand', 'T.LWrist', .07]] }] },
  // They are over you on their hands, knees off the mat: both legs go straight down and lock a triangle above their knees.
  'mermaid': { tags: 'closed_guard mermaid_guard bottom_supine top_post_hand', scene: {
    T: { LHip: [.02, .38, .1], RHip: [.02, .38, -.1], Neck: [-.52, .6, 0], Head: [-.68, .66, 0], LKnee: [.42, .24, .08], RKnee: [.42, .24, -.08], LAnkle: [.83, .15, .07], RAnkle: [.83, .15, -.07], LToe: [.9, .03, .07], RToe: [.9, .03, -.07], LElbow: [-.56, .32, .28], RElbow: [-.56, .32, -.28], LWrist: [-.62, .08, .32], RWrist: [-.62, .08, -.32] },
    G: { RHip: [-.08, .11, .11], LHip: [-.08, .11, -.11], Neck: [-.62, .13, 0], Head: [-.78, .19, 0], RKnee: [.24, .3, .27], RAnkle: [.44, .4, -.08], RToe: [.5, .44, -.22], LKnee: [.27, .32, -.27], LAnkle: [.62, .32, -.06], LToe: [.7, .28, .08], RElbow: [-.4, .1, .36], RWrist: [-.56, .22, .42], LElbow: [-.42, .26, -.34], LWrist: [-.42, .46, -.22] } },
    stages: [{ near: [['G.RHand', 'T.LWrist', .09], ['G.LHand', 'T.RShoulder', .15]] }] },
  /* ---- second pass: submissions nobody had looked at yet ---- */
  // Both arms are caught inside, the legs lock a triangle over the back, and the arm on the middle line is pulled straight across the chest.
  'dead orchard': { tags: 'closed_guard rubber_guard dead_orchard bottom_supine top_kneeling', scene: {
    T: { LHip: [-.42, .24, -.1], RHip: [-.42, .31, .115], Core: [-.2, .38, .02], Neck: [.17, .36, .05], Head: [.31, .43, 0], LShoulder: [.15, .26, -.1], RShoulder: [.15, .43, .18], LKnee: [-.12, .06, -.33], RKnee: [-.12, .06, .35], LAnkle: [-.53, .07, -.26], RAnkle: [-.53, .07, .28], LToe: [-.7, .03, -.26], RToe: [-.7, .03, .28], RElbow: [.36, .36, 0], RWrist: [.59, .36, -.12], LElbow: [.32, .14, -.3], LWrist: [.5, .05, -.44] },
    G: { LHip: [0, .13, .115], RHip: [0, .13, -.115], Core: [.25, .14, 0], Neck: [.6, .17, 0], Head: [.75, .24, .01], LShoulder: [.57, .13, .165], RShoulder: [.56, .13, -.165], RKnee: [.1, .5, -.24], RAnkle: [0, .5, .19], RToe: [-.07, .64, .27], LKnee: [.09, .52, .3], LAnkle: [-.1, .78, .03], LToe: [-.2, .9, -.02], RElbow: [.55, .2, -.43], RWrist: [.61, .36, -.23], LElbow: [.45, .25, .39], LWrist: [.4, .42, .19] } },
    stages: [{ near: [['G.RHand', 'T.RWrist', .07], ['G.LHand', 'T.RElbow', .08], ['G.RAnkle', 'G.LKnee', .19]] }] },
  // Hips out to the side, propped up. The overhook holds a bent arm, the hands are joined under it, their hand comes out behind the back.
  'mir lock': { tags: 'closed_guard overhook mir_lock bottom_supine top_kneeling', scene: {
    T: { LHip: [-.5, .36, -.11], RHip: [-.5, .36, .11], Neck: [-.03, .58, 0], Head: [.1, .67, -.06], LKnee: [-.28, .07, -.24], RKnee: [-.28, .07, .26], LAnkle: [-.68, .07, -.2], RAnkle: [-.68, .07, .22], LToe: [-.83, .03, -.2], RToe: [-.83, .03, .22], RShoulder: [-.05, .58, .17], RElbow: [.2, .53, .25], RWrist: [.35, .33, .24], LElbow: [.06, .34, -.34], LWrist: [.14, .1, -.36] },
    G: { RHip: [0, .1, -.07], LHip: [0, .27, .07], Neck: [.52, .38, -.05], Head: [.62, .5, -.1], LShoulder: [.48, .5, .07], RShoulder: [.5, .24, -.17], LElbow: [.27, .64, .28], LWrist: [.08, .46, .16], RElbow: [.27, .3, -.25], RWrist: [.12, .4, -.02], LKnee: [-.14, .6, .34], LAnkle: [-.44, .66, .08], LToe: [-.54, .72, -.02], RKnee: [-.2, .2, -.44], RAnkle: [-.57, .28, -.36], RToe: [-.7, .34, -.3] } },
    stages: [{ near: [['G.LHand', 'G.RHand', .07]] }] },
  // Their straight arm lies on the chest like a rifle: the wrist on the shoulder, both hands pull the elbow down, the knees pinch the shoulder.
  'shotgun armbar': { tags: 'closed_guard bottom_supine top_kneeling shotgun_armbar', scene: {
    T: { LHip: [-.45, .32, -.11], RHip: [-.45, .32, .11], Neck: [.04, .53, 0], Head: [.18, .6, -.05], LKnee: [-.2, .07, -.3], RKnee: [-.2, .07, .3], LAnkle: [-.6, .07, -.22], RAnkle: [-.6, .07, .22], LToe: [-.75, .03, -.22], RToe: [-.75, .03, .22], RElbow: [.27, .38, .15], RWrist: [.5, .29, .14], LElbow: [.1, .27, -.32], LWrist: [.24, .07, -.36] },
    G: { LHip: [0, .13, .11], RHip: [0, .13, -.11], Neck: [.57, .15, 0], Head: [.73, .22, -.02], LKnee: [.02, .51, .3], RKnee: [.02, .5, -.32], LAnkle: [-.3, .74, -.03], RAnkle: [-.27, .66, .04], LToe: [-.4, .82, -.12], RToe: [-.37, .74, .15], LElbow: [.36, .21, .4], LWrist: [.29, .42, .28], RElbow: [.34, .28, -.1], RWrist: [.28, .44, .07] } },
    stages: [{ near: [['G.LHand', 'T.RElbow', .07], ['G.RHand', 'T.RElbow', .07]] }] },
  // On their back with a hook in: one leg goes straight up past the ear, both hands pull the heel to the shoulder.
  'suloev stretch': { tags: 'suloev_stretch back bottom_supine', scene: {
    T: { LHip: [-.02, .14, .11], RHip: [.02, .1, -.11], Core: [.24, .1, .05], Neck: [.59, .2, 0], Head: [.72, .31, -.02], LShoulder: [.57, .25, .17], RShoulder: [.55, .2, -.16], LKnee: [.13, .32, .47], RKnee: [-.27, .41, -.1], LAnkle: [-.24, .46, .3], RAnkle: [-.49, .51, .26], LToe: [-.32, .61, .34], RToe: [-.35, .63, .25], LElbow: [.62, .52, .14], LWrist: [.5, .68, -.05], RElbow: [.5, .42, -.36], RWrist: [.5, .66, -.32] },
    G: { LHip: [-.16, .3, .29], RHip: [-.22, .29, .07], Core: [.05, .32, .11], Neck: [.36, .34, .11], Head: [.51, .4, .13], LShoulder: [.35, .28, .27], RShoulder: [.34, .32, -.06], LKnee: [-.54, .47, .4], RKnee: [.09, .55, -.08], LAnkle: [-.75, .1, .46], RAnkle: [.42, .77, -.2], LToe: [-.91, .03, .5], RToe: [.38, .9, -.12], LElbow: [.23, .22, .49], RElbow: [.18, .42, -.26], LWrist: [.29, .38, .29], RWrist: [.24, .6, -.12] } },
    stages: [{ near: [['T.RHand', 'G.RHeel', .08], ['T.LHand', 'G.RAnkle', .09]] }] },
};
/** The same scene rolled
 over sideways as one piece, round the line head to feet: degrees toward +z, then set down on the mat. */
const rolled = (s, deg, more = {}) => {
  const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180), all = Object.entries(s).map(([p, q]) => [p, Object.fromEntries(Object.entries(q).map(([j, [x, y, z]]) => [j, [x, y * c - z * n, z * c + y * n]]))]), low = Math.min(...all.flatMap(([, q]) => Object.entries(q).map(([j, v]) => v[1] - (/Toe|Wrist/.test(j) ? .04 : .1)))), o = Object.fromEntries(all.map(([p, q]) => [p, Object.fromEntries(Object.entries(q).map(([j, [x, y, z]]) => [j, [x, y - low, z]]))]));
  for (const p in more) Object.assign(o[p], more[p]); return o;
};
const M = REVIEWED.mermaid.scene;
const OPEN = {
    T: { ...M.T, LHip: [.03, .44, .1], RHip: [.03, .44, -.1], LKnee: [.42, .27, .09], RKnee: [.42, .27, -.09], LAnkle: [.8, .13, .09], RAnkle: [.8, .13, -.09] },
    G: { ...M.G, RKnee: [.2, .34, .36], RAnkle: [.56, .34, .46], RToe: [.68, .36, .42], LKnee: [.2, .36, -.36], LAnkle: [.56, .4, -.44], LToe: [.68, .44, -.4] } };
/** Steps on the way, only for the movements. They do not go into the app as positions. */
export const STEPS = {
  // The guard opens high and wide first, so that their knees can slide back under it.
  'mermaid: guard opens': { scene: {
    T: { ...M.T, LHip: [.14, .34, .1], RHip: [.14, .34, -.1], Neck: [-.32, .68, 0], Head: [-.46, .78, 0], LKnee: [.02, .08, .4], RKnee: [.02, .08, -.4], LAnkle: [.43, .07, .3], RAnkle: [.43, .07, -.3], LToe: [.58, .03, .28], RToe: [.58, .03, -.28], LElbow: [-.44, .4, .28], RElbow: [-.44, .4, -.28], LWrist: [-.5, .13, .32], RWrist: [-.5, .13, -.32] },
    G: { ...M.G, RHip: [-.1, .13, .11], LHip: [-.1, .13, -.11], RKnee: [.05, .47, .32], RAnkle: [.36, .66, .54], RToe: [.46, .74, .5], LKnee: [.05, .47, -.32], LAnkle: [.36, .7, -.52], LToe: [.46, .78, -.48] } }, stages: [{}] },
  'mermaid: knees under it': { scene: {
    T: { ...M.T, LHip: [.08, .42, .1], RHip: [.08, .42, -.1], LKnee: [.4, .16, .24], RKnee: [.4, .16, -.24], LAnkle: [.8, .08, .22], RAnkle: [.8, .08, -.22] },
    G: { ...M.G, RKnee: [.12, .42, .38], RAnkle: [.45, .52, .6], RToe: [.56, .58, .56], LKnee: [.12, .42, -.38], LAnkle: [.45, .56, -.58], LToe: [.56, .62, -.54] } }, stages: [{}] },
  'mermaid: legs open': { scene: OPEN, stages: [{}] },
  // The sweep: both roll as one toward the trapped wrist, legs still locked; then the legs open into the mount.
  'mermaid: on the side': { scene: rolled(M, 80), stages: [{}] },
  'mermaid: over': { scene: rolled(M, 160), stages: [{}] },
  'mermaid: over, legs open': { scene: rolled(OPEN, 165), stages: [{}] },
  // Knees come down beside their hips first; their legs only bend afterwards.
  'mermaid: into the mount': { from: 150, stages: [{ put: [['G.LKnee', 'G.LHip', .02, -.42, .06], ['G.LAnkle', 'G.LHip', .02, -.84, .02], ['G.RKnee', 'G.RHip', -.02, -.42, .06], ['G.RAnkle', 'G.RHip', -.02, -.84, .02]] }] },
  // Baby bolo, after footage: nobody turns upside down and they stay on their feet until the end. Same side as deep De La Riva before it is flipped.
  // The hook stays on the far thigh, the free foot comes down beside their lead foot, hips next to it.
  'bolo: foot on the mat': { flipped: true, scene: {
    T: { LHip: [.03, .82, .11], RHip: [.09, .82, -.11], Neck: [-.28, 1.28, .02], Head: [-.4, 1.38, .02], LKnee: [-.27, .47, .2], LAnkle: [-.2, .09, .2], LToe: [-.36, .03, .22], RKnee: [.32, .46, -.2], RAnkle: [.52, .1, -.2], RToe: [.38, .03, -.24], LElbow: [-.42, 1.0, .26], LWrist: [-.46, .76, .22], RElbow: [-.4, 1.0, -.24], RWrist: [-.52, .78, -.16] },
    G: { LHip: [-.3, .2, .39], RHip: [-.11, .12, .5], Neck: [-.4, .51, .82], Head: [-.46, .65, .88], LKnee: [-.48, .49, .22], LAnkle: [-.6, .09, .02], LToe: [-.7, .03, -.1], RKnee: [.1, .46, .41], RAnkle: [.02, .62, .04], RToe: [-.06, .66, -.1], RElbow: [-.2, .2, .74], RWrist: [-.1, .12, .47], LElbow: [-.6, .56, .5], LWrist: [-.5, .7, .3] } },
    stages: [{ near: [['G.RHand', 'T.LHeel', .1], ['G.LHand', 'T.LWrist', .08]] }] },
  // Off that foot the hips slide behind them. The knee comes to the chest so that the foot can go round behind their leg; they begin to turn.
  'bolo: hips behind': { flipped: true, scene: {
    T: { LHip: [0, .8, .08], RHip: [.16, .8, -.08], Neck: [-.1, 1.3, -.14], Head: [-.18, 1.43, -.2], LKnee: [-.2, .46, .06], LAnkle: [-.2, .09, .2], LToe: [-.33, .03, .1], RKnee: [.3, .46, -.25], RAnkle: [.52, .1, -.2], RToe: [.42, .03, -.34], LElbow: [-.32, 1.04, .0], LWrist: [-.36, .8, -.1], RElbow: [.1, 1.04, -.38], RWrist: [-.02, .82, -.46] },
    G: { LHip: [-.11, .15, .5], RHip: [.11, .13, .5], Neck: [-.03, .56, .86], Head: [-.05, .7, .93], LKnee: [-.24, .5, .68], LAnkle: [-.24, .3, .33], LToe: [-.26, .22, .17], RKnee: [.2, .45, .28], RAnkle: [.12, .55, -.12], RToe: [.08, .6, -.27], RElbow: [.12, .3, .72], RWrist: [-.05, .16, .5], LElbow: [-.2, .72, .62], LWrist: [-.1, .78, .36] } },
    stages: [{ near: [['G.RHand', 'T.LHeel', .14], ['G.LHand', 'T.LHip', .15]] }] },
  // Crab ride under a standing opponent: sitting right behind them, both shins behind their thighs, toes out, both hands on their hips.
  'bolo: both shins in': { flipped: true, scene: {
    T: { LHip: [-.015, .66, .02], RHip: [.215, .66, .02], Neck: [.1, 1.18, -.16], Head: [.1, 1.32, -.23], LKnee: [-.2, .42, -.27], LAnkle: [-.24, .09, 0], LToe: [-.3, .03, -.15], RKnee: [.4, .42, -.27], RAnkle: [.45, .09, -.02], RToe: [.51, .03, -.17], LElbow: [-.22, .98, -.22], LWrist: [-.24, .76, -.34], RElbow: [.42, .98, -.22], RWrist: [.44, .76, -.34] },
    G: { LHip: [-.015, .13, .48], RHip: [.215, .13, .48], Neck: [.1, .56, .84], Head: [.1, .7, .9], LKnee: [-.17, .5, .38], LAnkle: [.0, .5, -.01], LToe: [-.08, .58, -.17], RKnee: [.37, .5, .38], RAnkle: [.2, .5, -.01], RToe: [.28, .58, -.17], LElbow: [-.16, .56, .52], LWrist: [-.1, .62, .28], RElbow: [.36, .56, .52], RWrist: [.3, .62, .28] } },
    stages: [{ near: [['G.LHand', 'T.LHip', .13], ['G.RHand', 'T.RHip', .13]] }] },
  // The shins stretch out, their seat drops onto them, their feet go light.
  'bolo: they sit on the shins': { flipped: true, scene: {
    T: { LHip: [-.015, .42, .14], RHip: [.215, .42, .14], Neck: [.1, .95, .27], Head: [.1, 1.1, .22], LKnee: [-.16, .5, -.26], LAnkle: [-.22, .16, -.52], LToe: [-.26, .16, -.68], RKnee: [.36, .5, -.26], RAnkle: [.42, .16, -.52], RToe: [.46, .16, -.68], LElbow: [-.2, .74, .12], LWrist: [-.24, .66, -.12], RElbow: [.4, .74, .12], RWrist: [.44, .66, -.12] },
    G: { LHip: [-.015, .12, .5], RHip: [.215, .12, .5], Neck: [.1, .48, .94], Head: [.1, .62, .99], LKnee: [-.12, .4, .2], LAnkle: [-.08, .3, -.22], LToe: [-.12, .34, -.38], RKnee: [.32, .4, .2], RAnkle: [.28, .3, -.22], RToe: [.32, .34, -.38], LElbow: [-.18, .5, .66], LWrist: [-.12, .5, .4], RElbow: [.38, .5, .66], RWrist: [.32, .5, .4] } },
    stages: [{ near: [['G.LHand', 'T.LHip', .15], ['G.RHand', 'T.RHip', .15]] }] },
  // They fall back into the lap, legs in the air; the legs under them open to the outside.
  'bolo: they fall back': { flipped: true, scene: {
    T: { LHip: [-.015, .24, .16], RHip: [.215, .24, .16], Neck: [.1, .72, .44], Head: [.1, .87, .42], LKnee: [-.14, .56, -.1], LAnkle: [-.22, .62, -.52], LToe: [-.24, .74, -.64], RKnee: [.34, .54, -.1], RAnkle: [.44, .5, -.5], RToe: [.46, .6, -.64], LElbow: [-.24, .56, .26], LWrist: [-.34, .56, .02], RElbow: [.44, .56, .26], RWrist: [.54, .56, .02] },
    G: { LHip: [-.015, .12, .52], RHip: [.215, .12, .52], Neck: [.1, .5, .94], Head: [.1, .65, .98], LKnee: [-.24, .34, .24], LAnkle: [-.34, .12, -.1], LToe: [-.42, .08, -.24], RKnee: [.44, .34, .24], RAnkle: [.54, .12, -.1], RToe: [.62, .08, -.24], LElbow: [-.24, .62, .76], LWrist: [-.14, .8, .58], RElbow: [.4, .46, .68], RWrist: [.4, .42, .42] } },
    stages: [{}] },
  // Seat on the mat between the legs. Chest to the back, one arm over the shoulder, one under the arm, legs outside and off the mat.
  'bolo: chest to the back': { flipped: true, scene: {
    T: { LHip: [-.015, .11, .1], RHip: [.215, .11, .1], Neck: [.1, .66, .2], Head: [.09, .81, .15], LKnee: [-.12, .2, -.3], LAnkle: [-.24, .09, -.7], LToe: [-.28, .16, -.85], RKnee: [.32, .2, -.3], RAnkle: [.44, .09, -.7], RToe: [.48, .16, -.85], LElbow: [-.24, .46, -.06], LWrist: [-.14, .44, -.3], RElbow: [.44, .46, -.06], RWrist: [.34, .44, -.3] },
    G: { LHip: [-.015, .11, .44], RHip: [.215, .11, .44], Neck: [.14, .67, .46], Head: [.26, .8, .38], LKnee: [-.3, .44, .18], LAnkle: [-.34, .42, -.24], LToe: [-.3, .52, -.37], RKnee: [.5, .44, .18], RAnkle: [.54, .42, -.24], RToe: [.5, .52, -.37], LElbow: [-.18, .72, .22], LWrist: [.0, .6, .04], RElbow: [.42, .42, .3], RWrist: [.28, .4, .06] } },
    stages: [{}] },
  // The hooks go in over their straight legs.
  'bolo: hooks in': { flipped: true, scene: {
    T: { LHip: [-.015, .11, .1], RHip: [.215, .11, .1], Neck: [.1, .66, .2], Head: [.07, .81, .15], LKnee: [-.16, .22, -.29], LAnkle: [-.3, .09, -.68], LToe: [-.34, .16, -.83], RKnee: [.36, .22, -.29], RAnkle: [.5, .09, -.68], RToe: [.54, .16, -.83], LElbow: [-.24, .46, -.04], LWrist: [-.04, .52, -.2], RElbow: [.42, .46, -.04], RWrist: [.24, .52, -.22] },
    G: { LHip: [-.015, .11, .42], RHip: [.215, .11, .42], Neck: [.14, .67, .44], Head: [.26, .79, .36], LKnee: [-.24, .4, .16], LAnkle: [-.04, .32, -.2], LToe: [.02, .4, -.35], RKnee: [.44, .4, .16], RAnkle: [.24, .32, -.2], RToe: [.18, .4, -.35], LElbow: [-.18, .7, .2], LWrist: [.03, .58, .03], RElbow: [.42, .42, .28], RWrist: [.24, .46, .04] } },
    stages: [{}] },
  // Armbar from the back: already across them, sitting up a little, the leg on its way over the head.
  'back armbar: leg over': { from: 57, stages: [{ T: { lean: [28, 0], pivot: 'T.LHip' }, put: [['T.LKnee', 'G.Neck', .02, -.02, .42], ['T.LAnkle', 'G.Neck', .1, .2, .72]], hold: .04 }] },
  // Gi only. Meregali sweep, after footage: the lasso foot goes down between their legs as a hook, the other foot is on the mat; they are pulled over the hip and fall across the trapped arm.
  'meregali: hook in': { scene: {
    T: { LHip: [-.62, .86, -.12], RHip: [-.62, .86, .1], Neck: [-.08, .9, .03], Head: [.05, .97, .05], LKnee: [-.55, .47, -.19], LAnkle: [-.66, .09, -.2], LToe: [-.5, .03, -.22], RKnee: [-.55, .47, .22], RAnkle: [-.66, .09, .26], RToe: [-.5, .03, .29], LElbow: [-.1, .68, -.28], LWrist: [-.24, .52, -.36], RElbow: [-.08, .62, .38], RWrist: [.1, .42, .31] },
    G: { LHip: [0, .13, .11], RHip: [0, .12, -.11], Neck: [.55, .28, .03], Head: [.7, .34, .05], LKnee: [-.2, .5, .17], LAnkle: [-.57, .4, 0], LToe: [-.72, .48, -.02], RKnee: [-.29, .43, -.27], RAnkle: [-.58, .1, -.4], RToe: [-.75, .03, -.42], LElbow: [.33, .26, .29], LWrist: [.14, .42, .25], RElbow: [.26, .5, -.16], RWrist: [.03, .62, -.03] } }, stages: [{}] },
  'meregali: loaded': { scene: {
    T: { LHip: [-.42, 1, -.09], RHip: [-.42, 1, .13], Neck: [.13, .82, .12], Head: [.27, .8, .16], LKnee: [-.58, .6, -.18], LAnkle: [-.8, .24, -.2], LToe: [-.72, .07, -.21], RKnee: [-.56, .6, .24], RAnkle: [-.78, .24, .28], RToe: [-.7, .07, .3], LElbow: [.22, .6, -.2], LWrist: [.33, .34, -.27], RElbow: [.04, .56, .42], RWrist: [.13, .34, .33] },
    G: { LHip: [0, .13, .11], RHip: [0, .12, -.11], Neck: [.57, .2, .05], Head: [.73, .25, .07], LKnee: [-.13, .53, .15], LAnkle: [-.51, .66, .02], LToe: [-.66, .76, .02], RKnee: [-.28, .44, -.26], RAnkle: [-.56, .1, -.36], RToe: [-.73, .03, -.38], LElbow: [.35, .2, .3], LWrist: [.15, .36, .27], RElbow: [.42, .42, -.16], RWrist: [.23, .6, .02] } }, stages: [{}] },
  'meregali: lift': { scene: {
    T: { LHip: [-.02, 1.2, .05], RHip: [0, 1.12, .25], Neck: [.4, .8, .3], Head: [.47, .68, .34], LKnee: [-.42, 1.3, -.03], LAnkle: [-.8, 1.14, -.08], LToe: [-.97, 1.12, -.09], RKnee: [-.36, .98, .36], RAnkle: [-.74, .82, .42], RToe: [-.9, .78, .44], LElbow: [.6, .74, .02], LWrist: [.66, .48, -.06], RElbow: [.2, .6, .52], RWrist: [.17, .36, .41] },
    G: { LHip: [0, .2, .1], RHip: [0, .22, -.11], Neck: [.57, .13, .08], Head: [.72, .2, .12], LKnee: [.05, .62, .14], LAnkle: [-.14, 1, .1], LToe: [-.2, 1.17, .1], RKnee: [-.32, .48, -.25], RAnkle: [-.55, .1, -.32], RToe: [-.72, .03, -.33], LElbow: [.36, .16, .3], LWrist: [.17, .33, .34], RElbow: [.5, .38, -.08], RWrist: [.42, .6, .1] } }, stages: [{}] },
  'meregali: over': { scene: {
    T: { LHip: [.66, .84, .36], RHip: [.7, .78, .57], Neck: [.42, .34, .48], Head: [.29, .27, .5], LKnee: [.62, 1.26, .26], LAnkle: [.88, 1.6, .22], LToe: [1, 1.72, .22], RKnee: [.86, 1.17, .62], RAnkle: [1.18, 1.45, .62], RToe: [1.32, 1.55, .62], LElbow: [.52, .4, .2], LWrist: [.4, .56, .1], RElbow: [.2, .38, .62], RWrist: [.13, .36, .37] },
    G: { LHip: [0, .13, .06], RHip: [.02, .33, -.02], Neck: [.56, .17, 0], Head: [.7, .24, .05], LKnee: [.15, .5, .2], LAnkle: [.42, .82, .32], LToe: [.5, .97, .36], RKnee: [-.26, .52, -.17], RAnkle: [-.5, .1, -.22], RToe: [-.67, .03, -.22], LElbow: [.38, .14, .26], LWrist: [.16, .3, .32], RElbow: [.36, .4, .05], RWrist: [.36, .42, .32] } }, stages: [{}] },
  'meregali: landed': { scene: {
    T: { LHip: [.74, .12, .44], RHip: [.76, .12, .66], Neck: [.18, .1, .54], Head: [.03, .15, .54], LKnee: [1.12, .32, .4], LAnkle: [1.42, .09, .38], LToe: [1.56, .2, .36], RKnee: [1.14, .3, .76], RAnkle: [1.46, .09, .8], RToe: [1.6, .2, .82], LElbow: [.42, .12, .28], LWrist: [.42, .34, .38], RElbow: [.26, .36, .62], RWrist: [.14, .42, .38] },
    G: { LHip: [.04, .12, .03], RHip: [0, .34, .02], Neck: [.58, .24, .02], Head: [.72, .32, .08], LKnee: [.38, .36, .12], LAnkle: [.66, .42, .42], LToe: [.8, .38, .52], RKnee: [-.33, .5, .12], RAnkle: [-.48, .1, .02], RToe: [-.64, .03, .06], LElbow: [.38, .12, .2], LWrist: [.18, .3, .27], RElbow: [.36, .42, .16], RWrist: [.3, .33, .42] } }, stages: [{}] },
  'meregali: come up': { scene: {
    T: { LHip: [.74, .12, .44], RHip: [.76, .12, .66], Neck: [.18, .1, .54], Head: [.03, .17, .54], LKnee: [1.05, .42, .42], LAnkle: [1.3, .09, .4], LToe: [1.46, .03, .4], RKnee: [1.07, .42, .72], RAnkle: [1.33, .09, .76], RToe: [1.49, .03, .78], LElbow: [.42, .1, .28], LWrist: [.38, .34, .36], RElbow: [.42, .1, .82], RWrist: [.3, .34, .72] },
    G: { LHip: [.6, .4, .42], RHip: [.56, .36, .2], Neck: [.2, .8, .36], Head: [.1, .92, .38], LKnee: [.5, .3, .82], LAnkle: [.88, .22, .92], LToe: [1, .1, .98], RKnee: [.38, .07, .1], RAnkle: [.8, .08, .06], RToe: [.96, .03, .04], LElbow: [.04, .52, .66], LWrist: [-.04, .28, .78], RElbow: [.12, .52, .14], RWrist: [.2, .28, .4] } }, stages: [{}] },
  // Gi only. O-soto-gari: left foot beside theirs, the right leg swings past the outside and reaps back.
  'osoto: step in': { scene: {
    T: { LHip: [0, .88, -.11], RHip: [0, .87, .11], Neck: [-.02, 1.44, .02], Head: [.02, 1.6, .03], LKnee: [.08, .48, -.17], LAnkle: [.02, .09, -.2], LToe: [.18, .03, -.22], RKnee: [.14, .47, .14], RAnkle: [.1, .09, .16], RToe: [.26, .03, .18], RElbow: [.2, 1.12, .3], RWrist: [.42, 1.2, .25], LElbow: [.2, 1.18, -.28], LWrist: [.42, 1.3, -.12] },
    G: { LHip: [.32, .85, .46], RHip: [.4, .86, .26], Neck: [.26, 1.42, .3], Head: [.2, 1.57, .32], LKnee: [.1, .48, .54], LAnkle: [.16, .09, .58], LToe: [0, .03, .6], RKnee: [.5, .46, .24], RAnkle: [.74, .14, .22], RToe: [.64, .04, .2], RElbow: [.36, 1.2, .04], RWrist: [.13, 1.27, 0], LElbow: [.38, 1.12, .52], LWrist: [.24, 1.06, .36] } }, stages: [{}] },
  'osoto: leg past': { scene: {
    T: { LHip: [-.02, .86, -.1], RHip: [-.02, .85, .12], Neck: [-.2, 1.4, .04], Head: [-.24, 1.56, .05], LKnee: [.13, .48, -.16], LAnkle: [.08, .1, -.2], LToe: [.24, .05, -.22], RKnee: [.12, .46, .13], RAnkle: [.1, .09, .14], RToe: [.25, .06, .16], RElbow: [.02, 1.05, .33], RWrist: [.2, 1.12, .42], LElbow: [-.02, 1.14, -.26], LWrist: [.2, 1.24, -.1] },
    G: { LHip: [.22, .87, .47], RHip: [.2, .88, .26], Neck: [0, 1.4, .32], Head: [-.09, 1.53, .33], LKnee: [.12, .48, .55], LAnkle: [.16, .09, .58], LToe: [0, .03, .6], RKnee: [-.17, .7, .35], RAnkle: [-.55, .52, .35], RToe: [-.72, .5, .34], RElbow: [.14, 1.22, .1], RWrist: [-.06, 1.26, .02], LElbow: [.25, 1.02, .57], LWrist: [.08, .98, .42] } }, stages: [{}] },
  'osoto: reap': { scene: {
    T: { LHip: [-.22, .68, -.1], RHip: [-.2, .7, .11], Neck: [-.66, .98, .04], Head: [-.78, 1.07, .05], LKnee: [.16, .5, -.15], LAnkle: [.26, .1, -.18], LToe: [.42, .06, -.2], RKnee: [.16, .92, .15], RAnkle: [.53, 1.14, .15], RToe: [.66, 1.26, .15], RElbow: [-.42, .78, .3], RWrist: [-.22, .9, .42], LElbow: [-.56, .8, -.24], LWrist: [-.4, .98, -.08] },
    G: { LHip: [.16, .86, .42], RHip: [.12, .92, .21], Neck: [-.3, 1.13, .28], Head: [-.44, 1.18, .3], LKnee: [.12, .46, .52], LAnkle: [.16, .09, .58], LToe: [0, .03, .6], RKnee: [.45, .68, .18], RAnkle: [.82, .9, .17], RToe: [.98, .98, .17], RElbow: [-.22, 1.08, .08], RWrist: [-.46, 1, .04], LElbow: [-.1, .9, .52], LWrist: [-.32, .78, .42] } }, stages: [{}] },
  'osoto: down': { scene: {
    T: { LHip: [-.3, .14, -.1], RHip: [-.3, .15, .12], Neck: [-.87, .1, .03], Head: [-1, .18, .03], LKnee: [-.02, .44, -.16], LAnkle: [.34, .6, -.2], LToe: [.5, .68, -.2], RKnee: [-.04, .5, .14], RAnkle: [.3, .74, .12], RToe: [.44, .86, .12], RElbow: [-.66, .3, .3], RWrist: [-.52, .5, .4], LElbow: [-.75, .12, -.28], LWrist: [-.62, .34, -.2] },
    G: { LHip: [.06, .66, .62], RHip: [.02, .7, .41], Neck: [-.42, .92, .4], Head: [-.56, .95, .38], LKnee: [-.24, .42, .7], LAnkle: [.1, .09, .62], LToe: [-.06, .03, .64], RKnee: [.22, .36, .36], RAnkle: [.5, .09, .32], RToe: [.36, .03, .3], RElbow: [-.5, .56, .22], RWrist: [-.68, .32, .06], LElbow: [-.38, .56, .52], LWrist: [-.6, .38, .38] } }, stages: [{}] },
  // The throw-by: lift the underhooked arm, then pull the head past and step behind (green does it).
  'throw-by: heave': { scene: {
    T: { LHip: [.2, .82, -.13], RHip: [.24, .81, .09], Neck: [.72, 1.08, -.16], Head: [.86, 1.12, -.22], LKnee: [.1, .42, -.25], LAnkle: [-.2, .1, -.26], LToe: [-.06, .03, -.32], RKnee: [.45, .42, .12], RAnkle: [.25, .09, .17], RToe: [.41, .03, .18], LElbow: [.68, .78, -.42], LWrist: [.88, .72, -.3], RElbow: [.86, 1.2, .12], RWrist: [1.08, 1.12, .18] },
    G: { LHip: [.98, .72, .36], RHip: [1.02, .74, .14], Neck: [.6, .98, .24], Head: [.45, 1.05, .32], LKnee: [.62, .45, .46], LAnkle: [.6, .09, .5], LToe: [.45, .03, .52], RKnee: [1.1, .38, .05], RAnkle: [1.42, .11, -.1], RToe: [1.28, .03, -.14], LElbow: [.42, 1.12, .28], LWrist: [.36, 1.13, .02], RElbow: [.72, .84, -.1], RWrist: [.66, 1.02, -.26] } }, stages: [{}] },
  'throw-by: past': { scene: {
    T: { LHip: [.68, .8, -.2], RHip: [.68, .79, .02], Neck: [1.2, .96, -.12], Head: [1.36, .93, -.12], LKnee: [.92, .42, -.28], LAnkle: [.62, .1, -.32], LToe: [.77, .03, -.36], RKnee: [.98, .46, .06], RAnkle: [.88, .09, .1], RToe: [1.04, .03, .12], LElbow: [1.24, .7, -.36], LWrist: [1.45, .6, -.26], RElbow: [1.36, .76, .08], RWrist: [1.56, .62, -.02] },
    G: { LHip: [.36, .78, .32], RHip: [.52, .76, .46], Neck: [.72, 1.12, .12], Head: [.86, 1.2, .06], LKnee: [.52, .42, .32], LAnkle: [.46, .09, .5], LToe: [.56, .03, .38], RKnee: [.78, .46, .62], RAnkle: [.8, .2, .98], RToe: [.92, .12, .94], LElbow: [.58, .96, -.1], LWrist: [.8, .88, -.28], RElbow: [.92, .86, .24], RWrist: [1, .72, .02] } }, stages: [{}] },
  // The rollover sweep from the dogfight: dive under, bump them up, over, land beside them (green does it).
  'rollover: dive': { scene: {
    T: { LHip: [.02, .3, -.1], RHip: [-.02, .35, .1], Neck: [.53, .5, -.02], Head: [.7, .47, -.02], LKnee: [.36, .05, -.22], LAnkle: [-.06, .1, -.24], LToe: [-.2, .03, -.26], RKnee: [.08, .07, .34], RAnkle: [-.32, .13, .34], RToe: [-.46, .05, .36], LElbow: [.64, .24, -.3], LWrist: [.78, .03, -.42], RElbow: [.32, .56, .4], RWrist: [.2, .42, .52] },
    G: { LHip: [-.1, .48, .34], RHip: [-.06, .42, .54], Neck: [.3, .24, .22], Head: [.43, .13, .08], LShoulder: [.3, .36, .1], RShoulder: [.32, .14, .32], LKnee: [-.24, .14, .14], LAnkle: [-.52, .12, .42], LToe: [-.64, .06, .5], RKnee: [-.1, .12, .76], RAnkle: [-.48, .22, .7], RToe: [-.6, .16, .72], LElbow: [.16, .6, .08], LWrist: [.18, .5, -.14], RElbow: [.34, .05, .06], RWrist: [.26, .06, -.18] } }, stages: [{}] },
  'rollover: under': { scene: {
    T: { LHip: [.16, .47, -.1], RHip: [.13, .5, .12], Neck: [.6, .37, -.06], Head: [.76, .28, -.08], LKnee: [.12, .13, -.24], LAnkle: [-.29, .13, -.27], LToe: [-.43, .06, -.28], RKnee: [-.07, .32, .28], RAnkle: [-.46, .4, .3], RToe: [-.6, .44, .3], LElbow: [.76, .2, -.34], LWrist: [.9, .03, -.5], RElbow: [.48, .42, .38], RWrist: [.32, .38, .54] },
    G: { LHip: [-.05, .44, .36], RHip: [-.03, .26, .42], Neck: [.38, .18, .16], Head: [.52, .12, .05], LShoulder: [.4, .33, .2], RShoulder: [.38, .05, .12], LKnee: [-.22, .5, .14], LAnkle: [-.52, .58, .3], LToe: [-.64, .64, .34], RKnee: [-.28, .18, .44], RAnkle: [-.64, .22, .3], RToe: [-.76, .24, .26], LElbow: [.42, .57, .2], LWrist: [.33, .62, -.04], RElbow: [.38, .1, -.14], RWrist: [.24, .26, -.24] } }, stages: [{}] },
  'rollover: lift': { scene: {
    T: { LHip: [.3, .66, -.1], RHip: [.28, .68, .12], Neck: [.64, .24, -.1], Head: [.76, .12, -.14], LKnee: [0, .62, -.2], LAnkle: [-.36, .72, -.24], LToe: [-.5, .8, -.24], RKnee: [-.02, .6, .18], RAnkle: [-.38, .66, .24], RToe: [-.52, .72, .24], LElbow: [.84, .2, -.4], LWrist: [.96, .04, -.56], RElbow: [.6, .3, .26], RWrist: [.4, .34, .42] },
    G: { LHip: [-.02, .36, .3], RHip: [0, .24, .14], Neck: [.42, .14, .13], Head: [.56, .12, .06], LShoulder: [.44, .25, .26], RShoulder: [.42, .08, 0], LKnee: [-.22, .66, .28], LAnkle: [-.32, .98, .2], LToe: [-.38, 1.1, .18], RKnee: [-.2, .48, -.04], RAnkle: [-.5, .48, -.02], RToe: [-.62, .54, -.02], LElbow: [.56, .46, .24], LWrist: [.55, .63, -.02], RElbow: [.3, .25, -.2], RWrist: [.18, .48, -.2] } }, stages: [{}] },
  'rollover: over': { scene: {
    T: { LHip: [.72, .78, -.2], RHip: [.74, .8, .02], Neck: [.74, .22, -.14], Head: [.62, .1, -.18], LKnee: [.7, 1.16, -.26], LAnkle: [.6, 1.5, -.26], LToe: [.54, 1.62, -.26], RKnee: [.6, 1.1, .1], RAnkle: [.32, 1.3, .2], RToe: [.22, 1.38, .22], LElbow: [.8, .2, -.5], LWrist: [.62, .05, -.66], RElbow: [.6, .3, .18], RWrist: [.42, .2, .32] },
    G: { LHip: [.12, .32, .3], RHip: [.14, .12, .22], Neck: [.44, .36, .1], Head: [.54, .47, .02], LKnee: [.02, .62, .12], LAnkle: [-.3, .5, .2], LToe: [-.42, .55, .2], RKnee: [.2, .2, -.18], RAnkle: [-.15, .1, -.1], RToe: [-.28, .06, -.1], LElbow: [.66, .58, .2], LWrist: [.9, .66, -.02], RElbow: [.5, .3, -.25], RWrist: [.72, .5, -.3] } }, stages: [{}] },
  'rollover: coming up': { scene: {
    T: { LHip: [1.02, .56, -.24], RHip: [1.02, .58, -.02], Neck: [.8, .13, -.14], Head: [.64, .1, -.16], LKnee: [1.2, .95, -.28], LAnkle: [1.32, 1.34, -.3], LToe: [1.38, 1.47, -.3], RKnee: [1.14, .97, .06], RAnkle: [1.14, 1.36, .1], RToe: [1.16, 1.5, .1], LElbow: [.9, .14, -.5], LWrist: [.76, .06, -.7], RElbow: [.76, .22, .2], RWrist: [.58, .12, .34] },
    G: { LHip: [.42, .34, .5], RHip: [.46, .14, .42], Neck: [.8, .52, .12], Head: [.94, .6, .02], LKnee: [.36, .34, .9], LAnkle: [.1, .08, .72], LToe: [-.02, .03, .66], RKnee: [.78, .07, .44], RAnkle: [.42, .08, .62], RToe: [.3, .03, .7], LElbow: [.96, .6, .34], LWrist: [1.12, .5, .14], RElbow: [.84, .3, -.12], RWrist: [1, .4, -.3] } }, stages: [{}] },
  'rollover: landed': { scene: {
    T: { LHip: [1.35, .16, -.26], RHip: [1.35, .16, -.04], Neck: [.8, .12, -.15], Head: [.65, .13, -.16], LKnee: [1.67, .5, -.3], LAnkle: [2, .3, -.34], LToe: [2.13, .4, -.36], RKnee: [1.65, .55, .02], RAnkle: [2.03, .5, .06], RToe: [2.15, .6, .06], LElbow: [.91, .12, -.5], LWrist: [1.11, .2, -.62], RElbow: [.87, .2, .16], RWrist: [1.05, .4, .1] },
    G: { LHip: [1.03, .4, .5], RHip: [1.25, .4, .54], Neck: [1.17, .42, -.02], Head: [1.23, .36, -.18], LKnee: [.95, .06, .3], LAnkle: [.91, .1, .72], LToe: [.91, .03, .86], RKnee: [1.45, .06, .36], RAnkle: [1.41, .1, .78], RToe: [1.41, .03, .92], LElbow: [1.02, .28, -.16], LWrist: [1.1, .1, -.36], RElbow: [1.49, .2, -.1], RWrist: [1.43, .08, -.4] } }, stages: [{}] },
};
