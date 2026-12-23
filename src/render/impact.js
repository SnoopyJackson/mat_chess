// Hits you can feel: finds the moment a body lands in a transition, and prints a puff of dust there.
import * as THREE from 'three';
import { J, PLAYER } from '../data/grapplemap.js';

/** The biggest fall along some keyframes: when it ends (0..1), how far, and which body. */
export function landing(frames) {
  let best = { drop: 0, t: 1, body: 0 };
  for (const body of [0, 1]) {
    const y = frames.map(f => f[body * PLAYER + J.Core * 3 + 1]); let top = y[0];
    for (let i = 1; i < y.length; i++) { if (y[i] > y[i - 1]) top = y[i]; else if (top - y[i] > best.drop + 0.02) best = { drop: top - y[i], t: i / (y.length - 1), body }; }
  }
  return best;
}

const PUFFS = 18;
export class Dust {
  constructor(parent) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.beginPath(); for (const [a, b, r] of [[24, 36, 17], [42, 38, 15], [33, 25, 15]]) { x.moveTo(a + r, b); x.arc(a, b, r, 0, 7); } x.lineWidth = 7; x.strokeStyle = '#14233c'; x.stroke(); x.fillStyle = '#f6ecd4'; x.fill();
    const map = new THREE.CanvasTexture(c);
    this.puffs = Array.from({ length: PUFFS }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false })); s.visible = false; parent.add(s); return s; });
    this.t = 9;
  }
  burst(x, z, v) { this.t = 0; this.at = [x, z, v]; this.puffs.forEach((s, i) => { s.a = (i / PUFFS) * 6.283 + Math.random() * 0.3; s.k = 0.6 + Math.random() * 0.6; s.material.rotation = Math.random() * 6; }); }
  tick(dt) {
    if (this.t > 1) return; this.t += dt * 1.5; const p = Math.min(1, this.t), out = 1 - (1 - p) ** 3, [x, z, v] = this.at;
    for (const s of this.puffs) { const r = 0.35 + out * 0.95 * v * s.k; s.visible = p < 1; s.position.set(x + Math.cos(s.a) * r, 0.05 + out * 0.16 * s.k, z + Math.sin(s.a) * r); s.scale.setScalar((0.08 + 0.2 * out) * v * s.k * (1 - p * p)); s.material.opacity = 1 - p ** 3; }
  }
}
