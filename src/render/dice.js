// Two carved D20s, drawn over the arena in their own small view.
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0), V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = Math.random;
function numeral(n, ink) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.font = "400 74px 'Dela Gothic One', Georgia, serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(n + (n === 6 || n === 9 ? '.' : ''), 64, 68);
  const t = new THREE.CanvasTexture(c); return t;
}
// The dice skip the paper pass, so their colours are given directly in screen space.
const screen = h => new THREE.Color(h).convertLinearToSRGB();
function die(body, ink) {
  const g = new THREE.IcosahedronGeometry(1.15, 0), p = g.attributes.position, group = new THREE.Group(), faces = [];
  group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: screen(body), flatShading: true })));
  const hull = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: screen('#120d1c'), side: THREE.BackSide })); hull.scale.setScalar(1.055); group.add(hull);
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 1), new THREE.LineBasicMaterial({ color: screen('#120d1c') })));
  for (let i = 0; i < 20; i++) {
    const v = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, i * 3 + k)), c = v[0].clone().add(v[1]).add(v[2]).divideScalar(3), n = c.clone().normalize();
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshBasicMaterial({ map: numeral(i + 1, ink), transparent: true, depthWrite: false }));
    label.position.copy(c).addScaledVector(n, 0.015); label.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(n, V(0, 0, 0), Math.abs(n.y) > 0.95 ? V(0, 0, 1) : UP));
    group.add(label); faces.push({ n, d: n.dot(v[0]) });
  }
  return { group, faces, body };
}

export class Dice {
  constructor(renderer) {
    this.renderer = renderer; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, 2, 0.1, 40); this.camera.position.set(0, 8.2, 3.4); this.camera.lookAt(0, 0.4, 0);
    this.scene.add(new THREE.AmbientLight('#ffffff', 1.7)); const s = new THREE.DirectionalLight('#ffffff', 1.7); s.position.set(3, 8, 4); this.scene.add(s);
    this.dice = []; this.roll_ = null; this.hideAt = 0;
  }
  setColors(a, b) {
    for (const d of this.dice) d.group.removeFromParent();
    this.dice = [a, b].map(([body, ink]) => { const d = die(body, ink); this.scene.add(d.group); return d; });
  }
  /** Tumble so that the given numbers land face up. Resolves when they settle. */
  roll(values, ms) {
    return new Promise(done => {
      const now = performance.now();
      this.roll_ = { t0: now, ms, done, parts: this.dice.map((d, i) => {
        const f = d.faces[values[i] - 1], x = i ? 1.75 : -1.75, end = new THREE.Quaternion().setFromUnitVectors(f.n, UP);
        const label = V(0, 1, 0).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(f.n, V(0, 0, 0), Math.abs(f.n.y) > 0.95 ? V(0, 0, 1) : UP))).applyQuaternion(end); // turn the numeral upright
        end.premultiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(label.x, label.z) * -1 + Math.PI + (rnd() - 0.5) * 0.3));
        return { d, f, end, x, axis: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), spin: (4 + rnd() * 2) * Math.PI, sx: x + (rnd() - 0.5) * 3 };
      }) };
      this.hideAt = Infinity; // stays until hide()
    });
  }
  skip() { if (this.roll_?.done) this.roll_.ms = 1; }
  /** Off the screen at once, even in the middle of a roll. */
  drop() { const r = this.roll_; this.roll_ = null; r?.done?.(); }
  hide() { this.hideAt = Math.min(this.hideAt, performance.now() + 150); }
  render(now, x, y, w, h) { // CSS pixels, origin bottom-left
    if (now > this.hideAt || !this.roll_) return;
    const { t0, ms, parts, done } = this.roll_, p = Math.max(0, Math.min(1, (now - t0) / ms)), q = 1 - p;
    for (const s of parts) {
      s.d.group.quaternion.setFromAxisAngle(s.axis, s.spin * q * q).multiply(s.end);
      s.d.group.position.set(s.x + (s.sx - s.x) * q * q, s.f.d + Math.abs(Math.sin(p * Math.PI * 2.5)) * 1.5 * q ** 1.4, 3.4 * q * q);
    }
    if (p >= 1 && done) { this.roll_.done = null; done(); }
    const r = this.renderer; this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.setScissorTest(true); r.clearDepth(); r.render(this.scene, this.camera); r.setScissorTest(false);
  }
}
