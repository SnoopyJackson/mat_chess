// The library's catalogue: one card for every topic, gi position, gi move and concept, plus chosen
// no-gi positions and moves that have no topic of their own. Data only, no drawing.
//   card = { id, kind: 'position' | 'technique' | 'concept', group, name, line, wear: 'nogi' | 'gi' | 'both',
//            page: { screen: 'learn' | 'gi', ... } where it opens, show: what its picture shows }
import { also } from '../data/aliases.js';
import { near, words } from '../game/language.js';
import { POSITIONS } from '../gi/positions.js';
import { CONCEPTS } from './concepts.js';

export const KINDS = { position: 'Positions', technique: 'Techniques', concept: 'Concepts' };
const ORDER = {
  position: ['Standing', 'Guards', 'Leg entanglements', 'Top control', 'Back and turtle', 'Holding a submission'],
  technique: ['Takedowns', 'Guard pulls and guard work', 'Sweeps', 'Passing', 'Control', 'Back takes', 'Submissions', 'Escapes'],
  concept: [...new Set(CONCEPTS.map(c => c.group))],
};
const TAKES = new Set(['matrix', 'kissdragon']); // back takes, listed with the back in Learn
const STILL = new Set(['Guards', 'Top control', 'Back and turtle']), CAT = { matrix: 'Back takes', kissdragon: 'Back takes', pull: 'Guard pulls and guard work', legs: 'Leg entanglements', falsereap: 'Leg entanglements', backside: 'Leg entanglements', escturtle: 'Escapes' };
const GI_GROUP = { standing: 'Standing', standback: 'Standing', single: 'Standing', side: 'Top control', kob: 'Top control', mount: 'Top control', northsouth: 'Top control', ontop: 'Top control', toreando: 'Top control', kneecut: 'Top control', legdrag: 'Top control', back: 'Back and turtle', turtle: 'Back and turtle', crosschoke: 'Holding a submission', mountchoke: 'Holding a submission', triangle: 'Holding a submission', armbar: 'Holding a submission', topbar: 'Holding a submission', omoplata: 'Holding a submission', bow: 'Holding a submission', rnc: 'Holding a submission', clock: 'Holding a submission', loop: 'Holding a submission', baseball: 'Holding a submission', papercutter: 'Holding a submission', kimura: 'Holding a submission', kimuratop: 'Holding a submission', overunder: 'Top control', doubleunder: 'Top control', anaconda: 'Holding a submission', crucifix: 'Holding a submission', bodytriangle: 'Holding a submission', ezekiel: 'Holding a submission', kneebar: 'Holding a submission', toehold: 'Holding a submission' };
const GI_KIND = { takedown: 'Takedowns', guard: 'Guard pulls and guard work', sweep: 'Sweeps', pass: 'Passing', control: 'Control', back: 'Back takes', attack: 'Submissions', escape: 'Escapes', standup: 'Escapes' };

