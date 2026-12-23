// Textile patterns, drawn once to small tiling canvases.
// Red channel = where the second colour goes, green channel = ink line.
import * as THREE from 'three';

const SIZE = 256;
const draw = {
  wave(x) { // seigaiha: overlapping sea waves
    const r = SIZE / 2;
    for (let row = 5; row >= -1; row--) for (let col = -1; col < 3; col++) {
      const cx = col * SIZE + (row % 2 ? r : 0), cy = SIZE - row * r / 2 + r / 2;
      [1, 0.74, 0.48, 0.24].forEach((k, i) => { x.fillStyle = i % 2 ? '#f00' : '#000'; x.beginPath(); x.arc(cx, cy, r * k, 0, 7); x.fill(); x.strokeStyle = '#0f0'; x.lineWidth = 5; if (i === 0) x.stroke(); });
    }
  },
  tortoise(x) { // kikko: nested hexagons
    const hex = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(cx + Math.sin(i * Math.PI / 3) * r * 1.155, cy + Math.cos(i * Math.PI / 3) * r * 1.333); x.closePath(); };
    for (const [cx, cy] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128], [-128, 128], [384, 128], [128, -128], [128, 384]]) {
      hex(cx, cy, 124); x.fillStyle = '#f00'; x.fill(); hex(cx, cy, 104); x.fillStyle = '#000'; x.fill(); hex(cx, cy, 58); x.fillStyle = '#f00'; x.fill(); hex(cx, cy, 40); x.fillStyle = '#000'; x.fill();
    }
  },
  web(x) { // asanoha, the hemp leaf star: a web of thin lines
    x.strokeStyle = '#f00'; x.lineWidth = 11; x.lineCap = 'round';
    const line = (...p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
    for (const [ox, oy] of [[0, 0], [128, 128], [-128, 128], [128, -128], [-128, -128], [256, 0], [0, 256], [256, 256]]) {
      line(ox, oy, ox + 256, oy); line(ox, oy, ox + 128, oy + 128); line(ox + 256, oy, ox + 128, oy + 128);
      line(ox, oy, ox + 128, oy + 43, ox + 256, oy); line(ox + 128, oy + 43, ox + 128, oy + 128);
      line(ox, oy, ox + 128, oy - 43, ox + 256, oy); line(ox + 128, oy - 43, ox + 128, oy - 128);
    }
  },
  wolf(x) { // uroko: fangs
    x.fillStyle = '#f00';
    for (let j = 0; j < 2; j++) for (let i = -1; i < 3; i++) { const ox = i * 128 + j * 64, oy = j * 128; x.beginPath(); x.moveTo(ox, oy + 122); x.lineTo(ox + 64, oy + 8); x.lineTo(ox + 128, oy + 122); x.fill(); }
  },
  tiger(x) {
    x.fillStyle = '#f00';
    const stripe = (cx, cy, w, h, s) => { for (const k of [0, SIZE, -SIZE]) { x.beginPath(); x.moveTo(cx - w + k, cy); x.quadraticCurveTo(cx - w * 0.2 + k, cy - h * s, cx + w + k, cy + h * 0.4 * s); x.quadraticCurveTo(cx + k, cy + h * 0.6, cx - w + k, cy); x.fill(); } };
    [[40, 26, 78, 34, 1], [190, 58, 74, 30, -1], [70, 98, 90, 32, -1], [214, 124, 66, 36, 1], [30, 160, 70, 32, 1], [160, 186, 88, 32, -1], [70, 226, 74, 26, 1], [226, 232, 60, 24, -1]].forEach(a => stripe(...a));
  },
  arrow(x) { // yagasuri: fletching
    x.fillStyle = '#f00';
    for (let i = 0; i < 2; i++) for (let k = -1; k < 3; k++) { const ox = i * 128, oy = k * 128 + i * 64; x.beginPath(); x.moveTo(ox + 6, oy); x.lineTo(ox + 64, oy + 56); x.lineTo(ox + 122, oy); x.lineTo(ox + 122, oy + 64); x.lineTo(ox + 64, oy + 120); x.lineTo(ox + 6, oy + 64); x.fill(); }
    x.strokeStyle = '#000'; x.lineWidth = 6; for (const v of [64, 192]) { x.beginPath(); x.moveTo(v, 0); x.lineTo(v, SIZE); x.stroke(); }
  },
  checker(x) { // ichimatsu, with a small diamond in each empty square
    x.fillStyle = '#f00';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if ((i + j) % 2) x.fillRect(i * 64, j * 64, 64, 64); else { x.save(); x.translate(i * 64 + 32, j * 64 + 32); x.rotate(Math.PI / 4); x.fillRect(-9, -9, 18, 18); x.restore(); } }
  },
  rings(x) { // shippo: interlocked circles
    x.strokeStyle = '#f00'; x.lineWidth = 13;
    for (let i = -1; i < 4; i++) for (let j = -1; j < 4; j++) { x.beginPath(); x.arc(i * 128 + (j % 2 ? 64 : 0), j * 64, 64 * 1.02, 0, 7); x.stroke(); }
  },
  weave(x) { // the rice-grain weave of a judogi
    x.fillStyle = '#f00';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.ellipse(i * 32 + (j % 2 ? 16 : 0), j * 32 + 16, 9, 4.5, j % 2 ? 0.5 : -0.5, 0, 7); x.fill(); }
  },
  bolt(x) { // inazuma: zigzag lightning
    x.strokeStyle = '#f00'; x.lineWidth = 24; x.lineJoin = 'miter';
    for (let k = -1; k < 5; k++) { x.beginPath(); for (let i = -1; i < 6; i++) x.lineTo(i * 64, k * 64 + (i % 2 ? 48 : 0)); x.stroke(); }
  },
  steam(x) { // tatewaku: rising, swelling lines
    x.fillStyle = '#f00';
    for (let k = -1; k < 3; k++) { x.beginPath(); for (let y = 0; y <= SIZE; y += 8) x.lineTo(k * 128 + 38 + Math.sin(y / SIZE * Math.PI * 2) * 24, y); for (let y = SIZE; y >= 0; y -= 8) x.lineTo(k * 128 + 90 - Math.sin(y / SIZE * Math.PI * 2) * 24, y); x.fill(); }
  },
  bamboo(x) { // canes with a gap at every joint
    x.fillStyle = '#f00';
    for (let k = 0; k < 4; k++) for (let j = -1; j < 3; j++) { const y = j * 128 + (k * 48) % 128; x.beginPath(); x.roundRect(k * 64 + 15, y + 7, 34, 114, 9); x.fill(); }
  },
  crown(x) { // small crests in a half-drop repeat
    x.fillStyle = '#f00';
    for (const [cx, cy] of [[64, 64], [192, 64], [0, 192], [128, 192], [256, 192]]) { x.beginPath(); x.moveTo(cx - 36, cy + 26); x.lineTo(cx - 42, cy - 22); x.lineTo(cx - 18, cy + 2); x.lineTo(cx, cy - 34); x.lineTo(cx + 18, cy + 2); x.lineTo(cx + 42, cy - 22); x.lineTo(cx + 36, cy + 26); x.fill(); }
  },
};

const canvases = {}, textures = {};
export function patternCanvas(name) {
  if (canvases[name]) return canvases[name];
  const c = document.createElement('canvas'); c.width = c.height = SIZE;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, SIZE, SIZE);
  draw[name](x);
  return (canvases[name] = c);
}
export function patternTexture(name) {
  if (textures[name]) return textures[name];
  const t = new THREE.CanvasTexture(patternCanvas(name));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (textures[name] = t);
}
/** The same pattern in two real colours, for the interface. */
export function swatch(name, a, b, px = 96) {
  const c = document.createElement('canvas'); c.width = c.height = px;
  const x = c.getContext('2d'); x.drawImage(patternCanvas(name), 0, 0, px, px);
  const d = x.getImageData(0, 0, px, px), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = hex(a), B = hex(b);
  for (let i = 0; i < d.data.length; i += 4) { const k = d.data[i] / 255, g = 1 - 0.7 * d.data[i + 1] / 255; for (let j = 0; j < 3; j++) d.data[i + j] = (A[j] + (B[j] - A[j]) * k) * g; }
  x.putImageData(d, 0, 0);
  return c.toDataURL();
}
