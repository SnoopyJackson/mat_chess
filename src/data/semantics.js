// Turns GrappleMap's raw graph into something a game can reason about:
// position families, who is in control, live submissions, move types and a chess-style evaluation.
import { REACH, at, behind, chest, effort, trails } from './anatomy.js';
import { basics } from './basics.js';
import { LINKED, enrich, glideEdge } from './flow.js';
import { J, applyTransform } from './grapplemap.js';
import { STRIKE, adjusts, drives, takesBack, work } from './sense.js';
import { nameMoves, namePositions } from './names.js';

/* ---------- position families ---------- */

export const FAMILY = {
  standing: { name: 'Standing', hold: 0 },
  shot: { name: 'Takedown attempt', hold: 0 },
  closed: { name: 'Closed guard', hold: 0 },
  rubber: { name: 'Rubber guard', hold: -0.4 },
  butterfly: { name: 'Butterfly guard', hold: 0 },
  open: { name: 'Open guard', hold: 0 },
  legs: { name: 'Leg entanglement', hold: 0 },
  half: { name: 'Half guard', hold: 0.6 },
  turtle: { name: 'Turtle', hold: 1.4 },
  side: { name: 'Side control', hold: 2.4 },
  north: { name: 'North-south', hold: 2.4 },
  knee: { name: 'Knee on belly', hold: 2.8 },
  mount: { name: 'Mount', hold: 3.6 },
  back: { name: 'Back control', hold: 3.8 },
};
export const GUARDS = new Set(['closed', 'rubber', 'butterfly', 'open', 'legs', 'half']);
export const PINS = new Set(['side', 'north', 'knee', 'mount', 'back']);

// First match wins. Each rule reads the tags and the title together.
const FAMILY_RULES = [
  ['back', /(^| )(back|crucifix|truck|lower_back_control|crab_ride|twister)( |$)(?!leg|step|pass|roll|from|north|w)|crucifi|seated back|back mount|back control|back w\/|back on|\brnc\b|crab ride|twister$/],
  ['knee', /knee_on_belly|knee on belly|\bkob\b/],
  ['mount', /(^| )(mount|three_quarter_mount|s_mount)( |$)|mounted (triangle|arm)|3\/4 mount|¾ mount/],
  ['north', /north_south|north\/south|north south/],
  ['legs', /\bashi( |$)|50_50|50\/50|heel_hook|knee_bar|toehold|honey hole|knee bar|calf crank|\bmatrix\b|false_reap|leg knot|knee knot/],
  ['half', /half_guard|quarter_guard|lockdown|deep_half|z_guard|knee_shield|dogfight|three_quarter_guard|half guard|¼|electric chair/],
  ['rubber', /rubber_guard|omoplata|monoplata|new york|chill dog|jiu-claw|mission control/],
  ['closed', /closed_guard|clamp guard/],
  ['butterfly', /butterfly/],
  ['turtle', /turtle|sprawl|all_fours|bottom_kneeling/],
  ['side', /side_control|side_ctrl|judo_side|twister_side|t_rex|kesa|side control|leg_drag|pass finish/],
  ['open', /x_guard|\bslx\b|de la riva|spider_guard|combat_base|footsies|open guard|full_guard|triangle|guard|supine|inverted/],
  ['shot', /single_leg|double_leg|ankle_pick|single-leg|double leg/],
  ['standing', /standing|clinch|collar_tie|staredown/],
];
const STANDING_HEAD = 1.15;

function ownFamily(n) {
  if (n.title === 'entering side control w/ kimura') return 'open'; // named after where it is going, not where it is
  const text = [...n.tags, n.title.toLowerCase()].join(' ');
  if (n.tags.includes('standing') && !n.tags.some(t => t.startsWith('bottom_')) && !/seated|supine|guard|half/.test(text)) return /single|double_leg|ankle_pick/.test(text) ? 'shot' : 'standing';
  const heads = [0, 1].map(p => at(n.frame, p, J.Head)[1]);
  if (Math.min(...heads) > STANDING_HEAD) return /single|double_leg|ankle_pick/.test(text) ? 'shot' : 'standing';
  if (!text.trim()) return null;
  if (/single_leg_takedown|double_leg_takedown/.test(text) && Math.max(...heads) > 0.8 && !/half|butterfly|x_guard|turtle/.test(text)) return 'shot';
  for (const [family, re] of FAMILY_RULES) if (re.test(text)) return family;
  return null;
}

