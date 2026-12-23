// Prepares gi animations away from the page, so nothing freezes while you play.
import { GiGraph } from './graph.js';

let graph = null, queue = [], version = 0;
const step = () => {
  if (!queue.length) return;
  const [id, swap] = queue.shift(), m = graph.moves[id];
  try {
    const made = graph.make(id, swap), pose = k => [k, graph.position(k).frame];
    postMessage({ version, key: id + (swap ? 's' : ''), made, poses: [m.from, m.to].map(pose) });
  } catch (e) { postMessage({ version, error: e.message }); }
  setTimeout(step, 0);
};
onmessage = ({ data }) => {
  if (data.start) { version = data.version; graph = new GiGraph(data.nodes, data.corrections, data.edges); const idle = !queue.length; queue = graph.moves.flatMap(m => (m.from === 'standing' ? [[m.id, false], [m.id, true]] : [[m.id, false]])); if (idle) step(); }
  if (data.first) { const want = new Set(data.first), k = q => q[0] + (q[1] ? 's' : ''); queue = [...queue.filter(q => want.has(k(q))), ...queue.filter(q => !want.has(k(q)))]; }
};
