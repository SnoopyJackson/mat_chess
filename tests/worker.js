// Plays simulated matches off the main thread, so several opponents or settings run at the same time.
import { loadGraph } from '../src/data/load.js';
import { chooseMove } from '../src/game/ai.js';
import { Career } from '../src/game/career.js';
import { needs } from '../src/game/legal.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { OPENING, findNode } from '../src/game/training.js';

const graph = loadGraph(new URL('../data/GrappleMap.txt', import.meta.url)).then(g => {
  for (const n of g.nodes) for (const m of [...n.moves.flat(), ...n.extra.flat()]) for (const l of m.links) for (const e of l.via?.parts || []) if (!e.ready()) e.fill(e.ends()); // stand-ins: nobody watches
  return g;
});
/** job = { id, opp, n, level, skill level name, event } */
onmessage = ({ data }) => work(data).catch(e => setTimeout(() => { throw e; })); // so the page hears about it
async function work(job) {
  const g = await graph, career = new Career({ getItem: () => null, setItem() {} }), d = career.data, r = { id: job.id, opp: job.opp, level: job.level, games: 0, win: 0, lose: 0, draw: 0, subs: 0, pts: 0, pens: 0, banned: 0, calls: {}, how: {} };
  if (job.level) { d.level = job.level; const k = Object.keys(d.a); for (let i = 0; i < (job.level - 1) * 2; i++) d.a[k[i % k.length]]++; }
  if (job.setting) d.settings.level = job.setting;
  for (let i = 0; i < job.n; i++) {
    const m = new Match({ graph: g, career, opponent: OPPONENTS[job.opp], start: findNode(g, OPENING).id, side: i % 2, event: job.event || null });
    while (!m.over) {
      for (const w of ['p', 'o']) {
        if (m.over) break; const real = m.opponent; if (w === 'p') m.opponent = { ...real, likes: {}, loves: {} };
        const a = chooseMove(m, w); m.opponent = real; if (job.event && needs(a, false) > job.event.belt) r.banned++;
        for (const c of m.act(w, a).calls) { const k = `${c.type} ${c.name}`; r.calls[k] = (r.calls[k] || 0) + 1; }
      }
      m.endRound();
    }
    r.games++; r[m.over.winner === 'p' ? 'win' : m.over.winner === 'o' ? 'lose' : 'draw']++; r.pts += m.score.p + m.score.o; r.pens += m.board.pen.p + m.board.pen.o;
    if (m.over.sub) { r.subs++; r.how[m.over.how] = (r.how[m.over.how] || 0) + 1; }
  }
  postMessage(r);
}