/* ---------- submissions ---------- */

const HELD_BY = { 'Dead orchard': 1, 'Mir lock': 1, 'Shotgun armbar': 1, 'Von Flue choke': 0, 'Ninja choke': 0, 'Can opener': 0 }; // only ever done from below, or from on top
const SUBS = [
  ['Dead orchard', /dead.orchard/, 'handsOnArm', 'arm'],
  ['Mir lock', /mir.lock/, 'handsOnArm', 'arm'],
  ['Shotgun armbar', /shotgun.armbar/, 'handsOnArm', 'arm'],
  ['Von Flue choke', /von.flue/, 'armsOnNeck', 'choke'],
  ['Ninja choke', /ninja.choke/, 'armsOnNeck', 'choke'],
  ['Can opener', /can.opener/, 'armsOnNeck', 'neck'],
  ['Rear naked choke', /rear_naked_choke|\brnc\b/, 'armsOnNeck', 'choke'],
  ['Rear triangle', /rear triangle/, 'legsOnNeck', 'choke'],
  ['Gogoplata', /gogoplata/, 'legsOnNeck', 'choke'],
  ['Triangle', /(?<!body[_ ])triangle(?!.*(arm|threat|blocked|broken|out of))|locked triangle/, 'legsOnNeck', 'choke'],
  ['High-elbow guillotine', /high-elbow guillotine/, 'armsOnNeck', 'choke'],
  ['Guillotine', /guillotine/, 'armsOnNeck', 'choke'],
  ["D'Arce choke", /darce/, 'armsOnNeck', 'choke'],
  ['Anaconda choke', /gator roll/, 'armsOnNeck', 'choke'],
  ['Arm triangle', /arm_triangle|arm triangle/, 'armsOnNeck', 'choke'],
  ['North-south choke', /north\/south choke/, 'armsOnNeck', 'choke'],
  ['Peruvian necktie', /peruvian necktie/, 'armsOnNeck', 'choke'],
  ['Ezekiel choke', /ezekiel/, 'armsOnNeck', 'choke'],
  ['Buggy choke', /buggy/, 'armsOnNeck', 'choke'],
  ['Japanese necktie', /(?<!peruvian[_ ])necktie/, 'armsOnNeck', 'choke'],
  ['Neck crank', /neck_crank|neck crank/, 'armsOnNeck', 'neck'],
  ['Twister', /(^| )twister$/, 'armsOnNeck', 'neck'],
  ['Belly-down armbar', /belly-down armbar/, 'hipsOnElbow', 'arm'],
  ['Choi bar', /choi bar/, 'hipsOnElbow', 'arm'],
  ['Baratoplata', /baratoplata/, 'hipsOnElbow', 'arm'],
  ['Tarikoplata', /tarikoplata/, 'legsOnShoulder', 'arm'],
  ['Biceps slicer', /arm crush/, 'hipsOnElbow', 'arm'],
  ['Armbar', /armbar|spiderweb|spider web|arm bar|arm lock/, 'hipsOnElbow', 'arm'],
  ['Monoplata', /monoplata/, 'legsOnShoulder', 'arm'],
  ['Omoplata', /omoplata/, 'legsOnShoulder', 'arm'],
  ['Kimura', /kimura/, 'handsOnArm', 'arm'],
  ['Americana', /americana/, 'handsOnArm', 'arm'],
  ['Estima lock', /estima lock/, 'handsOnFoot', 'leg'],
  ['Aoki lock', /aoki lock/, 'handsOnFoot', 'leg'],
  ['Suloev stretch', /suloev stretch/, 'handsOnFoot', 'leg'],
  ['Banana split', /banana split/, 'legsOnLeg', 'leg'],
  ['Straight ankle lock', /ankle_lock/, 'handsOnFoot', 'leg'],
  ['Heel hook', /heel_hook|heel hook|honey hole/, 'handsOnFoot', 'leg'],
  ['Toe hold', /toehold|toe hold/, 'handsOnFoot', 'leg'],
  ['Kneebar', /knee_bar|knee bar/, 'hipsOnKnee', 'leg'],
  ['Calf crank', /calf crank/, 'legsOnLeg', 'leg'],
  ['Electric chair', /electric chair submission/, 'legsOnLeg', 'leg'],
];
const LOOSE = 0.52, TIGHT = 0.12; // metres: too far to finish / as tight as it gets

