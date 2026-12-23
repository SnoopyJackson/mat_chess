// Four original pieces in the spirit of late-80s fight films: montage synths, gated drums, power
// chords, temple percussion. A melody is written as "note:beats", with - for a rest and | for a bar.
const line = s => { let at = 0; return s.replace(/\|/g, ' ').trim().split(/\s+/).map(x => { const [n, d] = x.split(':'), e = { at, len: +d, n }; at += +d; return e; }).filter(e => e.n !== '-'); };
const chord = { Dm: ['D3', 'F3', 'A3'], Bb: ['Bb2', 'D3', 'F3'], F: ['F3', 'A3', 'C4'], C: ['C3', 'E3', 'G3'], Gm: ['G2', 'Bb2', 'D3'], A: ['A2', 'C#3', 'E3'], Am: ['A2', 'C3', 'E3'], G: ['G2', 'B2', 'D3'], Em: ['E3', 'G3', 'B3'], E: ['E3', 'G#3', 'B3'], Dsus: ['D3', 'G3', 'A3'], Cadd: ['C3', 'D3', 'G3'], Drone: ['E2', 'B2', 'E3'], Fmaj: ['F2', 'C3', 'E3'] };
const root = { Dm: 'D2', Bb: 'Bb1', F: 'F2', C: 'C2', Gm: 'G1', A: 'A1', Am: 'A1', G: 'G1', Em: 'E2', E: 'E2', Dsus: 'D2', Cadd: 'C2', Drone: 'E2', Fmaj: 'F1' };
const up = n => n.replace(/\d/, d => +d + 1);

// Drum patterns: sixteen steps a bar. x hit, o soft or open.
const beats = {
  none: {}, build: { kick: 'x...x...x...x...', hat: '..o...o...o...o.' },
  drive: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.o.x.o.x.o.x.o.' },
  big: { kick: 'x..x..x.x..x..x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.o.' },
  fill: { kick: 'x...x...x.......', snare: '....x.......x.xx', tom: '........xx.xx...' },
  temple: { taiko: 'x.....x...o.x...' }, temple2: { taiko: 'x..x..x.x.o.xxo.', hat: '....o.......o...', },
  march: { taiko: 'x.....x.x.......', kick: 'x.......x.......', snare: '....x.......x...', hat: '..o...o...o...o.' },
  race: { kick: 'x.x...x.x.x...x.', snare: '....x.......x...', hat: 'xoxoxoxoxoxoxoxo' }, half: { kick: 'x.......', snare: '........x.......', hat: 'x...o...x...o...' },
};

export const TRACKS = [
  { id: 'montage', name: 'Road to the Final', mood: 'Training montage', bpm: 118, sections: [
    { chords: 'Dm Dm Bb C', beat: 'build', bass: 'eighth', arp: 1, pad: 1, bars: 4 },
    { chords: 'Dm Bb F C', beat: 'drive', bass: 'eighth', arp: 1, pad: 1, bars: 8, lead: line('- :0 D4:1.5 F4:.5 G4:1 A4:1 | F4:3 -:1 | A4:1.5 G4:.5 F4:1 C4:1 | E4:3 -:1 | D4:1.5 F4:.5 A4:1 C5:1 | Bb4:2 A4:1 G4:1 | F4:1 A4:1 C5:2 | E4:1 G4:1 E4:2'.replace('- :0 ', '')) },
    { chords: 'Bb C Dm F Bb C Dm C', beat: 'big', bass: 'gallop', guitar: 'hold', pad: 1, arp: 1, bars: 8, peak: 1, crash: 1, lead: line('F5:1.5 G5:.5 A5:2 | G5:1 E5:1 C5:1 D5:1 | F5:1.5 E5:.5 D5:2 | C5:1 F5:1 A5:2 | D5:1 F5:1 Bb5:1.5 A5:.5 | G5:1.5 A5:.5 G5:2 | A5:1 F5:.5 E5:.5 D5:2 | E5:1 G5:1 C6:2') },
    { chords: 'Gm Dm Bb A', beat: 'half', bass: 'long', pad: 1, arp: 1, bars: 4, lead: line('Bb4:2 D5:2 | A4:3 -:1 | D5:1 F5:1 G5:1 F5:1 | E5:4') },
    { chords: 'Bb C Dm F Bb C Dm Dm', beat: 'big', bass: 'gallop', guitar: 'hold', pad: 1, bars: 8, peak: 1, crash: 1, lead: line('A5:1.5 G5:.5 F5:1 D5:1 | E5:1 G5:1 C6:2 | A5:1.5 F5:.5 D5:2 | C6:1 A5:1 F5:2 | Bb5:1 A5:1 F5:1 G5:1 | G5:1 A5:.5 G5:.5 E5:2 | F5:1 E5:1 D5:2 | D5:3 -:1') },
  ] },
  { id: 'temple', name: 'Stone Courtyard', mood: 'Dark and patient', bpm: 88, sections: [
    { chords: 'Drone Drone Drone Drone', beat: 'temple', pad: 1, bars: 4, gong: 1, flute: line('-:2 E5:2 | F5:1 E5:3 | -:1 B4:1 C5:1 B4:1 | E4:4') },
    { chords: 'Drone Drone Fmaj Drone', beat: 'temple2', pad: 1, koto: 1, bass: 'long', bars: 8, flute: line('E5:1.5 F5:.5 A5:2 | B5:3 -:1 | C6:1 B5:1 A5:1 F5:1 | E5:4 | -:2 B4:1 C5:1 | E5:2 F5:2 | A5:1 F5:1 E5:1 C5:1 | B4:4') },
    { chords: 'Drone Fmaj Drone Fmaj Am G Fmaj E', beat: 'march', bass: 'eighth', guitar: 'chug', koto: 1, pad: 1, bars: 8, peak: 1, gong: 1, lead: line('E4:1.5 F4:.5 A4:2 | C5:1.5 B4:.5 A4:2 | B4:1 C5:1 E5:2 | F5:1 E5:1 C5:2 | A4:1 C5:1 E5:2 | D5:1.5 B4:.5 G4:2 | A4:1 C5:1 F5:2 | E5:4') },
  ] },
  { id: 'final', name: 'Last Round', mood: 'Fast and desperate', bpm: 140, sections: [
    { chords: 'Am Am F G', beat: 'build', guitar: 'chug', bass: 'sixteenth', bars: 4 },
    { chords: 'Am F G Em', beat: 'race', guitar: 'chug', bass: 'sixteenth', arp: 1, bars: 8, lead: line('A4:1 -:.5 A4:.5 C5:1 E5:1 | F5:2 E5:1 C5:1 | D5:1.5 B4:.5 G4:2 | B4:1 G4:1 E4:2 | A4:1 -:.5 C5:.5 E5:1 A5:1 | G5:1 F5:1 C5:2 | D5:1 G5:1 B5:1 G5:1 | E5:4') },
    { chords: 'F G Am Am F G C E', beat: 'big', guitar: 'hold', bass: 'gallop', pad: 1, arp: 1, bars: 8, peak: 1, crash: 1, lead: line('C6:1.5 A5:.5 F5:2 | B5:1.5 G5:.5 D5:2 | C6:1 B5:1 A5:2 | E5:1 A5:1 C6:2 | A5:1 C6:1 A5:1 F5:1 | G5:1 B5:1 D6:2 | C6:1.5 B5:.5 G5:2 | G#5:2 B5:2') },
  ] },
  { id: 'dojo', name: 'Empty Dojo', mood: 'Calm, for studying', bpm: 68, sections: [
    { chords: 'Dsus Bb Cadd Dsus', beat: 'none', pad: 0.8, koto: 0.6, bars: 8, flute: line('-:4 | D5:2 F5:2 | G5:3 -:1 | -:4 | A5:2 G5:2 | F5:3 D5:1 | C5:4 | -:4') },
    { chords: 'Gm Bb Dsus Cadd', beat: 'none', pad: 0.8, koto: 0.6, bars: 8, flute: line('-:4 | -:2 A4:1 C5:1 | D5:4 | -:4 | F5:2 D5:2 | C5:3 A4:1 | G4:4 | -:4') },
  ] },
];

