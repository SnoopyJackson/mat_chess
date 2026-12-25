// Sweeps that no guard had yet, and the ways in and out of sweep-poses.js. Written like more-moves.js; { gi, cut: [a, b] } takes a piece of a gi film.
import { MOVES } from '../src/gi/moves.js';
const land = (to, n = 5, v = {}) => ({ n, land: to, ...v }), all = (edge, back) => ({ all: edge, back, is: [] }), some = (edge, a, b, back) => ({ all: edge, back, is: Array.from({ length: b - a + 1 }, (_, i) => a + i) });
const gi = (from, name, a = 0, b = 1) => ({ gi: MOVES.findIndex(m => m.from === from && m.name === name), cut: [a, b] }), slow = (k, n) => ({ ...k, n });
export const FILMS = {
  'high guard': { start: 540, by: 'bottom', title: 'climb the legs:\\nhigh guard', keys: [land('high guard', 6)] },
  'high guard from closed': { start: 265, by: 'bottom', title: 'break them down,\\nhigh guard', keys: [land(540, 5), land('high guard', 5)] },
  'high guard to the armbar': { start: 'high guard', by: 'bottom', title: 'armbar', keys: [land(98, 9)] },
  'high guard to the triangle': { start: 'high guard', by: 'bottom', title: 'push one arm in,\\ntriangle', keys: [land(266, 12)] },
  'high guard to omoplata': { start: 'high guard', by: 'bottom', title: 'omoplata', keys: [land(104, 9)] },
  'high guard to the clamp': { start: 'high guard', by: 'bottom', title: 'knee over the shoulder:\\nclamp guard', keys: [land(264, 7)] },
  'high guard pendulum': { start: 'high guard', by: 'bottom', title: 'pendulum sweep', keys: [land(231, 7), all(90)] },
  'williams guard': { start: 540, by: 'bottom', title: 'leg over the overhook:\\nWilliams guard', keys: [land('williams guard', 8)] },
  'williams guard from the clamp': { start: 264, by: 'bottom', title: 'join the hands:\\nWilliams guard', keys: [land('williams guard', 6)] },
  'williams to the triangle': { start: 'williams guard', by: 'bottom', title: 'triangle', keys: [land(226, 9)] },
  'williams to the omoplata': { start: 'williams guard', by: 'bottom', title: 'omoplata', keys: [land(104, 9)] },
  'williams to the armbar': { start: 'williams guard', by: 'bottom', title: 'armbar', keys: [land(98, 9)] },
  'williams hip bump': { start: 'williams guard', by: 'bottom', title: 'sit up on the overhook\\nand sweep', keys: [land(232, 9), all(135)] },
  'deep de la riva': { start: 21, by: 'bottom', title: 'hook to the far hip:\\ndeep De La Riva', keys: [land('deep de la riva', 7)] },
  'deep de la riva to x-guard': { start: 'deep de la riva', by: 'bottom', title: 'under to X-guard', keys: [land(299, 12)] },
  'deep de la riva to crab ride': { start: 'deep de la riva', by: 'bottom', title: 'spin under,\\ncrab ride', keys: [land(571, 12)] },
  'deep de la riva sweep': { start: 'deep de la riva', by: 'bottom', title: 'pull the ankle\\nand sit them down', keys: [slow(gi('dlrcollar', 'Collar sweep to the hooked side', .2, 1), 6), land(185, 2, { swap: true })] },
  'double ankle sweep': { start: 163, by: 'bottom', keys: [land(400, 8), slow(all(843), 4)] },
  'overhead sweep from butterfly': { start: 188, by: 'bottom', title: 'overhead sweep', keys: [slow(some(1615, 14, 28), 8), land(150, 1)] },
  'overhead sweep': { start: 185, by: 'bottom', keys: [gi('spider', 'Balloon sweep', .15, 1), land(150, 3, { swap: true })] },
  'tripod sweep': { start: 185, by: 'bottom', keys: [gi('collarsleeve', 'Tripod sweep', .2, 1), land(443, 4, { flip: true })] },
  'sickle sweep': { start: 185, by: 'bottom', keys: [gi('collarsleeve', 'Sickle sweep', .2, 1), land(443, 4, { flip: true })] },
  'reverse de la riva tripod': { start: 46, by: 'bottom', title: 'tripod sweep', keys: [gi('collarsleeve', 'Tripod sweep', .35, 1), land(185, 2, { swap: true })] },
  'kimura sweep': { start: 227, by: 'bottom', keys: [land(232, 6), all(135)] },
  'triangle sweep': { start: 240, by: 'bottom', title: 'triangle sweep\\nto mount', keys: [slow(some(1028, 1, 4, true), 4), land(190, 2, { flip: true })] },
  'omoplata sweep': { start: 104, by: 'bottom', keys: [slow(gi('omoplata', 'Omoplata sweep', .1, 1), 8), land(225, 3, { flip: true })] },
  'k-guard to a single leg': { start: 733, by: 'bottom', title: 'they step back:\\ncome up on the leg', keys: [land(754, 8), all(1686)] },
  'k-guard to single leg x': { start: 733, by: 'bottom', title: 'single leg X', keys: [land(466, 12)] },
  'shin on shin sweep': { start: 754, by: 'bottom', title: 'lift and stretch:\\nsweep', keys: [gi('shins', 'Under the leg and sweep', .12, 1), land(185, 2, { swap: true })] },
  'x-guard technical stand-up': { start: 299, by: 'bottom', title: 'stand up\\nwith the leg', keys: [land(466, 5), land(754, 6), all(1686)] },
  'waiter to the back': { start: 37, by: 'bottom', title: 'spin through\\nto the back', keys: [land(177, 5), slow(all(217), 5)] },
  'knee shield to the dogfight': { start: 520, by: 'bottom', title: 'underhook, up\\nto the dogfight', keys: [land(10, 5), land(550, 7)] },
  'old school sweep': { start: 199, by: 'bottom', title: 'hold the far foot,\\ndrive over', keys: [land(225, 10, { flip: true })] },
  'dogfight knee tap': { start: 550, by: 'bottom', title: 'block the far knee\\nand drive over', keys: [land(225, 9, { flip: true })] },
  'plan b': { start: 550, by: 'bottom', title: 'they push back:\\nroll them over you', keys: [{ pose: 327, n: 8, v: { mirror: false } }, all(649), land(201, 1)] },
};
/** Ways out, and back: the same film backwards. [film, title, who] */
export const BACK = [
  ['high guard', 'escape, posture up\\nand slide the knees down', 'top'],
  ['williams guard', 'escape, free the arm\\nand posture up', 'top'],
  ['williams guard from the clamp', 'back to clamp guard', 'bottom'],
  ['deep de la riva', 'escape, pull the\\nknee out of the hook', 'top'],
];