function submissions(n, votes) {
  const text = [...n.tags, n.title.toLowerCase()].join(' '), found = [];
  if (/escape|blocked|broken|broken out/.test(n.title.toLowerCase())) return found;
  for (const [name, re, reach, kind] of SUBS) {
    if (!re.test(text)) continue;
    const d = [REACH[reach](n.frame, 0), REACH[reach](n.frame, 1)];
    // The better placed player is the attacker; being on the other's back settles arm chokes.
    const b = reach === 'armsOnNeck' ? behind(n.frame, 0) - behind(n.frame, 1) : 0;
    let by = b > 0.3 ? 0 : b < -0.3 ? 1 : d[0] <= d[1] ? 0 : 1;
    // In a kimura both players' hands meet, so the position says more than the distance does.
    if (name === 'Kimura') by = PINS.has(n.family) ? 0 : /full guard/.test(text) ? 1 : by;
    if (name === 'Americana') by = 0;
    if (name in HELD_BY) by = HELD_BY[name];
    if (name === 'Buggy choke') by = 1; // the one choke here that comes from underneath a pin
    // Tangled legs are hard to judge by distance: trust whoever drives the moves leading here.
    if (kind === 'leg' && Math.abs(votes) >= 2) by = votes > 0 ? 0 : 1;
    const tight = Math.max(name in HELD_BY ? 0.6 : 0, Math.min(1, (LOOSE - d[by]) / (LOOSE - TIGHT)));
    if (tight > 0.12 && !found.some(s => s.by === by && s.kind === kind)) found.push({ name, kind, by, tight });
  }
  return found;
}

/* ---------- moves ---------- */

export const KIND = {
  takedown: { name: 'Takedown', attr: 't' },
  sweep: { name: 'Sweep', attr: 'g' },
  pass: { name: 'Guard pass', attr: 'p' },
  back: { name: 'Back take', attr: 'c' },
  attack: { name: 'Submission setup', attr: 's' },
  escape: { name: 'Escape', attr: 'g' },
  guard: { name: 'Guard work', attr: 'g' },
  control: { name: 'Control', attr: 'c' },
  standup: { name: 'Stand up', attr: 't' },
  grip: { name: 'Grips and position', attr: 'i' },
};
const SEATED = 0.36; // hips lower than this: sitting or lying
const VAGUE = /^(|\.\.\..{0,2}|\?|wip|todo.*|new|stub|progress|continue|completed?|complete pass|unidentified pass|drill|(un)?countered|reverse|not flipped|roll flipped)$/i;
const VERB = {
  takedown: 'Drive the takedown', sweep: 'Finish the sweep', pass: 'Work the pass', back: 'Climb to the back', attack: 'Threaten the finish',
  escape: 'Work free', guard: 'Adjust the guard', control: 'Settle the weight', standup: 'Get to the feet', grip: 'Improve position',
};
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function classify(e, title, mine, theirsBetter, from, to, dest, gain, roleFlip, sits) {
  const text = [...e.tags, title.toLowerCase()].join(' '), facing = sits ? 'open' : from; // in front of someone who already sits there is a guard to pass, nobody to take down
  if (dest.subs.some(s => s.by === mine) && !theirsBetter) return 'attack';
  if (to === 'back' && from !== 'back' && gain > 0.8) return 'back';
  if (/step out of the roll/.test(text)) return 'control'; // they went down by themselves
  if (/^escape\b/i.test(title)) return 'escape';
  if (upright(from) && !sits && (!upright(to) || /takedown|throw|trip|pick|gari|seoi|shoot|run the pipe/.test(text))) return gain >= -0.3 ? 'takedown' : 'guard';
  if (/sweep|reversal|hip bump/.test(text) || (roleFlip && gain > 0.3)) return 'sweep';
  if (/escape|to knees|recover|break grip|work free/.test(text) || (gain > 0.3 && theirsBetter)) return 'escape';
  if (/stand[_ ]?up|stands up/.test(text) || (upright(to) && !upright(from))) return 'standup';
  if (/pass|knee_slice|knee slice|leg_drag/.test(text) || (GUARDS.has(facing) && PINS.has(to) && gain > 0)) return 'pass';
  if (GUARDS.has(facing) && GUARDS.has(to) && mine === 1) return 'guard';
  return PINS.has(from) || PINS.has(to) || GUARDS.has(facing) ? 'control' : 'grip';
}

