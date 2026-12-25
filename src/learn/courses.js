// Courses: pick a position and learn everything that can be done from it, with or without the gi.
// A course gathers all versions of one position. Its lessons are the moves from there, each listed once,
// sorted into takedowns, sweeps, passes, submissions and so on, from both players' point of view.
//   lesson = { id, key, section, name, line, wear, page, show, items, first }   id, page, show: as on a library card
import { POSITIONS } from '../gi/positions.js';

/** What a lesson is about, in the order you study it. */
export const SECTIONS = {
  takedown: ['Takedowns', 'Take them to the mat.'], pass: ['Guard passes', 'Get past the legs.'], sweep: ['Sweeps', 'From below to on top.'], attack: ['Submissions', 'Finishes, and the way into them.'],
  back: ['Back takes', 'Get behind them.'], escape: ['Escapes', 'Get out, or get up.'], guard: ['Guard work', 'Close it, open it, change to another guard.'], control: ['Control', 'Keep them there and improve.'], grip: ['Grips and small steps', 'What links the bigger moves together.'],
};
/** How the two sides of a course are called: the one who holds the position, and the one who faces it. */
export const SIDES = { Standing: ['Attacking', 'Defending'], Guards: ['Playing it', 'Passing it'], Passing: ['Passing', 'Defending it'], 'Leg entanglements': ['From below', 'From above'], 'Pins and top': ['On top', 'Getting out'], 'Back and turtle': ['Attacking', 'Getting out'], 'Submission positions': ['Finishing', 'Getting out'] };
export const GROUPS = Object.keys(SIDES);

