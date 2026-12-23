// Printed landscapes. Each venue paints a sky and two silhouette layers onto long canvases that
// wrap around the mat, so orbiting the camera gives real parallax between the printed layers.
import * as THREE from 'three';

const W = 4096, H = 1024;
export const VENUES = {
  dawn: { label: 'Dawn bay', sky: ['#1d4e74', '#6fa9b5', '#f3d9ae', '#f0a679'], ground: '#2d6a85', far: '#4d7f97', near: '#1b4766', cap: '#f5efdf', disc: ['#e2542f', 0.5, 0.55, 95], mat: ['#d9c58f', '#c8b178', '#275a6e'], light: '#fff1d6', ink: '#14233c', particles: 'petals', scenery: 'waves' },
  cliffs: { label: 'Copper gorge', sky: ['#233f38', '#7da283', '#eadba2', '#e59f5a'], ground: '#5a6b45', far: '#8e8a5c', near: '#33503f', cap: '#efe0b0', disc: ['#f6e7b4', 0.36, 0.42, 80], mat: ['#cdbb84', '#b9a56b', '#7a3b24'], light: '#ffeec4', ink: '#1c2620', particles: 'leaves', scenery: 'cliffs' },
  rain: { label: 'Sudden shower', sky: ['#2a2348', '#5e5a8e', '#a9a7c9', '#d8cfd9'], ground: '#4a5684', far: '#77789f', near: '#302f57', cap: '#d9d5ea', disc: null, mat: ['#bdb9a6', '#a9a590', '#4b2f6b'], light: '#e9e6ff', ink: '#17142b', particles: 'rain', scenery: 'bridge' },
  snow: { label: 'Night snow', sky: ['#111c33', '#27425f', '#5d8296', '#b9ced0'], ground: '#cfdcdd', far: '#5f8296', near: '#1f3a4d', cap: '#f4f7f3', disc: ['#f7f1d8', 0.62, 0.3, 62], mat: ['#c9c6ac', '#b5b296', '#7f2f2f'], light: '#e8f3ff', ink: '#0e1626', particles: 'snow', scenery: 'pines' },
  moon: { label: 'Harvest moon', sky: ['#1a1d33', '#4a3d57', '#b56a4c', '#efb25c'], ground: '#7b4a34', far: '#80505a', near: '#33253d', cap: '#f1c77b', disc: ['#fbe6a8', 0.5, 0.45, 150], mat: ['#d6b877', '#c3a361', '#2b2440'], light: '#ffe6b8', ink: '#1a1222', particles: 'maple', scenery: 'grass' },
};

const seeded = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

function texture(c, repeat = false) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = THREE.RepeatWrapping;
  return t;
}
/** Integer frequencies keep every ridge seamless where the canvas wraps. */
const loopRidge = (rng, base, amp, freqs) => {
  const ws = freqs.map((f, i) => [f, rng() * 6.28, amp / (1 + i)]);
  return x => base - ws.reduce((s, [f, p, a]) => s + (Math.sin(x / W * Math.PI * 2 * f + p) * 0.5 + 0.5) * a, 0);
};