/** GrappleMap does not say who drives its guard pulls, so both players were offered them. It is the one who ends up underneath. */
function whoPulls(nodes, edges) {
  const pull = e => e.actor < 0 && /^(pull|jump) guard$/i.test(e.title), hips = (n, p) => at(n.frame, p, J.Core)[1];
  const solve = (e, deep = 0) => {
    const to = nodes[e.to]; if (GUARDS.has(to.family)) return 1 ^ e.toT.swap;
    const next = to.links.map(l => !l.reverse && edges[l.edge]).find(x => x && pull(x)); if (next && deep < 4) return solve(next, deep + 1) ^ next.fromT.swap ^ e.toT.swap;
    return (hips(to, 0) > hips(to, 1) ? 0 : 1) ^ e.toT.swap; // already in the air
  };
  for (const [e, who] of edges.filter(pull).map(e => [e, solve(e)])) e.actor = who;
}
/** A sprawl answers a shot, so it belongs to whoever ends up on top of it, not to the one shooting. */
function whoSprawls(nodes, edges) { for (const e of edges) if (/^sprawl/i.test(e.title) && nodes[e.from].family === 'shot' && nodes[e.to].family === 'turtle') e.actor = e.toT.swap; }
/** Some titles say it: "bottom goes for single". */
function whoIsNamed(nodes, edges) { for (const e of edges) { const m = /^(top|bottom)\s+(?!lock|half|gogo)/i.exec(e.title); if (e.actor < 0 && m) e.actor = /top/i.test(m[1]) ? 0 : 1; } }
const upright = f => f === 'standing' || f === 'shot';
/**
 * Everyday techniques GrappleMap lacks here (see basics.js). A few that open something new join the
 * moves on show, which the opponents use too; the rest go to node.extra, where search finds them.
 */
function addBasics(graph) {
  const { nodes } = graph, found = basics(graph); let count = 0;
  for (const n of nodes) for (const role of [0, 1]) {
    const own = n.moves[role], real = own.filter(m => !m.shift), to = new Set(real.map(m => m.to)), names = new Set(real.map(m => m.name.toLowerCase()));
    const list = found[n.id][role].filter(m => !to.has(m.to) && !names.has(m.name.toLowerCase())), fam = new Set(real.map(m => nodes[m.to].family + m.destRole)), show = [];
    const rank = m => (m.star ? -1 : 0) + (fam.has(nodes[m.to].family + m.destRole) ? 1 : 0) + m.near - 0.15 * Math.min(2, m.gain);
    for (const m of [...list].sort((a, b) => rank(a) - rank(b))) { const f = nodes[m.to].family + m.destRole; if (show.length >= (real.length < 3 ? 3 : 2)) break; if (!fam.has(f) && m.gain > -1) { fam.add(f); show.push(m); } }
    own.push(...show); n.extra[role].push(...list.filter(m => !show.includes(m))); count += list.length;
  }
  return count;
}

