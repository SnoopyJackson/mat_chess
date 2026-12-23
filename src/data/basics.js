// Everyday techniques that GrappleMap records from one or two positions only, or not at all: pulling
// guard, standing up from guard, changing guards, going from mount to the back. Each entry joins two
// real GrappleMap poses; only the movement between them is worked out here (see gi/pose.js).
// A technique is offered from a position only if the bodies already are close enough to its target.
import { J, applyTransform, compose, identity } from './grapplemap.js';
import { at, effort } from './anatomy.js';
import { filmEdge } from './films.js';
import { fit } from './flow.js';

const MIRROR = { ...identity(), a: -1 }, SWAP = { ...identity(), swap: 1 };
const head = (n, p) => at(n.frame, p, J.Head)[1], hip = (n, p) => at(n.frame, p, J.Core)[1];

/* ---------- where a technique can start ---------- */
const free = n => !n.subs.length, facing = n => Math.abs(n.behind) < 0.35;
const bothUp = n => free(n) && facing(n) && head(n, 0) > 1.05 && head(n, 1) > 1.05 && hip(n, 0) > 0.62 && hip(n, 1) > 0.62;
const topStands = n => hip(n, 0) > 0.6, topKneels = n => hip(n, 0) <= 0.72;
const GUARD = ['closed', 'open', 'butterfly', 'half', 'rubber', 'legs'], OPEN = ['open', 'butterfly', 'half'];

/** name, kind of move, families it starts from, who does it (0 top, 1 bottom, null either), poses it can end in,
 *  and: end = the role they end in, near = how far (metres, average joint) the bodies may be from the target. */