const c = (id, group, name, line, o) => ({ id, group, name, line, role: { Guards: 1, 'Leg entanglements': 1 }[group] ?? 0, ...o });
// both: the two players are equal here, so there is one list. topic: whose notes to read first. fam, n: the no-gi positions, by family
// and by name. at: the one on the picture. gi: the gi positions, the main one first.
export const COURSES = [
  c('neutral', 'Standing', 'Standing, before the grips', 'Both on your feet, nobody has a hold yet.', { both: true, topic: 'double', fam: 'standing', n: /^(symmetric|south-paw|staredown|level dropped|standing, )/, at: 'Symmetric staggered standing', gi: ['standing'] }),
  c('collartie', 'Standing', 'Collar tie', 'A hand behind the head steers the whole body.', { both: true, topic: 'snapdown', fam: 'standing', n: /collar(?!.*underhook)|thai clinch/, at: 'Standing collar-tie and wrist control' }),
  c('clinch', 'Standing', 'Underhooks and body lock', 'Chest to chest: whoever wins the inside wins the throw.', { both: true, topic: 'throws', fam: 'standing', n: /^(?!.*(behind|flanking)).*(underhook|under\b|whizzer|body lock|double unders|limp arm)/, at: 'Standing over and under against tricep and under' }),
  c('drag', 'Standing', 'Two-on-one and arm drag', 'Both hands on one arm, and a step to the side.', { both: true, topic: 'armdrag', fam: 'standing', n: /two-on-one|arm drag|russian|flanking|duck under|standing drag/, at: 'Two-on-one to chest (standing)' }),
  c('single', 'Standing', 'Single leg', 'You have one leg. Now finish it, or stop it.', { both: true, topic: 'single', fam: ['shot', 'standing'], n: /^(?!.*seated).*(single|limp)|^takedown attempt/, at: 'High single with head on chest' , gi: ['single'] }),
  c('double', 'Standing', 'Double leg', 'Both legs, head up, drive through.', { both: true, topic: 'double', fam: ['shot', 'standing'], n: /double leg/, at: 'High double leg' }),
  c('trips', 'Standing', 'Trips, throws and ankle picks', 'Take away the foot that carries the weight.', { both: true, topic: 'throws', fam: ['shot', 'standing'], n: /ankle pick|\btrip\b|fireman|jumping|flying|crotch|throw|imanari|pulling guard|air 300|crab ride/, at: 'Inside trip' }),
  c('headlock', 'Standing', 'Front headlock and sprawl', 'Their head is under your chest.', { topic: 'snapdown', n: /front headlock|snapp|sprawl|standing against d'arce|front chestlock|gator/, at: 'Standing front headlock' }),
  c('rear', 'Standing', 'Behind them, standing', 'On their back while both still stand.', { topic: 'back', fam: 'standing', n: /behind|back mount|rear naked|flanking body|body lock against kimura/, at: 'Standing behind with body lock', gi: ['standback'] }),

  c('closed', 'Guards', 'Closed guard', 'Legs locked round the waist.', { topic: 'closed', fam: ['closed', 'open'], n: /full guard|closed guard|clamp guard|irish|homie|rat guard|shoulder pin|hip bump|pendulum|posture broken|high guard|williams|mermaid|stacked/, at: 'Closed guard with overhook and collar tie', gi: ['closed', 'overhook', 'highguard'] }),
  c('rubber', 'Guards', 'Rubber guard', 'Your own leg, held high, breaks their posture.', { topic: 'rubber', fam: 'rubber', n: /^(?!.*(omoplata|monoplata|gogo))/, at: 'Mission control (rubber guard)' }),
  c('half', 'Guards', 'Half guard', 'One of their legs is still yours.', { topic: 'half', fam: 'half', n: /^(?!.*(z guard|knee shield|lockdown|deep half|octopus|necktie|electric|waiter))/, at: 'Half guard with underhook and wrist against combat base', gi: ['half', 'halfflat'] }),
  c('kneeshield', 'Guards', 'Knee shield', 'Half guard with a knee in the way.', { topic: 'zguard', fam: 'half', n: /z guard|knee shield|upright z|quarter z/, gi: ['kneeshield', 'zlapel'], at: 'Z guard (knee shield) with wrist and collar tie' }),
  c('lockdown', 'Guards', 'Lockdown', 'Their leg is tied up and stretched.', { topic: 'lockdown', n: /lockdown|electric|old school|jaws of life/, at: 'Lockdown with double unders', gi: ['lockdown'] }),
  c('deephalf', 'Guards', 'Deep half guard', 'Under their hips, hugging a leg.', { topic: 'deephalf', n: /deep half|homer|waiter/, at: 'Deep half leaning forward', gi: ['deephalf'] }),
  c('octopus', 'Guards', 'Octopus guard', 'Reach round the back and hold on.', { topic: 'octopus', n: /octopus/, gi: ['octopus'], at: 'Octopus half guard' }),
  c('butterfly', 'Guards', 'Butterfly guard', 'Sit up, hooks inside, lift.', { topic: 'butterfly', fam: 'butterfly', n: /./, at: 'Seated butterfly with over/under body lock', gi: ['butterfly'] }),
  c('open', 'Guards', 'Open and seated guard', 'Feet and hands keep them off you.', { topic: 'open', fam: 'open', n: /open guard|recovering|seated guard|sit.?up guard|shin on shin|spider|boston|arm drag|two-on-one|footsies|slid out|supine|between legs|fetal|tornado guard|stomp|combat base|quarter guard|cop landing|goes guard|jean jacques/, gi: ['collarsleeve', 'shins', 'situp'], at: 'Standing against supine with legs extended' }),
  c('spider', 'Guards', 'Spider guard', 'Both sleeves, feet on the arms.', { topic: 'open', gi: ['spider', 'spiderhip'] }),
  c('lasso', 'Guards', 'Lasso guard', 'Your leg wound round their arm.', { topic: 'open', gi: ['lasso'] }),
  c('dlr', 'Guards', 'De La Riva', 'A hook round the outside of the front leg.', { topic: 'dlr', n: /^(?!.*reverse de).*de la riva|crab ride|berimbolo/, at: 'Standing against De La Riva', gi: ['dlr', 'dlrcollar', 'deepdlr'] }),
  c('rdlr', 'Guards', 'Reverse De La Riva', 'The hook comes from the inside.', { topic: 'rdlr', n: /reverse de la riva|kiss of the dragon/, at: 'Standing against reverse De La Riva', gi: ['rdlr'] }),
  c('xguard', 'Guards', 'X-guard and single leg X', 'Under them, with their leg on your shoulder.', { topic: 'xguard', n: /x-guard|single leg x|standing x\b|\bmatrix\b/, at: 'X-guard without underhook', gi: ['xguard', 'slx'] }),
  c('kguard', 'Guards', 'K-guard', 'A shin across, and a road to the legs.', { topic: 'kguard', n: /k-guard|k-control|false reap/, at: 'K-guard', gi: ['kguard'] }),
  c('lapel', 'Guards', 'Lapel guards', 'Their own jacket ties them up.', { topic: 'dlr', gi: ['worm', 'dlrlapel', 'squid', 'zlapel'] }),

  c('onseated', 'Passing', 'Standing over a seated guard', 'They sit, you stand: control the feet first.', { topic: 'xpass', fam: ['standing', 'open'], n: /standing against|standing between legs|standing outside|standing inside/, at: 'Standing against seated' }),
  c('toreando', 'Passing', 'Toreando and X-pass', 'Move the legs one way, go the other.', { topic: 'xpass', from: 'xpass', gi: ['toreando'], at: 'Toreando pass' }),
  c('kneecut', 'Passing', 'Knee slice and headquarters', 'Your knee cuts across their thigh.', { topic: 'kneeslice', n: /knee slice|sliced|headquarters|\bslice/, at: 'Sliced guard against cross grip and wrist pin', gi: ['kneecut'] }),
  c('overunder', 'Passing', 'Over-under and double under', 'Get under the legs and stack.', { topic: 'overunder', from: 'overunder', n: /pass start|double under pass/, gi: ['overunder', 'doubleunder'], at: 'Double under pass' }),
  c('legdrag', 'Passing', 'Leg drag', 'Their leg across you, your hip behind it.', { topic: 'legdrag', n: /leg drag/, at: 'Leg drag with head and arm', gi: ['legdrag'] }),
  c('smash', 'Passing', 'Smash, knee pin and back step', 'Slow, heavy passing.', { topic: 'backstep', from: 'backstep', n: /smash|back step|knee.?pin|chest pass|tornado pass/, at: 'Smashed half above knees' }),

  c('ashi', 'Leg entanglements', 'Leg entanglements and 50/50', 'Your legs round one of theirs.', { topic: 'legs', fam: 'legs', n: /./, at: 'Ashi', gi: ['fifty'] }),

  c('side', 'Pins and top', 'Side control', 'Chest to chest, hips and head blocked.', { topic: 'side', face: 'escside', fam: 'side', n: /^(?!.*(crucifi|leg drag|twister))/, at: 'Side control with near open elbow and crossface', gi: ['side', 'papercutter', 'baseball', 'kimuratop'] }),
  c('mount', 'Pins and top', 'Mount', 'Sitting on them, knees high.', { topic: 'mount', face: 'escmount', fam: 'mount', n: /./, at: 'Mount', gi: ['mount', 'mountchoke', 'ezekiel'] }),
  c('kob', 'Pins and top', 'Knee on belly', 'One knee on them, light on your feet.', { topic: 'kob', face: 'escside', fam: 'knee', n: /./, at: 'Knee on belly center', gi: ['kob'] }),
  c('north', 'Pins and top', 'North-south', 'Chest on chest, heads opposite.', { topic: 'ns', face: 'escside', fam: 'north', n: /./, at: 'North-south', gi: ['northsouth'] }),
  c('ontop', 'Pins and top', 'On top after a sweep', 'You swept and kept your grips.', { topic: 'sweeps', gi: ['ontop'] }),

  c('back', 'Back and turtle', 'Back control', 'Behind them, chest to back.', { topic: 'back', face: 'escback', fam: 'back', n: /^(?!.*(truck|twister|crucifi|lower back|crab|turtle))/, at: 'Straight back with seatbelt', gi: ['back', 'bodytriangle', 'rnc', 'bow'] }),
  c('turtle', 'Back and turtle', 'Turtle', 'On hands and knees, elbows in.', { topic: 'turtle', face: 'escturtle', n: /turtle|all fours|jiu-claw|dogfight against|swim move/, at: 'Turtle behind', gi: ['turtle', 'clock'] }),
  c('truck', 'Back and turtle', 'Truck and twister side', 'One leg tied, sitting beside the hips.', { topic: 'truck', n: /truck|twister|lower back|crab ride/, at: 'Truck' }),
  c('crucifix', 'Back and turtle', 'Crucifix', 'Both their arms are caught.', { topic: 'crucifix', n: /crucifi/, at: 'Crucifix', gi: ['crucifix'] }),

  c('armbar', 'Submission positions', 'Armbar', 'Hips under the elbow. Break the grip, or slip out.', { topic: 'armbar', n: /armbar|spiderweb|pre-web|arm lock|choi bar|mir lock|shotgun|dead orchard|s-mount/, gi: ['armbar', 'topbar'], at: 'Spiderweb (armbar control) with arms locked and leg control' }),
  c('triangle', 'Submission positions', 'Triangle', 'One arm in, one arm out.', { topic: 'triangle', n: /^(?!.*(arm triangle|body triangle)).*triangle|gogoplata|top gogo/, at: 'Locked triangle', role: 1, gi: ['triangle'] }),
  c('kimura', 'Submission positions', 'Kimura and americana', 'A figure-four on the wrist.', { topic: 'kimura', n: /kimura|americana/, role: 1, at: 'Full guard kimura', gi: ['kimura', 'kimuratop'] }),
  c('omoplata', 'Submission positions', 'Omoplata and monoplata', 'Your legs turn the shoulder.', { topic: 'omoplata', n: /omoplata|monoplata/, at: 'Omoplata on side', role: 1, gi: ['omoplata'] }),
  c('headarm', 'Submission positions', 'Guillotine, D’Arce and other front chokes', 'Their head is in the wrong place.', { topic: 'guillotine', n: /guillotine|d'arce|anaconda|necktie|von flue|ninja|arm triangle|head and arm choke|gator/, at: 'Arm-in guillotine (half guard)', gi: ['loop', 'anaconda'] }),
  c('collarchoke', 'Submission positions', 'Collar chokes', 'The jacket does the choking.', { gi: ['crosschoke', 'mountchoke', 'bow', 'clock', 'loop', 'baseball', 'papercutter'], role: 1 }),
  c('leglocks', 'Submission positions', 'Kneebar, heel hook and foot locks', 'Slow and careful: tap early.', { topic: 'heelhook', n: /kneebar|toe hold|heel hook|ankle lock|calf|estima|aoki|banana|suloev|imanari/, role: 1, at: 'Kneebar', gi: ['kneebar', 'toehold'] }),
];

// Names that only say where a step goes, or that mean little on their own: listed with the small steps.
const SMALL = /^(move|settle|change|slide|back|adjust|advance|switch|go|escape|work free|climb|land|pass|sweep|take them down|trip them|throw them|drive them down|topple them|keep going|roll|turn the corner|settle back)( them)?,? (to|into|in) |^(change|adjust|shift) your|^change the grips|countered|thwart|intercept|\bdrill\b|100%|^posts|^base bottom|\bcounty\b|is faster|not blocked|^\w+$/i;
const SUB = /armbar|triangle(?!d)|kimura|omoplata|monoplata|guillotine|choke|americana|heel hook|toe hold|kneebar|ankle lock|necktie|d'arce|gogoplata|choi bar|mir lock|orchard|slicer|crank|gator roll|estima|aoki|banana split|suloev|^twister$|can opener/i, OUT = /^(escape|defend|free|peel|clear|block|pull the|stop|let go)\b|counter|escape/i;
// One word is enough when it is the name of a technique.
const NAMED = /^(armbar|triangle|kimura|omoplata|monoplata|guillotine|americana|kneebar|twister|gogoplata|spladle|sprawl|lockdown|crucifix|mount|s-mount|bridge|shrug|breakdown|seatbelt|frame|barzegar|anaconda|clamp|underhook|crossface|jailbreak|berimbolo|matrix|k-guard)$/i;
// What a coach shows first.
const CORE = /double leg$|single leg$|run the pipe|tree top|snap ?down|ankle pick|duck under|fireman|hip throw|osoto|outside trip|inside trip|pull closed guard|scissor|hip bump sweep|pendulum sweep$|butterfly sweep|old school|john wayne|tripod|overhead sweep|leg hook sweep|double ankle|homer|toreando|knee slice$|over-under pass|double under pass|leg drag$|x.pass|smash pass|back step$|(armbar|triangle|kimura|omoplata|guillotine|americana|rear naked choke|arm triangle|d'arce choke|heel hook|straight ankle lock|kneebar|toe hold|ezekiel choke|north-south choke)( from [a-z -]+)?$|take the back|to the back$|hooks in$|seatbelt|bridge and roll|hip escape to (closed|half) guard|knee in, back to half|turn to turtle|sit.?out|technical stand-up|recover guard|peterson|turn in to face|slide out to half|single leg x$|spider guard$|close the guard|knee shield|deep half guard$|berimbolo|baby bolo|x-guard$|chair sit back take$/i;
const ENDS = new Set(['takedown', 'pass', 'sweep', 'back']);
/** The section for a move, from its kind, its name and whether it ends in a finish. */
function sort(name, kind, wins, plain) {
  if (plain || (SMALL.test(name) && !NAMED.test(name))) return 'grip';
  if (SUB.test(name) && !OUT.test(name) && !/sweep|throw|takedown|pass\b/i.test(name)) return 'attack';
  if (kind === 'standup') return 'escape';
  if (/take the back|back take|to the back$|hooks in$/i.test(name) && !/butterfly/i.test(name) && kind !== 'escape') return 'back';
  if (kind === 'attack') return wins ? 'attack' : 'control';
  return wins && !ENDS.has(kind) && kind !== 'escape' && kind !== 'guard' ? 'attack' : kind;
}
/** Names that say the same thing share one lesson: "Hip bump sweep" and "Hip bump, to open guard". */
const stem = s => s.toLowerCase().replace(/, option \d+$/, '').replace(/, (to|into) .*$/, '').replace(/^go for the /, '').replace(/ \(.*\)$/, '').replace(/-/g, ' ').replace(/ (sweep )?start$| attempt$| from guard$/, '').replace(/^(hip bump|scissor|pendulum) sweep$/, '$1').trim();
const slug = s => s.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export class Courses {
  /** lib: the no-gi Library. arena: the gi graph for matches, whose moves know their kind. */
  constructor(lib, arena) {
    this.lib = lib; this.arena = arena; this.made = new Map(); this.kind = {}; const { nodes } = lib.graph, taken = new Set();
    for (const n of arena.nodes) for (const m of n.moves.flat()) if (!m.gi.other) this.kind[m.gi.id] = m.kind;
    this.at = COURSES.map(d => {
      const fams = d.fam && [d.fam].flat(), topic = lib.topics.find(t => t.id === d.from);
      const own = !d.n && !topic ? [] : nodes.filter(n => !n.vague && (topic?.positions.includes(n) || (d.n && (!fams || fams.includes(n.family)) && d.n.test(n.name.toLowerCase()))));
      for (const n of own) taken.add(n); return own;
    });
    // A position that no course asks for by name goes to the one of its family, so that no move is lost.
    const home = { standing: 'neutral', shot: 'single', closed: 'closed', rubber: 'rubber', butterfly: 'butterfly', open: 'open', legs: 'ashi', half: 'half', turtle: 'turtle', side: 'side', north: 'north', knee: 'kob', mount: 'mount', back: 'back' };
    for (const n of nodes) if (!taken.has(n)) this.at[COURSES.findIndex(d => d.id === home[n.family])].push(n);
  }
  get(id) { return COURSES.find(d => d.id === id); }
  /** The courses that exist with this wear. */
  list(wear) { return COURSES.filter((d, i) => (wear === 'gi' ? d.gi : this.at[i].length)); }
  has(id, wear) { return this.list(wear).some(d => d.id === id); }
  /** 'both' when the two players are equal, or 0 for the one who holds the position and 1 for the one who faces it. */
  sides(d, wear) { return d.both ? ['both'] : [0, 1].filter(s => this.lessons(d.id, wear, s).length); }
  /** The positions of a course: no-gi nodes, or keys of gi positions. */
  places(d, wear) { return wear === 'gi' ? d.gi : this.at[COURSES.indexOf(d)]; }
  /** What the picture shows. */
  cover(d, wear) { if (wear === 'gi') return { key: d.gi[0] }; const own = this.places(d, 'nogi'); return { node: own.find(n => n.name === d.at) || own[0], role: d.role }; }
  lessons(id, wear, side) { const k = [id, wear, side].join(); if (!this.made.has(k)) this.made.set(k, this.order(this[wear === 'gi' ? 'gi' : 'nogi'](this.get(id), side))); return this.made.get(k); }
  nogi(d, side) {
    const { lib } = this, by = new Map(), main = this.cover(d, 'nogi').node;
    for (const n of this.places(d, 'nogi')) for (const role of side === 'both' ? [0, 1] : [side ? 1 - d.role : d.role]) for (const x of lib.options(n, role)) { const k = stem(x.move.name); by.has(k) ? by.get(k).push(x) : by.set(k, [x]); }
    const good = x => (x.from === main ? 3 : 0) + (x.from.vague ? -4 : 0) + (x.move.basic ? 0 : 1) + (/, (to|into|option) |^go for/i.test(x.move.name) ? -3 : 0) + Math.min(6, x.move.steps || 0) / 4 + lib.worth(x.move) / 3;
    return [...by].map(([k, items]) => {
      items.sort((a, b) => good(b) - good(a)); const x = items[0], m = x.move, name = m.name.replace(/, option \d+$/, ''), wins = x.to.subs.some(s => s.by === m.destRole);
      const section = sort(name, m.kind, wins, (!x.named && !m.basic) || (m.kind === 'grip' && !SUB.test(name) && !CORE.test(name)));
      return { id: 'v:' + x.key, key: slug(k), section, name, line: `${x.from.name} → ${x.to.name}`, wear: 'nogi', page: { screen: 'learn', type: 'move', id: x.key }, show: { move: m }, items, first: 0, core: CORE.test(name), worth: lib.worth(m) / 2 + (CORE.test(name) ? 6 : 0) + (m.basic ? 1.2 : 0) + Math.min(items.length, 8) * 0.25 + (x.from === main ? 1 : 0) };
    });
  }
  gi(d, side) {
    const g = this.arena.gi, by = new Map();
    d.gi.forEach((k, i) => { const own = owner(k), who = side === 'both' ? null : side ? (own === 'G' ? 'T' : 'G') : own; for (const m of g.from(k)) if (!who || m.by === who) { const q = m.name.toLowerCase(); by.has(q) ? by.get(q).items.push(m) : by.set(q, { items: [m], i }); } });
    return [...by].map(([q, { items, i }]) => {
      const m = items[0], kind = this.kind[m.id] || 'control', core = CORE.test(m.name);
      return { id: 'm:' + m.id, key: slug(q), section: kind === 'standup' ? 'escape' : kind, name: m.name, line: `${POSITIONS[m.from].name} → ${POSITIONS[m.to].name}`, wear: 'gi', page: { screen: 'gi', type: 'move', id: m.id }, show: { film: m.id, end: kind === 'attack' }, items, first: 0, core, worth: 5 - i - m.id / 1000 + (core ? 0.5 : 0) };
    });
  }
  /** Section by section, the most useful first. `first` marks the few to begin with, on every side of every course. */
  order(list) {
    const keys = Object.keys(SECTIONS), n = {}; list.sort((a, b) => keys.indexOf(a.section) - keys.indexOf(b.section) || b.worth - a.worth);
    for (const l of list) if (!['grip', 'control'].includes(l.section) && (l.wear === 'gi' || l.core) && (n[l.section] = (n[l.section] || 0) + 1) <= 3) l.first = 1;
    if (!list.some(l => l.first)) for (const l of list.filter(l => l.section !== 'grip').sort((a, b) => (a.section === 'control') - (b.section === 'control')).slice(0, 3)) l.first = 1; return list;
  }
  /** The course a position belongs to: the closest fit. */
  of(place, wear) {
    if (wear === 'gi') return COURSES.find(d => d.gi?.[0] === place) || COURSES.find(d => d.gi?.includes(place));
    return COURSES.map((d, i) => [d, this.at[i]]).filter(([, l]) => l.includes(place)).sort((a, b) => a[1].length - b[1].length)[0]?.[0];
  }
}
/** Who holds a gi position: the one it is named after. */
export const owner = key => (POSITIONS[key].finish === 'T' || ['single', 'standback', 'turtle'].includes(key) || ['Passing', 'Pins'].includes(POSITIONS[key].group) ? 'T' : 'G');
