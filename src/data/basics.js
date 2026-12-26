// Everyday techniques that GrappleMap records from one or two positions only, or not at all: pulling
// guard, standing up from guard, changing guards, going from mount to the back. How each one is done from
// each position is in ways.js: GrappleMap's own transitions in a row, joined by small adjustments that
// were checked so that no limb goes through a body. Where no such way was found, it is not offered.
import { J, applyTransform, compose, identity, invert, perform } from './grapplemap.js';
import { at, effort } from './anatomy.js';
import { WAYS } from './ways.js';
import { glideEdge } from './flow.js';

const head = (n, p) => at(n.frame, p, J.Head)[1], hip = (n, p) => at(n.frame, p, J.Core)[1];

/* ---------- where a technique can start ---------- */
const free = n => !n.subs.length, facing = n => Math.abs(n.behind) < 0.35;
const bothUp = n => free(n) && facing(n) && head(n, 0) > 1.05 && head(n, 1) > 1.05 && hip(n, 0) > 0.62 && hip(n, 1) > 0.62;
/** How far the knees of the one on top still are from the armpits, on average. */
const low = n => ['L', 'R'].reduce((s, k) => s + Math.min(...['L', 'R'].map(a => Math.hypot(...at(n.frame, 0, J[k + 'Knee']).map((v, i) => v - at(n.frame, 1, J[a + 'Shoulder'])[i])))) / 2, 0);
const topStands = n => hip(n, 0) > 0.6, topKneels = n => hip(n, 0) <= 0.72;
const GUARD = ['closed', 'open', 'butterfly', 'half', 'rubber', 'legs'], OPEN = ['open', 'butterfly', 'half'];

/** name, kind of move, families it starts from, who does it (0 top, 1 bottom, null either), poses it can end in,
 *  and: end = the role they end in, when = what the position must be like. */
