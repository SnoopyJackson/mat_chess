// The ways in and out of guard-poses.js, and more moves for guards that had few. Written like more-moves.js.
import { MOVES } from '../src/gi/moves.js';
const land = (to, n = 5, v = {}) => ({ n, land: to, ...v }), gi = (from, to) => ({ gi: MOVES.findIndex(m => m.from === from && m.to === to) }), all = (edge, back) => ({ all: edge, back, is: [] });
export const FILMS = {
  // half butterfly
  'half butterfly': { start: 155, by: 'bottom', keys: [land('half butterfly', 5)] },
  'half butterfly from the butterfly guard': { start: 278, by: 'bottom', title: 'half butterfly', keys: [land('half butterfly', 6)] },
  'half butterfly from the low knee shield': { start: 'low knee shield', by: 'bottom', title: 'hook in, half butterfly', keys: [land('half butterfly', 6)] },
  'half butterfly sweep': { start: 'half butterfly', by: 'bottom', keys: [{ pose: 327, n: 5 }, all(649), land(201, 1)] },
  'half butterfly to single leg x': { start: 'half butterfly', by: 'bottom', title: 'elevate to\\nsingle leg X', keys: [land(365, 8)] },
  'flatten the half butterfly': { start: 'half butterfly', by: 'top', title: 'pin the\\nhooking knee', keys: [land(565, 6)] },
  // low knee shield
  'low knee shield': { start: 520, by: 'bottom', keys: [land('low knee shield', 5)] },
  'low knee shield from the shell': { start: 549, by: 'bottom', title: 'low knee shield', keys: [land('low knee shield', 5)] },
  'low shield to k-guard': { start: 'low knee shield', by: 'bottom', title: 'K-guard', keys: [land(733, 8)] },
  'low shield to a single leg': { start: 'low knee shield', by: 'bottom', title: 'come up on the leg', keys: [land(70, 9, { mirror: true, swap: true })] },
  'knee cut the low shield': { start: 'low knee shield', by: 'top', title: 'knee cut\\nover the shield', keys: [land(312, 4), land(28, 6)] },
  'fold the low shield': { start: 'low knee shield', by: 'top', title: 'fold the knees\\nand smash', keys: [land(386, 7)] },
  // shin on shin
  'shin on shin': { start: 157, by: 'bottom', keys: [land('shin on shin', 6)] },
  'shin on shin from the two-on-one': { start: 118, by: 'bottom', title: 'they stand up:\\nshin on shin', keys: [land(278, 3), land(157, 6), land('shin on shin', 5)] },
  'shin on shin to single leg x': { start: 'shin on shin', by: 'bottom', title: 'lift and slide under:\\nsingle leg X', keys: [land(435, 4), all(948), all(1052), land(466, 1)] },
  'shin on shin to a single leg': { start: 'shin on shin', by: 'bottom', title: 'stand up\\nwith the leg', keys: [land(452, 8, { swap: true })] },
  'shin on shin to reverse de la riva': { start: 'shin on shin', by: 'bottom', title: 'lie back to\\nreverse De La Riva', keys: [land(46, 8)] },
  // reverse X
  'reverse x-guard': { start: 737, by: 'bottom', title: 'they turn away:\\nreverse X-guard', keys: [land('reverse x-guard', 8)] },
  'reverse x-guard from k-guard': { start: 733, by: 'bottom', title: 'reverse X-guard', keys: [land('reverse x-guard', 9)] },
  'reverse x-guard to crab ride': { start: 'reverse x-guard', by: 'bottom', title: 'kick them forward\\nonto their hands', keys: [land(575, 9)] },
  'reverse x-guard to ashi': { start: 'reverse x-guard', by: 'bottom', title: 'fall to\\noutside ashi', keys: [land(424, 7)] },
  'step out of reverse x-guard': { start: 'reverse x-guard', by: 'top', title: 'escape, turn and\\nface them', keys: [land(46, 9)] },
  // guards that had few moves
  'single leg x sweep': { start: 114, by: 'bottom', title: 'hips up, sweep\\nand stand', keys: [gi('slx', 'ontop'), land(185, 2, { swap: true })] },
  '50/50 to ashi': { start: 322, by: 'bottom', title: 'open the lock:\\noutside ashi', keys: [land(424, 5)] },
  '50/50 to single leg x': { start: 322, by: 'bottom', title: 'back to\\nsingle leg X', keys: [land(466, 5)] },
  'back out of 50/50': { start: 322, by: 'top', title: 'escape, push the\\nknee and back out', keys: [land(21, 8)] },
  '50/50 sweep': { start: 598, by: 'bottom', title: '50/50 sweep:\\ncome up on top', keys: [{ ...gi('fifty', 'ontop') }, land(185, 2)] },
  '50/50 heel hook': { start: 598, by: 'bottom', title: 'lie back:\\nheel hook', keys: [land(321, 8, { mirror: true, swap: true })] },
  'octopus to the back': { start: 19, by: 'bottom', title: 'climb round\\nto the back', keys: [land(55, 6), all(514), land(242, 1)] },
  'octopus half to closed': { start: 19, by: 'bottom', title: 'leg out,\\noctopus in the guard', keys: [land(55, 6)] },
  'octopus sweep': { start: 19, by: 'bottom', title: 'octopus sweep\\nto mount', keys: [land(55, 6), all(513), land(150, 1)] },
  'clamp to the armbar': { start: 264, by: 'bottom', title: 'armbar', keys: [land(98, 8)] },
  'clamp to closed guard': { start: 264, by: 'bottom', title: 'close the guard', keys: [land(265, 7)] },
};
/** Ways out, and back: the same film backwards. [film, title, who] */
export const BACK = [
  ['half butterfly from the butterfly guard', 'leg out, both hooks in', 'bottom'],
  ['low knee shield', 'knee high again', 'bottom'],
  ['shin on shin', 'escape, step back', 'top'],
  ['reverse x-guard from k-guard', 'escape, turn and kneel', 'top'],
  ['shin on shin to single leg x', 'sit up to\\nshin on shin', 'bottom'],
  ['half butterfly', 'escape, push the hook off', 'top'],
];
