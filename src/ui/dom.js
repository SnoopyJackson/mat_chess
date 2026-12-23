const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => MAP[c]);
export const $ = (s, root = document) => root.querySelector(s);
export const pct = v => Math.round(v * 100) + '%';
/** Pauses can be cut short by the player: see hurry(). */
const waiting = new Set();
export const wait = ms => new Promise(r => { const go = () => { clearTimeout(t); waiting.delete(go); r(); }, t = setTimeout(go, ms); waiting.add(go); });
export const hurry = () => [...waiting].forEach(go => go());
/** Run `actions[data-act]` for clicks inside root. */
export function onAct(root, actions) {
  root.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && root.contains(b) && !b.disabled) actions[b.dataset.act]?.(b.dataset.v, b, e); });
}
/** A phone held sideways: panels go beside the fight, as on a computer. */
export const sideways = () => innerWidth > innerHeight && innerHeight <= 500;
export const wide = () => innerWidth > 900 || sideways();
/** Room taken by a panel on the right, including a phone's notch. */
export const taken = el => innerWidth - el.getBoundingClientRect().left + 8;
export const an = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
export const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