const T = (name, kind, from, role, to, extra = {}) => ({ name, kind, from, role, to, end: role, when: free, ...extra });
const PULL = { end: 1, when: bothUp }, SHOOT = { end: 0, when: bothUp };
export const BASICS = [
  // standing
  T('Pull closed guard', 'guard', ['standing'], null, ['closed guard w/ overhook + collar tie', 'distance closed guard', 'closed guard homie', 'standing vs closed guard'], { ...PULL, star: true }),
  T('Pull butterfly guard', 'guard', ['standing'], null, ['seated butterfly homie', 'distance seated butterfly', 'seated butterfly w/ single underhook'], PULL),
  T('Pull half guard', 'guard', ['standing'], null, ['half guard shell', 'close half guard shell', 'z guard w/ wrist and collar tie'], PULL),
  T('Sit to open guard', 'guard', ['standing'], null, ['distance standing vs seated', 'standing vs seated', 'kneeling vs seated open guard w/ 2-on-1'], PULL),
  T('Pull to single leg X', 'guard', ['standing'], null, ['single leg x w/ overhook'], PULL),
  T('Single leg', 'takedown', ['standing'], null, ['high single w/ head inside', 'high single w/ head on chest', 'standing single w/ head outside'], SHOOT),
  T('Double leg', 'takedown', ['standing'], null, ['high double leg', 'low double leg'], { ...SHOOT }),
  T('Snap down to front headlock', 'takedown', ['standing'], null, ['standing front headlock', 'snapped down'], SHOOT),
  T('Body lock', 'grip', ['standing'], null, ['standing w/ body lock'], SHOOT),
  T('Collar tie', 'grip', ['standing'], null, ['distant standing collar-tie', 'standing w/ collar tie and underhook'], SHOOT),
  T('Sprawl', 'control', ['shot'], 1, ['turtle w/ single-leg vs vice grip', 'sprawl vs turtle w/ single', 'sprawl w/ head&arm vs double-leg'], { end: 0, when: n => free(n) && hip(n, 1) > 0.5 }),

  // playing guard
  T('Technical stand-up', 'standup', ['open', 'butterfly', 'half', 'standing'], 1, ['staredown', 'symmetric staggered standing', 'south-paw neutral standing'], { when: n => free(n) && head(n, 1) < 0.95 && at(n.frame, 1, J.Head)[1] > 0.35 }),
  T('Close the guard', 'guard', ['open', 'butterfly', 'half', 'rubber'], 1, ['distance closed guard', 'closed guard homie', 'standing vs closed guard', 'closed guard w/ overhook + collar tie']),
  T('Butterfly hooks in', 'guard', ['closed', 'open', 'half', 'legs'], 1, ['seated butterfly homie', 'supine butterfly homie', 'distance supine butterfly', 'standing vs supine butterfly', 'distance seated butterfly']),
  T('Go to half guard', 'guard', ['closed', 'open', 'butterfly', 'legs'], 1, ['half guard shell', 'close half guard shell', 'z guard w/ neck frame and wrist control']),
  T('Knee shield (Z guard)', 'guard', ['half', 'closed', 'open', 'butterfly'], 1, ['z guard w/ neck frame and wrist control', 'z guard w/ wrist and collar tie', 'z guard vs wrist pin']),
  T('Deep half guard', 'guard', ['half', 'open', 'butterfly'], 1, ['deep half vs head&arm', 'deep half leaning backwards', 'deep half leaning forward']),
  T('Hook De La Riva', 'guard', ['open', 'butterfly', 'closed', 'half', 'legs', 'standing'], 1, ['standing vs de la riva'], { when: n => free(n) && topStands(n) && hip(n, 1) < 0.5 }),
  T('Reverse De La Riva', 'guard', ['open', 'butterfly', 'half', 'closed', 'standing'], 1, ['standing vs reverse dlr'], { when: n => free(n) && topStands(n) && hip(n, 1) < 0.5 }),
  T('Single leg X', 'guard', ['open', 'butterfly', 'half', 'legs', 'closed'], 1, ['single leg x w/ overhook', 'kneeling slx']),
  T('Under to X-guard', 'guard', ['open', 'butterfly', 'half', 'legs'], 1, ['wide standing x-guard', 'x-guard on knee leaning forward', 'wide upright standing x']),
  T('Spider guard', 'guard', ['open', 'closed', 'butterfly'], 1, ['spider guard w/ wrist control', 'spider guard w/ shins against biceps']),
  T('Enter ashi garami', 'guard', ['open', 'butterfly', 'half'], 1, ['ashi', 'butterfly ashi', 'standing vs outside ashi']),
  T('Sit up to seated guard', 'guard', ['open', 'half', 'closed'], 1, ['seated butterfly homie', 'kneeling vs seated open guard w/ 2-on-1', 'sit up guard']),
  T('Set up the triangle', 'attack', ['closed', 'open', 'rubber'], 1, ['triangle threat', 'threatened triangle w/ hands clasped']),
  T('Armbar from guard', 'attack', ['closed', 'open', 'rubber'], 1, ['arm lock', 'spiderweb w/o leg over head'], { when: n => (n.family === 'open' ? n.tags.includes('full_guard') || /triangle|full guard/.test(n.title) : true) && !n.subs.some(s => s.by === 0) }),
  T('Omoplata', 'attack', ['closed', 'open', 'rubber'], 1, ['omoplata on side', 'omoplata w/ bottom leg free', 'parallel jiu-claw', 'postured up omoplata', 'basic omoplata finish'], { when: n => !n.subs.some(s => s.by === 0) && !n.subs.some(s => /plata/.test(s.name)) }),
  T('Kimura from guard', 'attack', ['closed', 'open'], 1, ['full guard kimura threat', 'full guard kimura']),
  T('Guillotine from guard', 'attack', ['closed', 'butterfly', 'half'], 1, ['seated full guard guillotine', 'butterfly guillotine', 'arm-in guillotine']),
  T('Hip bump sweep', 'sweep', ['closed'], 1, ['mount'], { end: 0 }),
  T('Arm drag to the back', 'back', ['closed', 'butterfly', 'open'], 1, ['seated back w/ seatbelt', 'seated back w/ hook on underhook side'], { end: 0, when: n => free(n) && topKneels(n) }),

  // passing
  T('Stand up in the guard', 'pass', ['closed', 'open', 'butterfly'], 0, ['standing vs closed guard', 'standing vs freshly broken guard', 'standing vs supine butterfly', 'standing vs wide open guard'], { when: n => free(n) && !topStands(n) }),
  T('Break the guard open', 'pass', ['closed', 'rubber'], 0, ['combat base vs freshly broken guard', 'standing vs freshly broken guard']),
  T('Knee slice', 'pass', ['open', 'half', 'butterfly', 'closed'], 0, ['full guard knee slice', 'knee slice vs de la riva', 'sliced knee', 'knee slice vs t-rex']),
  T('Toreando pass', 'pass', ['open', 'butterfly'], 0, ['bull fighter pass']),
  T('Double under pass', 'pass', ['open', 'butterfly', 'closed'], 0, ['double under pass', 'stacked double under pass']),
  T('Over-under pass', 'pass', ['open', 'butterfly', 'half'], 0, ['over/under pass start', 'over/under pass w/ leg trapped']),
  T('Leg drag', 'pass', ['open', 'butterfly', 'half'], 0, ['seated leg drag start', 'combat base leg drag w/ bicep control', 'distant leg drag']),
  T('Back step', 'pass', ['half', 'open', 'butterfly'], 0, ['back step pass', 'back step pass leg battle']),
  T('Flatten the half guard', 'control', ['half'], 0, ['half guard w/ crossface vs neck frame', 'smashed traditional half', 'smashed half above knees']),
  T('Drop to a leg lock', 'attack', ['open', 'half', 'butterfly', 'legs'], 0, ['knee bar', 'knee bar from half guard', 'toe hold']),
  T('Step back to standing', 'standup', ['open', 'butterfly'], 0, ['distance standing vs seated', 'standing vs seated']),

  // on top
  T('Switch to north-south', 'control', ['side', 'knee', 'mount'], 0, ['north south', 'north/south vs elbow frame']),
  T('Knee on belly', 'control', ['side', 'north'], 0, ['knee on belly center', 'knee on belly drape', 'knee on belly vs underhook']),
  T('Settle in side control', 'control', ['mount', 'knee', 'north', 'back'], 0, ['side control w/ head&arm', 'loose traditional side control', 'side ctrl w/ near open elbow and crossface']),
  T('Scarf hold', 'control', ['side', 'knee'], 0, ['kuzure kesa gatame']),
  T('Step over to mount', 'control', ['side', 'knee', 'north'], 0, ['mount', 'low mount', 'mount w/ head&arm']),
  T('Take the back', 'back', ['mount', 'side', 'knee', 'turtle'], 0, ['side control w/ seatbelt and first hook', 'back on choke arm side', 'back w/ arm trapped', 'turtle w/ seatbelt and near hook', 'seated back w/ seatbelt', 'mounted turtle w/ seatbelt', 'straight back w/ seatbelt']),
  T('High mount', 'control', ['mount'], 0, ['high mount w/ one arm trapped', 'postured up mount'], { when: n => free(n) && low(n) > 0.4 }),
  T('S-mount', 'control', ['mount'], 0, ['s-mount w/ isolated arm']),
  T('Armbar from the top', 'attack', ['mount', 'side', 'knee', 'north'], 0, ['spiderweb w/o leg over head', 'spiderweb w/o leg control', 'spiderweb w/ arms locked and leg control']),
  T('Mounted triangle', 'attack', ['mount'], 0, ['mounted triangle']),
  T('Arm triangle', 'attack', ['mount', 'side'], 0, ['mounted arm triangle', 'side control arm triangle']),
  T('Kimura from the top', 'attack', ['side', 'north', 'knee'], 0, ['far side side control kimura', 'near side side control kimura', 'north/south kimura']),
  T("D'Arce choke", 'attack', ['side', 'half', 'turtle'], 0, ['side control darce', 'kneeling darce vs half guard w/ underhook']),
  T('Rear naked choke', 'attack', ['back'], 0, ['seated rnc w/ trapped arm', 'prone rnc', 'rnc on side', 'rear naked choke w/ arm trapped', 'rnc with one hook and hip control']),
  T('Roll them back to mount', 'control', ['back'], 0, ['mount', 'mount w/ head&arm']),
  T('Hooks in', 'back', ['turtle', 'back'], 0, ['turtle w/ seatbelt and near hook', 'mounted turtle w/ seatbelt', 'seated back w/ seatbelt']),
  T('Front headlock', 'control', ['turtle', 'shot'], 0, ['sprawled front chestlock vs turtle', 'front headlock vs single']),

  // underneath
  T('Knee in, back to half guard', 'escape', ['side', 'knee', 'mount', 'north'], 1, ['half guard shell', 'close half guard shell', 'half guard w/ crossface vs neck frame', 'z guard w/ neck frame and wrist control']),
  T('Hip escape to closed guard', 'escape', ['side', 'knee', 'mount'], 1, ['closed guard homie', 'closed guard w/ overhook + collar tie', 'posture broken full guard']),
  T('Hip escape to butterfly', 'escape', ['side', 'mount', 'knee', 'north'], 1, ['seated butterfly homie', 'flattened butterfly w/ stiff arms', 'supine butterfly homie']),
  T('Turn to turtle', 'escape', ['side', 'knee', 'north', 'open', 'half'], 1, ['turtle behind', 'parallel turtle', 'turtle w/ open elbow vs vice']),
  T('Bridge and roll', 'escape', ['mount'], 1, ['closed guard homie', 'posture broken full guard', 'distance closed guard'], { end: 0 }),
  T('Turn in to face them', 'escape', ['back'], 1, ['bottom turning in w/ underhook in side control']),
  T('Slide out to half guard', 'escape', ['back'], 1, ['half guard shell', 'close half guard shell', 'half guard w/ crossface vs neck frame']),
  T('Sit back to guard', 'escape', ['turtle'], 1, ['seated butterfly homie', 'half guard shell', 'closed guard homie', 'distance closed guard']),
  T('Stand up from turtle', 'standup', ['turtle', 'back'], 1, ['standing behind w/ body lock', 'standing w/ body lock'], { when: n => free(n) && head(n, 1) > 0.35 }),
];

