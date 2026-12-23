// Picks the opponent's move by weighing odds, position value, personal style and the clock.
import { isBest } from './opponents.js';
export function chooseMove(match, w = 'o', { sharpness = 1.6, rng = Math.random } = {}) {
  const opts = match.options(w), style = match.opponent, tired = match.stamina[w] < 30, d = w === 'p' ? 'o' : 'p';
  const { points, adv, idle } = match.board, lead = points[w] - points[d] + (adv[w] - adv[d]) * 0.3, late = !match.drill && match.round > match.rounds * 0.7;
  const now = match.value(w), scored = opts.map(a => {
    let s;
    if (a.type === 'move') {
      const next = (a.destRole ? -1 : 1) * a.dest.value; // lookahead is baked into the graph's evaluation
      s = a.chance * (next - now) - (1 - a.chance) * 0.45 + 0.75;
      const taste = (style.likes?.[a.kind] ?? 1) * (style.loves?.[a.dest.family] ?? 1) * (w === 'o' && isBest(style, a) ? 1.6 : 1);
      s = s > 0 ? s * taste : s / taste;
      s -= 0.12 * Math.max(0, (match.history.slice(-6).filter(id => id === a.to).length) * 4); // avoid looping
      s += a.chance * 0.1 * a.scores.reduce((t, h) => t + h.points, 0);
      if (tired) s -= a.cost * 0.12;
      if (late && lead < 0) s += 0.4 * a.gain;
      if (late && lead > 0 && a.gain <= 0) s -= 0.6;
      if (match.lock?.by === d) s += 0.8;
    } else if (a.type === 'finish') s = 0.7 + 3.2 * a.chance * (style.likes?.attack ?? 1) + (match.lock?.by === w ? 2 : 0);
    else if (a.type === 'defend') s = match.lock ? 2.2 : 0.7;
    else if (a.type === 'grips') s = 0.3 - 0.35 * match.grip[w] + (match.hold(w) > 2 ? 0.5 : 0);
    else s = tired ? 1.6 : match.stamina[w] < 55 ? 0.35 : -0.6;
    if ((a.type === 'grips' || a.type === 'brace') && idle[w] >= 2 && match.hold(w) >= -1 && !match.drill) s -= 3; // the referee is watching
    return [a, s];
  });
  const max = Math.max(...scored.map(x => x[1])), weights = scored.map(([, s]) => Math.exp((s - max) * sharpness));
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < scored.length; i++) { r -= weights[i]; if (r <= 0) return scored[i][0]; }
  return scored[0][0];
}
