// Which positions one player can get to with their own moves, how many it takes, and the first of them.
const key = (id, role) => id * 2 + role;
const steps = (n, role) => [...n.moves[role], ...(n.extra?.[role] || [])];

/** Map of every reachable place: key -> { node, role, count, first, last }. Never passes through the opponent's submission. */
export function ways(graph, from, role, max = 7) {
  const seen = new Map([[key(from.id, role), { node: from, role, count: 0, first: null, last: null }]]); let front = [seen.get(key(from.id, role))];
  for (let d = 1; d <= max && front.length; d++) {
    const next = [];
    for (const s of front) {
      if (d > 1 && s.node.subs.some(x => x.by !== s.role)) continue;
      for (const m of steps(s.node, s.role)) {
        if (m.combo) continue; const k = key(m.to, m.destRole); if (seen.has(k)) continue;
        const w = { node: graph.nodes[m.to], role: m.destRole, count: d, first: s.first || m, last: m }; seen.set(k, w); next.push(w);
      }
    }
    front = next;
  }
  return seen;
}
/** How far a goal is and which move starts the shortest route: { count, ids } or null. */
export function toward(graph, from, role, goal, max = 9) {
  const all = ways(graph, from, role, max).get(key(goal.id, goal.role));
  if (!all) return null; if (!all.count) return { count: 0, ids: new Set() };
  return { count: all.count, ids: new Set([all.first.id]) };
}