function clouds(x, v, rng) { // kasumi: flat-ended mist bands
  for (let i = 0; i < 16; i++) {
    const w = 260 + rng() * 620, h = 16 + rng() * 26, cx = rng() * W, cy = 380 + rng() * 380;
    x.globalAlpha = 0.28 + rng() * 0.3; x.fillStyle = v.cap;
    for (const ox of [0, -W, W]) for (let k = 0; k < 3; k++) { x.beginPath(); x.roundRect(cx + ox + k * w * 0.16 - k * 40, cy + k * h * 0.8, w * (1 - k * 0.22), h, h / 2); x.fill(); }
  }
  x.globalAlpha = 1;
}
function sky(v, rng) {
  const [c, x] = canvas(), g = x.createLinearGradient(0, 0, 0, H);
  [0, 0.36, 0.7, 0.9].forEach((s, i) => g.addColorStop(s, v.sky[i])); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (v.disc) for (const k of [0, 0.5]) { // one on each side so it is usually in frame
    const [col, px, py, r] = v.disc, cx = ((px / 2 + k) % 1) * W; x.fillStyle = col; x.globalAlpha = 0.18; x.beginPath(); x.ellipse(cx, py * H, r * 0.75, r * 1.35, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.ellipse(cx, py * H, r * 0.555, r, 0, 0, 7); x.fill();
  }
  if (v.scenery === 'pines') { x.fillStyle = '#eef3ee'; for (let i = 0; i < 260; i++) { x.globalAlpha = 0.3 + rng() * 0.5; x.beginPath(); x.arc(rng() * W, rng() * H * 0.5, 1 + rng() * 1.6, 0, 7); x.fill(); } x.globalAlpha = 1; }
  clouds(x, v, rng);
  return texture(c, true);
}
function peaks(v, rng) { // distant mountains with pale, carved snow caps
  const [c, x] = canvas(), n = v.scenery === 'cliffs' ? 9 : 6;
  for (let i = 0; i < n * 2; i++) {
    const cx = (i + rng() * 0.6) / (n * 2) * W, h = (v.scenery === 'cliffs' ? 330 : 230) + rng() * 230, w = h * (v.scenery === 'cliffs' ? 0.55 : 1.45) + rng() * 120, steep = v.scenery === 'cliffs' ? 0.35 : 1;
    for (const ox of [0, -W, W]) {
      const X = cx + ox, top = H - h - 170;
      x.beginPath(); x.moveTo(X - w, H); x.quadraticCurveTo(X - w * 0.32 * steep, H - h * 0.55, X - 16, top); x.lineTo(X + 16, top + 3); x.quadraticCurveTo(X + w * 0.32 * steep, H - h * 0.55, X + w, H); x.closePath();
      x.fillStyle = v.far; x.fill(); x.lineWidth = 5; x.strokeStyle = v.ink; x.stroke();
      x.save(); x.clip(); x.fillStyle = v.cap; x.beginPath(); x.moveTo(X - w, top - 9); x.lineTo(X + w, top - 9); x.lineTo(X + w, top + 60);
      for (let k = 6; k >= -6; k--) x.lineTo(X + k * 16, top + (k % 2 ? 48 : 106)); x.lineTo(X - w, top + 60); x.fill();
      x.strokeStyle = v.ink; x.globalAlpha = 0.35; x.lineWidth = 3; for (let k = -4; k <= 4; k++) { x.beginPath(); x.moveTo(X + k * 8, top + 120); x.quadraticCurveTo(X + k * w * 0.1, top + h * 0.5, X + k * w * 0.2, H); x.stroke(); }
      x.restore();
    }
  }
  const g = x.createLinearGradient(0, H - 330, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, v.sky[3]); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, W, H);
  return texture(c, true);
}

