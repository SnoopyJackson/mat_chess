// A contact sheet for checking gi poses from several sides. sheet([{ name, frame, grips, wrap }], options)
import * as THREE from 'three';
import { loadGraph } from '../src/data/load.js';
import { J, PLAYER } from '../src/data/grapplemap.js';
import { Fighter } from '../src/render/fighter.js';
import { GiBody } from '../src/gi/kimono.js';
import { GI_KITS } from '../src/gi/kits.js';
import { readGrip } from '../src/gi/sites.js';

const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); r.autoClear = false; r.shadowMap.enabled = true; r.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50); scene.background = new THREE.Color('#e9dcbc');
const key = new THREE.DirectionalLight('#fff', Math.PI); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.normalBias = 0.022; Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .5, far: 14 }); scene.add(key, key.target);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#cdbd8f' })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const pair = [['blue', '#181512'], ['white', '#6f3f9c']].map(([k, belt]) => { const f = new Fighter(GI_KITS[k], { belt, BodyType: GiBody }); scene.add(f.group); return f; });
export function sheet(items, { cols = 3, w = 420, h = 330, views = [[0, .25], [1.57, .25], [0.6, 1.2]], zoom = 1 } = {}) {
  const cells = items.flatMap(it => (it.views || views).map(v => [it, v])), rows = Math.ceil(cells.length / cols); r.setPixelRatio(1); r.setSize(cols * w, rows * h); r.setScissorTest(true); document.getElementById('tags').innerHTML = '';
  cells.forEach(([it, [az, el, z = 1, focus]], i) => {
    const f = it.frame, grips = (it.grips || []).map(readGrip); pair.forEach((x, p) => { x.body.grips = grips; x.body.wrap = it.wrap || null; x.pose(f, p * PLAYER); });
    const c = [0, 1, 2].map(n => focus ? f[focus * 3 + n] : (f[J.Core * 3 + n] + f[PLAYER + J.Core * 3 + n]) / 2); let R = 0; for (let k = 0; k < 138; k += 3) R = Math.max(R, Math.hypot(f[k] - c[0], f[k + 1] - c[1], f[k + 2] - c[2]));
    const d = f, base = Math.atan2(d[J.Core * 3 + 2] - d[PLAYER + J.Core * 3 + 2], d[J.Core * 3] - d[PLAYER + J.Core * 3]) * -1, D = (R + .1) / Math.tan(.227) * .92 / z / zoom, y = Math.sin(el) * D, H = Math.cos(el) * D; cam.position.set(c[0] + Math.sin(base + az) * H, Math.max(.1, c[1] + y), c[2] + Math.cos(base + az) * H); cam.lookAt(...c); cam.aspect = w / h; cam.updateProjectionMatrix(); key.target.position.set(...c); key.position.set(c[0] + 2.2, 6, c[2] + 2);
    const x = (i % cols) * w, row = Math.floor(i / cols); r.setViewport(x, (rows - 1 - row) * h, w, h); r.setScissor(x, (rows - 1 - row) * h, w, h); r.clear(); r.render(scene, cam);
    if (i % (it.views || views).length === 0) document.getElementById('tags').insertAdjacentHTML('beforeend', `<div class="t" style="left:${x}px;top:${row * h}px">${it.name}</div>`);
  });
}
window.graph = await loadGraph(new URL('../data/GrappleMap.txt', import.meta.url)); window.sheet = sheet; window.J = J; window.ready = true;
// Re-solve positions with the current files (cache-busted): await show(['dlr', ...], { views })
window.show = async (keys, o) => { const { GiGraph } = await import("../src/gi/graph.js"); const g = window.gi = window.gi || new GiGraph(window.graph.nodes, {}, window.graph.edges), l = keys.map(k => g.position(k)); sheet(l.map(p => ({ ...p, name: p.key })), { zoom: 1.15, views: [[0.2, .2], [1.9, .35], [0.4, 1.2]], ...o }); return l.map(p => p.key + " " + JSON.stringify(p.truth)).join("\n"); };
window.film = async (id, o) => { await show([]); const m = gi.moves[id], f = gi.film(id); sheet(f.frames.filter((_, i, a) => i % Math.round((a.length - 1) / 6) === 0).map((frame, i, a) => ({ name: m.from + ">" + m.to, frame, grips: i < a.length - 1 ? f.keep : f.after, wrap: i === a.length - 1 ? f.wrapB : null })), { cols: 7, w: 180, h: 160, zoom: 1.2, views: [[0.2, .3]], ...o }); };
