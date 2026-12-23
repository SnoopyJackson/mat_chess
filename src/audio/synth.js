// Instruments built from oscillators and noise. Everything takes a context, so the same code
// plays live and renders offline in the tests.
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'Bb4' -> frequency */
export function hz(n) { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12); }

let noiseFor = new WeakMap();
function noise(ctx) {
  if (!noiseFor.has(ctx)) { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseFor.set(ctx, b); }
  return noiseFor.get(ctx);
}
function impulse(ctx, secs, damp) {
  const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * (1 - damp * (i / n)); d[i] = y * (1 - i / n) ** 2.6; } }
  return b;
}
const gain = (ctx, v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
const filter = (ctx, type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
function osc(ctx, type, f, t, end, to, cents = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = cents; o.connect(to); o.start(t); o.stop(end); return o; }
function hiss(ctx, t, end, to) { const s = ctx.createBufferSource(); s.buffer = noise(ctx); s.loop = true; s.connect(to); s.start(t, Math.random()); s.stop(end); return s; }
/** Attack to `v`, then fall to silence over `d`. */
const pluck = (g, t, v, d, a = 0.003) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
const hold = (g, t, v, len, a, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, Math.max(t + a, t + len - r * 0.3)); g.gain.linearRampToValueAtTime(0.0001, t + len + r); };

/** Shared effects: a big hall, a tempo delay and a guitar amp. */
export function rack(ctx, out, beat) {
  const dry = gain(ctx, 1, out), hallIn = gain(ctx, 1), hall = ctx.createConvolver(); hall.buffer = impulse(ctx, 2.4, 0.86); hallIn.connect(hall); hall.connect(gain(ctx, 0.5, out));
  const echo = gain(ctx, 1), d = ctx.createDelay(2); d.delayTime.value = beat * 0.75; const back = gain(ctx, 0.36, d); echo.connect(d); d.connect(filter(ctx, 'lowpass', 2600, 0.5, back)); d.connect(gain(ctx, 0.4, out));
  const amp = ctx.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 5) * 0.8; } amp.curve = curve; amp.oversample = '2x';
  const cab = filter(ctx, 'lowpass', 3200, 0.8, gain(ctx, 0.3, dry)); amp.connect(filter(ctx, 'highpass', 90, 0.7, cab)); cab.connect(gain(ctx, 0.12, hallIn));
  return { ctx, dry, hall: hallIn, echo, amp };
}

export const drums = {
  kick(r, t, v = 1) { const { ctx } = r, g = gain(ctx, 0, r.dry); pluck(g, t, 0.7 * v, 0.3); const o = osc(ctx, 'sine', 160, t, t + 0.4, g); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); const c = gain(ctx, 0, r.dry); pluck(c, t, 0.25 * v, 0.02); hiss(ctx, t, t + 0.03, filter(ctx, 'highpass', 1800, 0.5, c)); },
  snare(r, t, v = 1) { // the big gated snare of the era: a loud room that is cut off short
    const { ctx } = r, g = gain(ctx, 0, r.dry); pluck(g, t, 0.6 * v, 0.17); hiss(ctx, t, t + 0.22, filter(ctx, 'bandpass', 2600, 0.4, g));
    const b = gain(ctx, 0, r.dry); pluck(b, t, 0.42 * v, 0.12); osc(ctx, 'triangle', 215, t, t + 0.15, b).frequency.exponentialRampToValueAtTime(150, t + 0.08);
    const room = gain(ctx, 0, r.dry); room.gain.setValueAtTime(0.0001, t); room.gain.linearRampToValueAtTime(0.17 * v, t + 0.012); room.gain.setValueAtTime(0.14 * v, t + 0.19); room.gain.linearRampToValueAtTime(0.0001, t + 0.235); hiss(ctx, t, t + 0.25, filter(ctx, 'lowpass', 5200, 0.4, room));
  },
  hat(r, t, v = 1, open = false) { const g = gain(r.ctx, 0, r.dry), d = open ? 0.24 : 0.04; pluck(g, t, 0.24 * v, d, 0.001); hiss(r.ctx, t, t + d + 0.03, filter(r.ctx, 'highpass', 7800, 0.7, g)); },
  tom(r, t, v = 1, f = 150) { const g = gain(r.ctx, 0, r.dry); g.connect(gain(r.ctx, 0.3, r.hall)); pluck(g, t, 0.6 * v, 0.36); osc(r.ctx, 'sine', f * 1.6, t, t + 0.42, g).frequency.exponentialRampToValueAtTime(f, t + 0.09); },
  taiko(r, t, v = 1, f = 62) { const { ctx } = r, g = gain(ctx, 0, r.dry); g.connect(gain(ctx, 0.5, r.hall)); pluck(g, t, 0.9 * v, 0.75); osc(ctx, 'sine', f * 2.1, t, t + 0.85, g).frequency.exponentialRampToValueAtTime(f, t + 0.08); const s = gain(ctx, 0, g); pluck(s, t, 0.4 * v, 0.05); hiss(ctx, t, t + 0.07, filter(ctx, 'bandpass', 700, 0.8, s)); },
  crash(r, t, v = 1) { const g = gain(r.ctx, 0, r.dry); g.connect(gain(r.ctx, 0.3, r.hall)); pluck(g, t, 0.36 * v, 1.7); hiss(r.ctx, t, t + 1.8, filter(r.ctx, 'highpass', 4200, 0.4, g)); },
  gong(r, t, v = 1) { const g = gain(r.ctx, 0, r.dry); g.connect(gain(r.ctx, 0.7, r.hall)); pluck(g, t, 0.17 * v, 4.2, 0.02); [98, 147.6, 203, 262.5, 331, 417].forEach((f, i) => osc(r.ctx, 'sine', f, t, t + 4.4, gain(r.ctx, 1 / (1 + i * 0.4), g), i * 3)); },
};

