// The movements the owner marked, and every other one that starts or ends in a position of review-poses.js. Written like more-moves.js.
//   edge: the number of the movement in the app that it replaces.  back: numbers of the same film backwards.
//   lift: going straight cuts through somebody, so detour.js looked for the pose in between where a leg or a body goes round.
const to = (pose, n = 6, o = {}) => ({ pose, n, flip: false, ...o }), land = (end, n = 6, o = {}) => ({ land: end, n, flip: false, ...o }), all = (edge, back) => ({ all: edge, back, is: [] }), roll = (pose, by, to, o = {}) => ({ pose, n: 5, flip: false, both: { lean: [by, to], pivot: ['G.RHip', 'G.RShoulder'] }, ...o });
const K = 'k-guard', FR = 'false reap', TP = 'tarikoplata', BD = 'belly-down armbar', CB = 'choi bar', HQ = 'headquarters', HB = 'half butterfly', RX = 'reverse x-guard', DD = 'deep de la riva', MM = 'mermaid', DO = 'dead orchard', ML = 'mir lock', SA = 'shotgun armbar', SS = 'suloev stretch';
/** The end of every bolo: they stay on their feet, sit down on the shins and fall back into the hooks. */
const SIT = [to('bolo: they sit on the shins', 4), to('bolo: they fall back', 4), to('bolo: chest to the back', 5), to('bolo: hooks in', 4), land(276, 6, { flip: true })];
export const FILMS = {
  // the six other marked ones
  'north-south choke': { edge: 1817, start: 2, by: 'top', keys: [to(134, 7, { T: { shift: [-.06, .14, 0] } }), land(134, 6)] },
  'armbar from the back': { edge: 1799, start: 5, by: 'top', lift: true, keys: [to('back armbar: leg over', 9), land(57, 6)] },
  'slide down to half guard': { edge: 1754, start: 5, by: 'bottom', lift: true, keys: [to(3, 6), all(34, true), to(353, 9), all(700)] },
  'turn in and pull the arm out': { edge: 1869, start: 16, by: 'bottom', keys: [all(1025, true), all(1325, true), all(906, true), all(905, true), all(246, true), all(161, true)] },
  'roll through to the back': { edge: 1857, start: 19, by: 'bottom', lift: true, keys: [to(55, 5), all(514), land(276, 12)] },
  'baby bolo': { edge: 1851, start: 21, by: 'bottom', keys: [to(DD, 5), to('bolo: foot on the mat', 5), to('bolo: hips behind', 5), to('bolo: both shins in', 6), ...SIT] },
  'crab ride: pull them down': { edge: 1527, start: 570, by: 'bottom', keys: [to('bolo: both shins in', 9), ...SIT] },
  'kiss of the dragon to the back': { edge: 1852, start: 46, by: 'bottom', keys: [all(949), all(1465), all(970), to('bolo: both shins in', 9), ...SIT] },
  // looked right in small pictures, but were not: the wrong player did it, or somebody simply fell over
  'throw-by': { edge: 1849, start: 449, by: 'bottom', keys: [to('throw-by: heave', 5), to('throw-by: past', 7), land(64, 7, { flip: true })] },
  'rollover sweep from the dogfight': { edge: 1744, start: 550, by: 'bottom', keys: [to('rollover: dive', 4), to('rollover: under', 3), to('rollover: lift', 3), to('rollover: over', 4), to('rollover: coming up', 3), to('rollover: landed', 3), land(0, 6, { flip: true })] },
  // K-guard
  [K]: { edge: 1511, back: [1512], start: 7, by: 'bottom', keys: [land(K, 9)] },
  'k to matrix': { edge: 1513, back: [1514], start: K, by: 'bottom', lift: true, keys: [land(734, 11)] },
  'flipped omoplata to k': { edge: 1544, start: 285, by: 'bottom', keys: [land(K, 10)] },
  'low shield to k': { edge: 1679, start: 753, by: 'bottom', keys: [land(K, 9)] },
  'k to false reap': { edge: 1604, start: K, by: 'bottom', lift: true, keys: [land(FR, 9)] },
  'k to reverse x': { edge: 1689, back: [1707], start: K, by: 'bottom', lift: true, keys: [land(RX, 10)] },
  'k to a single leg': { edge: 1736, start: K, by: 'bottom', keys: [land(452, 13, { flip: true })] },
  'k to single leg x': { edge: 1737, start: K, by: 'bottom', keys: [land(466, 10)] },
  // false reap
  [FR]: { edge: 1603, start: 46, by: 'bottom', lift: true, keys: [land(FR, 7)] },
  'dragon to false reap': { edge: 1605, back: [1609], start: 735, by: 'bottom', keys: [to(594, 8), land(FR, 10)] },
  'out of the false reap': { edge: 1606, start: FR, by: 'top', keys: [land(185, 9)] },
  'false reap to backside': { edge: 1607, start: FR, by: 'bottom', lift: true, keys: [land(738, 14)] },
  'false reap to reverse x': { edge: 1688, start: FR, by: 'bottom', lift: true, keys: [land(RX, 9)] },
  // finishes
  [TP]: { edge: 1641, back: [1656, 1657], start: 274, by: 'top', lift: true, keys: [land(TP, 10)] },
  [BD]: { edge: 1647, back: [1664], start: 242, by: 'top', lift: true, keys: [land(BD, 14, { flip: true })] },
  [CB]: { edge: 1644, back: [1660], start: 549, by: 'bottom', lift: true, keys: [land(CB, 11)] },
  // headquarters
  [HQ]: { edge: 1629, back: [1652], start: 7, by: 'top', lift: true, keys: [land(HQ, 8)] },
  'knee cut from headquarters': { edge: 1630, start: HQ, by: 'top', keys: [land(35, 8)] },
  'leg drag from headquarters': { edge: 1631, start: HQ, by: 'top', keys: [to(89, 8), land(40, 9)] },
  'long step': { edge: 1632, start: HQ, by: 'top', keys: [to(35, 7), all(655), all(654), all(350), all(656), land(1, 1)] },
  'float pass from headquarters': { edge: 1861, start: HQ, by: 'top', keys: [to(62, 8), land(0, 12)] },
  // half butterfly
  [HB]: { edge: 1671, back: [1709], start: 155, by: 'bottom', lift: true, keys: [land(HB, 7)] },
  'butterfly to half butterfly': { edge: 1672, back: [1704], start: 278, by: 'bottom', keys: [land(HB, 7)] },
  'low shield to half butterfly': { edge: 1673, start: 753, by: 'bottom', keys: [land(HB, 8)] },
  'half butterfly sweep': { edge: 1674, start: HB, by: 'bottom', keys: [to(327, 6), all(649), { land: 201, n: 1 }] },
  'half butterfly to single leg x': { edge: 1675, start: HB, by: 'bottom', keys: [land(365, 9)] },
  'pin the hooking knee': { edge: 1676, start: HB, by: 'top', lift: true, keys: [land(565, 8)] },
  // reverse X
  'reverse x to crab ride': { edge: 1690, start: RX, by: 'bottom', lift: true, keys: [land(575, 13)] },
  'reverse x to ashi': { edge: 1691, start: RX, by: 'bottom', lift: true, keys: [land(424, 9)] },
  'out of reverse x': { edge: 1692, start: RX, by: 'top', lift: true, keys: [land(46, 10)] },
  // deep De La Riva
  [DD]: { edge: 1723, back: [1748], start: 21, by: 'bottom', keys: [land(DD, 6)] },
  'deep de la riva to x-guard': { edge: 1724, start: DD, by: 'bottom', keys: [land(299, 12)] },
  'deep de la riva to crab ride': { edge: 1725, start: DD, by: 'bottom', keys: [to('bolo: foot on the mat', 6), to('bolo: hips behind', 5), to('bolo: both shins in', 6), land(570, 9)] },
  'deep de la riva sweep': { edge: 1726, start: DD, by: 'bottom', keys: [to(754, 8), land(185, 14, { flip: true })] },
  // mermaid
  [MM]: { edge: 1841, back: [1867], start: 265, by: 'bottom', lift: true, keys: [to('mermaid: guard opens', 8), to('mermaid: knees under it', 5), to('mermaid: legs open', 4), land(MM, 6)] },
  'mermaid sweep': { edge: 1842, start: MM, by: 'bottom', lift: true, keys: [to('mermaid: on the side', 8), to('mermaid: over', 7), to('mermaid: over, legs open', 4), to('mermaid: into the mount', 6), land(150, 5, { flip: true })] },
  // links that only said "change the angle", or ended somewhere odd: now each one is a technique
  'sit up behind reverse knee on belly': { edge: 1529, start: 24, by: 'bottom', keys: [land(535, 13, { flip: true })] },
  'sit up behind a back step': { edge: 1532, start: 130, by: 'bottom', keys: [land(276, 13, { flip: true })] },
  'pull them back into the honey hole': { edge: 1540, start: 219, by: 'bottom', keys: [all(110, true)] },
  'posture out of a reverse triangle': { edge: 1542, start: 239, by: 'top', keys: [land(161, 12)] },
  'turn back in from the seatbelt': { edge: 1546, start: 304, by: 'bottom', keys: [all(259, true)] },
  'free a leg from a double kneebar': { edge: 1547, start: 311, by: 'bottom', keys: [land(130, 10)] },
  'climb their back out of the leg battle': { edge: 1549, start: 330, by: 'bottom', keys: [to(130, 6), land(276, 14, { flip: true })] },
  'step out of butterfly ashi': { edge: 1557, start: 425, by: 'top', keys: [land(185, 11)] },
  'step out of x-guard': { edge: 1561, start: 478, by: 'top', keys: [land(185, 11)] },
  'whizzer and flatten': { edge: 1568, start: 522, by: 'top', keys: [land(386, 11)] },
  'bridge and roll from the body lock': { edge: 1574, start: 530, by: 'bottom', keys: [roll(530, 12, 90, { n: 3, G: { shift: [0, .06, 0] } }), roll(530, 50, 90), roll(530, 100, 90), roll(530, 150, 90), land(207, 8, { flip: true })] },
  'electric chair sweep': { edge: 1577, start: 543, by: 'bottom', keys: [roll(543, 15, 265, { n: 4 }), roll(543, 55, 265, { n: 6 }), roll(543, 100, 265, { n: 6 }), land(545, 10)] },
  'step out of the crab ride': { edge: 1579, start: 570, by: 'top', keys: [land(185, 14)] },
  'step out of the semi crab': { edge: 1580, start: 571, by: 'top', keys: [land(46, 14)] },
  'whizzer against the half guard shell': { edge: 1589, start: 656, by: 'top', keys: [land(486, 9)] },
  'push the hips down to north-south': { edge: 1594, start: 687, by: 'top', keys: [to(574, 8), all(21, true)] },
  'hide the arm to north-south': { edge: 1595, start: 688, by: 'top', keys: [to(574, 9), all(21, true)] },
  'square up to the dogfight': { edge: 1596, start: 702, by: 'top', keys: [land(273, 9)] },
  // submissions that were drawn again
  [SS]: { edge: 1651, back: [1669, 1670], start: 244, by: 'top', keys: [land(SS, 9)] },
  'dead orchard from the clamp': { edge: 1824, start: 264, by: 'bottom', keys: [land(DO, 9)] },
  'dead orchard from mission control': { edge: 1825, start: 107, by: 'bottom', keys: [land(DO, 10)] },
  'dead orchard from high guard': { edge: 1826, back: [1862], start: 756, by: 'bottom', keys: [land(DO, 8)] },
  'dead orchard to the armbar': { edge: 1827, start: DO, by: 'bottom', keys: [land(98, 9)] },
  'dead orchard to the triangle': { edge: 1828, start: DO, by: 'bottom', keys: [land(226, 10)] },
  [ML]: { edge: 1829, back: [1863], start: 540, by: 'bottom', keys: [land(ML, 8)] },
  'mir lock to omoplata': { edge: 1830, start: ML, by: 'bottom', keys: [land(104, 10)] },
  [SA]: { edge: 1831, back: [1864], start: 540, by: 'bottom', keys: [land(SA, 8)] },
  'shotgun armbar from high guard': { edge: 1832, start: 756, by: 'bottom', keys: [land(SA, 7)] },
  'shotgun to omoplata': { edge: 1833, start: SA, by: 'bottom', keys: [land(104, 10)] },
  // the usual way into De La Riva
  'pull guard to de la riva': { edge: 1880, start: 94, by: 'bottom', keys: [all(338, true), land(21, 9)] },
};
export const BACK = [];
