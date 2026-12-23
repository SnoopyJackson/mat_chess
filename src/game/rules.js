// The dice: a D20 contest between two fighters, and the exact odds of winning it.
export const OUTCOME = {
  crit: 'Perfect', success: 'Clean', partial: 'Partial', stalemate: 'Stalemate', fail: 'Stuffed', countered: 'Countered', critfail: 'Disaster',
};
export const lands = o => o === 'crit' || o === 'success';
export const flops = o => o === 'countered' || o === 'critfail';

export function judge(r1, r2, edge) {
  const x = r1 - r2 + edge;
  if ((r1 === 1 && x < 0) || x <= -12) return 'critfail';
  if (x <= -8) return 'countered';
  if (x <= -4) return 'fail';
  if (x <= -1) return 'stalemate';
  if (x <= 1) return 'partial';
  return (r1 === 20 && x >= 3) || x >= 11 ? 'crit' : 'success';
}

/** Probability of landing the move cleanly, given the total modifier. */
const cache = new Map();
export function odds(edge) {
  edge = Math.round(edge);
  if (!cache.has(edge)) {
    let win = 0;
    for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) if (lands(judge(a, b, edge))) win++;
    cache.set(edge, win / 400);
  }
  return cache.get(edge);
}

export const fatigue = stamina => Math.max(0, Math.ceil((50 - stamina) / 12));
