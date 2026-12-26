// Workbench for the browser console: (await import('/tests/bench.js')).open(app). Puts the tools for making and looking
// at positions on window, and keeps this tab from changing anybody's saved progress.
import * as A from '../src/data/anatomy.js';
import { J } from '../src/data/grapplemap.js';
import { glide } from '../src/data/films.js';
import * as SE from '../src/data/sense.js';
import * as P from '../src/gi/pose.js';
import { loadFilms } from '../src/gi/films.js';
import { GiGraph } from '../src/gi/graph.js';
import * as C from './compose.js';
import * as EX from './exits.js';
import * as F from './finishes.js';
import * as GF from './gi-films.js';
import * as MO from './motion.js';
import { sheet } from './sheet.js';

export async function open(app) {
  for (const s of [app.career, app.sound]) s.save = () => {}; for (const s of [app.screens.learn, app.screens.gi]) s.store = () => {};
  const N = app.graph.nodes, JN = J, V4 = [[0, .3], [1.57, .3], [3.14, .3], [0, 1.5]], gi = new GiGraph(N, {}, app.graph.edges, await loadFilms());
  const show = (l, v = V4, w = 300, h = 180) => sheet(app, l, { views: v, w, h }), poses = keys => show(keys.map(k => (typeof k === 'number' ? { name: k + ' ' + N[k].name, frame: N[k].frame } : { name: k, frame: gi.position(k).frame })));
  /** list: [{ name, frames }], one row each. */
  const strips = (list, o = {}) => sheet(app, list.flatMap(({ name, frames }) => Array.from({ length: o.n || 6 }, (_, i, t = i / ((o.n || 6) - 1)) => ({ name: i ? '' : name, frame: frames[Math.round(t * (frames.length - 1))] }))), { views: [o.view || [.6, .4]], w: o.w || 200, h: o.h || 150, across: o.across || o.n || 6 });
  const joints = ['Head', 'Neck', 'Core', 'LHip', 'RHip', 'LKnee', 'RKnee', 'LAnkle', 'RAnkle', 'LShoulder', 'RShoulder', 'LElbow', 'RElbow', 'LHand', 'RHand'];
  const dump = (f, ps = [0, 1]) => ps.map(p => 'TG'[p] + ': ' + joints.map(j => j + ' ' + A.at(f, p, J[j]).map(v => v.toFixed(2)).join(',')).join(' | ')).join('\n');
  const send = (to, body) => fetch('http://localhost:8398/' + to, { method: 'POST', body }).then(r => r.status);
  /** Whatever sheet is on screen, as a picture in the scratch folder. */
  const shot = async (name, q = .86) => send(name + '.jpg', await new Promise(r => document.getElementById('sheet').toBlob(r, 'image/jpeg', q)));
  Object.assign(window, { A, JN, SE, P, C, EX, F, GF, MO, N, V4, gi, glide, show, poses, strips, dump, send, shot }); return 'ready';
}
