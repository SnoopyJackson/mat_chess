// Reads GrappleMap.txt (public domain, github.com/Eelis/GrappleMap) and rebuilds its graph.
//
// A frame is a Float32Array(138): 2 players x 23 joints x (x, y, z), metres, y up.
// Player 0 is GrappleMap's "top" player, player 1 its "bottom" player.
//
// The same position may appear in the file rotated, moved, mirrored, or with the players
// swapped. Edges therefore store a transform that maps the node's own frame onto theirs.

export const J = {
  LToe: 0, RToe: 1, LHeel: 2, RHeel: 3, LAnkle: 4, RAnkle: 5, LKnee: 6, RKnee: 7, LHip: 8, RHip: 9,
  LShoulder: 10, RShoulder: 11, LElbow: 12, RElbow: 13, LWrist: 14, RWrist: 15, LHand: 16, RHand: 17,
  LFingers: 18, RFingers: 19, Core: 20, Neck: 21, Head: 22,
};
export const JOINTS = 23, PLAYER = JOINTS * 3, FRAME = PLAYER * 2;
const LINE_CHARS = 69, LINES_PER_FRAME = 4;

/* ---------- transforms: ground-plane isometry + optional player swap ---------- */

export const identity = () => ({ a: 1, b: 0, c: 0, d: 1, x: 0, z: 0, swap: 0 });
export const mirrored = t => t.a * t.d - t.b * t.c < 0;

/** Result of applying `q` first, then `p`. */
export function compose(p, q) {
  return {
    a: p.a * q.a + p.b * q.c, b: p.a * q.b + p.b * q.d,
    c: p.c * q.a + p.d * q.c, d: p.c * q.b + p.d * q.d,
    x: p.a * q.x + p.b * q.z + p.x, z: p.c * q.x + p.d * q.z + p.z, swap: p.swap ^ q.swap,
  };
}
export function invert(t) { // the 2x2 part is orthogonal, so its inverse is its transpose
  return { a: t.a, b: t.c, c: t.b, d: t.d, x: -(t.a * t.x + t.c * t.z), z: -(t.b * t.x + t.d * t.z), swap: t.swap };
}
export function applyTransform(t, src, out = new Float32Array(FRAME)) {
  const flip = mirrored(t) ? 1 : 0;
  for (let p = 0; p < 2; p++) for (let j = 0; j < JOINTS; j++) {
    const s = p * PLAYER + j * 3, o = (p ^ t.swap) * PLAYER + (j < 20 ? j ^ flip : j) * 3;
    const x = src[s], z = src[s + 2];
    out[o] = t.a * x + t.b * z + t.x; out[o + 1] = src[s + 1]; out[o + 2] = t.c * x + t.d * z + t.z;
  }
  return out;
}

const SAME = 0.0016; // squared metres: GrappleMap's own "basically the same" tolerance
const MIRROR = { ...identity(), a: -1 }, SWAP = { ...identity(), swap: 1 };
const VARIANTS = [identity(), MIRROR, SWAP, compose(SWAP, MIRROR)];

/** Best rigid ground-plane fit of a onto b, or null when any joint misses by over 4 cm. */
function rigidFit(a, b) {
  let ax = 0, az = 0, bx = 0, bz = 0; const n = FRAME / 3;
  for (let i = 0; i < FRAME; i += 3) {
    if ((a[i + 1] - b[i + 1]) ** 2 > SAME) return null;
    ax += a[i]; az += a[i + 2]; bx += b[i]; bz += b[i + 2];
  }
  ax /= n; az /= n; bx /= n; bz /= n;
  let dot = 0, cross = 0;
  for (let i = 0; i < FRAME; i += 3) {
    const px = a[i] - ax, pz = a[i + 2] - az, qx = b[i] - bx, qz = b[i + 2] - bz;
    dot += px * qx + pz * qz; cross += px * qz - pz * qx;
  }
  const m = Math.hypot(dot, cross) || 1, c = dot / m, s = cross / m;
  const t = { a: c, b: -s, c: s, d: c, x: bx - (c * ax - s * az), z: bz - (s * ax + c * az), swap: 0 };
  for (let i = 0; i < FRAME; i += 3) {
    const dx = t.a * a[i] + t.b * a[i + 2] + t.x - b[i], dz = t.c * a[i] + t.d * a[i + 2] + t.z - b[i + 2], dy = a[i + 1] - b[i + 1];
    if (dx * dx + dy * dy + dz * dz > SAME) return null;
  }
  return t;
}

const jointDist2 = (f, j) => {
  const a = j * 3, b = PLAYER + j * 3;
  return (f[a] - f[b]) ** 2 + (f[a + 1] - f[b + 1]) ** 2 + (f[a + 2] - f[b + 2]) ** 2;
};

/* ---------- parsing ---------- */

