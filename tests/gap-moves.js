// Ways out of positions that left one player with nothing to do, and techniques found missing. Written like more-moves.js.
import { MOVES } from '../src/gi/moves.js';
const land = (to, n = 5, v = {}) => ({ n, land: to, ...v }), all = (edge, back) => ({ all: edge, back, is: [] }), some = (edge, a, b, back) => ({ all: edge, back, is: Array.from({ length: b - a + 1 }, (_, i) => a + i) });
const gi = (from, name, a = 0, b = 1) => ({ gi: MOVES.findIndex(m => m.from === from && m.name === name), cut: [a, b] }), slow = (k, n) => ({ ...k, n });
const stay = (to, n = 9) => land(to, n, { flip: false }), way = (start, to, by, title, n) => ({ start, by, title, keys: [stay(to, n)] });
const out = Object.fromEntries([
  // caught on the back or in a crucifix
  [159, 191, 'escape, clear the hook:\\nhalf guard'], [159, 237, 'escape, shake the hook off:\\nturtle'], [500, 224, 'escape, clasp the hands\\nand free the arm'], [500, 363, 'escape, straighten\\nthe trapped arm', 6],
  [5, 276, 'escape, strip the hand\\nand free the arm', 6], [5, 191, 'escape, slide down\\nto half guard'], [541, 461, 'escape, peel\\nthe choking hand', 5], [541, 56, 'escape, back to the mat:\\nhalf guard'], [461, 56, 'escape, hips out:\\nhalf guard'], [461, 125, 'escape, turn in\\nto face them'],
  [224, 3, 'escape, pull the\\ntrapped arm free', 6], [224, 125, 'escape, turn in\\nto face them'], [198, 224, 'escape, strip\\nthe choking arm', 6], [198, 191, 'escape, slide down\\nto half guard'], [501, 224, 'escape, open the legs\\nand free the arm'], [611, 56, 'escape, back to the mat:\\nhalf guard'], [529, 56, 'escape, back to the mat:\\nhalf guard'],
  [162, 125, 'escape, turn in\\nto face them'], [162, 12, 'sit through\\nto half guard'], [123, 549, 'sit through\\nto half guard'], [109, 237, 'escape, square up:\\nturtle'], [639, 50, 'escape, turn in\\nto face them'], [269, 549, 'escape, clear the hook:\\nhalf guard', 12], [115, 549, 'escape, hips back:\\nhalf guard'],
  // caught in something from the top
  [190, 152, 'escape, pull the head out\\nand turn to your knees', 13], [356, 204, 'escape, pull\\nthe elbow free'], [531, 204, 'escape, pull\\nthe elbow free'], [647, 12, 'escape, elbow down:\\nhalf guard'], [362, 191, 'escape, elbow down:\\nhalf guard'], [183, 191, 'escape, elbow down:\\nhalf guard'], [57, 225, 'escape, turn in\\nand pull the elbow out', 11],
  [414, 12, 'escape, knee in:\\nhalf guard'], [568, 12, 'escape, free the knee:\\nhalf guard'], [361, 56, 'escape, knee in:\\nhalf guard'], [24, 191, 'escape, knee in:\\nhalf guard'], [296, 549, 'escape, knee in:\\nhalf guard'], [636, 155, 'escape, knee in:\\nhalf guard'],
  [134, 2, 'escape, chin in,\\nmake space', 8], [134, 152, 'escape, turn\\nto your knees'], [148, 2, 'escape, hold your leg\\nand free the arm', 8], [148, 288, 'escape, turn\\nto your knees'], [295, 191, 'escape, elbow down:\\nhalf guard', 11], [254, 50, 'escape, underhook\\nand turn in'], [126, 50, 'escape, underhook\\nand turn in'],
  // caught by the leg, or on the way down
  [412, 549, 'escape, hide the knee:\\nhalf guard'], [132, 549, 'escape, hide the knee:\\nhalf guard', 12], [349, 155, 'pull the knees free:\\nhalf guard', 11], [44, 78, 'escape, whizzer\\nand square up'], [447, 78, 'escape, sprawl off\\nthe shoulders', 11],
].map(([a, b, t, n]) => [`${a} to ${b}`, way(a, b, 'bottom', t, n)]));
const top = Object.fromEntries([
  [190, 274, 'armbar', 10], [5, 57, 'armbar from the back', 11], [198, 57, 'armbar from the back', 9], [529, 57, 'armbar from the back', 11], [363, 57, 'armbar', 9], [740, 57, 'armbar from the back', 10], [206, 147, 'slide off to the side', 8], [568, 201, 'free the foot: mount', 5],
  [349, 315, 'untangle:\\nleg drag', 11], [413, 549, 'let the leg go:\\nhalf guard', 11], [609, 549, 'settle into\\nhalf guard', 11], [423, 185, 'step out of the roll\\nand face them', 11], [286, 185, 'step back\\nand face them', 11], [346, 185, 'escape, clear the leg\\nand stand', 12], [216, 155, 'escape, hide the heel,\\npull the knee out', 13], [217, 155, 'escape, turn the knee\\nand pull it out', 12],
  [313, 185, 'escape, clear the foot\\nand stand', 12], [114, 157, 'escape, knee inside,\\nstep out', 11], [199, 549, 'free the foot,\\nsquare up', 10], [2, 134, 'north-south choke', 8], [2, 148, 'kimura', 8], [2, 0, 'back round to\\nside control', 13], [107, 265, 'escape, posture up\\nand free the head', 10], [228, 265, 'escape, posture up\\nand free the head', 10], [353, 56, 'flatten them', 9], [399, 161, 'escape, pull\\nthe head out', 9],
].map(([a, b, t, n]) => [`${a} to ${b}`, way(a, b, 'top', t, n)]));
export const FILMS = {
  ...out, ...top,
  'dead orchard from the clamp': { start: 264, by: 'bottom', title: 'trap both arms:\\ndead orchard', keys: [stay('dead orchard', 8)] },
  'dead orchard from mission control': { start: 107, by: 'bottom', title: 'leg over the neck:\\ndead orchard', keys: [stay('dead orchard', 11)] },
  'dead orchard from high guard': { start: 756, by: 'bottom', title: 'trap both arms:\\ndead orchard', keys: [stay('dead orchard', 7)] },
  'dead orchard to the armbar': { start: 'dead orchard', by: 'bottom', title: 'armbar', keys: [stay(98, 9)] },
  'dead orchard to the triangle': { start: 'dead orchard', by: 'bottom', title: 'one arm slips out:\\ntriangle', keys: [stay(226, 10)] },
  'mir lock': { start: 540, by: 'bottom', title: 'mir lock', keys: [stay('mir lock', 7)] },
  'mir lock to omoplata': { start: 'mir lock', by: 'bottom', title: 'omoplata', keys: [stay(104, 10)] },
  'shotgun armbar': { start: 540, by: 'bottom', title: 'shotgun armbar', keys: [stay('shotgun armbar', 8)] },
  'shotgun armbar from high guard': { start: 756, by: 'bottom', title: 'shotgun armbar', keys: [stay('shotgun armbar', 6)] },
  'shotgun to omoplata': { start: 'shotgun armbar', by: 'bottom', title: 'omoplata', keys: [stay(104, 10)] },
  'von flue': { start: 225, by: 'top', title: 'they hold the neck:\\nvon flue choke', keys: [stay('von flue choke', 6)] },
  'von flue from the arm-in guillotine': { start: 73, by: 'top', title: 'pass to the side:\\nvon flue choke', keys: [stay('von flue choke', 12)] },
  'shoulder crunch': { start: 310, by: 'bottom', title: 'shoulder crunch', keys: [stay('shoulder crunch', 7)] },
  'shoulder crunch from the whizzer': { start: 86, by: 'bottom', title: 'shoulder crunch', keys: [stay('shoulder crunch', 8)] },
  'shoulder crunch sweep': { start: 'shoulder crunch', by: 'bottom', title: 'shoulder crunch\\nsweep', keys: [land(150, 13, { flip: true })] },
  'shoulder crunch to the armbar': { start: 'shoulder crunch', by: 'bottom', title: 'armbar', keys: [stay(98, 12)] },
  'shoulder crunch to single leg x': { start: 'shoulder crunch', by: 'bottom', title: 'single leg X', keys: [stay(114, 13)] },
  mermaid: { start: 265, by: 'bottom', title: 'trap both knees:\\nmermaid', keys: [stay('mermaid', 8)] },
  'mermaid sweep': { start: 'mermaid', by: 'bottom', title: 'mermaid sweep', keys: [land(150, 14, { flip: true })] },
  'ninja choke': { start: 154, by: 'top', title: 'ninja choke', keys: [stay('ninja choke', 6)] },
  'ninja choke from standing': { start: 492, by: 'top', title: 'pull them down:\\nninja choke', keys: [stay('ninja choke', 11)] },
  'cartwheel pass': { start: 185, by: 'top', title: 'cartwheel pass', keys: [stay('cartwheel over the guard', 9), stay(0, 11)] },
  'can opener': { start: 265, by: 'top', title: 'can opener', keys: [stay('can opener', 7)] },
  'can opener opens the guard': { start: 'can opener', by: 'bottom', title: 'escape, open the guard', keys: [stay(7, 9)] },
  'tani otoshi': { start: 583, by: 'top', title: 'tani otoshi (valley drop)', keys: [stay('tani otoshi in the air', 8), stay(143, 12)] },
  'throw-by': { start: 449, by: 'bottom', title: 'throw-by\\nto the back', keys: [land(64, 12, { flip: true })] },
  'flying guillotine': { start: 492, by: 'top', title: 'jump guard:\\nguillotine', keys: [land(215, 13, { flip: true })] },
  'baby bolo': { start: 21, by: 'bottom', title: 'baby bolo', keys: [stay(347, 9), stay(575, 10)] },
  'baby bolo from reverse': { start: 46, by: 'bottom', title: 'baby bolo', keys: [all(517), stay(575, 10)] },
  'crab ride to leg drag': { start: 575, by: 'bottom', title: 'come up:\\nleg drag', keys: [land(315, 12, { flip: true })] },
  'truck sweep': { start: 269, by: 'top', title: 'roll them over:\\ntruck sweep', keys: [stay(315, 14)] },
  'saddle come-up': { start: 217, by: 'bottom', title: 'saddle sweep:\\ncome up on top', keys: [land(185, 13, { flip: true })] },
  'saddle tilt': { start: 217, by: 'bottom', title: 'tilt them over:\\nleg drag', keys: [land(315, 13, { flip: true })] },
  'rolling octopus': { start: 19, by: 'bottom', title: 'roll through\\nto the back', keys: [land(276, 14, { flip: true })] },
  'overhead sweep from x-guard': { start: 299, by: 'bottom', title: 'overhead sweep', keys: [stay(185, 8), slow(all(1729), 3)] },
  'sit out to the back': { start: 237, by: 'bottom', title: 'sit out, round\\nto the back', keys: [land(120, 14, { flip: true })] },
  'float pass': { start: 155, by: 'top', title: 'float over\\nto side control', keys: [stay(89, 7), stay(0, 12)] },
  'float pass from headquarters': { start: 751, by: 'top', title: 'float pass', keys: [stay(89, 8), stay(0, 12)] },
};
export const BACK = [
  ['dead orchard from high guard', 'escape, pull an arm out\\nand posture up', 'top'],
  ['mir lock', 'escape, thumb up\\nand posture up', 'top'],
  ['shotgun armbar', 'escape, bend the arm\\nand step up', 'top'],
  ['von flue', 'escape, let go\\nof the neck', 'bottom'],
  ['shoulder crunch', 'escape, posture up\\nand free the arm', 'top'],
  ['mermaid', 'escape, step\\none knee back', 'top'],
  ['ninja choke', 'escape, two hands\\non the choking arm', 'bottom'],
];
