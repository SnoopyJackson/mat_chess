// The ideas behind the techniques, for the library. Written for this app; no coach has checked them.
//   show: [position that illustrates it, your role there (0 top, 1 bottom)].
//   ask: a question, then the answers [text, why]. The first answer is the right one; the page mixes them.
//   see: cards to read next, by library id (see shelf.js).
const c = (id, group, name, line, o) => ({ id, group, name, line, ...o });

export const CONCEPTS = [
  /* ---------- foundations ---------- */
  c('posture', 'Foundations', 'Posture', 'A straight back is your first defence and your first weapon.', {
    what: 'Posture is head over hips, with the spine long. Inside a guard it keeps your neck and arms out of reach. Broken posture is what most attacks from the bottom need first.',
    points: ['Look forward, not at the mat: the back follows the head', 'Hands on their hips or torso, never flat on the mat', 'Win posture back before you try to open or pass anything'],
    mistakes: ['Pulling back with the neck while the hips stay behind', 'Trying to pass while your head is being held down'],
    show: ['Posture broken full guard', 0], ask: ['Your head is pulled down in closed guard. What comes first?', ['Get your back straight again', 'With posture back, chokes and armlocks lose most of their force.'], ['Force their knees open', 'You have no strength bent over, and your arms are there to be taken.'], ['Reach under one leg', 'One arm in and one arm out is the start of a triangle.']],
    see: ['t:closed', 't:guillotine', 'c:base'] }),
  c('base', 'Foundations', 'Base', 'Staying up is about where your supports are, not how hard you push.', {
    what: 'You are stable while your weight falls between your hands, knees and feet. Widen those supports, or lower your hips, and you are harder to tip. Every sweep takes one support away and pushes toward the gap.',
    points: ['Knees wide and hips low when they try to tip you', 'Post a hand or foot on the side you are falling to, then take it back at once', 'When you sweep, trap the support first and push second'],
    mistakes: ['Leaning on one arm for a long time: it will be attacked', 'Knees close together on top'],
    show: ['Combat base against butterfly', 0], ask: ['You want to sweep them to your left. What makes it work?', ['Hold the arm and leg on that side', 'With no support there, a small push is enough.'], ['Push as hard as you can', 'They put a hand out and stay up.'], ['Lift them straight up', 'You carry all their weight and nothing tips.']],
    see: ['t:sweeps', 't:mount', 'c:balance'] }),
  c('frames', 'Foundations', 'Frames', 'Let bone carry their weight, so your muscles do not have to.', {
    what: 'A frame is a forearm or shin set between the two of you. It does not push them off. It holds the space open while your hips move away.',
    points: ['Elbow close to your own ribs, forearm across their neck or hip', 'Set the frame first, then move your hips', 'Replace arms with knees and feet as soon as there is room'],
    mistakes: ['Straight arms: they tire, and they can be locked', 'Framing and then lying still'],
    show: ['Side control with head and arm against hip block and neck frame', 1], ask: ['Your frame holds under side control. What next?', ['Move your hips away', 'The frame only buys room. Your hips have to use it.'], ['Bench press them', 'Your arms straighten and become an armbar.'], ['Rest there', 'They clear the frame and settle again.']],
    see: ['t:escside', 't:zguard', 'x:shrimp'] }),
  c('connection', 'Foundations', 'Connection and pressure', 'Pressure is your weight pointed at one place, with no gaps to move in.', {
    what: 'Weight resting on your own knees does nothing. Take your knees off the mat, put your chest where they want to turn, and close the gaps at the hip and the shoulder. They then have to carry you to move at all.',
    points: ['On your toes, chest heavy, hips low', 'Close the space beside the hip and under the far shoulder', 'Turn their head away: the body cannot follow the other way'],
    mistakes: ['Lying flat with your weight on the mat', 'Squeezing with the arms until they are tired'],
    show: ['Side control with head and arm', 0], ask: ['You are on top in side control but feel light. Best change?', ['Lift your knees and drop your chest onto them', 'The weight that was on your knees is now on them.'], ['Squeeze harder with your arms', 'You tire and they still have room at the hips.'], ['Sit back on your heels', 'That gives them all the space they need.']],
    see: ['t:side', 't:kob', 't:backstep'] }),
  c('angles', 'Foundations', 'Angles', 'Straight in front of someone you meet all their strength. Beside them you do not.', {
    what: 'Most finishes and takedowns work from the side. Turning your hips in the guard, stepping to the outside on your feet, or going around the legs are the same idea.',
    points: ['Foot on the hip, then turn until you see their ear', 'On your feet, step outside their lead foot', 'If a finish stalls, change the angle before adding force'],
    mistakes: ['Attacking from flat on your back', 'Driving straight into a sprawl'],
    show: ['Angled out full guard', 1], ask: ['Your triangle is locked but they feel comfortable. What do you change?', ['Turn your hips to the side', 'From the side, your leg closes on the neck and not on the shoulder.'], ['Squeeze your knees as hard as you can', 'Square on, most of that goes into the shoulder.'], ['Let go and start again', 'The hard part was done already.']],
    see: ['t:triangle', 't:armbar', 't:single'] }),
  c('balance', 'Foundations', 'Breaking balance', 'Make them step or post, then attack what they gave you.', {
    what: 'Judo calls it kuzushi. Someone settled on both feet can fight anything. Someone catching a fall can only do that. Pull, push or lift first, and use the moment while they recover.',
    points: ['Pull and push in turn: they answer one and fall to the other', 'Attack during the step, not after it', 'From the guard, load their weight onto your legs before you turn them'],
    mistakes: ['Shooting or throwing at someone standing still and ready', 'Waiting to admire the pull'],
    show: ['Standing with collar tie and underhook', 0], ask: ['They push hard into your collar tie. What do you do with it?', ['Pull the way they push and snap them down', 'Their own force carries the head past the feet.'], ['Push back harder', 'Now it is only a strength contest.'], ['Stand tall and wait', 'You give the initiative away.']],
    see: ['t:snapdown', 't:butterflysweep', 'x:seoi'] }),
  /* ---------- strategy ---------- */
  c('order', 'Strategy', 'Position before submission', 'First a place you can hold, then the finish.', {
    what: 'Control ranks places by how much you can do and how little they can. Back control and mount are at the top, then knee on belly and side control, then the guards, and being under those pins is at the bottom. Attack from a place you will still own if the attack fails.',
    points: ['Settle for a breath after each step forward', 'From the bottom, climb one step at a time', 'If a submission costs you the top position, be sure of it'],
    mistakes: ['Diving for an armlock the moment you pass', 'Trying to go from under mount to a submission in one move'],
    show: ['Straight back with seatbelt', 0], ask: ['You have just passed to side control. What now?', ['Take away their frames and settle', 'With no frames left, every next step is safer.'], ['Jump on an armbar at once', 'If it slips you are on the bottom.'], ['Stand up and start again', 'You give back the place you worked for.']],
    see: ['t:back', 't:mount', 'c:points'] }),
  c('grips', 'Strategy', 'Hand fighting', 'Whoever wins the hands chooses what happens next.', {
    what: 'Every technique starts with a hold. Break theirs, take yours, and move at once. A grip you only hold on to is a rest for them.',
    points: ['Never let two of their grips sit on you', 'Get to the inside of their arms', 'Two hands on one arm beats strength'],
    mistakes: ['Gripping hard and standing still', 'Reaching with a straight arm'],
    show: ['Two-on-one to chest (standing)', 0], ask: ['They take a strong hold on your wrist. First thing to do?', ['Free the hand before anything else', 'An attack made while held usually becomes theirs.'], ['Ignore it and shoot', 'They already have an arm to stop you with.'], ['Grip the same wrist back and wait', 'Nothing changes and they keep the lead.']],
    see: ['x:russian', 't:armdrag', 'g:standing'] }),
  c('inside', 'Strategy', 'Inside position', 'Arms inside their arms, legs inside their legs.', {
    what: 'The player on the inside can reach the body. The one outside can only hold the shell. It is why people pummel for underhooks, and why a foot inside the thigh is worth more than one outside.',
    points: ['Elbows in, hands climbing from below', 'In open guard, keep your knees between you', 'If you lose the inside, get it back before you attack'],
    mistakes: ['Hugging over the top of both arms', 'Letting both your feet be pushed to one side'],
    show: ['Standing over and under against tricep and under', 0], ask: ['In the clinch they hold two underhooks. What is your priority?', ['Swim a hand back inside', 'One underhook makes it an even fight.'], ['Squeeze over their arms', 'They lift you and walk to your back.'], ['Lean on them', 'Your weight is now theirs to throw.']],
    see: ['t:half', 't:butterfly', 'c:grips'] }),
  c('underhook', 'Strategy', 'Underhook against crossface', 'Half guard is decided by one arm.', {
    what: 'The player underneath wants an arm under the armpit to come up. The one on top wants the head turned away and that arm smothered. Whoever gets theirs first usually sweeps or passes.',
    points: ['Bottom: stay on your side and block the biceps of the crossface arm', 'Top: win the head first, then the arm', 'If you lose the underhook, frame at once'],
    mistakes: ['Bottom: reaching so deep that the neck is open to a D\'Arce', 'Top: passing the knee before the head is controlled'],
    show: ['Half guard with underhook and wrist against combat base', 1], ask: ['Bottom half guard: they have the crossface and you are flat. First job?', ['Get a frame in and return to your side', 'From your side, the underhook becomes possible again.'], ['Reach around for the underhook', 'Flat, your arm only opens your neck.'], ['Hold the leg tight', 'It slows them a little. The pass still comes.']],
    see: ['t:half', 't:comeup', 't:darce'] }),
  c('chains', 'Strategy', 'Linking attacks', 'The defence to your first attack opens the second.', {
    what: 'Good defence closes one door by opening another. Learn attacks in pairs, so the usual answer to the first is the start of the second.',
    points: ['Hip bump, then kimura if they post, then guillotine if they drive back', 'Armbar and triangle: pulling the arm out of one leads into the other', 'Single leg and double leg from the same step'],
    mistakes: ['Holding on to an attack that has already failed', 'Learning twenty attacks that do not connect'],
    show: ['Hip bump sweep with hand post', 1], ask: ['They post a hand to stop your hip bump. What do they give you?', ['The posted arm, for a kimura', 'Their weight is on it, so it cannot leave.'], ['Nothing, so lie back down', 'You waste the best moment of the exchange.'], ['Their back', 'They still face you.']],
    see: ['t:hipbump', 't:kimura', 't:triangle'] }),
  c('passing', 'Strategy', 'Passing in layers', 'Feet, knees, hips, shoulders: clear them in that order.', {
    what: 'A guard is a set of barriers. Get past the feet, then the knees, then pin the hips and finally the shoulders. Skip one and it comes back between you.',
    points: ['Control the feet or knees before you step forward', 'Pin the hips the moment the knees are cleared', 'You have only passed when their shoulders are flat'],
    mistakes: ['Rushing chest to chest with a knee still in the way', 'Stopping at the hips to rest'],
    show: ['Combat base leg drag with bicep control', 0], ask: ['You cleared both legs, but they are turning back to you. What is missing?', ['The hips and shoulders are not pinned', 'Until then they can bring a knee back in.'], ['A submission', 'There is nothing yet to attack from.'], ['More speed', 'You were already past the legs. Weight is what holds them.']],
    see: ['t:kneeslice', 't:legdrag', 't:xpass'] }),
  c('retention', 'Strategy', 'Keeping your guard', 'Face them, and keep your knees between you.', {
    what: 'Someone who passes has to get beside your hips. As long as you turn your hips to face them, there is nothing to get around. Move early, while your feet still touch them.',
    points: ['Turn with them, like the needle of a compass', 'Knees toward your chest, elbows to your knees', 'If one layer goes, put the next one in: foot, shin, knee, elbow'],
    mistakes: ['Holding with the hands and leaving the hips still', 'Waiting until their chest is on you'],
    show: ['Recovering guard', 1], ask: ['They run around your legs to the right. What do you do?', ['Turn your hips to face them again', 'Facing you, they have passed nothing.'], ['Grab an ankle and hold', 'They free it and your hips have not moved.'], ['Turn away onto your knees', 'It stops the pass and offers your back.']],
    see: ['t:open', 'x:toreando', 't:escside'] }),
  c('early', 'Strategy', 'Escape early', 'The best moment is before they have settled.', {
    what: 'Every pin is loose while it is being built. The same movement that is easy in that second is hard five seconds later. Protect your neck and arms first, then move while they adjust.',
    points: ['Neck and elbows safe before anything else', 'Move when they move: they are lighter then', 'Join two escapes: a bridge makes room for a hip escape'],
    mistakes: ['Exploding again and again under a settled pin', 'Pushing up with straight arms'],
    show: ['Mount', 1], ask: ['They are stepping over into mount. When do you act?', ['While the leg is crossing', 'Your knee can still catch it for half guard.'], ['Once they have settled', 'Their weight and base are at their best then.'], ['When they attack', 'By then you have two problems.']],
    see: ['t:escmount', 'x:elbow', 't:escback'] }),
  c('pace', 'Strategy', 'Pace and breathing', 'Go hard for short moments, breathe in the rest.', {
    what: 'Nobody can push for a whole round. Work in short bursts when it counts, such as a pass, an escape or a finish, and use strong positions to recover.',
    points: ['Breathe out when you push', 'If your forearms burn, you are gripping too long', 'Rest where they have to work: on top, or with good frames'],
    mistakes: ['Holding your breath under pressure', 'Spending everything in the first minute'],
    show: ['Knee on belly center', 0], ask: ['You are ahead and tired. Where do you rest?', ['On top, heavy and settled', 'They spend energy carrying you.'], ['On your back in open guard', 'You have to keep moving your legs.'], ['Standing and backing off', 'It brings a penalty for stalling.']],
    see: ['t:side', 't:kob', 'c:connection'] }),
  /* ---------- submissions ---------- */
  c('finishes', 'Submissions', 'How finishes work', 'Chokes stop blood or air. Locks take a joint to its limit.', {
    what: 'A blood choke presses both sides of the neck and works within seconds. One on the windpipe hurts and works more slowly. A joint lock holds one side of a joint still and moves the other past its range.',
    points: ['Chokes: close every gap, then squeeze slowly', 'Locks: control the joint on both sides, then use your hips', 'If it needs all your strength, something is out of place'],
    mistakes: ['Squeezing before it is in place', 'Letting the elbow or shoulder above the joint move freely'],
    show: ['Seated rear naked choke with trapped arm', 0], ask: ['Your armbar will not finish. What do you check first?', ['Knees tight and hips close to the shoulder', 'If the shoulder can move, the elbow never reaches its limit.'], ['Pull with your arms', 'Their whole arm can beat yours. Use your hips.'], ['Lean further back', 'With space at the hips, they slide the elbow out.']],
    see: ['t:rnc', 't:armbar', 'c:tap'] }),
  c('legsafety', 'Submissions', 'Leg lock safety', 'Knees are hurt before they feel it. Go slowly and tap early.', {
    what: 'A heel hook turns the foot to twist the knee. The ligaments give little warning, so waiting for pain is waiting too long. Know where your knee is before you attack or defend.',
    points: ['Tap when the heel is caught and your knee cannot turn', 'Attacker: hold the finish and give time', 'Get your knee out from between their legs first', 'Agree with your partner before you train them'],
    mistakes: ['Rolling the wrong way out of a heel hook', 'Pulling hard on the foot to escape'],
    show: ['50/50 heel hook', 1], ask: ['Your heel is trapped and your knee is stuck. What do you do?', ['Tap', 'You can train again tomorrow.'], ['Spin out quickly', 'Spinning the wrong way finishes it for them.'], ['Wait for pain', 'The damage can come first.']],
    see: ['t:heelhook', 't:kneebar', 't:legs'], safe: 'Learn heel hooks and twisting leg locks only with a coach present.' }),
  /* ---------- rules and training ---------- */
  c('tap', 'Training and rules', 'Tapping', 'Tapping is how you train again tomorrow.', {
    what: 'Tap their body clearly several times with your hand, or say it out loud if your hands are caught. When someone taps, let go at once.',
    points: ['Tap to the position, not to the pain', 'Tap so they can feel it, not on the mat behind them', 'Release straight away, and check they are all right'],
    mistakes: ['Tapping once, softly', 'Holding on to be sure'],
    show: ['Armbar with single leg over', 1], ask: ['Both hands are trapped in a choke. How do you tap?', ['Say “tap” out loud', 'A spoken tap counts as much as a hand.'], ['Wait until a hand is free', 'You can pass out first.'], ['Shake your head', 'They may not see it.']],
    see: ['c:finishes', 'c:partner', 't:rnc'] }),
  c('partner', 'Training and rules', 'Being a good partner', 'You need them healthy as much as they need you.', {
    what: 'Drills need the right amount of resistance: none while you learn the steps, more as they become smooth. Match your weight and speed to the other person.',
    points: ['Trimmed nails, clean kit, no jewellery', 'Stay off the mat with a skin infection or a fever', 'Agree on the round: slow, positional, or full', 'Fall with control and never drop your weight on a joint'],
    mistakes: ['Turning each drill into a match', 'Coaching someone who did not ask'],
    show: ['Symmetric staggered standing', 0], ask: ['You have a red, scaly patch on your arm. Do you train?', ['No, have it looked at first', 'Skin infections pass easily from person to person on the mat.'], ['Yes, with a long sleeve', 'Cloth moves, and the mat is shared.'], ['Yes, but only drills', 'Contact is contact.']],
    see: ['c:tap', 'c:rounds'] }),
  c('rounds', 'Training and rules', 'Kinds of training', 'Drill, start from a position, then spar. Each teaches something else.', {
    what: 'Drilling builds the movement. Positional rounds repeat one problem many times. Sparring shows what you can do under pressure. Most progress comes from the middle one.',
    points: ['Positional: start in one place, restart when someone wins it', 'Choose one thing to work on before each round', 'Write down what stopped you'],
    mistakes: ['Only sparring', 'Only drilling with no resistance'],
    show: ['Standing against closed guard', 0], ask: ['Your guard gets passed every round. What helps most?', ['Rounds that start with them passing', 'You meet the problem ten times, not once.'], ['More full sparring', 'You meet it once and spend the rest pinned.'], ['A new sweep', 'You have to keep the guard to use it.']],
    see: ['c:retention', 'c:partner'] }),
  c('points', 'Training and rules', 'Points', 'Two, three or four, and only once you hold it.', {
    what: 'At IBJJF events a takedown, a sweep and knee on belly are worth 2, a guard pass 3, and mount and back control 4. You have to hold the position for three seconds. Matches in this app count the same way, with one turn in place of the three seconds.',
    points: ['Near misses give advantages, which break ties', 'Pulling guard scores nothing', 'Reversing a pin from below is an escape, not a sweep', 'A submission ends the match whatever the score'],
    mistakes: ['Letting go too soon, before the three seconds', 'Stalling: penalties end up giving points away'],
    show: ['Knee on belly center', 0], ask: ['You bridge out of mount and land on top in their guard. How many points?', ['None', 'Sweeps count only from guard or half guard.'], ['2', 'It feels like a sweep, but you were not in guard.'], ['4', 'Four is for mount and back control.']],
    see: ['c:order', 'c:legal', 't:mount'] }),
  c('legal', 'Training and rules', 'What is allowed', 'The higher the belt, the more leg locks.', {
    what: 'IBJJF events allow techniques by belt. For adults, kneebars, toe holds and calf cranks start at brown belt. Heel hooks are for brown and black belts, and only without the gi. Neck cranks and the twister are not allowed at all. Other events have their own rules.',
    points: ['Straight ankle locks are open to every adult belt', 'From January 2027, jumping to closed guard and flying attacks are not for white belts', 'Read the rules of the event itself before you sign up'],
    mistakes: ['Assuming gym rules are event rules', 'Learning the rules on the day'],
    show: ['Honey hole heel hook', 0], ask: ['Can a brown belt use a heel hook in a gi match at an IBJJF event?', ['No', 'They are allowed from brown belt only without the gi.'], ['Yes', 'True without the gi, not with it.'], ['Only to win on points', 'A submission is legal or it is not.']],
    see: ['c:legsafety', 't:heelhook', 'c:points'] }),
  c('belts', 'Training and rules', 'Belts and stripes', 'White, blue, purple, brown, black.', {
    what: 'Adults go through five belts, and it usually takes many years to reach black. Stripes, up to four on the coloured belts, mark steps in between. The coach decides, and every gym has its own way.',
    points: ['White: survive and escape', 'Blue: know one answer for every position', 'Purple: link them together', 'Brown and black: do more with less'],
    mistakes: ['Comparing your pace with others', 'Training only what already works to look good'],
    show: ['Mount', 0], ask: ['You are a new white belt. What pays off most?', ['Escapes from the bad positions', 'You will be there often, and they let you train everything else calmly.'], ['Flying armbars', 'You rarely get to use them, and they are not allowed for you at events.'], ['One perfect submission', 'You first need to get to where you can use it.']],
    see: ['t:escside', 't:escmount', 'c:early'] }),
  c('gi', 'Training and rules', 'Gi and no-gi', 'Cloth slows things down and adds handles.', {
    what: 'In the gi, the collar, sleeves and trousers give grips that hold for a long time, and the collar is also a choke. Without it, you control the head, the wrists and the hips, and everything slips and moves faster.',
    points: ['Gi: win the grips, and break theirs one at a time', 'No-gi: underhooks, collar ties and body locks', 'Most positions are the same in both. The handles change'],
    mistakes: ['Copying a sleeve guard without sleeves', 'Forgetting that your own collar can choke you'],
    show: ['Standing collar-tie and wrist control', 0], ask: ['You love spider guard. What changes without the gi?', ['No sleeves to hold, so another guard fits better', 'Butterfly or single leg X control the body and not the cloth.'], ['Nothing', 'Wrists slip where sleeves hold.'], ['You hold the shorts', 'Holding clothing is not allowed in no-gi.']],
    see: ['g:spider', 'g:closed', 't:butterfly'] }),
];
export const conceptOf = id => CONCEPTS.find(x => x.id === id);