/** Everybody gets a choice where there is one: first the best moves that were kept back, then an adjustment into another
 *  kind of position, then the way they came (nobody undoes a throw, a sweep or a roll). */
function lonely({ nodes, edges }) {
  const mine = (n, r) => (r ? -1 : 1) * n.hold;
  for (const n of nodes) for (const role of [0, 1]) {
    const own = n.moves[role]; if (own.length > 1) continue; const kept = n.extra[role].sort((a, b) => b.gain - a.gain); while (kept.length && own.length < 2) own.push(kept.shift()); if (own.length > 1) continue;
    const near = LINKED.filter(l => l[0] === n.id).map(l => nodes[l[1]]).filter(t => adjusts(n.frame, applyTransform(glideEdge(n, t).toT, t.frame), role, role && PINS.has(n.family)) && !own.some(m => m.to === t.id) && t.subs.every(s => s.by !== role || n.subs.some(x => x.name === s.name))).sort((a, b) => mine(b, role) - mine(a, role)).slice(0, 2 - own.length);
    for (const t of near) { const edge = glideEdge(n, t); n.moves[role].push({ id: edge.id, links: [{ via: edge, reverse: false }], edge: edge.id, name: t.vague || t.family === n.family ? 'Adjust your angle' : `Slide to ${FAMILY[t.family].name.toLowerCase()}`, kind: role ? 'guard' : 'control', shift: true, undo: false, gain: mine(t, role) - mine(n, role), from: n.id, to: t.id, role, destRole: role, effort: 0.3, steps: 4 }); }
    if (own.length) continue;
    for (const l of n.links) {
      const e = edges[l.edge], t = nodes[l.reverse ? e.from : e.to], [a, b] = l.reverse ? [e.toT, e.fromT] : [e.fromT, e.toT], destRole = role ^ a.swap ^ b.swap; if (e.title === 'tap' || t === n || (l.reverse && !e.twoWay ? !takesBack(e, role ^ a.swap) : e.actor >= 0 ? (role ^ a.swap) !== e.actor : !drives(e, role ^ a.swap)) || t.subs.some(s => s.by !== destRole) || upright(n.family) !== upright(t.family) || (l.reverse && !e.twoWay && /throw|sweep|lever|roll|trip|takedown|finish/i.test(e.title))) continue;
      n.moves[role].push({ id: `${e.id}${l.reverse ? 'r' : ''}`, links: [l], edge: e.id, name: l.reverse ? `Undo: ${e.title.toLowerCase()}` : VAGUE.test(e.title) ? 'Adjust your angle' : cap(e.title), kind: role ? 'guard' : 'control', undo: l.reverse, gain: mine(t, destRole) - mine(n, role), from: n.id, to: t.id, role, destRole, effort: effort(e.frames, role ^ a.swap), steps: e.frames.length - 1 }); break;
    }
  }
  // A place with a single way in and nothing after it: whoever does more of the work can go back the way they came.
  for (const n of nodes) {
    if (n.moves[0].length || n.moves[1].length || n.subs.length) continue;
    const ways = n.links.map(l => { const e = edges[l.edge], t = nodes[l.reverse ? e.from : e.to], [a, b] = l.reverse ? [e.toT, e.fromT] : [e.fromT, e.toT], role = work(e.frames, a.swap).share >= 0.5 ? 0 : 1; return { l, e, t, role, destRole: role ^ a.swap ^ b.swap, side: role ^ a.swap }; }).filter(w => w.t !== n && w.e.title !== 'tap');
    for (const { l, e, t, role, destRole, side } of ways.slice(0, 1)) n.moves[role].push({ id: `${e.id}${l.reverse ? 'r' : ''}`, links: [l], edge: e.id, name: 'Step back and reset', kind: 'grip', undo: l.reverse, gain: mine(t, destRole) - mine(n, role), from: n.id, to: t.id, role, destRole, effort: effort(e.frames, side), steps: e.frames.length - 1 });
  }
}

