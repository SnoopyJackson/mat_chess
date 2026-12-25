// Readable names. GrappleMap's titles are working notes ("side ctrl w/ near open elbow"); this
// spells them out, turns "Gets to knees" into an instruction, names the untitled positions after
// what is next to them, and tells apart moves that share a name. The original stays in `old`,
// which saved notes and the search still use.
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const tidy = s => s.replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();

const SPELL = [
  [/\\b|\bshitty\b/g, m => (m === '\\b' ? ' ' : 'weak')], [/(seat|gangsta)- (?=belt|lean)/g, '$1'], [/seat belt/g, 'seatbelt'], [/gangsta-?lean/g, 'gangsta lean'], [/-(?=leg w)/g, ' '], [/single- leg/g, 'single leg'], [/flip-and- /g, 'flip and '],
  [/(\w) w\/o(?= |-)/g, '$1 without'], [/ w\/ ?/g, ' with '], [/\bw\/o /g, 'without '], [/\bvs\.? /g, 'against '], [/\bunderh\./g, 'underhook'],
  [/side side ctrl|side side control/g, 'side: side control'], [/side ctrl/g, 'side control'], [/\bctrl\b/g, 'control'], [/\bkob\b/gi, 'knee on belly'], [/\brnc\b/g, 'rear naked choke'], [/reverse dlr|\brdlr\b/g, 'reverse De La Riva'], [/\bdlr\b|de la riva/g, 'De La Riva'], [/\bslx\b|single-x|single( leg)? x\b/g, 'single leg X'],
  [/bull ?fighter/g, 'toreando'], [/\bjudo side\b(?! control)/g, 'judo side control'], [/safe haven/g, 'slid out of back control'], [/double c-cups/g, 'both elbows cupped'], [/c-cups/g, 'cupped elbows'], [/triangle broken by knee in butt/g, 'triangle opened with the knee'],
  [/\barm crush\b/g, 'biceps slicer'], [/john wayne/g, 'John Wayne'], [/waiter sweep start/g, 'waiter guard'], [/\b(estima|aoki|suloev|tozi|choi|williams)\b/g, m => cap(m)],
  [/head ?& ?arm(?!pit)/g, 'head and arm'], [/head&armpit/g, 'head and armpit'], [/(\w) ?& ?(\w)/g, '$1 and $2'], [/over\/- ?under/g, 'over/under'], [/north\/south|north south/g, 'north-south'], [/(\w)\+(\w)/g, '$1 and $2'], [/ \+ /g, ' and '],
  [/¼|\bquarter\b(?! guard| z)/g, 'quarter guard'], [/(¾|3\/4|three quarter)/g, 'three-quarter'], [/\bz[- ]guard\b/g, 'Z guard (knee shield)'], [/\bx[- ]guard\b/g, 'X-guard'], [/standing x\b/g, 'standing X'], [/\bs-grip/gi, 'S-grip'], [/\bs-mount/gi, 'S-mount'],
  [/\bt[- ]rex\b/g, 'T-rex arms'], [/\bdarce\b/g, "D'Arce"], [/\b2-on-1\b/g, 'two-on-one'], [/\bmono\b/g, 'monoplata'], [/pinnen/g, 'pinned'], [/o-soto-gari/g, 'osoto gari (outside trip)'], [/kuzure kesa gatame/g, 'modified scarf hold'], [/imanari roll/g, 'Imanari roll'], [/jean jacques/g, 'Jean Jacques'], [/japanese/g, 'Japanese'],
  [/\bhomie\b/g, 'homie control'], [/\barm bar\b/g, 'armbar'], [/\bknee bar\b/g, 'kneebar'], [/\brev\. /g, 'reverse '], [/triangle-crucifix- /g, 'triangle crucifix '], [/\b(tony montana|boston|irish|thai|russian|pablo)\b/g, m => m.replace(/\b\w/g, c => c.toUpperCase())], [/new (jersey|york)/g, (m, c) => 'New ' + cap(c)], [/spider ?web/g, 'spiderweb (armbar control)'], [/\bupa\b/g, 'bridge'], [/\bsomebody\b/g, 'them'],
];
const WORDS = {
  closed: /closed guard|clamp|rat guard|irish collar|full guard/i, half: /half|quarter|lockdown|Z guard|dogfight|deep/i, open: /guard|triangle|armbar|X-guard|single leg X|\bX\b|supine|seated|against|pass|kimura|sweep/i, butterfly: /butterfl/i, rubber: /omoplata|monoplata|rubber/i,
  side: /side control|leg drag|scarf|turned|judo side/i, mount: /mount/i, back: /back|turtle|crucifi|truck|twister side|rear naked|crab/i, turtle: /turtle|sprawl|front headlock|guillotine|kneel|knees/i, knee: /knee on belly/i, north: /north-south/i, legs: /ashi|heel hook|knee ?bar|toe ?hold|50\/50|leg knot|knee knot/i,
  standing: /standing|collar|clinch|body lock|upright|trip|carry|duck|jump|flying|kick|snapp|underhook|tie|leg/i, shot: /single|double|ankle|throw|leg/i,
};
const spell = s => { let t = s.toLowerCase(); for (const [re, to] of SPELL) t = t.replace(re, to); return tidy(t); };

