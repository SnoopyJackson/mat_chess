// The movements in and out of the positions in more-poses.js, and the new passes and sweeps. Read by stand.js keys():
// key poses in order, recorded frames wherever there are some. A film called "escape" or "back to" is another one backwards.
//   from, to: a position's number or our own name.  by: who does it, named by the position it starts from.
const land = (to, n = 5, v = {}) => ({ n, land: to, ...v });
/** Every frame of a recorded transition, or only some. */
const all = (edge, ...is) => ({ all: edge, is });
export const FILMS = {
  // passing
  'headquarters': { start: 7, by: 'top', keys: [
    { name: 'step', n: 3, T: { shift: [-.04, .1, 0] }, put: { 'T.LAnkle': ['G.RKnee', -.1, .12, 0, .3] } }, land('headquarters', 5)] },
  'knee cut from headquarters': { start: 'headquarters', by: 'top', title: 'knee cut', keys: [land(35, 7)] },
  'leg drag from headquarters': { start: 'headquarters', by: 'top', title: 'leg drag', keys: [land(40, 8)] },
  'long step': { start: 'headquarters', by: 'top', keys: [{ pose: 35, n: 5 }, all(655), all(654), all(350), all(656), land(1, 1)] },
  'hip switch': { start: 460, by: 'top', keys: [{ pose: 184, n: 8 }, all(164), land(1, 1)] },
  'tozi pass': { start: 565, by: 'top', keys: [{ pose: 156, n: 9 }, all(861), land(268, 1)] },
  'body lock pass': { start: 157, by: 'top', keys: [{ pose: 305, n: 6 }, { name: 'push', n: 3, both: { lean: [25, 0], pivot: ['G.LHip', 'G.RHip'] }, put: { 'T.LAnkle': ['T.LAnkle', 0, '=.1', 0], 'T.RAnkle': ['T.RAnkle', 0, '=.1', 0] } }, { pose: 518, n: 8 }, all(1285), land(131, 1)] },
  // sweeps
  'scissor sweep': { start: 265, by: 'bottom', keys: [{ gi: 109 }, land(150, 2, { swap: true })] },
  'john wayne sweep': { start: 549, by: 'bottom', keys: [
    { name: 'plant', n: 3, put: { 'G.RHand': ['T.LWrist', 0, 0, 0, .3], 'G.LAnkle': ['G.LAnkle', 0, -.05, 0] } },
    { name: 'lever', n: 3, both: { lean: [35, 90], pivot: 'T.RKnee' } },
    { name: 'over', n: 3, both: { lean: [40, 90], pivot: 'T.RKnee' } },
    land(369, 6, { swap: true })] },
  // finishes
  'high-elbow guillotine': { start: 399, by: 'bottom', keys: [
    { name: 'elbow out', n: 3, put: { 'G.LElbow': ['T.RShoulder', .1, .05, .16, .3], 'G.LHand': ['T.RShoulder', .06, -.1, .14, .2] } }, land('high-elbow guillotine', 6)] },
  'rear triangle': { start: 224, by: 'top', keys: [land('rear triangle', 10, { mirror: true })] },
  'rear triangle from the crucifix': { start: 500, by: 'top', title: 'rear triangle', keys: [all(1187), land('rear triangle', 3)] },
  'tarikoplata': { start: 274, by: 'top', keys: [land('tarikoplata', 9)] },
  'baratoplata': { start: 98, by: 'bottom', keys: [land('baratoplata', 7)] },
  'baratoplata from the triangle': { start: 226, by: 'bottom', title: 'baratoplata', keys: [land('baratoplata', 9)] },
  'choi bar': { start: 549, by: 'bottom', keys: [land('choi bar', 10)] },
  'gogoplata': { start: 107, by: 'bottom', keys: [land('gogoplata', 8)] },
  'gogoplata from mount': { start: 419, by: 'top', title: 'gogoplata', keys: [land('gogoplata from mount', 6)] },
  'belly-down armbar': { start: 242, by: 'top', keys: [land('belly-down armbar', 12, { swap: true })] },
  // legs
  'estima lock': { start: 7, by: 'top', keys: [land('estima lock', 7)] },
  'aoki lock': { start: 730, by: 'bottom', keys: [land('aoki lock', 6)] },
  'banana split': { start: 269, by: 'top', keys: [land('banana split', 9)] },
  'suloev stretch': { start: 244, by: 'top', keys: [land('suloev stretch', 9)] },
};
/** Ways out, and back: the same film backwards. [film, title, who] */
export const BACK = [
  ['headquarters', 'escape, pull the leg out to the open guard', 'bottom'],
  ['high-elbow guillotine', 'escape, pull the elbow down and drive to the far side', 'top'],
  ['rear triangle', 'escape, push the leg off and turn in', 'bottom'], ['rear triangle', 'back to the back', 'top'],
  ['tarikoplata', 'escape, straighten the arm', 'bottom'], ['tarikoplata', 'back to the armbar', 'top'],
  ['baratoplata', 'escape, elbow back and posture', 'top'], ['baratoplata', 'back to the armbar', 'bottom'],
  ['choi bar', 'escape, pull the elbow back to half guard', 'top'],
  ['gogoplata', 'escape, push the foot over the head', 'top'], ['gogoplata', 'back to mission control', 'bottom'],
  ['gogoplata from mount', 'escape, turn the chin in and pull the foot down', 'bottom'],
  ['belly-down armbar', 'escape, pull the elbow out and come to your knees', 'top'],
  ['estima lock', 'escape, turn the knee with the foot and pull it out', 'bottom'],
  ['aoki lock', 'escape, turn the toes back up', 'top'],
  ['banana split', 'escape, close the knees', 'bottom'], ['banana split', 'back to the truck', 'top'],
  ['suloev stretch', 'escape, bend the knee and put the foot down', 'bottom'], ['suloev stretch', 'back to the hooks', 'top'],
];
