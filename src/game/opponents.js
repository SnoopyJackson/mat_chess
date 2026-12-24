// Everyone you can fight. `likes` multiplies how attractive a kind of move looks to them, `loves`
// does the same for position families, and `best` is their signature game: moves it matches are
// tried more often and get a bonus. `kit` and `venue` are read by the renderer.
//
// The athletes marked `real` are real people. This is an unofficial tribute: styles are simplified
// from public matches, weights are approximate and the kits are invented.
export const OPPONENTS = {
  marcos: {
    name: 'Marcos "The Wall"', short: 'Marcos', style: 'Pressure passer', wt: 92,
    about: 'Heavy top pressure, knee cuts, flattening. Overcommits when stalled.',
    a: { t: 4, g: 2, p: 6, c: 6, s: 3, i: 4 }, overcommits: true,
    likes: { pass: 1.8, control: 1.5, takedown: 1.1, guard: 0.5, attack: 0.8 }, loves: { half: 1.2, side: 1.6, knee: 1.4, mount: 1.4 },
    best: { name: 'Knee cut and side control', re: /knee ?(cut|slice)|side control|half/i }, kit: 'tortoise', venue: 'cliffs',
  },
  luiza: {
    name: 'Luiza "Spider"', short: 'Luiza', style: 'Guard specialist', wt: 62,
    about: 'Slick open guard, sweeps and triangles. Hates being pinned.',
    a: { t: 3, g: 6, p: 3, c: 3, s: 5, i: 5 },
    likes: { guard: 1.6, sweep: 1.9, attack: 1.7, escape: 1.4, takedown: 0.5, pass: 0.6 }, loves: { closed: 1.4, rubber: 1.7, butterfly: 1.4, open: 1.5 },
    best: { name: 'Triangles and sweeps', re: /triangle|omoplata|butterfly|sweep/i }, kit: 'web', venue: 'rain',
  },
  dmitri: {
    name: 'Dmitri Volkov', short: 'Dmitri', style: 'Wrestler', wt: 88,
    about: 'Relentless shots and forward pressure. Uncomfortable off the back.',
    a: { t: 6, g: 2, p: 4, c: 5, s: 3, i: 3 },
    likes: { takedown: 2.2, standup: 1.8, control: 1.3, back: 1.2, guard: 0.4, attack: 0.7 }, loves: { standing: 1.2, shot: 1.5, turtle: 1.5, side: 1.2 },
    best: { name: 'Leg attacks', re: /single|double|shot|ankle pick/i }, kit: 'wolf', venue: 'snow',
  },
  kenji: {
    name: 'Kenji "Hunter"', short: 'Kenji', style: 'Submission hunter', wt: 74,
    about: 'Attacks constantly and sacrifices position for finishes.',
    a: { t: 3, g: 4, p: 3, c: 4, s: 6, i: 5 },
    likes: { attack: 2.5, back: 1.8, sweep: 1.1, control: 0.7 }, loves: { back: 1.6, legs: 1.7, rubber: 1.4, mount: 1.2 },
    best: { name: 'Chokes and leg locks', re: /choke|guillotine|rear naked|d'?arce|heel|saddle|ashi|triangle/i }, kit: 'tiger', venue: 'moon',
  },
  yuki: {
    name: 'Yuki "Cartwheel"', short: 'Yuki', style: 'Berimbolo artist', wt: 60,
    about: 'Spins under everything and appears on your back. Rarely stays on top for long.',
    a: { t: 2, g: 6, p: 4, c: 4, s: 4, i: 5 },
    likes: { sweep: 1.6, back: 2.4, guard: 1.5, takedown: 0.4 }, loves: { open: 1.7, back: 1.5, legs: 1.2 },
    best: { name: 'Crab ride', re: /crab|bolo|riva|\bback\b/i }, kit: 'rings', venue: 'dawn',
  },
  amara: {
    name: 'Amara "Avalanche"', short: 'Amara', style: 'Thrower', wt: 80,
    about: 'Big throws straight into a pin. Impatient if you refuse to stand.',
    a: { t: 7, g: 2, p: 4, c: 5, s: 4, i: 3 }, overcommits: true,
    likes: { takedown: 2.4, control: 1.4, standup: 1.7, guard: 0.4 }, loves: { standing: 1.3, side: 1.5, knee: 1.3 },
    best: { name: 'Hip throws and trips', re: /throw|toss|trip|seoi|uchi|osoto|ouchi|kouchi|harai|side control/i }, kit: 'bolt', venue: 'cliffs',
  },
  baptiste: {
    name: 'Baptiste "Anvil"', short: 'Baptiste', style: 'Half guard grinder', wt: 105,
    about: 'Lives in half guard on both sides. Slow, heavy and very hard to move.',
    a: { t: 3, g: 5, p: 5, c: 6, s: 3, i: 3 },
    likes: { sweep: 1.5, control: 1.4, pass: 1.3, takedown: 0.7 }, loves: { half: 1.9, side: 1.2 },
    best: { name: 'Half guard', re: /half|underhook|dogfight/i }, kit: 'bamboo', venue: 'rain',
  },
  ines: {
    name: 'Ines "Clockwork"', short: 'Ines', style: 'Counter fighter', wt: 68,
    about: 'Gives you the first move, then punishes it. No weak area, no big weapon.',
    a: { t: 4, g: 4, p: 4, c: 5, s: 4, i: 7 },
    likes: { escape: 1.6, control: 1.3, back: 1.4, grip: 1.3 }, loves: { turtle: 1.3, back: 1.2 },
    best: { name: 'Going behind', re: /back|behind|front headlock|snap/i }, kit: 'steam', venue: 'snow',
  },

  gordon: {
    real: true, name: 'Gordon Ryan', short: 'Ryan', style: 'Systematic finisher', wt: 100, from: 'United States',
    about: 'Several-time ADCC champion. Passes patiently, wins mount or the back, then strangles.',
    a: { t: 4, g: 6, p: 7, c: 7, s: 6, i: 7 },
    likes: { pass: 1.8, control: 1.5, back: 1.8, attack: 1.4, takedown: 0.8 }, loves: { mount: 1.7, back: 1.8, side: 1.4, half: 1.2 },
    best: { name: 'Mount to back control', re: /mount|back control|rear naked|seatbelt|body triangle|arm triangle/i }, kit: 'royal', venue: 'moon',
  },
  craig: {
    real: true, name: 'Craig Jones', short: 'Jones', style: 'Leg locks and half guard', wt: 88, from: 'Australia',
    about: 'Two-time ADCC silver medallist. Sits to a knee shield and hunts inside heel hooks.',
    a: { t: 3, g: 7, p: 5, c: 4, s: 7, i: 6 },
    likes: { guard: 1.6, attack: 2, sweep: 1.4, takedown: 0.5, back: 1.3 }, loves: { legs: 2.2, half: 1.7, open: 1.2 },
    best: { name: 'Knee shield to heel hook', re: /heel|ashi|saddle|honey|411|50.?50|leg|z.?guard|shield|triangle/i }, kit: 'reef', venue: 'dawn',
  },
  marcelo: {
    real: true, name: 'Marcelo Garcia', short: 'Garcia', style: 'Butterfly and X-guard', wt: 77, from: 'Brazil',
    about: 'Four-time ADCC champion. Arm drags, butterfly hooks and X-guard, then the back or a guillotine.',
    a: { t: 5, g: 7, p: 5, c: 5, s: 7, i: 6 },
    likes: { sweep: 1.8, back: 2, attack: 1.6, takedown: 1.1 }, loves: { butterfly: 2, open: 1.4, back: 1.7 },
    best: { name: 'Arm drags and X-guard', re: /drag|x.?guard|single leg x|butterfly|guillotine|north.?south|rear naked/i }, kit: 'laurel', venue: 'cliffs',
  },
  roger: {
    real: true, name: 'Roger Gracie', short: 'Gracie', style: 'Closed guard and mount', wt: 100, from: 'Brazil',
    about: 'Many-time IBJJF world champion. Plays the basics perfectly: closed guard, mount, back, choke.',
    a: { t: 4, g: 6, p: 6, c: 7, s: 7, i: 6 },
    likes: { control: 1.7, attack: 1.8, pass: 1.4, sweep: 1.2 }, loves: { mount: 2.3, closed: 1.9, back: 1.4 },
    best: { name: 'Mount', re: /mount|closed guard|rear naked|arm triangle|collar/i }, kit: 'crest', venue: 'snow',
  },
  mikey: {
    real: true, name: 'Mikey Musumeci', short: 'Musumeci', style: 'Lower-body guard', wt: 61, from: 'United States',
    about: 'Five-time IBJJF black belt world champion. Tangles your legs, spins to the back or attacks a foot.',
    a: { t: 2, g: 8, p: 5, c: 4, s: 6, i: 7 },
    likes: { guard: 1.9, back: 1.9, attack: 1.7, sweep: 1.5, takedown: 0.3 }, loves: { open: 1.8, legs: 1.9, back: 1.5 },
    best: { name: 'Leg entanglements and back takes', re: /riva|bolo|crab|ashi|toe ?hold|50.?50|leg|rear naked/i }, kit: 'slice', venue: 'rain',
  },
  tonon: {
    real: true, name: 'Garry Tonon', short: 'Tonon', style: 'Scrambler', wt: 73, from: 'United States',
    about: 'Never stops moving. Leg locks, kimuras and back takes out of wild scrambles.',
    a: { t: 5, g: 6, p: 4, c: 4, s: 7, i: 5 }, overcommits: true,
    likes: { attack: 2, back: 1.8, escape: 1.6, sweep: 1.4, control: 0.6 }, loves: { legs: 1.8, turtle: 1.4, back: 1.5 },
    best: { name: 'Kimuras and leg locks', re: /kimura|heel|leg|ashi|saddle|roll|rear naked/i }, kit: 'ember', venue: 'moon',
  },
  giles: {
    real: true, name: 'Lachlan Giles', short: 'Giles', style: 'Giant slayer', wt: 76, from: 'Australia',
    about: 'Took ADCC absolute bronze in 2019 by heel hooking three far bigger opponents.',
    a: { t: 2, g: 7, p: 5, c: 4, s: 7, i: 7 },
    likes: { guard: 1.7, attack: 2.1, sweep: 1.5, takedown: 0.4 }, loves: { legs: 2.4, half: 1.5, open: 1.3 },
    best: { name: '50/50 heel hook', re: /50.?50|heel|ashi|saddle|leg|riva|x.?guard/i }, kit: 'fern', venue: 'cliffs',
  },
  kade: {
    real: true, name: 'Kade Ruotolo', short: 'Ruotolo', style: 'All-out attacker', wt: 77, from: 'United States',
    about: 'Won ADCC at 19 in 2022, submitting all four opponents. Fast passes and front chokes.',
    a: { t: 6, g: 5, p: 6, c: 4, s: 7, i: 5 }, overcommits: true,
    likes: { attack: 2, pass: 1.7, takedown: 1.4, escape: 1.5, guard: 0.5, control: 0.7 }, loves: { side: 1.3, turtle: 1.6, north: 1.3 },
    best: { name: 'Front chokes from scrambles', re: /d'?arce|anaconda|headlock|guillotine|triangle|knee ?(cut|slice)/i }, kit: 'surf', venue: 'dawn',
  },
  bravo: {
    real: true, name: 'Eddie Bravo', short: 'Bravo', style: '10th Planet', wt: 70, from: 'United States',
    about: 'Founder of 10th Planet. Rubber guard, lockdown, the truck and the twister.',
    a: { t: 2, g: 7, p: 3, c: 4, s: 6, i: 6 },
    likes: { guard: 1.7, attack: 1.9, sweep: 1.6, back: 1.4, takedown: 0.5 }, loves: { rubber: 2.6, half: 1.7, closed: 1.4, back: 1.2 },
    best: { name: 'Rubber guard and twister', re: /rubber|mission|new york|zombie|chill|jiu claw|lockdown|electric|truck|twister|omoplata/i }, kit: 'nebula', venue: 'moon',
  },
  ffion: {
    real: true, name: 'Ffion Davies', short: 'Davies', style: 'Complete attacker', wt: 60, from: 'Wales',
    about: 'ADCC and IBJJF world champion. Strong wrestling, sharp back takes and armbars.',
    a: { t: 6, g: 5, p: 6, c: 5, s: 6, i: 5 },
    likes: { takedown: 1.6, back: 1.8, attack: 1.7, pass: 1.4 }, loves: { back: 1.6, turtle: 1.3, mount: 1.3 },
    best: { name: 'Back takes and armbars', re: /arm ?bar|back|single|drag/i }, kit: 'dragon', venue: 'rain',
  },
  buchecha: {
    real: true, name: 'Marcus "Buchecha" Almeida', short: 'Buchecha', style: 'Heavyweight athlete', wt: 115, from: 'Brazil',
    about: 'One of the most decorated heavyweights ever. Explosive double legs and crushing top pressure.',
    a: { t: 7, g: 4, p: 7, c: 7, s: 5, i: 5 },
    likes: { takedown: 1.9, pass: 1.8, control: 1.4, back: 1.3, guard: 0.4 }, loves: { shot: 1.4, side: 1.6, back: 1.3, knee: 1.3 },
    best: { name: 'Double leg to a heavy pass', re: /double|blast|over.?under|stack|knee ?(cut|slice)|side control/i }, kit: 'bull', venue: 'cliffs',
  },
  nickyrod: {
    real: true, name: 'Nicky Rodriguez', short: 'Nicky Rod', style: 'Body lock wrestler', wt: 108, from: 'United States',
    about: 'Two-time ADCC silver medallist. Wrestles you down, locks your hips and walks past your legs.',
    a: { t: 7, g: 3, p: 7, c: 7, s: 4, i: 4 },
    likes: { takedown: 2.1, pass: 1.9, back: 1.6, control: 1.3, guard: 0.3 }, loves: { standing: 1.2, half: 1.3, back: 1.7, side: 1.3 },
    best: { name: 'Body lock', re: /body ?lock|single|snap|rear naked|back control/i }, kit: 'steel', venue: 'snow',
  },
  mendes: {
    real: true, name: 'Rafael Mendes', short: 'Mendes', style: 'Berimbolo pioneer', wt: 66, from: 'Brazil',
    about: 'Many-time world champion at featherweight. De La Riva, berimbolo and quick leg drags.',
    a: { t: 3, g: 8, p: 7, c: 5, s: 5, i: 7 },
    likes: { back: 2.2, sweep: 1.7, pass: 1.6, guard: 1.5, takedown: 0.4 }, loves: { open: 1.9, back: 1.8, legs: 1.2 },
    best: { name: 'De La Riva to the back', re: /riva|bolo|crab|50.?50|leg drag|back/i }, kit: 'lagoon', venue: 'dawn',
  },
  adele: {
    real: true, name: 'Adele Fornarino', short: 'Fornarino', style: 'Guard finisher', wt: 55, from: 'Australia',
    about: 'ADCC champion in 2024. A dangerous guard that keeps attacking until something catches.',
    a: { t: 2, g: 7, p: 4, c: 4, s: 8, i: 6 },
    likes: { attack: 2.3, guard: 1.6, back: 1.6, sweep: 1.3, takedown: 0.4 }, loves: { closed: 1.4, open: 1.4, legs: 1.5, back: 1.4 },
    best: { name: 'Submissions from guard', re: /arm ?bar|triangle|heel|omoplata|kimura|rear naked/i }, kit: 'coral', venue: 'rain',
  },
  bia: {
    real: true, name: 'Beatriz Mesquita', short: 'Mesquita', style: 'Technical all-rounder', wt: 62, from: 'Brazil',
    about: 'Many-time IBJJF world champion and ADCC champion. Clean passes, mounted attacks, armbars.',
    a: { t: 5, g: 6, p: 6, c: 6, s: 6, i: 6 },
    likes: { pass: 1.5, attack: 1.6, back: 1.6, sweep: 1.4, control: 1.2 }, loves: { mount: 1.6, back: 1.5, closed: 1.3 },
    best: { name: 'Mounted armbar and back', re: /arm ?bar|mount|back control|rear naked/i }, kit: 'orchid', venue: 'moon',
  },
  royce: {
    real: true, name: 'Royce Gracie', short: 'Royce', style: 'Patient closed guard', wt: 80, from: 'Brazil',
    about: 'Winner of UFC 1, 2 and 4. Waits in the closed guard, then finds the arm or the triangle.',
    a: { t: 3, g: 7, p: 4, c: 5, s: 6, i: 6 },
    likes: { guard: 1.6, attack: 1.9, control: 1.2, takedown: 0.9, back: 1.4 }, loves: { closed: 2.4, mount: 1.4, back: 1.4 },
    best: { name: 'Closed guard submissions', re: /closed guard|triangle|arm ?bar|rear naked|mount/i }, kit: 'dove', venue: 'snow',
  },
};
/** Does this action belong to their signature game? */
export const isBest = (opp, act) => !!opp.best && act.type !== 'defend' && opp.best.re.test(act.type === 'move' ? `${act.old || act.name} ${act.dest.old || act.dest.name}` : act.sub?.name || '');
/** 1 to 3: how hard they are before levels and settings. */
export const tier = opp => { const s = Object.values(opp.a).reduce((x, y) => x + y, 0); return s < 27 ? 1 : s < 34 ? 2 : 3; };
