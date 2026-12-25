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
  [/\barm crush\b/g, 'biceps slicer'], [/john wayne/g, 'John Wayne'], [/\b(estima|aoki|suloev|tozi|choi)\b/g, m => cap(m)],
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
    if (!say.some(s => claim(n, s))) for (let i = 2; !claim(n, `${base}, version ${i}`); i++);
  }
}
const lead = s => (/^[A-Z][a-z]/.test(s) && !/^(De|New|Japanese|Jean|Imanari|Tony|Boston|Irish|Thai|Russian|Pablo)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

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
const brief = s => lead(s.split(/ (?:with|against|without|on|from)\b|, | \(/)[0]);

/** Gives every move a readable name, unique among what one player can do from one position. */
export function nameMoves(nodes, family) {
  for (const n of nodes) for (const role of [0, 1]) {
    const all = [...n.moves[role], ...n.extra[role]], groups = new Map();
    for (const m of all) {
      m.old = m.name; const undo = /^(undo: |reset to )/i.test(m.name);
      m.name = m.basic ? m.name : undo ? `Back to ${brief(nodes[m.to].name)}` : instruct(m.name);
      const k = m.name.toLowerCase(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m);
    }
    const taken = new Set(all.map(m => m.name.toLowerCase()));
    for (const list of groups.values()) if (list.length > 1) {
      // The shortest description of where each one goes that tells them apart.
      const says = [m => family(nodes[m.to].family).toLowerCase(), m => brief(nodes[m.to].name), m => lead(nodes[m.to].name)];
      const say = says.find(f => new Set(list.map(f)).size === list.length) || says[2], base = list[0].name;
      for (const m of list) { const to = say(m), full = base.toLowerCase().startsWith('back to') ? cap(`back to ${to}`) : `${base}, to ${to}`; let name = full; for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${full}, option ${i}`; taken.add(name.toLowerCase()); m.name = name; }
    }
  }
}
