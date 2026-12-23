// Game plans: a tree of "I do this, and if they do that, I do this". Plain data, saved with your notes.
//   step = { pos, role, via, by, note, kids }   pos: position id, role: where you are in it (0 top, 1 bottom),
//   via: key of the move that led here (null for the start), by: 'you' or 'them'.
export const step = (pos, role, via = null, by = null) => ({ pos, role, via, by, note: '', kids: [] });
export const newPlan = (name, pos, role) => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, root: step(pos, role) });

/** Your legal moves (by 'you') or theirs from a step. */
export const choices = (lib, s, by) => lib.options(lib.graph.nodes[s.pos], by === 'you' ? s.role : 1 - s.role).filter(x => x.move.kind !== 'grip' || x.named);
/** Adds a move under a step, or returns the one already there. */
export function extend(s, item, by) {
  const old = s.kids.find(k => k.via === item.key && k.by === by); if (old) return old;
  const kid = step(item.to.id, by === 'you' ? item.move.destRole : 1 - item.move.destRole, item.key, by); s.kids.push(kid); return kid;
}
/** The step at a path such as [0, 1], plus everything on the way there. */
export function trace(plan, path) { const line = [plan.root]; for (const i of path) { const k = line[line.length - 1].kids[i]; if (!k) break; line.push(k); } return line; }
/** Every step in reading order: [step, path]. */
export function walk(plan) { const out = [], go = (s, path) => { out.push([s, path]); s.kids.forEach((k, i) => go(k, [...path, i])); }; go(plan.root, []); return out; }
/** Drops anything that no longer exists in the graph, so an old save can never break the page. */
export function tidy(plan, lib) {
  const ok = s => { s.kids = (s.kids || []).filter(k => { const x = lib.byId.get(k.via); if (!x || x.from.id !== s.pos || x.to.id !== k.pos) return false; ok(k); return true; }); };
  if (!plan?.root || !lib.graph.nodes[plan.root.pos]) return null; ok(plan.root); return plan;
}
/** A first draft: your best move, their two most dangerous answers, and what you do about each. */
export function draft(plan, lib, start = plan.root) {
  const used = new Set([start.pos]), best = (s, by, n) => choices(lib, s, by).filter(x => x.named && !used.has(x.to.id)).slice(0, n);
  const wins = s => lib.graph.nodes[s.pos].subs.some(q => q.by === s.role && q.tight > 0.4);
  const mine = (s, depth) => { const x = best(s, 'you', 1)[0]; if (!x) return; const k = extend(s, x, 'you'); used.add(k.pos); if (depth && !wins(k)) for (const y of best(k, 'them', 2)) { const r = extend(k, y, 'them'); used.add(r.pos); mine(r, depth - 1); } };
  mine(start, 1);
}
/** Is this match option something the plan wants here? 'yes' in the exact spot, 'like' if it is the same idea. */
export function planned(plan, lib, node, role, option) {
  if (!plan || option.type !== 'move') return null; let like = null;
  for (const [s] of walk(plan)) for (const k of s.kids) if (k.by === 'you') {
    const x = lib.byId.get(k.via); if (!x) continue;
    if (s.pos === node.id && s.role === role && (`${option.id}/${option.role}` === k.via || option.to === k.pos)) return 'yes';
    if (option.to === k.pos && option.destRole === k.role || (x.named && x.move.name === option.name)) like = 'like';
  }
  return like;
}
export function asText(plan, lib) {
  const g = lib.graph; return walk(plan).map(([s, path]) => { const x = s.via && lib.byId.get(s.via), pad = '  '.repeat(path.length), note = s.note ? `\n${pad}  Note: ${s.note}` : ''; return `${x ? `${pad}${s.by === 'you' ? 'I' : 'If they'}: ${x.move.name}, to ${g.nodes[s.pos].name}` : `${plan.name}\nStart: ${g.nodes[s.pos].name}, ${s.role ? 'on the bottom' : 'on top'}`}${note}`; }).join('\n');
}
