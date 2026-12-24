// Tournaments: eight fighters, single elimination, one gold, one silver and two bronze medals, as at
// IBJJF events. Medals and stripes earn belts. Plain data, saved with the career.
import { OPPONENTS, tier } from './opponents.js';

/** belt: the lowest belt that can enter. skill: added to every opponent. field: which rivals turn up. */
export const EVENTS = [
  { id: 'local', name: 'Harbour Open', about: 'A small local event. Three matches for gold.', belt: 0, skill: -1, xp: 60, field: o => !o.real },
  { id: 'national', name: 'National Open', about: 'House rivals and the first famous names.', belt: 1, skill: 0, xp: 100, field: o => tier(o) <= 2 },
  { id: 'continental', name: 'Continental Championship', about: 'Experts only, from the first round.', belt: 2, skill: 0, xp: 150, field: o => tier(o) >= 2 },
  { id: 'worlds', name: 'World Championship', about: 'The best there are. Brown and black belts only.', belt: 3, skill: 1, xp: 240, field: o => o.real },
];
export const STAGES = ['Quarter-final', 'Semi-final', 'Final'];
export const MEDALS = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
/** Matches get longer with your belt, as real ones do (5, 6, 7, 8 and 10 minutes). */
export const LENGTH = [12, 14, 16, 18, 20];
const YOU = 'you';
export const eventOf = cup => EVENTS.find(e => e.id === cup.event);

const shuffle = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** draw: eight names in bracket order; rounds[i]: who came through stage i. */
export function enter(id, { belt, gi }, rng = Math.random) {
  const e = EVENTS.find(x => x.id === id); if (!e || belt < e.belt) return null;
  const rivals = shuffle(Object.keys(OPPONENTS).filter(k => e.field(OPPONENTS[k])), rng).slice(0, 7);
  return { event: id, belt, gi: !!gi, draw: shuffle([YOU, ...rivals], rng), rounds: [], place: null };
}
/** Everyone still in at a stage, in bracket order. */
export const field = (cup, stage = cup.rounds.length) => (stage ? cup.rounds[stage - 1] : cup.draw);
export function pairs(cup, stage) { const f = field(cup, stage) || []; return f.reduce((out, x, i) => (i % 2 ? out : [...out, [x, f[i + 1]]]), []); }
/** Who you meet next, or null when it is over for you. */
export function rival(cup) { if (!cup || cup.place) return null; const p = pairs(cup, cup.rounds.length).find(x => x.includes(YOU)); return p ? p.find(x => x !== YOU) : null; }
/** What the match needs to know. */
export const terms = cup => ({ belt: cup.belt, rounds: LENGTH[cup.belt], skill: eventOf(cup).skill });

const strength = k => Object.values(OPPONENTS[k].a).reduce((s, x) => s + x, 0);
/** Your result, and the other matches of the stage. Returns the medal when your tournament ends. */
export function advance(cup, won, rng = Math.random) {
  const stage = cup.rounds.length, through = pairs(cup, stage).map(([a, b]) => {
    if (a === YOU || b === YOU) return won ? YOU : a === YOU ? b : a;
    return rng() < 1 / (1 + Math.exp((strength(b) - strength(a)) / 6)) ? a : b;
  });
  cup.rounds.push(through);
  if (!won) cup.place = ['out', 'bronze', 'silver'][stage]; else if (stage === 2) cup.place = 'gold';
  if (cup.place) while (cup.rounds.length < 3) cup.rounds.push(pairs(cup, cup.rounds.length).map(([a, b]) => (rng() < 1 / (1 + Math.exp((strength(b) - strength(a)) / 6)) ? a : b)));
  return cup.place;
}

/* ---------- belts ---------- */
const here = d => d.medals.filter(m => m.belt === d.belt);
/** What is still missing for the next belt. */
export function toGo(d, stripes) {
  if (d.belt >= 4) return null; const won = here(d), gold = won.some(m => m.medal === 'gold');
  return { stripes: 4 - stripes, medals: gold ? 0 : Math.max(0, 3 - won.length) };
}
export const promotable = (d, stripes) => { const t = toGo(d, stripes); return !!t && !t.stripes && !t.medals; };