const T = (name, kind, from, role, to, extra = {}) => ({ name, kind, from, role, to, end: role, near: 0.36, when: free, ...extra });
const PULL = { end: 1, near: 1.08, when: bothUp }, SHOOT = { end: 0, near: 0.42, when: bothUp };
export const BASICS = [
  // standing
  T('Pull closed guard', 'guard', ['standing'], null, ['closed guard w/ overhook + collar tie', 'distance closed guard', 'closed guard homie', 'standing vs closed guard'], { ...PULL, star: true }),
  T('Pull butterfly guard', 'guard', ['standing'], null, ['seated butterfly homie', 'distance seated butterfly', 'seated butterfly w/ single underhook'], PULL),
  T('Pull half guard', 'guard', ['standing'], null, ['half guard shell', 'close half guard shell', 'z guard w/ wrist and collar tie'], PULL),
  T('Sit to open guard', 'guard', ['standing'], null, ['distance standing vs seated', 'standing vs seated', 'kneeling vs seated open guard w/ 2-on-1'], PULL),
  T('Pull to De La Riva guard', 'guard', ['standing'], null, ['standing vs de la riva'], PULL),
  T('Pull to single leg X', 'guard', ['standing'], null, ['single leg x w/ overhook'], PULL),
  T('Single leg', 'takedown', ['standing'], null, ['high single w/ head inside', 'high single w/ head on chest', 'standing single w/ head outside'], SHOOT),
  T('Double leg', 'takedown', ['standing'], null, ['high double leg', 'low double leg'], { ...SHOOT, near: 0.48 }),
  T('Snap down to front headlock', 'takedown', ['standing'], null, ['standing front headlock', 'snapped down'], SHOOT),
  T('Body lock', 'grip', ['standing'], null, ['standing w/ body lock'], SHOOT),
  T('Collar tie', 'grip', ['standing'], null, ['distant standing collar-tie', 'standing w/ collar tie and underhook'], SHOOT),
  T('Sprawl', 'control', ['shot'], 1, ['turtle w/ single-leg vs vice grip', 'sprawl vs turtle w/ single', 'sprawl w/ head&arm vs double-leg'], { end: 0, near: 0.45 }),

  // playing guard
  T('Technical stand-up', 'standup', ['open', 'butterfly', 'half', 'standing'], 1, ['staredown', 'symmetric staggered standing', 'south-paw neutral standing'], { near: 0.85, when: n => free(n) && head(n, 1) < 0.95 && at(n.frame, 1, J.Head)[1] > 0.35 }),
  T('Close the guard', 'guard', ['open', 'butterfly', 'half', 'rubber'], 1, ['distance closed guard', 'closed guard homie', 'standing vs closed guard', 'closed guard w/ overhook + collar tie']),
  T('Butterfly hooks in', 'guard', ['closed', 'open', 'half', 'legs'], 1, ['seated butterfly homie', 'supine butterfly homie', 'distance supine butterfly', 'standing vs supine butterfly', 'distance seated butterfly']),
  T('Go to half guard', 'guard', ['closed', 'open', 'butterfly', 'legs'], 1, ['half guard shell', 'close half guard shell', 'z guard w/ neck frame and wrist control']),
  T('Knee shield (Z guard)', 'guard', ['half', 'closed', 'open', 'butterfly'], 1, ['z guard w/ neck frame and wrist control', 'z guard w/ wrist and collar tie', 'z guard vs wrist pin']),
  T('Deep half guard', 'guard', ['half', 'open', 'butterfly'], 1, ['deep half vs head&arm', 'deep half leaning backwards', 'deep half leaning forward']),
  T('Hook De La Riva', 'guard', ['open', 'butterfly', 'closed', 'half', 'legs', 'standing'], 1, ['standing vs de la riva'], { near: 0.42, when: n => free(n) && topStands(n) && hip(n, 1) < 0.5 }),
  T('Reverse De La Riva', 'guard', ['open', 'butterfly', 'half', 'closed', 'standing'], 1, ['standing vs reverse dlr'], { near: 0.42, when: n => free(n) && topStands(n) && hip(n, 1) < 0.5 }),
  T('Single leg X', 'guard', ['open', 'butterfly', 'half', 'legs', 'closed'], 1, ['single leg x w/ overhook', 'kneeling slx'], { near: 0.4 }),
  T('Under to X-guard', 'guard', ['open', 'butterfly', 'half', 'legs'], 1, ['wide standing x-guard', 'x-guard on knee leaning forward', 'wide upright standing x'], { near: 0.42 }),
  T('Spider guard', 'guard', ['open', 'closed', 'butterfly'], 1, ['spider guard w/ wrist control', 'spider guard w/ shins against biceps'], { near: 0.4 }),
  T('Enter ashi garami', 'guard', ['open', 'butterfly', 'half'], 1, ['ashi', 'butterfly ashi'], { near: 0.4 }),
  T('Sit up to seated guard', 'guard', ['open', 'half', 'closed'], 1, ['seated butterfly homie', 'kneeling vs seated open guard w/ 2-on-1', 'sit up guard'], { near: 0.4 }),
  T('Set up the triangle', 'attack', ['closed', 'open', 'rubber'], 1, ['triangle threat', 'threatened triangle w/ hands clasped'], { near: 0.34 }),
  T('Armbar from guard', 'attack', ['closed', 'open', 'rubber'], 1, ['arm lock', 'spiderweb w/o leg over head'], { near: 0.36, when: n => (n.family === 'open' ? n.tags.includes('full_guard') || /triangle|full guard/.test(n.title) : true) && !n.subs.some(s => s.by === 0) }),
  T('Omoplata', 'attack', ['closed', 'open', 'rubber'], 1, ['parallel jiu-claw', 'postured up omoplata', 'basic omoplata finish'], { near: 0.44, when: n => !n.subs.some(s => s.by === 0) && !n.subs.some(s => /plata/.test(s.name)) }),
  T('Kimura from guard', 'attack', ['closed', 'open'], 1, ['full guard kimura threat', 'full guard kimura'], { near: 0.32 }),
  T('Guillotine from guard', 'attack', ['closed', 'butterfly', 'half'], 1, ['seated full guard guillotine', 'butterfly guillotine', 'arm-in guillotine'], { near: 0.33 }),
  T('Hip bump sweep', 'sweep', ['closed'], 1, ['hip bump sweep w/ hand post', 'hip bump sweep w/ elbow post'], { near: 0.42 }),
  T('Arm drag to the back', 'back', ['closed', 'butterfly', 'open'], 1, ['seated back w/ seatbelt', 'seated back w/ hook on underhook side'], { end: 0, near: 0.4, when: n => free(n) && topKneels(n) }),

  // passing
  T('Stand up in the guard', 'pass', ['closed', 'open', 'butterfly'], 0, ['standing vs closed guard', 'standing vs freshly broken guard', 'standing vs supine butterfly', 'standing vs wide open guard'], { near: 0.42, when: n => free(n) && !topStands(n) }),
  T('Break the guard open', 'pass', ['closed', 'rubber'], 0, ['combat base vs freshly broken guard', 'standing vs freshly broken guard'], { near: 0.42 }),
  T('Knee slice', 'pass', ['open', 'half', 'butterfly', 'closed'], 0, ['full guard knee slice', 'knee slice vs de la riva', 'sliced knee', 'knee slice vs t-rex']),
  T('Toreando pass', 'pass', ['open', 'butterfly'], 0, ['bull fighter pass', 'standing vs supine w/ legs extended'], { near: 0.42 }),
  T('Double under pass', 'pass', ['open', 'butterfly', 'closed'], 0, ['double under pass', 'stacked double under pass']),
  T('Over-under pass', 'pass', ['open', 'butterfly', 'half'], 0, ['over/under pass start', 'over/under pass w/ leg trapped']),
  T('Leg drag', 'pass', ['open', 'butterfly', 'half'], 0, ['seated leg drag start', 'combat base leg drag w/ bicep control', 'distant leg drag'], { near: 0.42 }),
  T('Back step', 'pass', ['half', 'open', 'butterfly'], 0, ['back step pass', 'back step pass leg battle'], { near: 0.36 }),
  T('Flatten the half guard', 'control', ['half'], 0, ['half guard w/ crossface vs neck frame', 'smashed traditional half', 'smashed half above knees']),
  T('Drop to a leg lock', 'attack', ['open', 'half', 'butterfly', 'legs'], 0, ['knee bar', 'toe hold'], { near: 0.34 }),
  T('Step back to standing', 'standup', ['open', 'butterfly'], 0, ['distance standing vs seated', 'standing vs seated'], { near: 0.5 }),

  // on top
  T('Switch to north-south', 'control', ['side', 'knee', 'mount'], 0, ['north south', 'north/south vs elbow frame'], { near: 0.5 }),
  T('Knee on belly', 'control', ['side', 'north'], 0, ['knee on belly center', 'knee on belly drape', 'knee on belly vs underhook'], { near: 0.4 }),
  T('Settle in side control', 'control', ['mount', 'knee', 'north', 'back'], 0, ['side control w/ head&arm', 'loose traditional side control', 'side ctrl w/ near open elbow and crossface'], { near: 0.42 }),
  T('Scarf hold', 'control', ['side', 'knee'], 0, ['kuzure kesa gatame'], { near: 0.4 }),
  T('Step over to mount', 'control', ['side', 'knee', 'north'], 0, ['mount', 'low mount', 'mount w/ head&arm'], { near: 0.42 }),
  T('Take the back', 'back', ['mount', 'side', 'knee', 'turtle'], 0, ['back w/ arm trapped', 'turtle w/ seatbelt and near hook', 'seated back w/ seatbelt', 'mounted turtle w/ seatbelt', 'straight back w/ seatbelt'], { near: 0.42 }),
  T('High mount', 'control', ['mount'], 0, ['high mount w/ one arm trapped', 'postured up mount'], { near: 0.34 }),
  T('S-mount', 'control', ['mount'], 0, ['s-mount w/ isolated arm'], { near: 0.38 }),
  T('Armbar from the top', 'attack', ['mount', 'side', 'knee', 'north'], 0, ['spiderweb w/o leg control', 'spiderweb w/ arms locked and leg control'], { near: 0.42 }),
  T('Mounted triangle', 'attack', ['mount'], 0, ['mounted triangle'], { near: 0.36 }),
  T('Arm triangle', 'attack', ['mount', 'side'], 0, ['mounted arm triangle', 'side control arm triangle'], { near: 0.3 }),
  T('Kimura from the top', 'attack', ['side', 'north', 'knee'], 0, ['far side side control kimura', 'near side side control kimura', 'north/south kimura'], { near: 0.32 }),
  T("D'Arce choke", 'attack', ['side', 'half', 'turtle'], 0, ['side control darce', 'kneeling darce vs half guard w/ underhook'], { near: 0.3 }),
  T('Rear naked choke', 'attack', ['back'], 0, ['seated rnc w/ trapped arm', 'prone rnc', 'rnc on side', 'rear naked choke w/ arm trapped', 'rnc with one hook and hip control'], { near: 0.34 }),
  T('Roll them back to mount', 'control', ['back'], 0, ['mount', 'mount w/ head&arm'], { near: 0.42 }),
  T('Hooks in', 'back', ['turtle', 'back'], 0, ['turtle w/ seatbelt and near hook', 'mounted turtle w/ seatbelt', 'seated back w/ seatbelt'], { near: 0.36 }),
  T('Front headlock', 'control', ['turtle', 'shot'], 0, ['sprawled front chestlock vs turtle', 'front headlock vs single'], { near: 0.4 }),

  // underneath
  T('Knee in, back to half guard', 'escape', ['side', 'knee', 'mount', 'north'], 1, ['half guard shell', 'close half guard shell', 'half guard w/ crossface vs neck frame', 'z guard w/ neck frame and wrist control'], { near: 0.42 }),
  T('Hip escape to closed guard', 'escape', ['side', 'knee', 'mount'], 1, ['closed guard homie', 'closed guard w/ overhook + collar tie', 'posture broken full guard'], { near: 0.42 }),
  T('Hip escape to butterfly', 'escape', ['side', 'mount', 'knee', 'north'], 1, ['seated butterfly homie', 'flattened butterfly w/ stiff arms', 'supine butterfly homie'], { near: 0.42 }),
  T('Turn to turtle', 'escape', ['side', 'knee', 'north', 'open', 'half'], 1, ['turtle behind', 'parallel turtle', 'turtle w/ open elbow vs vice'], { near: 0.42 }),
  T('Bridge and roll', 'escape', ['mount'], 1, ['closed guard homie', 'posture broken full guard', 'distance closed guard'], { end: 0, near: 0.5 }),
  T('Turn in to face them', 'escape', ['back'], 1, ['closed guard homie', 'posture broken full guard', 'half guard w/ crossface vs neck frame'], { end: 0, near: 0.45 }),
  T('Slide out to half guard', 'escape', ['back'], 1, ['half guard shell', 'close half guard shell', 'half guard w/ crossface vs neck frame'], { near: 0.45 }),
  T('Sit back to guard', 'escape', ['turtle'], 1, ['seated butterfly homie', 'half guard shell', 'closed guard homie'], { near: 0.45 }),
  T('Stand up from turtle', 'standup', ['turtle', 'back'], 1, ['standing behind w/ body lock', 'standing w/ body lock'], { near: 0.65, when: n => free(n) && head(n, 1) > 0.35 }),
];

