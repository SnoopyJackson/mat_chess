// The player's campaign: attributes, belts, medals, record, discoveries. Persists to localStorage.
import { promotable } from './cup.js';
export const ATTR = { t: 'Takedowns', g: 'Guard', p: 'Passing', c: 'Control', s: 'Submissions', i: 'Fight IQ' };
export const BELTS = ['White', 'Blue', 'Purple', 'Brown', 'Black'];
export const BODY = {
  lean: { label: 'Lean', bonus: { g: 1 }, girth: 0.94 },
  stocky: { label: 'Stocky', bonus: { c: 1, t: 1 }, girth: 1.1 },
  rangy: { label: 'Rangy', bonus: { s: 1, p: 1 }, girth: 0.97 },
};
export const WEIGHTS = [66, 77, 88];
const KEY = 'matchess2';

const fresh = () => ({
  a: { t: 4, g: 4, p: 4, c: 4, s: 4, i: 4 }, xp: 0, level: 1, points: 0, w: 0, l: 0, d: 0, history: [],
  body: 'lean', wt: 77, kit: 'wave', injury: null, drills: {}, puzzles: 0, reads: {},
  seen: {}, moves: {}, // node id -> 1, edge id -> times landed
  settings: { speed: 1, level: 'normal' }, beat: {},
  belt: 0, since: 1, medals: [], cup: null, // since: the level you had when you got this belt. cup: the tournament you are in
});

/** Careers from before tournaments: belts used to come with levels, and nobody loses theirs. */
const oldBelt = level => { const belt = Math.min(4, Math.floor((level - 1) / 3)); return { belt, since: belt * 3 + 1 }; };

export class Career {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage; this.data = fresh();
    try { const saved = JSON.parse(storage.getItem(KEY)); if (saved) this.data = { ...this.data, ...saved, ...(saved.belt == null ? oldBelt(saved.level || 1) : {}), settings: { ...this.data.settings, ...saved.settings } }; } catch { /* unreadable save: start fresh */ }
  }
  save() { try { this.storage.setItem(KEY, JSON.stringify(this.data)); } catch { /* private mode: play without saving */ } }
  reset() { this.data = fresh(); this.save(); }
  get need() { return 60 + 40 * this.data.level; }
  get belt() { return this.data.belt; }
  /** One stripe per level at this belt, up to four. */
  get stripes() { return Math.min(4, Math.max(0, this.data.level - this.data.since)); }
  /** A new belt takes four stripes and results at your current one. Returns true when you were promoted. */
  promote() {
    const d = this.data; if (!promotable(d, this.stripes)) return false;
    d.belt++; d.since = d.level; d.points += 2; return true;
  }

  /** Adds experience; returns the levels gained. */
  gain(n) {
    const d = this.data; let up = 0;
    d.xp += n;
    while (d.xp >= this.need) { d.xp -= this.need; d.level++; d.points += 2; up++; }
    return up;
  }
  raise(k) { if (this.data.points > 0) { this.data.a[k]++; this.data.points--; this.save(); } }
  mastery(edge) { return Math.min(3, Math.floor((this.data.moves[edge] || 0) / 2)); }
}