/** Sets node.name and node.old for every position. Needs family and links. */
export function namePositions(nodes, edges, family) {
  const used = new Map(), short = f => family(f).toLowerCase();
  const claim = (n, name) => { const k = name.toLowerCase(); if (used.has(k)) return false; used.set(k, n); n.name = name; return true; };
  for (const n of nodes) if (!n.vague) {
    let name = cap(spell(n.title)); if (!WORDS[n.family].test(name)) name += name.includes('(') ? `, ${short(n.family)}` : ` (${short(n.family)})`;
    if (!claim(n, name) && !claim(n, `${name}, ${short(n.family)}`)) for (let i = 2; !claim(n, `${name}, version ${i}`); i++);
  }
  // Untitled in GrappleMap: say what it is and what is next to it.
  for (const n of nodes) if (n.vague) {
    const near = n.links.map(l => ({ on: !l.reverse, to: nodes[l.reverse ? edges[l.edge].from : edges[l.edge].to] })).filter(x => !x.to.vague).sort((a, b) => b.on - a.on || a.to.name.length - b.to.name.length);
    const say = near.map(x => `${family(n.family)}, ${x.on ? 'just before' : 'just after'} ${lead(x.to.name)}`), base = say[0] || `${family(n.family)}, in between`;
    if (n.family === 'standing' && Math.abs(n.behind) > 0.6) say.unshift('Standing behind them');
    if (!say.some(s => claim(n, s))) for (let i = 2; !claim(n, `${base}, version ${i}`); i++);
  }
}
const lead = s => (/^[A-Z][a-z]/.test(s) && !/^(De|New|Japanese|Jean|Imanari|Tony|Boston|Irish|Thai|Russian|Pablo|Williams)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/* ---------- moves ---------- */

const VERBS = { gets: 'get', goes: 'go', passes: 'pass', pushes: 'push', crosses: 'cross', smashes: 'smash', finishes: 'finish', switches: 'switch', clinches: 'clinch', reaches: 'reach', snatches: 'snatch', stretches: 'stretch', tries: 'try', frees: 'free', 'body-locks': 'body lock', bases: 'base', closes: 'close', releases: 'release', rises: 'rise', leaves: 'leave', uses: 'use', isolates: 'isolate', puts: 'put', thwarts: 'thwart', straightens: 'straighten', slices: 'slice', takes: 'take', trades: 'trade', settles: 'settle', hides: 'hide', stances: 'stance', faces: 'face', shoves: 'shove', drives: 'drive', scoots: 'scoot' };
const THIRD = /^(attempts|mounts|kicks|gets|parries|pulls|defeats|postures|rolls|steps|turns|recovers|traps|stands|blocks|controls|recedes|drops|pummels|falls|grabs|comes|resists|throws|lands|intercepts|brings|frees|goes|switches|pushes|tries|finishes|wiggles|sits|opens|retracts|hooks|inverts|posts|closes|isolates|clinches|raises|regains|advances|takes|trades|releases|extends|bends|bails|pins|hides|steps|angles|wants|keeps|settles|smashes|bases|rises|slices|whizzers|breaks|reaches|scoots|snatches|faces|attacks|locks|frames|recedes|shoots|inserts|clears|flattens|flips|leans|lets|uses|gives|starts|climbs|rolls|grab|pushes|locks|body-locks|snaps|drives|squeezes|progresses|pops|moves|puts|thwarts|straightens)\b/i;
const EXACT = {
  'pass successful': 'Complete the pass', 'finish pass': 'Complete the pass', pass: 'Pass the guard', 'sweep successful': 'Complete the sweep', 'sweep success': 'Complete the sweep', 'sweep finish': 'Complete the sweep', 'complete sweep': 'Complete the sweep', sweep: 'Sweep them over', 'finish the sweep': 'Finish the sweep',
  escape: 'Work your way out', progresses: 'Keep advancing', finish: 'Finish it', turn: 'Turn the corner', roll: 'Roll through', throw: 'Throw them', trip: 'Trip them', takedown: 'Take them down', swim: 'Swim your arm inside', kneel: 'Kneel down', flank: 'Step to their side', settle: 'Settle your weight', begin: 'Start the exchange',
  '100%': 'Lock down 100% control', upa: 'Bridge', crucify: 'Trap the arms (crucifix)', backtake: 'Take the back', 'take back': 'Take the back', 'to back': 'Take the back', submit: 'Go for the finish', switch: 'Switch sides', adjust: 'Adjust your grip', land: 'Land the takedown', 'kick-up2': 'Kick up again', snapdown2: 'Snap down again', 'land traditional': 'Land in side control', 'land in judo': 'Land in judo side control',
  'invert': 'Invert under them', topple: 'Topple them', flatten: 'Flatten them out', drag: 'Drag them past', launch: 'Launch them', darce: "D'Arce", hop: 'Hop to follow', slide: 'Slide through', 'to x': 'Go to X-guard', darces: "D'Arce", stuff: 'Stuff the attack', block: 'Block it', clinch: 'Clinch up', jump: 'Jump up', lock: 'Lock it up', choke: 'Set the choke', dive: 'Dive under', spiral: 'Spiral around',
};
/** "Gets to knees" -> "Get to knees", "To half" -> "Go to half guard". */
export function instruct(s) {
  let t = spell(s).replace(/^(the )?top('s)? |^bottom /i, ''); const low = t.toLowerCase(); if (EXACT[low]) return EXACT[low];
  const first = t.split(' ')[0].toLowerCase(); if (THIRD.test(first)) t = (VERBS[first] || first.replace(/ies$/, 'y').replace(/s$/, '')) + t.slice(first.length);
  t = t.replace(/ and (gets|takes|uses|snatches|threatens|scoots)\b/g, (m, v) => ' and ' + (VERBS[v] || v.slice(0, -1)));
  t = t.replace(/^attempt mount/i, 'go for mount').replace(/^to\/from kimura/i, 'switch the kimura').replace(/^to (?=\w)/i, 'go to ').replace(/^(go to) (north-south|knee|side|back|mount|half|full|open|ashi|honey|single|double|spider)$/i, (m, a, b) => `${a} ${{ side: 'side control', half: 'half guard', full: 'full guard', honey: 'honey hole', single: 'the single leg', double: 'the double leg', spider: 'spider guard', back: 'the back' }[b.toLowerCase()] || b}`).replace(/\bquarter guard guard\b/g, 'quarter guard');
  return cap(tidy(t));
}
const DEST = {
  crouching: 'your feet', 'coming up': 'your knees, coming up', passing: 'a passing grip', side: 'side control', honey: 'honey hole', escape: 'a way out', fetal: 'a curled-up defence', stacked: 'a stack', kneeling: 'your knees', 'standing up': 'your feet', 'slid out of back control': 'the mat, out of back control', 'from sprawl to turtle': 'turtle',
  'kneeling in full': 'your knees in closed guard', 'standing in half': 'standing in half guard', 'standing single': 'a standing single leg', 'high single': 'a high single leg', 'single-leg': 'single leg', 'kneeling single-leg': 'a kneeling single leg', 'sweep single': 'a single leg', 'smashed half': 'smashed half guard', 'recovered half': 'half guard again', 'side half': 'half guard on your side',
  'deep half': 'deep half guard', 'defeated deep half': 'the end of their deep half guard', 'deep half leaning forward': 'deep half guard, leaning forward', 'deep half leaning backwards': 'deep half guard, leaning back', 'single leg arm drag 2': 'an arm drag from the single leg', 'rolled onto side in mount': 'technical mount', 'caught kick': 'a caught leg', 'top pulling away': 'more distance', 'turning to twister pass': 'the twister pass',
  'top turning to twister pass': 'the twister pass', 'level dropped': 'a level change', 'leg pushed down': 'a pinned leg', 'tripped through knee control': 'a trip over the knee', 'bottom throwing leg up': 'a leg over their back', 'bottom turning in': 'your side, facing them', 'bottom starting to turn in': 'your side, facing them', 'backward roll north-south escape': 'a backward roll', 'broken out of triangle': 'a broken triangle',
  'approaching turned away T-rex arms': 'their turned back', 'squared up Russian': 'a square two-on-one', 'pulling guard': 'a guard pull', 'shooting for single': 'a single leg shot', 'shooting for underhook in bottom half': 'the underhook in half guard', 'top shooting for underhooks in butterfly': 'the underhooks in butterfly guard', 'sitting after trip': 'the mat', 'finish': 'the finish', 'south-paw neutral standing': 'a southpaw stance',
  'thwarted half guard pass': 'a stopped half guard pass', 'full domination top lock half': 'a locked half guard', 'triangle opened': 'an opened triangle', 'neck cleared in New Jersey': 'New Jersey with the neck free', 'bottom defeating hip post in closed guard': 'closed guard without the hip post', 'staggered and hip post': 'a staggered stance with a hip post', 'standing dominant overhook and wrist control': 'overhook and wrist control', 'japanese necktie': 'Japanese necktie',
};
const brief = s => (b => DEST[b] || b)(lead(s.split(/ (?:with|against|without|on(?! belly)|from)\b|, | \(/)[0]).replace(/^back$/, 'the back').replace(/^knee on belly center$/, 'knee on belly').replace(/^(half|full|open|closed)$/, '$1 guard'));

// Moves the recordings leave without a proper name, or with a word only a few people use: say what is done, and where it goes.
const PLAIN = {
  'adjust your angle': 'Move', 'shift your angle': 'Move', 'settle the weight': 'Settle', 'improve position': 'Advance', 'adjust the guard': 'Change', 'work the pass': 'Pass', 'work free': 'Work free', 'get to the feet': 'Stand up', 'climb to the back': 'Climb', 'drive the takedown': 'Drive them down', 'threaten the finish': 'Attack',
  sweep: 'Sweep', 'sweep them over': 'Sweep', escape: 'Escape', trip: 'Trip them', takedown: 'Take them down', throw: 'Throw them', turn: 'Turn the corner', roll: 'Roll', progresses: 'Keep going', finish: 'Land', topple: 'Topple them', adjust: 'Change your grip', pass: 'Pass',
};
const TODAY = {
  'trap arm and roll escape': 'Trap the arm and roll (Peterson roll)',   'chair sit': 'Chair sit back take', alcatraz: 'Catch a leg in the lockdown', 'cop sweep': 'Bridge and roll over the trapped arm', 'capoeira pass': 'Swing the leg over', 'hail mary escape': 'Kick the legs up and catch theirs', 'donkey kick': 'Kick the trapped foot free', heisman: 'Stiff arm and hip out', 'bull fighter pass': 'Toreando pass', fireman: "Fireman's carry", 'x-pass': 'X pass',
  'the homer': 'Hug the far leg (homer)', 'get c-cups': 'Cup their elbows', 'cement job': 'Flatten them to side control', 'air 300': 'Dive over them to the back', 'millenium falcon': 'Spin over the head', 'compress buttocks': 'Clamp the hips and drive', 'jaws of life': 'Pry both underhooks in', 'knee in butt wiggle out': 'Knee in the tailbone, back out', 'be like rubber': 'Climb to rubber guard',
  'limp arms': 'Limp arm out', 'crotch rocket': 'Get under the hips from behind', stomp: 'Stomp the leg free', 'drop knee': 'Slide the knee in', 'move leg back': 'Move the leg back', 'end in judo side': 'End in judo side control', 'enter judo side': 'Switch to judo side control', 'drop to judo side': 'Drop to judo side control', 'go to judo side': 'Go to judo side control', 'switch to judo': 'Switch to judo side control', 'flip and shoot': 'Flip the hips, shoot the arm through', 'push over': 'Push them over', 'go for legs': 'Drop on the legs', 'attack leg': 'Attack the leg', 'attack legs': 'Attack the legs',
  'turn away, top gets seatbelt': 'Turn away from them', 'rises, bottom goes deep': 'Posture up', 'body locks, top grabs neck': 'Lock the body', 'turn in, top vice grips': 'Turn in to them', 'push leg, top traps lat': 'Push the leg away', 'block knee, top takes underhook': 'Block the knee', 'want underhook': 'Fight for the underhook', 'horse stances, bottom goes x': 'Widen the stance', 'slices, whizzers, and smashes': 'Slice, whizzer and smash', 'recedes, bottom sits': 'Back away', 'lose overhook, take crossface': 'Trade the overhook for the crossface', 'let head go': 'Let the head go', 'snatch arm': 'Snatch the arm',
  darce: "D'Arce choke", darces: "D'Arce choke", "d'arce": "D'Arce choke", triangle: 'Triangle', 'leg lever to back': 'Lever the leg, come out the back', backdoor: 'Out the back door', 'spin through': 'Spin through', 'go to back roll': 'Roll for the back', 'defeat pimp-arm': 'Clear the framing arm', 'defeat c-cups': 'Clear the cupped hands', 'tie knees': 'Tie up both knees',
};
const DROP = /^(sweep|escape|move|settle|advance|change|pass|work free|roll|climb|land)$/i;
function plain(m, to, family) {
  const key = m.name.toLowerCase(), t = TODAY[key]; if (t) return t; const p = PLAIN[key]; if (!p) return null;
  const sub = m.kind === 'attack' && to.subs.find(s => s.by === m.destRole); if (sub && /^(Attack|Move|Advance|Settle|Land)$/.test(p)) return `Go for the ${sub.name}`.replace(/ [A-Z](?=[a-z])/g, s => s.toLowerCase()).replace("d'Arce", "D'Arce");
  const at = (to.vague ? family(to.family).toLowerCase() : brief(to.name)).replace(/^back( control)?$/, 'the back'); return DROP.test(p) ? `${p}${/^(Settle|Climb)$/.test(p) ? ' into' : p === 'Land' ? ' in' : ' to'} ${at}` : `${p}, to ${at}`;
}

/** Gives every move a readable name, unique among what one player can do from one position. */
export function nameMoves(nodes, family) {
  for (const n of nodes) for (const role of [0, 1]) {
    const all = [...n.moves[role], ...n.extra[role]], groups = new Map();
    for (const m of all) {
      m.old = m.name; const undo = /^(undo: |reset to )/i.test(m.name);
      m.name = m.basic ? m.name : undo ? `Back to ${brief(nodes[m.to].name)}`.replace('Back to the back', 'Back to back control') : plain(m, nodes[m.to], family) || plain({ ...m, name: instruct(m.name) }, nodes[m.to], family) || instruct(m.name);
      const k = m.name.toLowerCase(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m);
    }
    const place = (n, f) => (n.vague ? family(n.family).toLowerCase() : f(n.name));
    const taken = new Set(all.map(m => m.name.toLowerCase()));
    for (const list of groups.values()) if (list.length > 1) {
      // The shortest description of where each one goes that tells them apart.
      const says = [m => family(nodes[m.to].family).toLowerCase(), m => place(nodes[m.to], brief), m => place(nodes[m.to], lead)];
      const say = says.find(f => new Set(list.map(f)).size === list.length) || says[2], first = list[0].name, base = PLAIN[list[0].old.toLowerCase()] || PLAIN[instruct(list[0].old).toLowerCase()] || list[0].shift ? first.replace(/,? (to|into|in) .*$/, '') : first;
      for (const m of list) { const to = say(m), full = /^back to/i.test(base) ? cap(`back to ${to === 'the back' ? 'back control' : to}`) : /^(Settle|Climb)$/.test(base) ? `${base} into ${to}` : base === 'Land' ? `Land in ${to}` : DROP.test(base) || m.shift ? `${base} to ${to}` : `${base}, to ${to}`; let name = full; for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${full}, option ${i}`; taken.add(name.toLowerCase()); m.name = name; }
    }
    for (const m of all) m.name = m.name.replace(/^(Escape|Move) to a backward roll/, 'Escape with a backward roll').replace(/^Finish slice$/, 'Finish the knee slice').replace(/^Kick leg( free)?$/, 'Kick the leg free');
  }
}