/* ---------- putting it together ---------- */

/** Adds family, control, subs, value and per-role moves to every node. Mutates and returns `graph`. */
export function understand(graph) {
  const { nodes, edges } = graph;
  for (const n of nodes) n.family = ownFamily(n);
  // Positions GrappleMap leaves untagged take the family most of their neighbours have.
  for (let pass = 0; pass < 6; pass++) for (const n of nodes) {
    if (n.family) continue;
    const votes = {};
    for (const l of n.links) { const e = edges[l.edge], f = nodes[l.reverse ? e.from : e.to].family; if (f) votes[f] = (votes[f] || 0) + 1; }
    const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
    if (best) n.family = best[0];
  }

  whoPulls(nodes, edges); whoSprawls(nodes, edges); whoIsNamed(nodes, edges);
  // For each position, how many more entries player 0 drives than player 1 (escapes do not count).
  const votes = nodes.map(() => 0);
  for (const e of edges) if (e.actor >= 0 && !/escape|tap/i.test(e.title)) votes[e.to] += ((e.actor ^ e.toT.swap) ? -1 : 1) * (/^(knee ?bar|toe hold|heel hook)$/i.test(e.title) ? 2 : 1); // whoever goes for the leg lock has it

  const names = {};
  for (const n of nodes) {
    n.family = n.family || 'open';
    const upright = n.family === 'standing' || n.family === 'shot';
    n.vague = VAGUE.test(n.title);
    const count = names[n.family] = (names[n.family] || 0) + (n.vague ? 1 : 0);
    n.old = n.vague ? `${FAMILY[n.family].name} scramble ${count}` : cap(n.title);
    n.behind = behind(n.frame, 0) - behind(n.frame, 1);
    n.subs = submissions(n, votes[n.id]);
    // hold: static control for player 0 (negative = player 1 is winning the position)
    const h = FAMILY[n.family].hold;
    if (n.family === 'back') n.hold = Math.abs(n.behind) > 0.2 ? h * Math.sign(n.behind) : trails(n.frame, 1) ? h * -0.4 : h * (chest(n.frame, 0)[1] <= chest(n.frame, 1)[1] ? 0.7 : 0.4);
    else if (upright || n.family === 'turtle') n.hold = Math.abs(n.behind) > 0.4 ? 1.9 * Math.sign(n.behind) : h;
    else n.hold = h;
    for (const s of n.subs) n.hold += (s.by ? -1 : 1) * (0.5 + 1.2 * s.tight);
    n.hold = Math.max(-5, Math.min(5, n.hold));
    n.moves = [[], []]; n.extra = [[], []]; // extra: possible here, but only shown when asked for
  }

  namePositions(nodes, edges, f => FAMILY[f].name);

  for (const n of nodes) for (const l of n.links) {
    const e = edges[l.edge], dest = nodes[l.reverse ? e.from : e.to];
    if (dest === n || (e.own && l.reverse)) continue; // our own additions say how to get out
    // "tap" links a submission back to the opening staredown: the match uses it as an ending, not a move.
    if (e.title === 'tap') { if (!l.reverse) n.tap = l; continue; }
    const startT = l.reverse ? e.toT : e.fromT, endT = l.reverse ? e.fromT : e.toT;
    for (const role of [0, 1]) {
      const inEdge = role ^ startT.swap, destRole = inEdge ^ endT.swap;
      const undo = l.reverse && !e.twoWay;
      if (STRIKE.test(e.title) || STRIKE.test(dest.title) || (undo && !takesBack(e, inEdge))) continue;
      // Forward: whoever GrappleMap says drives it. Undoing a move belongs to the player it was done to.
      if (e.actor >= 0 && (undo ? inEdge === e.actor : inEdge !== e.actor)) continue;
      const mine = (node, r) => (r ? -1 : 1) * node.hold;
      const gain = mine(dest, destRole) - mine(n, role);
      if (e.actor < 0 && !undo && (gain < -0.5 || (gain < 0.8 && !drives(e, inEdge)))) continue; // unattributed moves belong to whoever they help (a throw moves the one who falls), or else to whoever does the work
      const kind = classify(e, e.title, destRole, mine(n, role) < -1, n.family, dest.family, dest, gain, role === 1 && destRole === 0, n.family === 'standing' && at(n.frame, 1 - role, J.Core)[1] < SEATED);
      const clean = cap(e.title.replace(/\s*\(wip\)/, '').replace(/\(un\)/, '').replace(/^(top|bottom) /i, ''));
      const name = undo ? (VAGUE.test(e.title) ? `Reset to ${FAMILY[dest.family].name.toLowerCase()}` : `Undo: ${clean.toLowerCase()}`) : VAGUE.test(e.title) ? VERB[kind] : clean;
      n.moves[role].push({
        id: `${e.id}${l.reverse ? 'r' : ''}`, links: [l], edge: e.id, name, kind, undo, gain,
        from: n.id, to: dest.id, role, destRole, effort: effort(e.frames, inEdge), steps: e.frames.length - 1,
      });
    }
  }
  graph.added = enrich(nodes, n => FAMILY[n.family].name);
  for (const n of nodes) for (const role of [0, 1]) {
    // Undo moves only fill in where GrappleMap gives a player little else to do.
    const all = n.moves[role], forward = all.filter(m => !m.undo);
    const undo = all.filter(m => m.undo).sort((a, b) => b.gain - a.gain), few = Math.max(0, 3 - forward.length);
    n.moves[role] = [...forward, ...undo.slice(0, few)]; const taken = new Set(n.moves[role].map(m => m.to));
    n.extra[role].push(...undo.slice(few).filter(m => !taken.has(m.to) && upright(n.family) === upright(nodes[m.to].family))); // nobody un-throws a throw
  }
  graph.added.basics = addBasics(graph); lonely(graph);
  for (const n of nodes) for (const role of [0, 1]) for (const l of [n.moves[role], n.extra[role]]) l.sort((a, b) => b.gain - a.gain);
  nameMoves(nodes, f => FAMILY[f].name);
  for (const n of nodes) wayOut(n, nodes);

  evaluate(nodes);
  return graph;
}

