// Which techniques IBJJF events allow, by belt, for adults. From the IBJJF table of illegal moves
// (2024) with the changes that apply from 1 January 2027. Belts: 0 white ... 4 black.
const BROWN = 3, NEVER = 9;
const FINISH = {
  'Heel hook': gi => (gi ? NEVER : BROWN), // allowed only without the gi, for brown and black belts
  'Toe hold': () => BROWN, Kneebar: () => BROWN, 'Calf crank': () => BROWN, 'Biceps slicer': () => BROWN, 'Estima lock': () => BROWN,
  'Suloev stretch': () => BROWN, // not named in the table; it stretches the knee, so it is treated like a kneebar
  'Aoki lock': gi => (gi ? NEVER : BROWN), // turns the foot outward, and the knee with it
  Twister: () => NEVER, 'Neck crank': () => NEVER, 'Can opener': () => NEVER, // spinal locks without a choke
};
const MOVES = [
  [/flying scissor|scissor takedown/i, () => NEVER], [/roundhouse|strike/i, () => NEVER],
  [/jump(s|ing)? guard|guard jump|flying triangle|flying armbar|flying guillotine/i, () => 1], // 2027: disqualification for white belts
  [/honey hole|heel hook|false reap|backside 50\/50/i, gi => (gi ? NEVER : BROWN)], // reaps the knee
];
export const BELT_NAMES = ['white', 'blue', 'purple', 'brown', 'black'];

/** The lowest belt allowed to do this; 9 means nobody. `act` is an option from Match.options(). */
export function needs(act, gi) {
  if (act.type === 'finish') return FINISH[act.sub.name]?.(gi) ?? 0;
  if (act.type !== 'move') return 0;
  const text = `${act.old || act.name} ${act.undo ? '' : act.dest?.title || ''}`; let low = 0;
  for (const [re, belt] of MOVES) if (re.test(text)) low = Math.max(low, belt(gi));
  return low;
}
/** Why it is not allowed at this belt, or '' when it is. */
export function illegal(act, belt, gi) {
  const n = needs(act, gi); if (n <= belt) return '';
  return n === NEVER ? `Not allowed at IBJJF events${gi && act.sub?.name === 'Heel hook' ? ' in the gi' : ''}` : `At IBJJF events, from ${BELT_NAMES[n]} belt`;
}