const scenery = {
  waves(x, v, rng) {
    for (let row = 0; row < 4; row++) {
      const base = H - 300 + row * 78, n = 9 + row * 2;
      for (let i = 0; i < n; i++) for (const ox of [0, -W, W]) {
        const s = W / n, X = i * s + ox + (row % 2) * s / 2, h = 150 - row * 22 + ((i * 37 + row * 11) % 5) * 14;
        x.beginPath(); x.moveTo(X - s * 0.62, base + 110); x.bezierCurveTo(X - s * 0.2, base + 40, X - s * 0.16, base - h, X + s * 0.2, base - h); // the back of the wave
        x.bezierCurveTo(X + s * 0.38, base - h, X + s * 0.42, base - h * 0.55, X + s * 0.3, base - h * 0.42); // the curl
        x.bezierCurveTo(X + s * 0.32, base - h * 0.75, X + s * 0.08, base - h * 0.7, X + s * 0.12, base - h * 0.1); x.bezierCurveTo(X + s * 0.18, base + 40, X + s * 0.4, base + 80, X + s * 0.62, base + 110); x.lineTo(X + s * 0.62, H); x.lineTo(X - s * 0.62, H); x.closePath();
        x.fillStyle = row % 2 ? v.near : '#2f7391'; x.fill(); x.strokeStyle = v.ink; x.lineWidth = 5; x.stroke();
        x.strokeStyle = v.cap; x.lineWidth = 7; x.lineCap = 'round';
        for (let k = 0; k < 3; k++) { x.globalAlpha = 0.75 - k * 0.2; x.beginPath(); x.moveTo(X - s * (0.4 - k * 0.07), base + 80); x.bezierCurveTo(X - s * (0.12 - k * 0.05), base + 20, X - s * (0.1 - k * 0.05), base - h * (0.86 - k * 0.12), X + s * 0.16, base - h * (0.9 - k * 0.07)); x.stroke(); }
        x.globalAlpha = 1; x.fillStyle = v.cap; for (let k = 0; k < 9; k++) { const a = -2.4 + k * 0.42; x.beginPath(); x.arc(X + s * 0.24 + Math.cos(a) * s * 0.13, base - h * 0.74 + Math.sin(a) * h * 0.27, 7 + (k % 3) * 4, 0, 7); x.fill(); }
      }
    }
  },
  cliffs(x, v, rng) {
    const r = loopRidge(rng, H - 190, 150, [5, 13, 29]);
    x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 16) x.lineTo(i, Math.round(r(i) / 34) * 34); x.lineTo(W, H); x.fillStyle = v.near; x.fill(); x.strokeStyle = v.ink; x.lineWidth = 6; x.stroke();
    x.strokeStyle = v.far; x.lineWidth = 4; x.globalAlpha = 0.6; for (let i = 0; i < 230; i++) { const px = rng() * W, y = r(px) + 40 + rng() * 80; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 6, y + 40 + rng() * 70); x.stroke(); } x.globalAlpha = 1;
    for (let i = 0; i < 26; i++) pine(x, v, rng() * W, 0, 110 + rng() * 90, r, rng);
  },
  pines(x, v, rng) {
    const r = loopRidge(rng, H - 120, 90, [3, 7]);
    for (let i = 0; i < 64; i++) pine(x, v, rng() * W, 14, 190 + rng() * 190, r, rng, true);
    x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 12) x.lineTo(i, r(i)); x.lineTo(W, H); x.fillStyle = v.cap; x.fill(); x.strokeStyle = v.ink; x.lineWidth = 5; x.stroke();
  },
  bridge(x, v, rng) {
    x.fillStyle = v.near; x.fillRect(0, H - 150, W, 150);
    x.strokeStyle = v.cap; x.globalAlpha = 0.35; x.lineWidth = 4; for (let i = 0; i < 90; i++) { const px = rng() * W, y = H - 140 + rng() * 130; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 60 + rng() * 160, y); x.stroke(); } x.globalAlpha = 1;
    for (let b = 0; b < 2; b++) {
      const X0 = b * W / 2 + 200, L = 1150, y = t => H - 190 - Math.sin(t * Math.PI) * 170;
      for (let k = 1; k < 10; k++) { const px = X0 + L * k / 10; x.fillStyle = v.ink; x.fillRect(px - 9, y(k / 10), 18, H - y(k / 10) - 60); }
      x.beginPath(); for (let t = 0; t <= 1; t += 0.02) x.lineTo(X0 + L * t, y(t)); for (let t = 1; t >= 0; t -= 0.02) x.lineTo(X0 + L * t, y(t) + 36); x.closePath(); x.fillStyle = '#b8653f'; x.fill(); x.strokeStyle = v.ink; x.lineWidth = 6; x.stroke();
      x.beginPath(); for (let t = 0; t <= 1; t += 0.02) x.lineTo(X0 + L * t, y(t) - 62); x.lineWidth = 11; x.stroke(); x.strokeStyle = '#b8653f'; x.lineWidth = 5; x.stroke();
      for (let k = 0; k <= 20; k++) { const px = X0 + L * k / 20; x.fillStyle = v.ink; x.fillRect(px - 4, y(k / 20) - 66, 8, 68); }
    }
    for (let i = 0; i < 46; i++) { const px = (i % 2 ? 0.44 : 0.93) * W + (rng() - 0.5) * 520; willow(x, v, px, rng); }
  },
  grass(x, v, rng) { // pampas grass against the moon
    const r = loopRidge(rng, H - 130, 60, [4, 9]);
    x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 12) x.lineTo(i, r(i)); x.lineTo(W, H); x.fillStyle = v.near; x.fill();
    x.lineCap = 'round';
    for (let i = 0; i < 420; i++) {
      const px = rng() * W, y = r(px) + 20, h = 90 + rng() * 210, lean = 30 + rng() * 90;
      x.strokeStyle = v.near; x.lineWidth = 4; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + lean * 0.2, y - h * 0.7, px + lean, y - h); x.stroke();
      if (i % 3 === 0) { x.strokeStyle = v.cap; x.lineWidth = 9; x.globalAlpha = 0.85; x.beginPath(); x.moveTo(px + lean, y - h); x.quadraticCurveTo(px + lean + 26, y - h - 14, px + lean + 54, y - h + 16); x.stroke(); x.globalAlpha = 1; }
    }
  },
};
function pine(x, v, px, sink, h, r, rng, snowy) {
  const y = r(px) + sink; x.fillStyle = v.ink; x.fillRect(px - 5, y - h * 0.5, 10, h * 0.5 + 6);
  for (let k = 0; k < 5; k++) {
    const w = h * (0.34 - k * 0.055), yy = y - h * (0.2 + k * 0.16);
    x.beginPath(); x.moveTo(px - w, yy); x.quadraticCurveTo(px - w * 0.3, yy - h * 0.06, px, yy - h * 0.24); x.quadraticCurveTo(px + w * 0.3, yy - h * 0.06, px + w, yy); x.quadraticCurveTo(px, yy + h * 0.05, px - w, yy);
    x.fillStyle = v.near; x.fill(); x.strokeStyle = v.ink; x.lineWidth = 4; x.stroke();
    if (snowy) { x.beginPath(); x.moveTo(px - w * 0.62, yy - h * 0.045); x.quadraticCurveTo(px - w * 0.2, yy - h * 0.1, px, yy - h * 0.24); x.quadraticCurveTo(px + w * 0.1, yy - h * 0.12, px + w * 0.2, yy - h * 0.07); x.quadraticCurveTo(px - w * 0.2, yy - h * 0.02, px - w * 0.62, yy - h * 0.045); x.fillStyle = v.cap; x.fill(); }
  }
}
function willow(x, v, px, rng) { x.strokeStyle = v.ink; x.globalAlpha = 0.75; x.lineWidth = 4; const y = H - 560 + rng() * 160; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + 30, y + 160, px + 12, y + 300 + rng() * 120); x.stroke(); x.globalAlpha = 1; }

