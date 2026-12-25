// The finishes of data/MatChess.txt, and the other names techniques can be searched by.
import { KIND } from '../src/data/semantics.js';
import { Career } from '../src/game/career.js';
import { understandMove } from '../src/game/language.js';
import { needs } from '../src/game/legal.js';
import { Match } from '../src/game/match.js';
import { OPPONENTS } from '../src/game/opponents.js';
import { pick } from '../src/learn/shelf.js';
import { motion } from './motion.js';

// position: [submission, who applies it, how many ways in]
const WANT = {
  'dead orchard': ['Dead orchard', 1, 3], 'mir lock': ['Mir lock', 1, 1], 'shotgun armbar': ['Shotgun armbar', 1, 2], 'von flue choke': ['Von Flue choke', 0, 2], 'ninja choke': ['Ninja choke', 0, 2], 'can opener': ['Can opener', 0, 1, 'nobody'], 'shoulder crunch': [null, 1, 2], mermaid: [null, 1, 1],
  'americana from side control': ['Americana', 0, 2], 'americana from mount': ['Americana', 0, 2], 'ezekiel choke from mount': ['Ezekiel choke', 0, 2], 'back control w/ body triangle': [null, 0, 1],
  'rear naked choke w/ body triangle': ['Rear naked choke', 0, 1], 'straight ankle lock': ['Straight ankle lock', 1, 1], 'peruvian necktie': ['Peruvian necktie', 0, 1], 'buggy choke': ['Buggy choke', 1, 1],
  'k-guard': [null, 1, 1], matrix: [null, 1, 2], 'kiss of the dragon': [null, 1, 1], 'gift wrap': [null, 0, 2], 'false reap': [null, 1, 3], 'backside 50/50': ['Heel hook', 1, 2, 'brown belt'],
  'high guard': [null, 1, 2], 'williams guard': [null, 1, 2], 'deep de la riva': [null, 1, 1], 'half butterfly': [null, 1, 2], 'low knee shield': [null, 1, 2], 'shin on shin': [null, 1, 2], 'reverse x-guard': [null, 1, 2],
  headquarters: [null, 0, 1], 'high-elbow guillotine': ['High-elbow guillotine', 1, 1], 'rear triangle': ['Rear triangle', 0, 2], tarikoplata: ['Tarikoplata', 0, 1], baratoplata: ['Baratoplata', 1, 2], gogoplata: ['Gogoplata', 1, 1], 'gogoplata from mount': ['Gogoplata', 0, 1],
  'belly-down armbar': ['Belly-down armbar', 1, 1], 'choi bar': ['Choi bar', 1, 1], 'estima lock': ['Estima lock', 0, 1, 'brown belt'], 'aoki lock': ['Aoki lock', 1, 1, 'brown belt'], 'banana split': ['Banana split', 0, 1], 'suloev stretch': ['Suloev stretch', 0, 1, 'brown belt'],
};
// what people type: what has to come first
const ASK = [
  ['dead orchard', /Dead orchard/], ['shotgun armbar', /Shotgun/], ['mir lock', /Mir lock/], ['von flue', /Von Flue/i], ['ninja choke', /Ninja choke/], ['shoulder crunch', /Shoulder crunch/], ['mermaid sweep', /Mermaid/], ['baby bolo', /Baby bolo/i], ['babybolo', /Baby bolo/i], ['float pass', /Float/], ['floating pass', /Float/], ['can opener', /Can opener/], ['tani otoshi', /Tani otoshi/], ['valley drop', /Tani otoshi/], ['o goshi', /Hip throw/i], ['peterson roll', /Peterson/], ['coyote guard', /Dogfight/i], ['kani basami', /scissor/i], ['cartwheel pass', /cartwheel/i],
  ['americana', /Americana/], ['keylock', /Americana/], ['ezekiel', /Ezekiel/], ['straight ankle lock', /ankle lock/], ['achilles lock', /ankle lock/], ['buggy choke', /Buggy/], ['peruvian necktie', /Peruvian/], ['japanese necktie', /D'Arce|Japanese/], ['body triangle', /Body triangle/i],
  ['saddle', /Honey hole|Heel hook/i], ['inside sankaku', /Honey hole/i], ['shin to shin', /shin on shin/i], ['mat return', /Broomstick|^Mat return/i], ['flower sweep', /Pendulum/i], ['knee cut', /Knee slice/i], ['double ankle sweep', /Double ankle pick/i], ['long step', /Back step/i], ['knee tap', /knee pick/i],
  ['kata gatame', /Arm triangle/i], ['juji gatame', /Armbar/i], ['sankaku', /Triangle/i], ['mata leao', /Rear naked/i], ['kesa gatame', /scarf/i], ['calf slicer', /Kneebar|calf crank/i], ['triangle', /^Triangle/], ['k guard', /K-guard/], ['matrix', /Matrix/], ['kiss of the dragon', /Kiss of the dragon/], ['gift wrap', /Gift wrap/], ['technical mount', /Gift wrap|onto side in mount/], ['kimura', /Kimura/], ['false reap', /False reap/], ['backside 50/50', /Backside/], ['harai goshi', /Harai/i], ['body drop', /Tai otoshi/i], ['tomoe nage', /Tomoe/i],
  ['hq', /Headquarters/], ['long step', /Long step/], ['hip switch', /Hip switch/], ['tozi pass', /Tozi/], ['body lock pass', /Body lock pass/], ['scissor sweep', /Scissor sweep/], ['john wayne', /John Wayne/], ['marcelotine', /High-elbow/], ['tarikoplata', /Tarikoplata/], ['baratoplata', /Baratoplata/], ['choi bar', /Choi bar/], ['gogoplata', /Gogoplata/],
  ['reverse de la riva', /^Reverse De La Riva guard/], ['rdlr', /^Reverse De La Riva guard/], ['reverse x guard', /^Reverse X-guard/], ['half butterfly', /^Half butterfly/], ['93 guard', /93 guard/], ['shin on shin', /^Shin on shin/], ['two on one guard', /^Seated two-on-one/], ['clamp guard', /Clamp guard/], ['high guard', /^High guard/], ['williams guard', /^Williams guard/], ['deep de la riva', /^Deep De La Riva/], ['waiter guard', /^Waiter/], ['balloon sweep', /Overhead sweep/], ['tripod sweep', /Tripod/], ['sickle sweep', /sickle/i], ['lumberjack sweep', /Double ankle sweep|When they stand/], ['old school sweep', /Half guard sweeps|Old school|Hold the far foot/], ['plan b', /Half guard sweeps|roll them over/i], ['kimura sweep', /Kimura sweep|Sweeps from a submission/], ['triangle sweep', /Triangle sweep|Sweeps from a submission/], ['omoplata sweep', /Omoplata sweep|Sweeps from a submission/], ['octopus', /Octopus/],
  ['rear triangle', /Rear triangle/], ['belly down armbar', /Belly-down/], ['bicep slicer', /Biceps slicer/], ['estima lock', /Estima/], ['aoki lock', /Aoki/], ['banana split', /Banana split/], ['suloev stretch', /Suloev/], ['anaconda', /D'Arce, anaconda|Gator roll/i],
];
export function finishChecks(g, lib, cards, check) {
  const own = g.nodes.filter(n => n.own), films = g.edges.filter(e => e.own), node = t => own.find(n => n.title === t), lone = { getItem: () => null, setItem() {} };
  check('our own finishes are loaded, after GrappleMap\'s positions', own.length === Object.keys(WANT).length && own.every(n => n.id >= g.nodes.length - own.length) && films.every(e => e.id >= g.edges.length - films.length), `${own.length} positions, ${films.length} movements`);
  const bad = films.map(e => [e, motion(e.frames)]).filter(([, q]) => q.through.length || q.depth > 125 || q.step > 45 || q.bone > 6).map(([e, q]) => `${e.title} ${q.depth} mm ${q.through[0] || ''}`); check('nothing goes through anything in them', !bad.length, bad.join(', '));
  const off = Object.entries(WANT).filter(([t, [sub, by, ways, high]]) => {
    const n = node(t); if (!n) return true; const s = n.subs[0], entries = g.edges.filter(e => e.own && e.to === n.id && !/^escape/.test(e.title)).length, out = n.moves[1 - by].filter(m => !m.undo);
    if (entries < ways || !out.length || n.subs.length > 1 || (sub ? s?.name !== sub || s.by !== by || s.tight < 0.55 : s)) return true;
    if (!sub) return false; const m = new Match({ graph: g, career: new Career(lone), opponent: OPPONENTS.kenji, start: n.id, side: by }), end = m.options('p').find(a => a.type === 'finish'); return !end || (needs(end, false) !== 0) !== !!high;
  }).map(x => x[0]); check('each has a way in, a way out and the right player finishing', !off.length, off.join(', '));
  const names = h => [h.topic[0]?.name, h.position[0]?.name, h.move[0]?.move.name].filter(Boolean), lost = ASK.filter(([q, re]) => !names(lib.search(q)).some(n => re.test(n))).map(([q]) => `${q}: ${names(lib.search(q)).join(' / ')}`); check('techniques are found under their other names', !lost.length, lost.join('; '));
  const shelf = [['keylock', /Americana/], ['saddle', /./], ['flower sweep', /Pendulum/], ['ezekiel', /Ezekiel/], ['buggy', /Buggy/], ['knee cut', /Knee (slice|cut)/i]].filter(([q, re]) => !re.test(pick(cards, { q })[0]?.name || '')).map(([q]) => `${q}: ${pick(cards, { q })[0]?.name}`); check('the library finds them too', !shelf.length, shelf.join('; '));
  const say = (from, side, q, re) => { const n = g.nodes.find(x => x.title.toLowerCase() === from), m = new Match({ graph: g, career: new Career(lone), opponent: OPPONENTS.kenji, start: n.id, side }), a = understandMove(q, m.options('p', true), KIND)[0]; return re.test(a?.name || '') ? '' : `${q}: ${a?.name}`; };
  const typed = [say('mount', 0, 'keylock', /Americana/), say('mount', 0, 'ezekiel', /Ezekiel/), say('ashi', 1, 'foot lock', /ankle lock/), say('side control w/ bottom underhook', 1, 'buggy choke', /Buggy/), say('standing behind w/ body lock, grip fighting', 0, 'mat return', /Broomstick|Mat return/i), say('straight back w/ seatbelt', 0, 'body triangle', /Body triangle/)].filter(Boolean); check('typed moves understand other names', !typed.length, typed.join('; '));
}