/** Where a clean defence leads: the mildest real way out for the one who is caught, so nobody sits in a choke for ten turns. */
function wayOut(n, nodes) {
  for (const s of n.subs) {
    const loose = n.moves[1 - s.by].filter(m => !nodes[m.to].subs.some(x => x.by !== m.destRole)), real = loose.filter(m => !m.shift), free = real.length ? real : loose; if (!free.length) continue;
    const out = free.filter(m => m.kind === 'escape'), rank = m => Math.abs(m.gain - 0.8);
    n.release = (out.length ? out : free).reduce((a, b) => (rank(b) < rank(a) ? b : a)); return;
  }
}

/**
 * Chess-style evaluation from player 0's side, in points. Each position is worth its own
 * control plus what both players can realistically reach from it.
 */
export function evaluate(nodes) {
  let v = nodes.map(n => n.hold);
  for (let k = 0; k < 24; k++) {
    v = nodes.map(n => {
      const side = role => {
        const opts = n.moves[role].map(m => (m.destRole === role ? 1 : -1) * v[m.to] * (role ? -1 : 1)).sort((a, b) => b - a).slice(0, 3);
        const stay = (role ? -1 : 1) * v[n.id];
        return Math.max(stay, opts.length ? opts.reduce((a, b) => a + b, 0) / opts.length : stay); // from `role`'s view
      };
      return 0.55 * n.hold + 0.45 * (side(0) - side(1)) / 2;
    });
  }
  nodes.forEach((n, i) => { n.value = v[i]; });
}