function matTexture(v) {
  const S = 1536, [c, x] = canvas(S, S), rng = seeded(5), [a, b, edge] = v.mat, B = 210, T = (S - B * 2) / 6;
  x.fillStyle = edge; x.fillRect(0, 0, S, S);
  x.strokeStyle = v.cap; x.globalAlpha = 0.5; x.lineWidth = 3; // a small wave border
  for (let i = 0; i < 48; i++) for (const [px, py] of [[i * 32 + 16, 44], [i * 32 + 16, S - 44], [44, i * 32 + 16], [S - 44, i * 32 + 16]]) for (const r of [14, 8]) { x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke(); }
  x.globalAlpha = 1;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { // tatami in a basket weave
    const px = B + i * T, py = B + j * T, flat = (i + j) % 2;
    x.fillStyle = flat ? a : b; x.fillRect(px, py, T, T);
    x.save(); x.beginPath(); x.rect(px, py, T, T); x.clip(); x.globalAlpha = 0.2; x.strokeStyle = v.ink; x.lineWidth = 1.2;
    for (let k = 0; k < 44; k++) { const o = k * T / 44 + rng() * 2; x.beginPath(); if (flat) { x.moveTo(px, py + o); x.lineTo(px + T, py + o); } else { x.moveTo(px + o, py); x.lineTo(px + o, py + T); } x.stroke(); }
    x.restore(); x.strokeStyle = v.ink; x.lineWidth = 5; x.strokeRect(px, py, T, T);
  }
  x.strokeStyle = v.ink; x.lineWidth = 12; x.strokeRect(6, 6, S - 12, S - 12);
  x.globalAlpha = 0.5; x.strokeStyle = edge; x.lineWidth = 16; x.beginPath(); x.arc(S / 2, S / 2, 190, 0, 7); x.stroke(); x.lineWidth = 5; x.beginPath(); x.arc(S / 2, S / 2, 214, 0, 7); x.stroke();
  return texture(c);
}