const keys = f => f.map(t => t.toLowerCase());
/** The best way to lay a target pose over a position, perhaps mirrored and perhaps with the players' roles swapped. */
function place(n, to, swap) {
  const base = swap ? applyTransform(SWAP, to.frame) : to.frame, a = fit(base, n.frame), b = fit(applyTransform(MIRROR, base), n.frame), best = a.mean <= b.mean ? a : b;
  const t = best === a ? a.t : compose(b.t, MIRROR); return { mean: best.mean, to, t: swap ? compose(t, SWAP) : t };
}

/**
 * All techniques above that fit, as moves: result[node][role].
 */
export function basics(nodes) {
  const byTitle = new Map(nodes.map(n => [n.title.toLowerCase(), n])), missing = [];
  const list = BASICS.map(b => ({ ...b, targets: keys(b.to).map(t => byTitle.get(t) || (missing.push(t), null)).filter(Boolean) }));
  if (missing.length) throw new Error(`No GrappleMap position called ${missing.join(', ')}`);
  const mine = (n, r) => (r ? -1 : 1) * n.hold;
  return nodes.map(n => [0, 1].map(role => {
    const out = [];
    list.forEach(b => {
      if ((b.role !== null && b.role !== role) || !b.from.includes(n.family) || !b.when(n) || b.targets.includes(n)) return;
      const best = b.targets.map(t => place(n, t, role !== b.end)).sort((x, y) => x.mean - y.mean)[0]; if (best.mean > b.near) return;
      const end = applyTransform(best.t, best.to.frame), key = 'b-' + b.name.toLowerCase().replace(/[^a-z]+/g, '-');
      const edge = filmEdge({ id: `${key}-${n.id}-${role}`, title: b.name, tags: [], refs: [], from: n.id, to: best.to.id, fromT: identity(), toT: best.t, actor: role, twoWay: false }, n.frame, end);
      out.push({ id: edge.id, links: [{ via: edge, reverse: false }], edge: key, name: b.name, kind: b.kind, basic: true, star: b.star, undo: false, gain: mine(best.to, b.end) - mine(n, role), from: n.id, to: best.to.id, role, destRole: b.end, effort: effort([n.frame, end], role), steps: 8, near: best.mean });
    });
    return out;
  }));
}
