// Plays quick simulated matches and reports how they went. Used while tuning: simulateMany(graph, 100).
import { Career } from '../src/game/career.js';
import { chooseMove } from '../src/game/ai.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { OPENING, findNode } from '../src/game/training.js';

export function simulateMany(graph, n = 100, opps = ['marcos', 'luiza', 'kenji'], start = null) {
  const career = new Career({ getItem: () => null, setItem() {} }), t = { games: 0, win: 0, lose: 0, subs: 0, moved: 0, turns: 0, waits: [], points: 0, kinds: {}, how: {}, calls: {}, basic: {}, tiles: new Set() };
  for (const o of opps) for (let i = 0; i < n; i++) {
    const m = new Match({ graph, career, opponent: OPPONENTS[o], start: start ?? findNode(graph, OPENING).id, side: i % 2 }); let still = 0, most = 0; t.games++;
    while (!m.over) {
      for (const w of ['p', 'o']) { if (m.over) break; const at = m.node, mine = m.opponent; if (w === 'p') m.opponent = { ...mine, likes: {}, loves: {} }; const a = chooseMove(m, w); m.opponent = mine; const ev = m.act(w, a); t.turns++;
        for (const c of ev.calls) if (c.type === 'points') t.calls[c.name] = (t.calls[c.name] || 0) + 1; const k = a.type === 'move' ? a.kind : a.type; t.kinds[k] = (t.kinds[k] || 0) + 1; if (a.basic) t.basic[a.name] = (t.basic[a.name] || 0) + 1;
        if (m.node !== at) { t.moved++; still = 0; } else most = Math.max(most, ++still); t.tiles.add(m.node.id); }
      m.endRound();
    }
    t.waits.push(most); t.points += m.score.p + m.score.o; if (m.over.winner === 'p') t.win++; if (m.over.winner === 'o') t.lose++; if (m.over.sub) { t.subs++; t.how[m.over.how] = (t.how[m.over.how] || 0) + 1; }
  }
  t.waits.sort((a, b) => a - b); return { ...t, moved: +(t.moved / t.turns).toFixed(2), wait90: t.waits[Math.floor(t.waits.length * 0.9)], waits: undefined, points: +(t.points / t.games).toFixed(1), tiles: t.tiles.size };
}
