// The last recorded submissions, and three awkward spots, where one player had nothing to do. Written like gap-moves.js; appended after it.
const way = (start, to, by, title, n = 12) => ({ start, by, title, keys: [{ n, land: to, flip: false }] });
export const WAYS = Object.fromEntries([
  [16, 0, 'bottom', 'escape, turn in\\nand pull the arm out'], [87, 191, 'bottom', 'escape, pull\\nthe head out'], [261, 12, 'bottom', 'escape, pull\\nthe head out'], [274, 204, 'bottom', 'escape, pull\\nthe elbow free'],
  [282, 161, 'top', 'escape, posture up\\nand pull the arm out'], [294, 12, 'bottom', 'escape, elbow in\\nand make space'], [354, 204, 'bottom', 'escape, turn in\\nand pull the arm out'],
  [641, 13, 'bottom', 'escape, catch\\nthe single leg'], [641, 381, 'bottom', 'escape, elbows in:\\ntight turtle'], [545, 197, 'bottom', 'escape, slide out\\nof the lock', 14], [643, 237, 'bottom', 'escape, back\\nto your knees', 14],
].map(([a, b, by, t, n]) => [`${a} to ${b}`, way(a, b, by, t, n)]));