export const tones = {
  bass(r, t, len, n, v = 1) { const { ctx } = r, g = gain(ctx, 0, r.dry), f = filter(ctx, 'lowpass', 300, 5, g); f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(260, t + Math.min(0.2, len)); hold(g, t, 0.2 * v, len * 0.86, 0.005, 0.03); osc(ctx, 'sawtooth', hz(n), t, t + len + 0.1, f); osc(ctx, 'square', hz(n) / 2, t, t + len + 0.1, gain(ctx, 0.5, f)); },
  pad(r, t, len, notes, v = 1) { const { ctx } = r, g = gain(ctx, 0, r.dry), f = filter(ctx, 'lowpass', 1050, 0.6, g); g.connect(gain(ctx, 0.5, r.hall)); hold(g, t, (0.085 * v) / Math.sqrt(notes.length / 3), len, 0.28, 0.4); for (const n of notes) for (const c of [-9, 8]) osc(ctx, 'sawtooth', hz(n), t, t + len + 0.5, f, c); },
  brass(r, t, len, n, v = 1) { // the heroic lead: two detuned saws whose filter opens like a blown note
    const { ctx } = r, g = gain(ctx, 0, r.dry), f = filter(ctx, 'lowpass', 700, 1.6, g); g.connect(gain(ctx, 0.4, r.hall)); g.connect(gain(ctx, 0.5, r.echo));
    f.frequency.setValueAtTime(650, t); f.frequency.linearRampToValueAtTime(4600, t + 0.07); f.frequency.linearRampToValueAtTime(2700, t + Math.max(0.1, len)); hold(g, t, 0.16 * v, len * 0.95, 0.018, 0.09);
    const os = [-7, 7].map(c => osc(ctx, 'sawtooth', hz(n), t, t + len + 0.2, f, c)); osc(ctx, 'square', hz(n) / 2, t, t + len + 0.2, gain(ctx, 0.3, f));
    if (len > 0.45) { const l = ctx.createOscillator(), lg = gain(ctx, 0); l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t + 0.22); lg.gain.linearRampToValueAtTime(13, t + 0.5); l.connect(lg); os.forEach(o => lg.connect(o.detune)); l.start(t); l.stop(t + len + 0.2); }
  },
  arp(r, t, len, n, v = 1) { const { ctx } = r, g = gain(ctx, 0, r.dry), f = filter(ctx, 'lowpass', 2300, 2, g); g.connect(gain(ctx, 0.45, r.echo)); pluck(g, t, 0.075 * v, Math.max(0.12, len)); osc(ctx, 'square', hz(n), t, t + len + 0.2, f, 4); },
  guitar(r, t, len, n, v = 1, mute = false) { const { ctx } = r, g = gain(ctx, 0, r.amp), f = filter(ctx, 'lowpass', mute ? 800 : 2600, 0.8, g); if (mute) pluck(g, t, 0.5 * v, 0.1); else hold(g, t, 0.36 * v, len, 0.008, 0.06); for (const k of [1, 1.4983, 2]) osc(ctx, 'sawtooth', hz(n) * k, t, t + len + 0.15, f, k * 3 - 5); },
  flute(r, t, len, n, v = 1) { // breathy bamboo flute that slides up into the note
    const { ctx } = r, g = gain(ctx, 0, r.dry), F = hz(n); g.connect(gain(ctx, 0.8, r.hall)); g.connect(gain(ctx, 0.35, r.echo)); hold(g, t, 0.2 * v, len * 0.95, 0.07, 0.16);
    const o = osc(ctx, 'sine', F, t, t + len + 0.3, g); o.frequency.setValueAtTime(F * 0.94, t); o.frequency.exponentialRampToValueAtTime(F, t + 0.1); osc(ctx, 'triangle', F * 2, t, t + len + 0.3, gain(ctx, 0.1, g)); hiss(ctx, t, t + len + 0.3, filter(ctx, 'bandpass', F * 2, 5, gain(ctx, 0.16, g)));
    const l = ctx.createOscillator(), lg = gain(ctx, 0); l.frequency.value = 5; lg.gain.setValueAtTime(0, t + 0.25); lg.gain.linearRampToValueAtTime(18, t + 0.7); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + len + 0.3);
  },
  koto(r, t, len, n, v = 1) { const { ctx } = r, g = gain(ctx, 0, r.dry), F = hz(n); g.connect(gain(ctx, 0.5, r.hall)); g.connect(gain(ctx, 0.25, r.echo)); pluck(g, t, 0.2 * v, 1.3); osc(ctx, 'triangle', F, t, t + 1.4, g); const h = gain(ctx, 0, g); pluck(h, t, 0.5, 0.25); osc(ctx, 'sawtooth', F, t, t + 0.3, filter(ctx, 'lowpass', F * 5, 1, h)); },
};