function base62(code) {
  if (code >= 97) return code - 97;
  if (code >= 65) return code - 65 + 26;
  return code - 48 + 52;
}
function decodeFrame(lines, at) {
  const s = lines.slice(at, at + LINES_PER_FRAME).map(l => l.trim()).join(''), f = new Float32Array(FRAME);
  if (s.length !== LINE_CHARS * LINES_PER_FRAME) throw new Error(`Bad GrappleMap frame at line ${at + 1}`);
  for (let i = 0; i < FRAME; i++) {
    const v = (base62(s.charCodeAt(i * 2)) * 62 + base62(s.charCodeAt(i * 2 + 1))) / 1000;
    f[i] = i % 3 === 1 ? v : v - 2;
  }
  return f;
}
function describe(desc) {
  const r = { title: (desc[0] || '').replace(/\\n/g, ' ').replace(/[\u0000-\u001f]/g, ' w').replace(/\s+/g, ' ').trim(), tags: [], props: [], refs: [], notes: [] };
  for (const line of desc.slice(1)) {
    const m = /^(tags|properties|ref):\s*(.*)$/.exec(line.trim());
    if (!m) { if (line.trim()) r.notes.push(line.trim()); }
    else if (m[1] === 'ref') r.refs.push(m[2]);
    else r[m[1] === 'tags' ? 'tags' : 'props'].push(...m[2].split(/\s+/).filter(Boolean));
  }
  return r;
}

function readEntries(text) {
  const lines = text.split(/\r?\n/), entries = [];
  let desc = [];
  for (let i = 0; i < lines.length;) {
    if (lines[i].startsWith('    ')) {
      if (desc.length) { entries.push({ ...describe(desc), frames: [] }); desc = []; }
      entries[entries.length - 1].frames.push(decodeFrame(lines, i));
      i += LINES_PER_FRAME;
    } else { if (lines[i] !== '') desc.push(lines[i]); i++; }
  }
  return entries;
}

/** `ours`: additions in the same format. They come last, so the numbers of GrappleMap's positions and moves stay the same. */
export function parseGrappleMap(text, ours = '') {
  const nodes = [], edges = [], sig = [];
  const addNode = e => {
    const node = { id: nodes.length, title: e.title, tags: e.tags, refs: e.refs, frame: e.frames[0], links: [] };
    nodes.push(node); sig.push([jointDist2(node.frame, J.Head), jointDist2(node.frame, J.Core)]);
    return node;
  };
  const locate = frame => {
    const h = jointDist2(frame, J.Head), c = jointDist2(frame, J.Core);
    const candidates = [];
    for (let i = 0; i < nodes.length; i++)
      if (Math.abs(sig[i][0] - h) < 0.3 && Math.abs(sig[i][1] - c) < 0.3) candidates.push(nodes[i]);
    for (const v of VARIANTS) {
      const target = applyTransform(v, frame); // every variant is its own inverse
      for (const n of candidates) { const t = rigidFit(n.frame, target); if (t) return { node: n, t: compose(v, t) }; }
    }
    return { node: addNode({ title: '', tags: [], refs: [], frames: [frame] }), t: identity() };
  };

  const entries = readEntries(text), added = readEntries(ours);
  for (const e of entries) if (e.frames.length === 1) addNode(e);
  const named = nodes.length;
  const addEdge = (e, own = false) => {
    if (e.frames.length < 2) return;
    const from = locate(e.frames[0]), to = locate(e.frames[e.frames.length - 1]);
    const edge = {
      id: edges.length, title: e.title, tags: e.tags, refs: e.refs, frames: e.frames,
      from: from.node.id, to: to.node.id, fromT: from.t, toT: to.t,
      // Which player (in this edge's own frames) drives the move; -1 means either. GrappleMap's "top" and
      // "bottom" are roles in the position the move starts from, so undo the swap if there is one.
      actor: e.props.includes('top') ? from.t.swap : e.props.includes('bottom') ? 1 ^ from.t.swap : -1,
      twoWay: e.props.includes('bidirectional'),
    };
    if (own) edge.own = true;
    edges.push(edge);
    from.node.links.push({ edge: edge.id, reverse: false });
    to.node.links.push({ edge: edge.id, reverse: true });
  };
  for (const e of entries) addEdge(e);
  for (const e of added) if (e.frames.length === 1) addNode(e).own = true;
  for (const e of added) addEdge(e, true);
  return { nodes, edges, named };
}

/* ---------- walking the graph ---------- */

/**
 * Follow a link away from a node that is currently shown through transform `at`.
 * Returns world-space frames plus the transform for the node it arrives at.
 */
export function traverse(graph, link, at) {
  const e = link.via || graph.edges[link.edge]; // `via` carries a transition that is not in the file
  const [start, end] = link.reverse ? [e.toT, e.fromT] : [e.fromT, e.toT];
  const world = compose(at, invert(start));
  const frames = e.frames.map(f => applyTransform(world, f));
  if (link.reverse) frames.reverse();
  return { frames, to: link.reverse ? e.from : e.to, at: compose(world, end) };
}

/** Follow all of a move's links in a row: most moves have one, combinations have several. */
export function perform(graph, move, at) {
  let frames = [], to = move.from;
  for (const link of move.links) { const t = traverse(graph, link, at); frames = frames.length ? [...frames, ...t.frames.slice(1)] : t.frames; at = t.at; to = t.to; }
  return { frames, to, at };
}
