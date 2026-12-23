// The whole graph as a drawing: a small force layout seeded by position family.
export const FAMILY_COLOR = { standing: '#c98a1b', shot: '#e0a13c', closed: '#6a4aa0', rubber: '#8d5fc0', butterfly: '#a24d8f', open: '#4f63ad', legs: '#b3413a', half: '#2f7d86', turtle: '#7b6a3b', side: '#2f7a4d', north: '#4c9468', knee: '#6fa84f', mount: '#d2602f', back: '#26344f' };
const ANGLE = Object.fromEntries(Object.keys(FAMILY_COLOR).map((k, i, a) => [k, i / a.length * Math.PI * 2]));
let layout = null;

export class StarMap {
  constructor(canvas, graph, { seen, here, onPick, onHover }) {
    Object.assign(this, { canvas, graph, seen, here }); const n = graph.nodes.length;
    if (!layout) {
      layout = { x: new Float32Array(n), y: new Float32Array(n), heat: 1 };
      graph.nodes.forEach((p, i) => { const a = ANGLE[p.family] + ((i * 0.618) % 1 - 0.5) * 0.5, r = 0.45 + ((i * 0.377) % 1) * 0.4; layout.x[i] = Math.cos(a) * r; layout.y[i] = Math.sin(a) * r; });
      for (let i = 0; i < 60; i++) step(graph, layout);
    }
    this.reach = 1;
    const dpr = Math.min(2, devicePixelRatio || 1), s = canvas.clientWidth; canvas.width = canvas.height = s * dpr; canvas.style.height = s + 'px'; this.s = s * dpr; this.dpr = dpr;
    const nearest = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * dpr, y = (e.clientY - b.top) * dpr; let best = null, d = 22 * dpr; graph.nodes.forEach((p, i) => { const [px, py] = this.xy(i), q = Math.hypot(px - x, py - y); if (q < d) { d = q; best = p; } }); return best; };
    canvas.addEventListener('pointermove', e => { this.hover = nearest(e); canvas.style.cursor = this.hover ? 'pointer' : 'default'; onHover(this.hover); });
    canvas.addEventListener('click', e => { const p = nearest(e); if (p) onPick(p.id); });
    const loop = () => { if (layout.heat > 0.02) { step(graph, layout); step(graph, layout); } this.draw(); this.raf = requestAnimationFrame(loop); }; loop();
  }
  xy(i) { const k = this.s * 0.47 / this.reach; return [this.s / 2 + layout.x[i] * k, this.s / 2 + layout.y[i] * k]; }
  draw() {
    this.reach = 0.1; for (let i = 0; i < layout.x.length; i++) this.reach = Math.max(this.reach, Math.abs(layout.x[i]), Math.abs(layout.y[i])); // always fill the frame
    const x = this.canvas.getContext('2d'), g = this.graph; x.clearRect(0, 0, this.s, this.s);
    x.strokeStyle = 'rgba(20,35,60,.16)'; x.lineWidth = this.dpr * 0.7; x.beginPath(); for (const e of g.edges) { x.moveTo(...this.xy(e.from)); x.lineTo(...this.xy(e.to)); } x.stroke();
    const mark = this.hover?.id ?? this.here; x.strokeStyle = '#14233c'; x.lineWidth = this.dpr * 1.8; x.beginPath(); for (const l of g.nodes[mark].links) { const e = g.edges[l.edge]; x.moveTo(...this.xy(e.from)); x.lineTo(...this.xy(e.to)); } x.stroke();
    g.nodes.forEach((p, i) => { const [px, py] = this.xy(i), big = i === this.here || p === this.hover; x.beginPath(); x.arc(px, py, this.dpr * (big ? 6 : 2.6), 0, 7); x.fillStyle = FAMILY_COLOR[p.family]; x.globalAlpha = this.seen[i] || big ? 1 : 0.45; x.fill(); if (this.seen[i] || big) { x.strokeStyle = '#14233c'; x.lineWidth = this.dpr; x.stroke(); } x.globalAlpha = 1; });
  }
  stop() { cancelAnimationFrame(this.raf); }
}
function step(g, L) {
  const n = g.nodes.length, { x, y } = L, fx = new Float32Array(n), fy = new Float32Array(n), k = 0.0006;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = x[i] - x[j], dy = y[i] - y[j], d = dx * dx + dy * dy + 1e-4; if (d > 0.2) continue; const f = k / d; fx[i] += dx * f; fy[i] += dy * f; fx[j] -= dx * f; fy[j] -= dy * f; }
  for (const e of g.edges) { const a = e.from, b = e.to, dx = x[b] - x[a], dy = y[b] - y[a], d = Math.hypot(dx, dy) || 1, f = (d - 0.04) * 0.2 / d; fx[a] += dx * f; fy[a] += dy * f; fx[b] -= dx * f; fy[b] -= dy * f; }
  for (let i = 0; i < n; i++) { const m = Math.hypot(fx[i], fy[i]), c = Math.min(0.05, m) / (m || 1) * L.heat; x[i] = x[i] * 0.998 + fx[i] * c; y[i] = y[i] * 0.998 + fy[i] * c; }
  L.heat *= 0.988;
}