/** Schedules one bar of a section. `soft` thins the arrangement for tense, quiet moments. */
export function playBar(r, { drums, tones }, track, sec, bar, t, soft = false) {
  const beat = 60 / track.bpm, six = beat / 4, cs = sec.chords.split(' '), c = cs[bar % cs.length], notes = chord[c], low = root[c], last = bar === sec.bars - 1;
  if (bar === 0 && sec.crash) drums.crash(r, t); if (bar === 0 && sec.gong) drums.gong(r, t);
  const pat = beats[last && /drive|big|race/.test(sec.beat) ? 'fill' : sec.beat];
  for (const k in pat) if (!(soft && (k === 'snare' || k === 'hat'))) [...pat[k]].forEach((h, i) => { if (h === '.') return; const v = h === 'o' ? 0.55 : 1, s = t + i * six; if (k === 'hat') drums.hat(r, s, v, h === 'o' && i % 4 === 2); else if (k === 'tom') drums.tom(r, s, 0.9, 190 - i * 8); else if (k === 'taiko') drums.taiko(r, s, v, i % 8 ? 74 : 60); else drums[k](r, s, v); });
  if (sec.pad) tones.pad(r, t, beat * 4, [...notes, up(notes[0])], sec.pad);
  const steps = { eighth: 8, sixteenth: 16, long: 1 }[sec.bass];
  if (steps) for (let i = 0; i < steps; i++) tones.bass(r, t + i * beat * 4 / steps, beat * 4 / steps, i % 8 === 7 ? up(low) : low, steps === 16 && i % 2 ? 0.7 : 1);
  if (sec.bass === 'gallop') for (let i = 0; i < 16; i++) if (i % 4 !== 1) tones.bass(r, t + i * six, six * (i % 4 ? 1 : 2), i === 14 ? up(low) : low, i % 4 ? 0.8 : 1);
  if (sec.guitar && !soft) { if (sec.guitar === 'hold') tones.guitar(r, t, beat * 3.8, up(low), 0.9); else for (let i = 0; i < 16; i++) if (i % 8 === 0) tones.guitar(r, t + i * six, six * 1.8, up(low), 1); else if (i % 8 !== 1 && i % 4 !== 3) tones.guitar(r, t + i * six, six, up(low), 0.85, true); }
  if (sec.arp) { const a = [...notes, up(notes[0]), up(notes[1]), up(notes[0]), notes[2], notes[1]]; for (let i = 0; i < 16; i++) tones.arp(r, t + i * six, six, up(a[i % 8]), i % 4 ? 0.7 : 1); }
  if (sec.koto) { const a = c === 'Drone' ? ['E4', 'F4', 'A4', 'B4', 'C5', 'B4'] : [...notes, up(notes[0]), notes[2], notes[1]].map(up); [0, 1.5, 2, 3, 3.5].forEach((b, i) => { if ((bar + i) % 4 !== 3) tones.koto(r, t + b * beat, beat, a[(i + bar * 2) % a.length], sec.koto); }); }
  for (const [part, v] of [['lead', 'brass'], ['flute', 'flute']]) for (const e of sec[part] || []) if (e.at >= bar * 4 && e.at < bar * 4 + 4 && !(soft && v === 'brass')) tones[v](r, t + (e.at - bar * 4) * beat, e.len * beat, e.n);
  return beat * 4;
}
