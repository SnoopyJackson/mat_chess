// Repairs a film where it goes wrong: cuts out the frames round its worst moment, leads the bodies over that gap again, and keeps the result when it measures better.
import { between } from '../src/gi/pose.js';
import { mark } from './worked.js';
import { motion } from './motion.js';
import { natural } from './natural.js';
const rate = (f, gi) => { const v = mark(motion(f)); if (!gi) return v; const a = natural(f); return v + Math.max(0, a.neck - 60) * 2 + Math.max(0, a.detour - 380); };
onmessage = ({ data: { id, frames, ms = 40000, gi = false, keep = [], letGo = Infinity } }) => {
  let f = frames, v = rate(f, gi); const first = v, end = Date.now() + ms;
  for (let round = 0; round < 10 && Date.now() < end && v > 12; round++) {
    const { when } = motion(f), last = f.length - 1, c = Math.round(when * last); let got = null;
    for (const lo of [1, 2, 4, 6]) for (const hi of [1, 2, 4, 6]) for (const more of [0, 3]) {
      const a = Math.max(0, c - lo), b = Math.min(last, c + hi); if (b - a < 2 || Date.now() > end || f.length + more > 80) continue;
      const g = b <= letGo ? keep : [], y = [...f.slice(0, a), ...between(f[a], f[b], g, { n: b - a + more, folded: true }), ...f.slice(b + 1)], w = rate(y, gi);
      if (w < v - 0.5 && (!got || w < got.w)) got = { w, y, more, b };
    }
    if (!got) break; if (got.b <= letGo) letGo += got.more; f = got.y; v = got.w;
  }
  postMessage({ id, frames: f, v, first, letGo });
};
