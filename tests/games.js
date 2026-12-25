// Plays whole matches with the same rules as the app and writes them down, to read them like a coach would.
//   const { play } = await import('/tests/games.js'); const g = play(graph, 50); g.logs[0]; g.report
import { chooseMove } from '../src/game/ai.js';
import { Career } from '../src/game/career.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { OPENING, findNode } from '../src/game/training.js';

const who = { p: 'You', o: 'Opp' }, sit = (m, w) => (m.role(w) ? 'bottom' : 'top');
export function play(graph, n = 50, { gi = false, level = 5 } = {}) {
  const logs = [], t = { games: n, taps: {}, moves: {}, kinds: {}, offers: 0, turns: 0, calls: {}, win: { p: 0, o: 0, draw: 0 }, few: {}, twins: {}, bounce: {}, back: 0, waits: [], len: [], nodes: new Set(), wild: {} }, keys = Object.keys(OPPONENTS), inc = (o, k) => (o[k] = (o[k] || 0) + 1);
  for (let i = 0; i < n; i++) {
    const career = new Career({ getItem: () => null, setItem() {} }); career.data.level = level; for (let k = 0; k < (level - 1) * 2; k++) career.data.a['tgpcsi'[k % 6]]++; // the points a real player has spent by then
    const opp = OPPONENTS[keys[i % keys.length]], m = new Match({ graph, career, gi, opponent: opp, start: gi ? graph.byKey.standing.id : findNode(graph, OPENING).id, side: i % 2 }), log = [`#${i + 1} against ${opp.name}`]; let still = 0, most = 0; const seen = [m.node.id];
    while (!m.over) {
      for (const w of ['p', 'o']) {
        if (m.over) break; const at = m.node, side = sit(m, w), mine = m.opponent; if (w === 'p') m.opponent = { ...mine, likes: {}, loves: {} };
        const opts = m.options(w), real = opts.filter(o => o.type === 'move'), a = chooseMove(m, w); m.opponent = mine; t.turns++; t.offers += real.length;
        if (real.length < 3) inc(t.few, `${at.name} (${side}): ${real.map(o => o.name).join(', ') || 'none'}`);
        const names = {}; for (const o of real) { const k = o.name.replace(/, (to|option) .*/, '').toLowerCase(); names[k] = (names[k] || 0) + 1; } for (const [k, c] of Object.entries(names)) if (c > 2) inc(t.twins, `${at.name} (${side}): ${c}x ${k}`);
        const worst = real.filter(o => o.gain < -1.5).length; if (worst > real.length / 2 && real.length > 3) inc(t.wild, `${at.name} (${side}): ${worst} of ${real.length} make it worse`);
        const from = m.value(w), ev = m.act(w, a); inc(t.kinds, a.type === 'move' ? a.kind : a.type); if (a.type === 'move') inc(t.moves, a.name);
        for (const c of ev.calls) if (c.type === 'points') inc(t.calls, c.name);
        log.push(`${m.round} ${who[w]} ${side} | ${at.name} | ${a.name} ${Math.round(a.chance * 100)}% ${ev.outcome}${m.node !== at ? ` -> ${m.node.name} (${sit(m, w)})` : ''}${ev.counter ? ` [counter: ${ev.counter.action.name}]` : ''}${ev.calls.length ? ` {${ev.calls.map(c => `${c.who ? who[c.who] || '' : ''} ${c.name || c.type}${c.points ? ' +' + c.points : ''}`).join('; ')}}` : ''}`);
        if (m.node !== at) { still = 0; seen.push(m.node.id); const l = seen.length; if (l > 4 && seen[l - 1] === seen[l - 3] && seen[l - 2] === seen[l - 4] && seen[l - 3] === seen[l - 5]) inc(t.bounce, `${graph.nodes[seen[l - 1]].name} <> ${graph.nodes[seen[l - 2]].name}`); } else most = Math.max(most, ++still);
        t.nodes.add(m.node.id);
      }
      m.endRound();
    }
    t.waits.push(most); t.len.push(m.round); inc(t.win, m.over.winner || 'draw'); if (m.over.sub) inc(t.taps, m.over.how); log.push(`END ${m.over.winner ? who[m.over.winner] : 'nobody'}: ${m.over.how}, ${m.score.p}-${m.score.o}`); logs.push(log);
  }
  const top = (o, k = 25) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, b]) => `${b} ${a}`).join('\n  ');
  const report = `${n} games, wins ${JSON.stringify(t.win)}, ${t.nodes.size} positions, ${(t.offers / t.turns).toFixed(1)} moves offered a turn, longest wait ${t.waits.sort((a, b) => a - b).join(' ')}\nkinds ${JSON.stringify(t.kinds)}\ncalls ${JSON.stringify(t.calls)}\ntaps ${JSON.stringify(t.taps)}\nmoves\n  ${top(t.moves, 45)}\nfew choices\n  ${top(t.few)}\nsame name three times\n  ${top(t.twins)}\nmostly worse\n  ${top(t.wild)}\nback and forth\n  ${top(t.bounce)}`;
  return { logs, report, t };
}