/* ---------- effects ---------- */
const burst = (r, t, v, d, type, f, q = 0.8, to = null) => { const g = gain(r.ctx, 0, r.dry); if (to) g.connect(gain(r.ctx, to, r.hall)); pluck(g, t, v, d); return [hiss(r.ctx, t, t + d + 0.05, filter(r.ctx, type, f, q, g)), g]; };
export const effects = {
  dice(r, t, _, secs = 0.95) { for (let i = 0, x = 0; x < secs; i++) { burst(r, t + x, 0.34 * (1 - x / secs * 0.5), 0.022, 'bandpass', 1700 + Math.random() * 1900, 3); x += 0.045 + 0.13 * (x / secs) + Math.random() * 0.03; } },
  land(r, t) { burst(r, t, 0.5, 0.05, 'bandpass', 1300, 2); drums.tom(r, t, 0.35, 90); },
  grab(r, t, v = 1) { burst(r, t, 0.22 * v, 0.09, 'bandpass', 950, 1); burst(r, t + 0.05, 0.12 * v, 0.07, 'bandpass', 1700, 1); },
  move(r, t, v = 1) { const g = gain(r.ctx, 0, r.dry), f = filter(r.ctx, 'bandpass', 300, 1.1, g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.16); g.gain.linearRampToValueAtTime(0.0001, t + 0.42); f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1250, t + 0.18); f.frequency.linearRampToValueAtTime(350, t + 0.42); hiss(r.ctx, t, t + 0.45, f); },
  thud(r, t, v = 1) { drums.taiko(r, t, 0.55 + 0.6 * v, 52); burst(r, t, 0.35 * v, 0.13, 'lowpass', 850, 0.6, 0.4); if (v > 0.7) burst(r, t + 0.01, 0.22 * v, 0.3, 'bandpass', 420, 0.5, 0.6); },
  good(r, t) { tones.brass(r, t, 0.12, 'D4', 0.8); tones.brass(r, t + 0.12, 0.3, 'A4', 0.9); },
  bad(r, t) { tones.brass(r, t, 0.14, 'D3', 0.9); tones.brass(r, t + 0.14, 0.32, 'C#3', 0.9); },
  points(r, t) { ['D4', 'A4', 'D5'].forEach((n, i) => tones.brass(r, t + i * 0.1, i === 2 ? 0.7 : 0.1, n, 1.05)); drums.kick(r, t + 0.2, 0.9); drums.crash(r, t + 0.2, 0.8); },
  minor(r, t) { tones.koto(r, t, 0.3, 'A5'); tones.koto(r, t + 0.09, 0.3, 'D6'); },
  whistle(r, t) { const g = gain(r.ctx, 0, r.dry); hold(g, t, 0.09, 0.42, 0.01, 0.04); osc(r.ctx, 'sine', 2550, t, t + 0.5, g); osc(r.ctx, 'sine', 2790, t, t + 0.5, g); },
  bell(r, t, times = 1) { for (let k = 0; k < times; k++) { const g = gain(r.ctx, 0, r.dry), s = t + k * 0.32; g.connect(gain(r.ctx, 0.4, r.hall)); pluck(g, s, 0.2, 1.9); [523, 1187, 1571, 2210, 3140].forEach((f, i) => osc(r.ctx, 'sine', f, s, s + 2, gain(r.ctx, 1 / (1 + i * 0.7), g))); } },
  gong(r, t) { drums.gong(r, t, 1.6); drums.taiko(r, t, 1); },
  heart(r, t) { for (const k of [0, 0.24, 0.95, 1.19]) drums.taiko(r, t + k, k % 0.95 ? 0.35 : 0.55, 40); },
  tap(r, t) { for (const k of [0, 0.17, 0.34]) { burst(r, t + k, 0.55, 0.05, 'bandpass', 750, 0.9, 0.3); drums.tom(r, t + k, 0.5, 110); } },
  crowd(r, t, v = 1) { // many voices: noise through moving vowel bands
    const len = 1.2 + 1.7 * v, g = gain(r.ctx, 0, r.dry); g.connect(gain(r.ctx, 0.5, r.hall)); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.22); g.gain.setTargetAtTime(0.0001, t + 0.5 * len, len * 0.2);
    for (const [f, q, a] of [[480, 2.2, 1], [820, 2.6, 0.8], [1250, 3, 0.45], [2500, 2, 0.16]]) { const b = filter(r.ctx, 'bandpass', f, q, gain(r.ctx, a, g)); b.frequency.setValueAtTime(f * 0.85, t); b.frequency.linearRampToValueAtTime(f * 1.12, t + 0.35); b.frequency.linearRampToValueAtTime(f * 0.9, t + len); hiss(r.ctx, t, t + len + 0.6, b); }
  },
};