// id, group, name on the card, one line, GrappleMap position, your role in it (0 top, 1 bottom)
const HOLDS = [
  ['neutral', 'Standing', 'Neutral stance', 'Both standing, one foot forward, before anyone has a grip.', 'Symmetric staggered standing', 0],
  ['tie', 'Standing', 'Collar tie and wrist', 'One hand behind the neck, the other on a wrist.', 'Standing collar-tie and wrist control', 0],
  ['russian', 'Standing', 'Two-on-one (Russian tie)', 'Both your arms on one of theirs, held to your chest.', 'Two-on-one to chest (standing)', 0],
  ['overunder', 'Standing', 'Over-under clinch', 'One arm under, one arm over: the even clinch.', 'Standing over and under against tricep and under', 0],
  ['bodylock', 'Standing', 'Body lock', 'Hands joined around the waist, chest to chest.', 'Standing with body lock', 0],
  ['rearlock', 'Standing', 'Rear body lock', 'Behind them on your feet, arms around the waist.', 'Standing behind with body lock', 0],
  ['headlock', 'Standing', 'Front headlock', 'Their head under your chest, one arm caught beside it.', 'Standing front headlock', 0],
  ['dogfight', 'Guards', 'Dogfight', 'Half guard on your knees, with an underhook and their leg.', 'Dogfight without whizzer', 1],
  ['clamp', 'Guards', 'Clamp guard', 'High legs trapping a shoulder and an arm.', 'Clamp guard', 1],
  ['oldschool', 'Guards', 'Old school', 'Half guard with an underhook, holding their far foot.', 'Old school (half guard)', 1],
  ['quarter', 'Guards', 'Quarter guard', 'Only their foot is still caught: the last layer.', 'Quarter guard clinch', 1],
  ['shins', 'Guards', 'Shins on the biceps', 'The no-gi relative of spider guard: wrists held, shins on the arms.', 'Spider guard with shins against biceps', 1],
  ['tornado', 'Guards', 'Tornado guard', 'Inverted half guard, turned under their hips.', 'Tornado guard', 1],
  ['xhook', 'Guards', 'X-guard', 'Under their hips, your legs crossed around one of theirs.', 'X-guard without underhook', 1],
  ['ashi', 'Leg entanglements', 'Ashi garami', 'Your legs around one of theirs, their foot at your armpit.', 'Ashi', 1],
  ['outside', 'Leg entanglements', 'Outside ashi', 'Both your legs on the outside of the caught leg.', 'Outside ashi against combat base', 1],
  ['fifty', 'Leg entanglements', '50/50', 'Both have the same hold on each other’s leg.', '50/50 against combat base', 1],
  ['combat', 'Top control', 'Combat base', 'One knee up, one down: steady inside an open guard.', 'Combat base against butterfly', 0],
  ['hq', 'Top control', 'Headquarters', 'One of their legs caught between yours, and a pass open on each side.', 'Headquarters (open guard)', 0],
  ['scarf', 'Top control', 'Scarf hold', 'Sitting beside them with the head and near arm held.', 'Modified scarf hold', 0],
  ['twisterside', 'Top control', 'Twister side control', 'Side control facing their legs.', 'Twister side control', 0],
  ['reversekob', 'Top control', 'Reverse knee on belly', 'Knee on the belly, facing the legs.', 'Reverse knee on belly', 0],
  ['lowmount', 'Top control', 'Low mount', 'Hips low and heavy, feet controlling the legs.', 'Low mount', 0],
  ['highmount', 'Top control', 'High mount', 'Upright and closer to the armpits, ready to attack.', 'Postured up mount', 0],
  ['smount', 'Top control', 'S-mount', 'One knee by the head, the other shin under the arm.', 'Covered up S-mount', 0],
  ['threequarter', 'Top control', 'Three-quarter mount', 'Mounted, with one foot still caught.', 'Three-quarter mount', 0],
  ['mountedturtle', 'Back and turtle', 'Riding the turtle', 'On top of someone on all fours, with your hooks looking for a place.', 'Mounted turtle with seatbelt', 0],
  ['flatback', 'Back and turtle', 'Flattened back mount', 'They lie on their front with your weight on top.', 'Flattened back mount', 0],
  ['crab', 'Back and turtle', 'Crab ride', 'Behind and below them, shins behind their knees.', 'Crab ride with ankle control (standing)', 1],
  ['spiderweb', 'Holding a submission', 'Spiderweb', 'The armbar position, with the arm not yet straight.', 'Spiderweb (armbar control) with arms locked and leg control', 0],
  ['gangsta', 'Top control', 'Mount with the arm lifted', 'Leaning across in mount to lift an arm off the chest.', 'Gangsta lean (mount)', 0],
];
// id, group, name, one line, GrappleMap move, start of the name of the position it leaves from (or null: a position that shows the finish)
const DEEDS = [
  ['tani', 'Takedowns', 'Tani otoshi', 'Sit behind both feet with a leg stretched out, so they fall back over it.', 'Tani otoshi (valley drop)', 'Body lock from side'],
  ['throwby', 'Takedowns', 'Throw-by', 'Throw the underhook arm past you and step behind.', 'Throw-by to the back', 'Standing'],
  ['flyguillotine', 'Takedowns', 'Flying guillotine', 'Jump to guard with the neck already in your arms.', 'Jump guard: guillotine', 'Standing'],
  ['situpback', 'Back takes', 'Sit out to the back', 'From turtle, kick a leg through, turn and come up behind them.', 'Sit out, round to the back', 'Parallel turtle'],
  ['rolloctopus', 'Back takes', 'Rolling octopus', 'From octopus half guard, roll over your shoulder and come out on the back.', 'Roll through to the back', 'Octopus'],
  ['trucksweep', 'Sweeps', 'Truck sweep', 'Keep the leg hooked in the truck and roll them over you.', 'Roll them over: truck sweep', 'Truck'],
  ['saddleup', 'Sweeps', 'Saddle sweep', 'They defend the heel: sit up, hold the leg and come up on top.', 'Saddle sweep: come up on top', 'Honey hole'],
  ['fireman', 'Takedowns', 'Fireman’s carry', 'Drop under a held arm and lift them across your shoulders.', "Fireman's carry", 'Two-on-one to chest'],
  ['duck', 'Takedowns', 'Duck under', 'Lift the arm and pass your head beneath it to the back.', 'Duck under', 'Two-on-one to chest'],
  ['osoto', 'Takedowns', 'Osoto gari', 'Reap the leg they are standing on, from the outside.', 'Osoto gari (outside trip)', 'Standing with wrist control'],
  ['seoi', 'Takedowns', 'Drop seoi-nage', 'Turn in under the arm, drop, and pull them over your back.', 'Drop seoi-nage', 'Standing over and under'],
  ['harai', 'Takedowns', 'Harai goshi', 'Turn in like a hip throw and sweep both thighs away with a straight leg.', 'Harai goshi', 'Weak double unders'],
  ['taiotoshi', 'Takedowns', 'Tai otoshi', 'Stretch a leg low across their shins and pull them over it.', 'Tai otoshi', 'Weak double unders'],
  ['tomoe', 'Takedowns', 'Tomoe nage', 'Sit under them, foot on the belly, and throw them over your head.', 'Tomoe nage', 'Weak double unders'],
  ['sumi', 'Takedowns', 'Sumi gaeshi', 'Fall back with a hook inside the thigh and lift them over your shoulder.', 'Sumi gaeshi', 'Weak double unders'],
  ['seoistand', 'Takedowns', 'Standing seoi-nage', 'Turn in under the arm, stay on your feet, and throw them over your shoulder.', 'Standing seoi nage', 'Standing over and under'],
  ['locktrip', 'Takedowns', 'Body lock with an outside trip', 'Lock the waist, hook a leg from behind and fall on top.', 'Outside trip from the body lock', 'Standing with body lock'],
  ['kouchi', 'Takedowns', 'Kouchi gari', 'Reap the near heel from the inside as the weight lands on it.', 'Kouchi gari (small inside trip)', 'Standing over and under'],
  ['kosoto', 'Takedowns', 'Kosoto gari', 'Reap the near heel from the outside and push them back over it.', 'Kosoto gari (small outside trip)', 'Standing over and under'],
  ['deashi', 'Takedowns', 'De ashi barai', 'Sweep the foot with your sole just before it takes the weight.', 'De ashi barai (foot sweep)', 'Standing collar and tricep'],
  ['sasae', 'Takedowns', 'Sasae', 'Block a foot with your sole and turn them over it.', 'Sasae (blocked foot)', 'Weak double unders'],
  ['lowsingle', 'Takedowns', 'Low single', 'A shot at the ankle: hand on the heel, shoulder on the shin.', 'Low single', 'Symmetric staggered'],
  ['pipe', 'Takedowns', 'Run the pipe', 'Single leg finish: step back in a circle and press the thigh down.', 'Run the pipe', 'High single with head inside'],
  ['treetop', 'Takedowns', 'Tree top', 'Single leg finish: carry the foot up high and walk forward.', 'Tree top finish', 'High single with head on chest'],
  ['whizzeruchi', 'Takedowns', 'Uchi mata from the whizzer', 'They have the underhook, you have the overhook: turn in and lift the thigh.', 'Uchi mata from the whizzer', 'Standing with whizzer'],
  ['slideby', 'Takedowns', 'Slide by', 'Pull the elbow past you and step behind them.', 'Slide by', 'Standing collar and tricep'],
  ['matlift', 'Takedowns', 'Mat return with a lift', 'From behind: hips under, lift, turn and put them on their knees.', 'Mat return (lift)', 'Standing behind with body lock'],
  ['mattrip', 'Takedowns', 'Mat return with a trip', 'From behind: block a foot and sit them down over it.', 'Mat return (trip from behind)', 'Standing behind with body lock'],
  ['inside', 'Takedowns', 'Inside trip', 'From the clinch, hook a leg from the inside and drive.', 'Inside trip', 'Standing over and under'],
  ['footpick', 'Takedowns', 'Foot hook ankle pick', 'Hook one foot and pick up the ankle beside it.', 'Foot hook ankle pick', 'Standing collar-tie'],
  ['imanari', 'Takedowns', 'Imanari roll', 'Roll under them straight into a leg entanglement.', 'Imanari roll', 'Symmetric staggered'],
  ['sprawl', 'Takedowns', 'Sprawl', 'Legs back, hips down: the answer to a shot at your legs.', 'Sprawl, to sprawl', 'Low double leg'],
  ['berimbolo', 'Back takes', 'Berimbolo', 'Spin under them from the hook and come out behind.', 'Berimbolo', 'Berimbolo start'],
  ['dragback', 'Back takes', 'Arm drag to the back', 'Pull the arm across and climb behind the shoulder.', 'Arm drag to the back', 'Seated butterfly dragging arm'],
  ['twisterroll', 'Back takes', 'Twister roll', 'Roll over their hips from side control to reach the truck.', 'Twister roll', 'Twister side control with grapevine'],
  ['granbyback', 'Back takes', 'Granby roll to the back', 'Roll over your own shoulders and come up behind them.', 'Granby to back', 'K-control'],
  ['pendulum', 'Sweeps', 'Pendulum sweep', 'Swing a leg like a pendulum to tip them over a caught arm.', 'Pendulum sweep start', 'Distance closed guard'],
  ['waiter', 'Sweeps', 'Waiter sweep', 'From deep half, carry the leg on your shoulder and come up.', 'Sweep to your feet', 'Waiter guard'],
  ['dlrsweep', 'Sweeps', 'De La Riva sweep', 'Use the hook to turn their knee and sit them down.', 'De La Riva sweep', 'Standing against De La Riva'],
  ['xsweep', 'Sweeps', 'X-guard sweep', 'Stretch the legs apart and push until they have to sit.', 'Push sweep', 'X-guard push sweep start'],
  ['scissorsweep', 'Sweeps', 'Scissor sweep', 'One shin across the belly, the other leg low on the mat, and cut them over.', 'Scissor sweep', 'Distance closed guard'],
  ['johnwayne', 'Sweeps', 'John Wayne sweep', 'From half guard, hold the arm and turn both knees to roll them over.', 'John Wayne sweep', 'Close half guard'],
  ['godfather', 'Sweeps', 'Godfather sweep', 'A sweep from lockdown with the overhook.', 'Godfather sweep', 'Side half with lockdown'],
  ['overheadsweep', 'Sweeps', 'Overhead sweep', 'Feet on the hips, pull the arms and carry them over your head.', 'Overhead sweep', 'Standing against supine with legs'],
  ['butterflyover', 'Sweeps', 'Overhead sweep from butterfly', 'Lie back under them and lift with both hooks.', 'Overhead sweep', 'Butterflies engaged'],
  ['tripodsweep', 'Sweeps', 'Tripod sweep', 'Hold one heel, hook the other, push the hip.', 'Tripod sweep', 'Standing against supine with legs'],
  ['sicklesweep', 'Sweeps', 'Sickle sweep', 'Cut the far leg away along the mat while you push the hip.', 'Sickle sweep', 'Standing against supine with legs'],
  ['rdlrtripod', 'Sweeps', 'Tripod sweep from reverse De La Riva', 'The hook goes behind the far heel and the free foot pushes the hip.', 'Tripod sweep', 'Standing against reverse'],
  ['doubleankle', 'Sweeps', 'Double ankle sweep', 'They stand in your closed guard: take both ankles and push.', 'Double ankle sweep', 'Standing against closed guard'],
  ['oldschoolsweep', 'Sweeps', 'Old school sweep', 'Underhook, hold the far foot and drive over it.', 'Hold the far foot, drive over', 'Old school'],
  ['kneetap', 'Sweeps', 'Knee tap from the dogfight', 'Block the far knee and drive them over it.', 'Block the far knee and drive over', 'Dogfight without whizzer'],
  ['planb', 'Sweeps', 'Plan B', 'They push back into your underhook, so you roll them over you.', 'They push back: roll them over you', 'Dogfight without whizzer'],
  ['kimurasweep', 'Sweeps', 'Kimura sweep', 'Keep the lock, sit up and turn over the caught arm.', 'Kimura sweep', 'Full guard kimura'],
  ['trianglesweep', 'Sweeps', 'Triangle sweep', 'Roll with the triangle locked and land in mount.', 'Triangle sweep to mount', 'Locked triangle'],
  ['omosweep', 'Sweeps', 'Omoplata sweep', 'Drive the caught shoulder over until they roll, and hold side control.', 'Omoplata sweep', 'Omoplata on side'],
  ['shinsweep', 'Sweeps', 'Shin on shin sweep', 'Lift the leg with your shin, go under and stretch.', 'Lift and stretch: sweep', 'Shin on shin'],
  ['xstand', 'Sweeps', 'X-guard stand-up', 'Come up under the leg you carry on your shoulder.', 'Stand up with the leg', 'Wide standing X-guard'],
  ['toreando', 'Passing', 'Toreando pass', 'Hold the legs, throw them to one side and run around the other.', 'Toreando pass', 'Standing against supine butterfly'],
  ['x', 'Passing', 'X-pass', 'Pin the knee and hip, then swing your leg across and past.', 'X pass', 'Standing outside with knee'],
  ['tornadopass', 'Passing', 'Tornado pass', 'Go over the top of a lying butterfly guard and spin through.', 'Tornado pass', 'Distance supine butterfly'],
  ['crabpass', 'Passing', 'Knee pinch pass', 'Squeeze their knees together and step round.', 'Modified crab pass', 'Standing knee pinch'],
  ['foot', 'Passing', 'Foot-over-foot pass', 'Step over your own foot to free it from half guard.', 'Foot-over-foot pass finish', 'Foot-over-foot'],
  ['hqcut', 'Passing', 'Knee cut from headquarters', 'Slide the knee across the thigh as soon as the middle opens.', 'Knee cut', 'Headquarters'],
  ['longstep', 'Passing', 'Long step', 'Step your back leg far around behind you and land beside their hips.', 'Long step', 'Headquarters'],
  ['hipswitch', 'Passing', 'Hip switch', 'In half guard, turn your hips toward their legs to pull your foot free.', 'Hip switch', 'Half guard with crossface'],
  ['tozi', 'Passing', 'Tozi pass', 'Pin the knee to the mat, take the underhook and walk around it.', 'Tozi pass', 'Half guard with knee pin'],
  ['lockstand', 'Passing', 'Body lock pass from standing', 'Drop from your feet, lock your hands behind their back and flatten the hips.', 'Body lock pass', 'Standing against seated'],
  ['bodypass', 'Passing', 'Body lock pass', 'Hands locked behind their back, legs smashed to one side.', 'Pass to side', 'Leg smash pass with body lock'],
  ['bridge', 'Escapes', 'Bridge and roll (upa)', 'Trap an arm and a foot, bridge, and turn them over.', 'Bridge and roll', 'Mount with head and arm'],
  ['elbow', 'Escapes', 'Elbow escape', 'Move your hips out under mount and catch a leg for half guard.', 'Shrimp escape, to half guard', 'Three-quarter mount with bottom'],
  ['shrimp', 'Escapes', 'Shrimp escape', 'Frame, move your hips away, and bring a knee back in.', 'Shrimp escape', 'Side control elbow level'],
  ['ns', 'Escapes', 'North-south escape', 'Roll backward out from under north-south.', 'Escape with a backward roll', 'North-south'],
  ['standup', 'Escapes', 'Technical stand-up', 'Get up behind a hand and a foot, never losing sight of them.', 'Technical stand-up', 'Standing against reverse'],
  ['rollout', 'Escapes', 'Roll out of the double under', 'Go with the stack: roll over a shoulder to turtle.', 'Roll backward', 'Double under pass'],
  ['armin', 'Submissions', 'Arm-in guillotine', 'A guillotine with one of their arms inside the loop.', 'Arm-in guillotine', 'Dogfight'],
  ['anaconda', 'Submissions', 'Anaconda choke', 'From the front headlock, lock head and arm and roll them over into the choke.', 'Gator roll', 'Sprawl with head and arm'],
  ['highelbow', 'Submissions', 'High-elbow guillotine', 'The guillotine with your elbow lifted over their shoulder, also called the Marcelotine.', 'High-elbow guillotine', 'Butterfly guillotine'],
  ['reartri', 'Submissions', 'Rear triangle', 'From the back, your legs lock a triangle around the neck and one arm.', 'Rear triangle', 'Back with arm trapped'],
  ['bellybar', 'Submissions', 'Belly-down armbar', 'Go over the arm from the turtle and finish it lying on your front.', 'Belly-down armbar', 'Turtle behind'],
  ['tariko', 'Submissions', 'Tarikoplata', 'They clasp their hands in the armbar: fold your leg over the wrist and turn the shoulder.', 'Tarikoplata', 'Spiderweb'],
  ['barato', 'Submissions', 'Baratoplata', 'Lock the bent arm under your thigh and turn the shoulder with both hands.', 'Baratoplata', 'Bottom armbar'],
  ['choibar', 'Submissions', 'Choi bar', 'An armbar from the overhook: turn under the elbow and throw a leg over the head.', 'Choi bar', 'Close half guard'],
  ['gogo', 'Submissions', 'Gogoplata', 'Your shin across the throat, and the head pulled down onto it.', 'Gogoplata', 'Mission control'],
  ['gogomount', 'Submissions', 'Gogoplata from mount', 'The same shin choke, from on top.', 'Gogoplata', 'Top gogo'],
  ['slicer', 'Submissions', 'Biceps slicer', 'Your shin in the fold of the elbow, and the arm closed over it.', 'Biceps slicer (open guard)', null, 0],
  ['estima', 'Submissions', 'Estima lock', 'The foot sideways against your belly, both hands around it, turned inward.', 'Estima lock', 'Combat base against freshly'],
  ['aoki', 'Submissions', 'Aoki lock', 'From the ankle lock, catch under the heel and turn the foot outward.', 'Aoki lock', 'Straight ankle lock'],
  ['banana', 'Submissions', 'Banana split', 'From the truck, take the second leg and pull the thighs apart.', 'Banana split', 'Truck'],
  ['suloev', 'Submissions', 'Suloev stretch', 'From the back, pull a straight leg up to your shoulder.', 'Suloev stretch', 'Straight back with seatbelt'],
  ['mountedtri', 'Submissions', 'Mounted triangle', 'Lock the triangle from on top.', 'Slow triangle', 'Gangsta lean'],
  ['mountamericana', 'Submissions', 'Americana from mount', 'The same figure-four as from side control, leaning over to one side.', 'Americana from mount', null, 0],
  ['trianglernc', 'Submissions', 'Rear naked choke with body triangle', 'Legs locked round the waist, so both arms are free for the neck.', 'Rear naked choke with body triangle', null, 0],
  ['toehold', 'Submissions', 'Toe hold', 'A figure-four on the foot that twists the ankle.', 'Toe hold', null, 0],
  ['calf', 'Submissions', 'Calf crank', 'Your shin behind their knee, their foot pulled in.', 'Calf crank from truck', null, 0],
  ['electric', 'Submissions', 'Electric chair', 'From lockdown, underhook the far leg and stretch them apart.', 'Electric chair submission (half guard)', null, 1],
  ['nskimura', 'Submissions', 'North-south kimura', 'The kimura with your hips above their head.', 'North-south kimura', null, 0],
  ['japanese', 'Submissions', 'Japanese necktie', 'A choke from the front with a leg caught in half guard.', 'Japanese necktie (half guard)', null, 0],
];

