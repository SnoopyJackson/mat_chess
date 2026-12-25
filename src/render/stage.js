// Owns the canvas: fighters, arena, camera, dice, and the animations between positions.
import * as THREE from 'three';
import { FRAME, J, PLAYER } from '../data/grapplemap.js';
import { Album } from './album.js';
import { Arena } from './venues.js';
import { Dice } from './dice.js';
import { Fighter, Ghost } from './fighter.js';
import { Dust, landing } from './impact.js';
import { Paper } from './paper.js';

const ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const labels = new Map();
/** A round tag with a letter or number, drawn over the bodies. */
function tag(label, color) {
  const key = label + color; if (labels.has(key)) return labels.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  x.beginPath(); x.arc(48, 48, 42, 0, 7); x.fillStyle = '#f3ead5'; x.fill(); x.lineWidth = 9; x.strokeStyle = color; x.stroke();
  x.font = "700 52px 'Zen Kaku Gothic New', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#14233c'; x.fillText(label, 48, 51);
  const m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, transparent: true }); labels.set(key, m); return m;
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** Smooth pose at `t` (0..1) along keyframes, Catmull-Rom per joint. */
export function poseAt(frames, t, out) {
  const n = frames.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i;
  const a = frames[Math.max(0, i - 1)], b = frames[i], c = frames[i + 1] || b, d = frames[Math.min(n, i + 2)];
  for (let k = 0; k < FRAME; k++) out[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return out;
}

export class Stage {
  constructor(canvas) {
    this.canvas = canvas; this.speed = 1;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
    const key = this.key = new THREE.DirectionalLight('#ffffff', Math.PI); key.castShadow = true; const sharp = Math.min(innerWidth, innerHeight) <= 500 ? 1024 : 2048; key.shadow.mapSize.set(sharp, sharp); key.shadow.normalBias = 0.022; key.shadow.bias = -0.0006; key.shadow.radius = 2;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 14 }); this.scene.add(key, key.target);
    this.fill = new THREE.AmbientLight('#8d97c4', 1.5); this.scene.add(this.fill); // only the mat and ground use this; fighters shade themselves
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.arena = new Arena(this.scene); this.paper = new Paper(r); this.dice = new Dice(r);
    this.fighters = []; this.ghosts = [];
    this.frame = new Float32Array(FRAME); this.shown = new Float32Array(FRAME); this.ghostFrame = new Float32Array(FRAME);
    this.anim = null; this.preview_ = null; this.squeeze = 0; this.dust = new Dust(this.scene); this.shake = this.punch = this.dim = this.dimTo = 0; this.impacts = true;
    this.view = { az: 0.6, el: 0.3, dist: 4.6, wantAz: 0.6, wantEl: 0.3, wantDist: 4.6, target: new THREE.Vector3(0, 0.6, 0), held: 0, zoom: 1, shiftX: 0, shiftY: 0 };
    this.controls(); addEventListener('resize', () => this.resize()); this.resize();
    this.last = performance.now(); r.setAnimationLoop(now => this.tick(now));
  }

  /** While the library covers everything, only its small pictures are drawn. */
  openAlbum() { return this.album ||= new Album(this); }
  closeAlbum() { if (!this.album) return; this.album.close(); this.album = null; this.resize(); }
  resize() {
    if (this.album) return; const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h))) * (this.quality ??= 1);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.paper.resize(Math.round(w * dpr), Math.round(h * dpr)); this.w = w; this.h = h;
  }
  /** Slow device: draw fewer pixels. If that does not help, the pixels were not the problem, so go back. */
  watchSpeed(real) {
    if (document.hidden || real > 0.25 || this.settled) return; const s = this.pace ||= { n: 0, t: 0, was: 0 }; s.n++; s.t += real; if (s.n < 100) return;
    const mean = s.t / s.n; s.n = s.t = 0; if (!s.was && s.warm !== true) { s.warm = true; return; } // the first seconds are loading
    if (s.was) { if (mean > s.was * 0.93) { this.quality = s.from; this.settled = true; this.resize(); return; } s.was = 0; }
    if (mean > 1 / 45 && this.quality > 0.55) { s.was = mean; s.from = this.quality; this.quality *= 0.8; this.resize(); }
  }
  /** Keep the fighters centred in the part of the screen the interface leaves free. */
  setInsets({ left = 0, right = 0, top = 0, bottom = 0 }) { Object.assign(this.view, { shiftX: (right - left) / 2, shiftY: (bottom - top) / 2, freeW: this.w - left - right, freeH: this.h - top - bottom }); this.inset = { left, right, top, bottom }; }

  controls() {
    const v = this.view, el = this.canvas, pts = new Map(); let pinch = 0;
    el.addEventListener('pointerdown', e => { if (this.grab?.(e)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      if (pts.size === 1) { v.wantAz -= (e.clientX - p[0]) * 0.007; v.wantEl = clamp(v.wantEl + (e.clientY - p[1]) * 0.005, 0.04, 1.35); v.held = performance.now() + 9000; }
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) v.zoom = clamp(v.zoom * pinch / d, 0.5, 2.2); pinch = d; }
    });
    const up = e => { pts.delete(e.pointerId); pinch = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); v.zoom = clamp(v.zoom * Math.exp(e.deltaY * 0.001), 0.5, 2.2); }, { passive: false });
  }

  setVenue(name) {
    this.arena.set(name); const v = this.arena.venue;
    this.key.color.set(v.light); this.key.position.set(2.6, 6.5, 2.2);
    this.paper.material.uniforms.uEdge.value.set(v.ink).convertLinearToSRGB();
  }
  /** cast = two of { kit, belt, girth }, indexed by GrappleMap world player. */
  setCast(cast) {
    this.fighters.forEach(f => f.dispose()); this.ghosts.forEach(g => g.dispose());
    this.fighters = cast.map(c => { const f = new Fighter(c.kit, c); this.root.add(f.group); return f; });
    this.ghosts = cast.map(c => { const g = new Ghost(c.kit.top, c.girth); this.root.add(g.group); return g; });
  }

  setPose(frame) { this.anim?.done(); this.anim = null; this.frame.set(frame); this.root.position.set(0, 0, 0); this.recentre(1); this.faceCamera(true); }
  clearPreview() { this.preview_ = null; }
  /** Loop translucent figures through a transition without committing to it. */
  preview(frames) { this.preview_ = { frames, t0: performance.now(), ms: 700 + 260 * frames.length }; }

  /** Animate through keyframes. With reach < 1 the attempt stops there and falls back. */
  play(frames, reach = 1, { drama = 0 } = {}) {
    if (reach < 1) frames = frames.slice(0, 9); // a long technique is stopped early on
    this.anim?.done(); this.clearPreview();
    const steps = frames.length - 1, ms = (reach < 1 ? 1150 : clamp(450 + steps * 235, 850, 4800) * (1 + (this.impacts ? drama : 0))) / this.speed, fall = reach < 1 ? null : landing(frames);
    return new Promise(res => { this.anim = { frames, reach, fall: fall?.drop > 0.22 ? fall : null, t0: performance.now(), ms: reduced.matches ? 60 : ms, done: () => { if (this.anim) { poseAt(frames, reach < 1 ? 0 : 1, this.frame); this.anim = null; res(); } } }; });
  }
  /** A body hits the mat: shake, punch in, dust, and a very short freeze. */
  hit(v, body = null) {
    const c = this.centre(), f = this.frame, i = body == null ? -1 : body * PLAYER + J.Core * 3, p = this.root.position; this.onHit?.(v);
    this.dust.burst((i < 0 ? c[0] : f[i]) + p.x, (i < 0 ? c[2] : f[i + 2]) + p.z, 0.6 + v * 0.7);
    if (!this.impacts || reduced.matches) return; this.shake = v; this.punch = v; if (this.anim) this.anim.t0 += 110 * v;
  }
  /** Show one moment (0..1) of a sequence, for scrubbing. */
  scrub(frames, t) { this.anim?.done(); this.anim = null; this.beat = false; poseAt(frames, t, this.frame); this.recentre(0.02); }
  /** marks = [{ p: world body, j: joint, label, tint: "me" | "them" }] */
  setMarks(marks) {
    (this.marks || []).forEach(m => m.sprite.removeFromParent()); const css = getComputedStyle(document.body);
    this.marks = marks.map(m => { const sprite = new THREE.Sprite(tag(m.label, css.getPropertyValue(`--${m.tint}`).trim() || '#14233c')); sprite.scale.setScalar(0.1); sprite.renderOrder = 20; this.root.add(sprite); return { ...m, sprite }; });
  }
  look(from) {
    const v = this.view; v.held = 0; this.faceCamera(true);
    if (from === 'front') v.wantAz += Math.PI / 2; if (from === 'top') v.wantEl = 1.32; v.held = performance.now() + 9000;
  }
  skip() { if (this.anim) { this.anim.fall = null; this.anim.ms = 1; } this.dice.skip(); }
  strain(ms = 1100, hard = 1) {
    this.strained?.(); this.squeeze = hard;
    return new Promise(res => { const end = () => { clearTimeout(t); this.strained = null; this.squeeze = 0; res(); }, t = setTimeout(end, ms / this.speed); this.strained = end; });
  }
  /** Leaving in the middle of an exchange: finish whatever is under way, so nobody is left waiting for it. */
  drop() { this.strained?.(); this.dice.drop(); this.anim?.done(); }
  flash(i) { const f = this.fighters[i]; if (!f) return; f.flash = 1; setTimeout(() => { f.flash = 0; }, 160); }
  rollDice(values) { return this.dice.roll(values, reduced.matches ? 80 : 950 / this.speed); }

  /** Where the dice land on screen, in CSS pixels from the top left. */
  diceBox() {
    const { left = 0, right = 0, top = 0 } = this.inset || {}, free = this.w - left - right, w = Math.min(this.w > 900 ? 330 : 250, free);
    return { x: left + (free - w) / 2, y: top + 6, w, h: w * 0.46 };
  }

  centre() { const f = this.frame, c = J.Core * 3; return [(f[c] + f[PLAYER + c]) / 2, (f[c + 1] + f[PLAYER + c + 1]) / 2, (f[c + 2] + f[PLAYER + c + 2]) / 2]; }
  recentre(k) { // ease the pair back toward the middle of the mat as they drift
    const [x, , z] = this.centre(), p = this.root.position, wx = x + p.x, wz = z + p.z, d = Math.hypot(wx, wz), over = Math.max(0, d - 0.6) / (d || 1);
    p.x -= wx * over * k; p.z -= wz * over * k;
  }
  /** Swing the camera side-on to the pair, whichever side is nearer. */
  faceCamera(now = false) {
    const f = this.frame, a = J.Head * 3, b = J.Core * 3; let dx = f[a] + f[b] - f[PLAYER + a] - f[PLAYER + b], dz = f[a + 2] + f[b + 2] - f[PLAYER + a + 2] - f[PLAYER + b + 2];
    // One right on top of the other: there is no line between them, so go by the one who lies flatter, hips to head.
    if (Math.hypot(dx, dz) <= 0.25) [dx, dz] = [0, PLAYER].map(p => [f[p + a] - f[p + b], f[p + a + 2] - f[p + b + 2]]).sort((p, q) => Math.hypot(...q) - Math.hypot(...p))[0];
    const v = this.view; if (!now && performance.now() < v.held) return;
    let az = Math.hypot(dx, dz) > 0.25 ? Math.atan2(dz, dx) * -1 : v.wantAz; // perpendicular to the line between them
    while (az - v.wantAz > Math.PI / 2) az -= Math.PI; while (az - v.wantAz < -Math.PI / 2) az += Math.PI;
    v.wantAz = az + 0.25; v.wantEl = clamp(0.17 + (1 - Math.min(1, this.centre()[1])) * 0.22, 0.14, 0.42);
  }

  tick(now) {
    const real = (now - this.last) / 1000, dt = Math.min(0.05, real), t = now / 1000; this.last = now; if (this.album) { this.album.step(); return; } this.watchSpeed(real);
    if (this.anim) {
      const a = this.anim, p = clamp((now - a.t0) / a.ms, 0, 1), full = a.reach >= 1;
      if (a.fall && ease(p) >= a.fall.t - 0.02) { const f = a.fall; a.fall = null; this.hit(clamp((f.drop - 0.1) / 0.6, 0.3, 1), f.body); }
      poseAt(a.frames, full ? ease(p) : a.reach * Math.sin(Math.PI * Math.pow(p, 0.8)), this.frame);
      if (full) { this.recentre(dt * 1.6); if (p > 0.45) this.faceCamera(); }
      if (p >= 1) a.done();
    }
    if (this.fighters.length) {
      // A held pose is never frozen: breathing, small fights for grip, and shaking under a submission.
      const s = this.shown, amp = reduced.matches ? 0 : 0.0035 + this.squeeze * 0.011, rate = this.squeeze ? 34 : 2.1;
      for (let k = 0; k < FRAME; k++) s[k] = this.frame[k] + Math.sin(t * rate + k * 1.7 + (k % 5)) * amp * (k % 3 === 1 ? 0.6 : 1);
      for (const m of this.marks || []) { const i = m.p * PLAYER + m.j * 3; m.sprite.position.set(s[i], s[i + 1], s[i + 2]); m.sprite.scale.setScalar(this.view.dist * 0.024); }
      // Breathing needs only half the frames: that saves a phone's battery.
      if (this.anim || this.squeeze || (this.beat = !this.beat)) this.fighters.forEach((f, i) => f.pose(s, i * PLAYER, Math.sin(t * 2.6 + i * 2)));
    }
    const pv = this.preview_;
    if (pv && !this.anim) {
      const p = (Math.max(0, now - pv.t0) % (pv.ms + 900)) / pv.ms; poseAt(pv.frames, ease(Math.min(1, p)), this.ghostFrame);
      this.ghosts.forEach((g, i) => { g.pose(this.ghostFrame, i * PLAYER); g.alpha = 0.92; });
    } else this.ghosts.forEach(g => { g.alpha = 0; });
    this.dim += (this.dimTo - this.dim) * Math.min(1, dt * 4); this.paper.material.uniforms.uDim.value = this.dim; this.dust.tick(real);
    this.arena.tick(t, dt); this.moveCamera(dt, now);
    this.paper.render(this.scene, this.camera);
    const { x, y, w, h } = this.diceBox();
    this.dice.render(now, x, this.h - y - h, w, h);
    this.renderer.setViewport(0, 0, this.w, this.h);
  }

  moveCamera(dt, now) {
    const v = this.view, k = 1 - Math.exp(-dt * 3.2), c = this.centre(), f = this.frame, p = this.root.position;
    let r = 0; for (let i = 0; i < FRAME; i += 3) r = Math.max(r, Math.hypot(f[i] - c[0], (f[i + 1] - c[1]) * 1.1, f[i + 2] - c[2]));
    const freeW = v.freeW || this.w, freeH = v.freeH || this.h, fit = Math.max(this.h / freeH, (this.w / freeW) / Math.max(0.2, this.w / this.h) * 0.95);
    v.wantDist = clamp((r + 0.42) / Math.tan(Math.PI / 12) * 0.92, 3, 7.5) * v.zoom * Math.max(1, fit * 0.56) * (1 - this.squeeze * 0.16);
    if (this.idle && now > v.held) v.wantAz += dt * 0.09;
    v.az += (v.wantAz - v.az) * k; v.el += (v.wantEl - v.el) * k; v.dist += (v.wantDist - v.dist) * k;
    v.target.lerp(new THREE.Vector3(c[0] + p.x, clamp(c[1], 0.25, 1) , c[2] + p.z), k);
    this.shake *= Math.exp(-dt * 7); this.punch *= Math.exp(-dt * 4);
    const near = v.dist * (1 - this.punch * 0.09), y = v.target.y + Math.sin(v.el) * near, h = Math.cos(v.el) * near;
    this.camera.position.set(v.target.x + Math.sin(v.az) * h, Math.max(0.15, y), v.target.z + Math.cos(v.az) * h); this.camera.lookAt(v.target);
    if (this.shake > 0.004) { const s = this.shake * 0.02, q = now / 1000; this.camera.rotateX(Math.sin(q * 71) * s); this.camera.rotateY(Math.sin(q * 59 + 1) * s * 0.7); this.camera.rotateZ(Math.sin(q * 47 + 2) * s * 0.6); }
    this.camera.aspect = this.w / this.h; this.camera.setViewOffset(this.w, this.h, v.shiftX, v.shiftY, this.w, this.h);
    this.key.target.position.set(v.target.x, 0.3, v.target.z); this.key.position.set(v.target.x + 2.6, 6.5, v.target.z + 2.2);
  }
}