export const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
const titled = nodes => { const by = new Map(nodes.map(n => [n.title.toLowerCase(), n])); return b => b.to.map(t => { const n = by.get(t.toLowerCase()); if (!n) throw new Error(`No GrappleMap position called ${t}`); return n; }); };

/** Which techniques could be tried from where, before asking whether the movement is possible: [{ b, n, role }]. Used by tests/ways.js. */
export function wishes(nodes) {
  const find = titled(nodes), list = BASICS.map(b => ({ ...b, targets: find(b) }));
  return nodes.flatMap(n => [0, 1].flatMap(role => list.filter(b => (b.role === null || b.role === role) && b.from.includes(n.family) && b.when(n) && !b.targets.includes(n)).map(b => ({ b, n, role }))));
}

/** All techniques above that are possible, as moves: result[node][role]. ways.js says how each one is done. */
export function basics({ nodes, edges }) {
  const find = titled(nodes), mine = (n, r) => (r ? -1 : 1) * n.hold, out = nodes.map(() => [[], []]);
  for (const b of BASICS) {
    find(b); const name = slug(b.name), key = 'b-' + name;
    for (const [from, role, cost, ...steps] of (WAYS[name] || '').split(',').filter(Boolean).map(s => s.split(' ').map((v, i) => (i < 3 ? +v : v)))) {
      const n = nodes[from]; let at = identity(), cur = n; const links = [];
      for (const s of steps) {
        const link = s[0] === 'g' ? { via: glideEdge(cur, nodes[+s.slice(1)]), reverse: false } : { edge: parseInt(s, 10), reverse: s.endsWith('r') }, e = link.via || edges[link.edge], [start, end] = link.reverse ? [e.toT, e.fromT] : [e.fromT, e.toT];
        links.push(link); at = compose(compose(at, invert(start)), end); cur = nodes[link.reverse ? e.from : e.to];
      }
      const real = steps.filter(s => s[0] !== 'g').map(s => edges[parseInt(s, 10)]), destRole = role ^ at.swap; let frames = null;
      const edge = { id: `${key}-${from}-${role}`, title: b.name, tags: [], refs: [...new Set(real.flatMap(e => e.refs))], from, to: cur.id, fromT: identity(), toT: at, actor: role, twoWay: false, real: real.length, parts: links.flatMap(l => l.via?.parts || []) };
      Object.defineProperty(edge, 'frames', { get: () => frames ||= perform({ nodes, edges }, { from, links }, identity()).frames });
      out[from][role].push({ id: edge.id, links: [{ via: edge, reverse: false }], edge: key, name: b.name, kind: b.kind, basic: true, star: b.star, undo: false, gain: mine(cur, destRole) - mine(n, role), from, to: cur.id, role, destRole, effort: effort([n.frame, applyTransform(at, cur.frame)], role), steps: 8, near: cost / 10 });
    }
  }
  return out;
}
