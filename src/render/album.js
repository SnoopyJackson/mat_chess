// Small prints of positions for the library. While the library covers the screen the big picture is
// not drawn; the same canvas makes the small ones instead, one at a time, and each is kept as a file.
import * as THREE from 'three';
import { FRAME, J, PLAYER } from '../data/grapplemap.js';
import { Fighter } from './fighter.js';
import { poseAt } from './stage.js';

const W = 384, H = 288, KEEP = new Map(); // finished pictures by name, for as long as the page is open
const point = new THREE.Vector3();

export class Album {
  constructor(stage) {
    this.stage = stage; this.jobs = []; this.casts = {}; this.lone = new THREE.PerspectiveCamera(30, W / H, 0.1, 120);
    this.paper = document.createElement('canvas'); this.paper.width = W; this.paper.height = H;
    this.hidden = stage.root.children.filter(o => o.visible); for (const o of this.hidden) o.visible = false; this.at = stage.root.position.clone();
    const r = stage.renderer; r.setPixelRatio(1); r.setSize(W, H, false); stage.paper.resize(W, H); r.setViewport(0, 0, W, H);
  }
  /** job = { key, cast: name, make: () => { frame, grips, wrap } or null when not ready, people: () => two fighters, done(url) } */
  want(job) { const have = KEEP.get(job.key); if (have) job.done(have); else if (!this.jobs.some(j => j.key === job.key)) this.jobs.push(job); }
  /** It has scrolled away before its turn came. */
  drop(key) { this.jobs = this.jobs.filter(j => j.key !== key); }
  /** live = { cast, people, frames, grips: i => list, wrap, canvas, over } plays on its canvas until the next call. null stops. */
  play(live) { this.live = live && { ...live, t0: performance.now(), ms: Math.min(5200, Math.max(1500, (live.frames.length - 1) * (live.frames.length > 16 ? 130 : 620))), pose: new Float32Array(FRAME), ctx: live.canvas.getContext('2d') }; }
  film() {
    const l = this.live, now = performance.now() - l.t0, t = Math.min(1, now / l.ms), n = l.frames.length - 1; if (now > l.ms + 900) { l.t0 = performance.now(); if (l.over) { l.over(); return; } }
    poseAt(l.frames, t, l.pose); this.draw(l, { frame: l.pose, grips: l.grips(Math.round(t * n)), wrap: l.wrap }, l.view ||= [0, 0.5, 1].map(q => l.frames[Math.round(q * n)])); l.ctx.drawImage(this.stage.canvas, 0, 0, W, H);
  }
  /** Draw the next picture that is ready, and the moving one. */
  step() {
    if (this.live) this.film();
    for (let i = 0; i < this.jobs.length; i++) {
      const job = this.jobs[i], pose = job.make(); if (!pose) continue; this.jobs.splice(i, 1); this.draw(job, pose);
      this.paper.toBlob(b => { if (!b) return; const url = KEEP.get(job.key) || URL.createObjectURL(b); KEEP.set(job.key, url); job.done(url); }, 'image/jpeg', 0.86); return true;
    }
    return false;
  }
  draw(job, { frame, grips = [], wrap = null }, view = [frame]) {
    const { stage } = this, cast = this.casts[job.cast] ||= job.people().map(c => { const f = new Fighter(c.kit, c); stage.root.add(f.group); return f; });
    for (const [k, fs] of Object.entries(this.casts)) for (const f of fs) f.group.visible = k === job.cast;
    const c = J.Core * 3, mid = k => -view.reduce((s, f) => s + f[c + k] + f[PLAYER + c + k], 0) / 2 / view.length; stage.root.position.set(mid(0), 0, mid(2));
    cast.forEach((f, i) => { f.body.grips = grips; f.body.wrap = wrap; f.pose(frame, i * PLAYER, 0); });
    this.aim(view); stage.key.target.position.set(0, 0.3, 0); stage.key.position.set(2.6, 6.5, 2.2);
    const dim = stage.paper.material.uniforms.uDim; dim.value = 0; stage.paper.render(stage.scene, this.lone);
    this.paper.getContext('2d').drawImage(stage.canvas, 0, 0, W, H);
  }
  /** Side-on to the pair, as close as fits. */
  aim(view) {
    const f = view[view.length >> 1], a = J.Head * 3, b = J.Core * 3, dx = f[a] + f[b] - f[PLAYER + a] - f[PLAYER + b], dz = f[a + 2] + f[b + 2] - f[PLAYER + a + 2] - f[PLAYER + b + 2], cam = this.lone, { x: ox, z: oz } = this.stage.root.position;
    let az = Math.hypot(dx, dz) > 0.25 ? -Math.atan2(dz, dx) : 0.6; while (az - 0.6 > Math.PI / 2) az -= Math.PI; while (az - 0.6 < -Math.PI / 2) az += Math.PI; az += 0.25;
    const el = 0.3, target = new THREE.Vector3(0, 0.5, 0), right = new THREE.Vector3(), up = new THREE.Vector3(); let dist = 4;
    for (let n = 0; n < 5; n++) {
      cam.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      let l = 9, r = -9, d = 9, t = -9; for (const f of view) for (let i = 0; i < FRAME; i += 3) { point.set(f[i] + ox, f[i + 1], f[i + 2] + oz).project(cam); l = Math.min(l, point.x); r = Math.max(r, point.x); d = Math.min(d, point.y); t = Math.max(t, point.y); }
      const half = Math.tan(Math.PI / 12) * dist; right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1);
      target.addScaledVector(right, (l + r) / 2 * half * W / H).addScaledVector(up, (d + t) / 2 * half); dist = Math.max(2, dist * Math.max((r - l) / 2 / 0.78, (t - d) / 2 / 0.72));
    }
  }
  close() {
    const { stage } = this; for (const fs of Object.values(this.casts)) for (const f of fs) f.dispose(); this.casts = {}; this.jobs = [];
    for (const o of this.hidden) o.visible = true; stage.root.position.copy(this.at);
  }
}
