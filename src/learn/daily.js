// The move of the day: the same one all day, a different one every day until all have been shown.
const DAY = 86400000;
/** Days since 1970 on the player's own clock. */
export const today = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);

/** Moves worth a day: recorded by GrappleMap, named, long enough to watch, with notes to read. At most four per topic. */
export function pool(lib) {
  const seen = new Set(), rows = lib.topics.filter(t => t.kind !== 'grip').map(t => [...t.moves]
    .filter(x => x.named && !x.move.basic && !x.move.undo && x.move.steps > 2 && x.move.kind !== 'grip' && !x.from.vague && !x.to.vague && !/drill|strike|roundhouse|counter/i.test(x.edge.title) && (t.role == null || x.move.role === t.role) && lib.topicsFor('move', x).includes(t))
    .sort((a, b) => lib.worth(b.move) - lib.worth(a.move)).filter(x => !seen.has(x.move.edge) && seen.add(x.move.edge)).slice(0, 4).map(x => ({ item: x, topic: t })));
  const out = []; for (let i = 0; i < 4; i++) for (const r of rows) if (r[i]) out.push(r[i]); return out; // one of every topic before any second one
}
export function ofDay(lib, day = today()) {
  const all = lib.daily ||= pool(lib), n = all.length; let step = Math.floor(n * 0.618) | 1; const gcd = (a, b) => (b ? gcd(b, a % b) : a); while (gcd(step, n) > 1) step += 2; // jumps around, yet visits every move
  return all[(day * step) % n];
}
/** Marks today as done. A streak survives until a whole day is missed. */
export function studied(log = {}, day = today()) { return log.last === day ? log : { last: day, streak: log.last === day - 1 ? log.streak + 1 : 1, total: (log.total || 0) + 1 }; }
export const streak = (log = {}, day = today()) => (log.last >= day - 1 ? log.streak : 0);