const first = s => s.split(/(?<=[.:]) /)[0].replace(/:$/, '.');
/** learn: the Library of topics and moves. arena: the gi graph, whose moves already know their kind. */
export function shelf(learn, arena, example) {
  const { graph } = learn, cards = [], node = name => graph.nodes.find(n => n.name === name), add = c => cards.push(c);
  for (const t of learn.topics) { const kind = STILL.has(t.cat) && !TAKES.has(t.id) ? 'position' : 'technique', ex = example(t); add({ id: 't:' + t.id, kind, group: CAT[t.id] || t.cat, name: t.name, line: first(t.idea), wear: 'nogi', page: { screen: 'learn', type: 'topic', id: t.id }, show: ex.item ? { move: ex.item.move } : { node: ex.node, role: t.role ?? (ex.node.hold < 0 ? 1 : 0) }, more: `${t.alias || ''} ${t.cat} ${t.idea}` }); }
  for (const [id, group, name, line, at, role] of HOLDS) { const n = node(at); if (n) add({ id: 'x:' + id, kind: 'position', group, name, line, wear: 'nogi', page: { screen: 'learn', type: 'position', id: n.id, role }, show: { node: n, role }, more: at }); }
  for (const [id, group, name, line, what, from, role] of DEEDS) {
    if (!from) { const n = node(what); if (n) add({ id: 'x:' + id, kind: 'technique', group, name, line, wear: 'nogi', page: { screen: 'learn', type: 'position', id: n.id, role }, show: { node: n, role }, more: what }); continue; }
    const fits = m => m.move.name === what && m.from.name.startsWith(from), x = learn.moves.find(fits) || [...learn.byId.values()].find(fits); if (x) add({ id: 'x:' + id, kind: 'technique', group, name, line, wear: 'nogi', page: { screen: 'learn', type: 'move', id: x.key }, show: { move: x.move }, more: `${what} ${x.from.name} ${x.to.name}` });
  }
  for (const key of Object.keys(POSITIONS)) { const p = POSITIONS[key], [name, rest] = p.name.split(': '); add({ id: 'g:' + key, kind: 'position', group: GI_GROUP[key] || 'Guards', name, line: rest ? rest[0].toUpperCase() + rest.slice(1) + '.' : p.finish ? 'A finish. Every grip is named.' : 'Every grip is named and explained.', wear: 'gi', page: { screen: 'gi', type: 'position', key }, show: { key }, more: `${p.name} ${p.group}` }); }
  for (const n of arena.nodes) for (const m of n.moves.flat()) if (!m.gi.other) { const g = arena.gi.moves[m.gi.id]; add({ id: 'm:' + g.id, kind: 'technique', group: GI_KIND[m.kind], name: g.name, line: `${POSITIONS[g.from].name} → ${POSITIONS[g.to].name}`, wear: 'gi', page: { screen: 'gi', type: 'move', id: g.id }, show: { film: g.id, end: m.kind === 'attack' }, more: g.steps.join(' ') }); }
  for (const c of CONCEPTS) { const n = node(c.show[0]); if (n) add({ id: 'c:' + c.id, kind: 'concept', group: c.group, name: c.name, line: c.line, wear: 'both', page: { screen: 'learn', type: 'concept', id: c.id }, show: { node: n, role: c.show[1] }, more: c.what }); }
  const kinds = Object.keys(KINDS), rank = c => kinds.indexOf(c.kind) * 100 + ORDER[c.kind].indexOf(c.group), wear = { nogi: 0, both: 0, gi: 1 };
  cards.forEach((c, i) => { c.at = i; c.names = words(c.name); c.also = words(also(c.name + ' ' + (c.id.startsWith('x:') ? c.more : ''))); c.others = words(`${c.line} ${c.group} ${KINDS[c.kind]} ${c.more} ${c.wear === 'gi' ? 'gi kimono' : ''}`); });
  return cards.sort((a, b) => rank(a) - rank(b) || wear[a.wear] - wear[b.wear] || a.at - b.at);
}
/** What fits the filters, best match first when something is typed. */
export function pick(cards, { q = '', kind = 'all', wear = 'all', group = '' } = {}) {
  let list = cards.filter(c => (kind === 'all' || c.kind === kind) && (wear === 'all' || c.wear === wear || c.wear === 'both') && (!group || c.group === group));
  const want = [...new Set(words(q))]; if (!want.length) return list;
  const best = (w, all) => all.reduce((m, y) => Math.max(m, near(w, y)), 0);
  return list.map(c => { let s = 0; for (const w of want) { const v = Math.max(best(w, c.names), best(w, c.also) * 0.8, (c.others.some(y => y === w || (w.length > 2 && y.startsWith(w))) ? 0.4 : 0)); if (!v) return null; s += v; } return [c, s - c.names.length * 0.02]; }).filter(Boolean).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