const PARTICLES = { petals: [90, 0.075, '#f5c9bd', 0.28, 0.5], leaves: [50, 0.09, '#c8743a', 0.35, 0.6], rain: [900, 0.5, '#e6e4ff', 9, 0.6], snow: [520, 0.06, '#ffffff', 0.5, 0.25], maple: [80, 0.12, '#d9482b', 0.4, 0.55] };
function sprite(kind) {
  const [c, x] = canvas(64, 64); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.translate(32, 32);
  if (kind === 'rain') { x.lineWidth = 1.6; x.beginPath(); x.moveTo(5, -32); x.lineTo(-5, 32); x.stroke(); }
  else if (kind === 'snow') { x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); }
  else if (kind === 'maple') { x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = i % 2 ? 11 : 28; x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } x.fill(); }
  else { x.rotate(0.6); x.beginPath(); x.ellipse(0, 0, 26, 13, 0, 0, 7); x.fill(); }
  return texture(c);
}

export class Arena {
  constructor(scene) { this.scene = scene; this.group = null; }
  set(name) {
    if (this.name === name) return;
    if (this.group) { this.scene.remove(this.group); this.group.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); }
    const v = this.venue = VENUES[name], rng = seeded(name.length * 7919 + name.charCodeAt(0)), g = this.group = new THREE.Group(); this.name = name;
    const wall = (map, radius, height, y, order) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 72, 1, true), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, transparent: order > 0, depthWrite: false })); m.position.y = y; m.renderOrder = -10 + order; g.add(m); return m; };
    wall(sky(v, rng), 46, 40, 14, 0); wall(peaks(v, rng), 34, 16, 6, 1);
    const [c, x] = canvas(); scenery[v.scenery](x, v, rng); this.near = wall(texture(c, true), 17.5, 7.4, 2.5, 2);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(46, 48), new THREE.MeshBasicMaterial({ color: v.sky[0] })); cap.rotation.x = Math.PI / 2; cap.position.y = 33; g.add(cap);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshLambertMaterial({ map: this.groundTexture(v) })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.36; g.add(ground);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.34, 11.6), new THREE.MeshLambertMaterial({ color: v.ink })); plinth.position.y = -0.18; g.add(plinth);
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 11.4), new THREE.MeshLambertMaterial({ map: matTexture(v) })); mat.rotation.x = -Math.PI / 2; mat.receiveShadow = true; g.add(mat);

    const [count, size, col, fall, sway] = PARTICLES[v.particles], pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) pos.set([(rng() - 0.5) * 20, rng() * 9, (rng() - 0.5) * 20], i * 3);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.particles = new THREE.Points(pg, new THREE.PointsMaterial({ map: sprite(v.particles), color: col, size, transparent: true, alphaTest: 0.1, depthWrite: false, opacity: v.particles === 'rain' ? 0.5 : 0.95 }));
    this.particles.userData = { fall, sway }; this.particles.frustumCulled = false; g.add(this.particles);
    this.scene.add(g);
  }
  groundTexture(v) { // concentric raked lines, like a dry garden
    const [c, x] = canvas(1024, 1024); x.fillStyle = v.ground; x.fillRect(0, 0, 1024, 1024); x.strokeStyle = v.ink; x.globalAlpha = 0.28;
    for (let r = 120; r < 720; r += 9) { x.lineWidth = r % 27 ? 1.2 : 2.6; x.beginPath(); for (let a = 0; a <= 6.3; a += 0.03) x.lineTo(512 + Math.cos(a) * (r + Math.sin(a * 12 + r * 0.03) * 3), 512 + Math.sin(a) * (r + Math.sin(a * 12 + r * 0.03) * 3)); x.stroke(); }
    return texture(c);
  }
  tick(t, dt) {
    if (!this.particles) return;
    const p = this.particles.geometry.attributes.position, { fall, sway } = this.particles.userData, a = p.array;
    for (let i = 0; i < a.length; i += 3) {
      a[i + 1] -= fall * dt * (0.7 + (i % 7) * 0.09); a[i] += Math.sin(t * 0.8 + i) * sway * dt * (fall > 3 ? 0 : 1) - (fall > 3 ? 1.4 * dt : 0.12 * dt); a[i + 2] += Math.cos(t * 0.6 + i * 2) * sway * 0.6 * dt * (fall > 3 ? 0 : 1);
      if (a[i + 1] < 0) { a[i + 1] = 8 + (i % 5) * 0.2; a[i] = ((i * 7.31 + t * 3) % 20) - 10; }
    }
    p.needsUpdate = true;
  }
}
