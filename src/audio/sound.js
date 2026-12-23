// Music and effects for the whole app. Nothing plays until the first click, as browsers require.
import { drums, effects, rack, tones } from './synth.js';
import { TRACKS, playBar } from './tracks.js';

const KEY = 'matchess-sound', AHEAD = 0.45;
/** Your own files, kept in this browser. */
const files = {
  db: () => new Promise((ok, no) => { const q = indexedDB.open('matchess-music', 1); q.onupgradeneeded = () => q.result.createObjectStore('songs', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }),
  async run(mode, fn) { const db = await files.db(); return new Promise((ok, no) => { const q = fn(db.transaction('songs', mode).objectStore('songs')); q.onsuccess = () => { ok(q.result); db.close(); }; q.onerror = () => { no(q.error); db.close(); }; }); },
};

export class Sound {
  constructor() {
    this.set = { music: false, track: 'auto', volume: 0.6, effects: 0.7, impacts: true }; try { Object.assign(this.set, JSON.parse(localStorage.getItem(KEY))); } catch { /* use defaults */ }
    this.place = 'menu'; this.mood = 'normal'; this.songs = [];
    files.run('readonly', s => s.getAll()).then(a => { this.songs = a; this.onChange?.(); }, () => {});
    const wake = () => this.wake(); for (const e of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(e, wake, true); /* iPhones only allow sound once the finger lifts */ addEventListener('keydown', wake, true);
    document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) { this.ctx.suspend(); this.tape?.pause(); } else { this.ctx.resume(); if (this.set.music && this.tapeOn) this.tape.play().catch(() => {}); } });
  }
  wake() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume(); return; }
    const ctx = this.ctx = new AudioContext(), squash = ctx.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(ctx.destination);
    this.musicOut = ctx.createGain(); this.fxOut = ctx.createGain(); this.duck = ctx.createGain(); this.musicOut.connect(this.duck); this.duck.connect(squash); this.fxOut.connect(squash);
    this.fx = rack(ctx, this.fxOut, 0.4); this.levels(); if (this.set.music) this.start();
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.set)); } catch { /* not saved */ } this.levels(); this.onChange?.(); }
  levels() { if (!this.ctx) return; this.musicOut.gain.setTargetAtTime(this.set.volume ** 1.6 * 0.6, this.ctx.currentTime, 0.05); this.fxOut.gain.setTargetAtTime(this.set.effects ** 1.6 * 1.1, this.ctx.currentTime, 0.02); }

  /** Play an effect; loud ones push the music down for a moment. */
  play(name, v = 1, extra) {
    if (!this.ctx || !this.set.effects || this.ctx.state !== 'running') return; const t = this.ctx.currentTime + 0.01; effects[name](this.fx, t, v, extra);
    if (/points|tap|gong|bell|thud/.test(name)) { const g = this.duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.5, t, 0.03); g.setTargetAtTime(1, t + 0.5, 0.35); }
  }

  /* ---------- music ---------- */
  toggle() { this.set.music = !this.set.music; if (this.set.music) this.start(); else this.stop(); this.save(); }
  pick(track) { this.set.track = track; this.set.music = true; this.stop(); this.start(); this.save(); }
  /** Which screen we are on decides what "automatic" plays. */
  at(place) { if (this.place === place) return; const was = this.current(); this.place = place; this.mood = 'normal'; if (this.set.music && this.set.track === 'auto' && this.current() !== was) { this.stop(); this.start(); } }
  current() { const s = this.set.track; if (s !== 'auto') return s; return this.place === 'learn' || this.place === 'gi' || this.place === 'atlas' ? 'dojo' : this.place === 'play' ? this.fight || 'temple' : 'montage'; }
  /** 'normal', 'soft' while a submission is being fought, 'peak' for the closing rounds. */
  feel(mood) { this.mood = mood; }
  start() {
    if (!this.ctx) return; this.stop(); const id = this.current();
    if (String(id).startsWith('own')) return this.startTape(+id.slice(3));
    const track = TRACKS.find(t => t.id === id) || TRACKS[0], bus = this.ctx.createGain(); bus.connect(this.musicOut); this.bus = bus;
    const r = rack(this.ctx, bus, 60 / track.bpm); let sec = 0, bar = 0, next = this.ctx.currentTime + 0.08;
    const tick = () => {
      if (this.ctx.currentTime > next + 1) next = this.ctx.currentTime + 0.08; // woke up late: do not rush to catch up
      while (next < this.ctx.currentTime + AHEAD) {
        if (bar === 0 && this.mood === 'peak' && !track.sections[sec].peak && track.sections.some(s => s.peak)) while (!track.sections[sec].peak) sec = (sec + 1) % track.sections.length;
        next += playBar(r, { drums, tones }, track, track.sections[sec], bar, next, this.mood === 'soft');
        if (++bar >= track.sections[sec].bars) { bar = 0; sec = (sec + 1) % track.sections.length; }
      }
    };
    tick(); this.timer = setInterval(tick, 120);
  }
  stop() {
    clearInterval(this.timer); this.tapeOn = false; this.tape?.pause();
    if (this.bus) { const b = this.bus, t = this.ctx.currentTime; b.gain.setTargetAtTime(0, t, 0.12); setTimeout(() => b.disconnect(), 900); this.bus = null; }
  }

  /* ---------- your own files ---------- */
  startTape(id) {
    const song = this.songs.find(s => s.id === id); if (!song) { this.set.track = 'auto'; return this.start(); }
    if (!this.tape) { this.tape = new Audio(); this.ctx.createMediaElementSource(this.tape).connect(this.musicOut); this.tape.addEventListener('ended', () => { const i = this.songs.findIndex(s => `own${s.id}` === this.set.track); if (i >= 0) this.pick(`own${this.songs[(i + 1) % this.songs.length].id}`); }); }
    URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(song.file); this.tape.src = this.url; this.tapeOn = true; this.failed = null;
    this.tape.play().catch(e => { if (e.name === 'NotSupportedError') { this.failed = song.name; this.onChange?.(); } });
  }
  async add(list) {
    let id = null; this.failed = null;
    for (const file of list) if (/^audio|^video\/mp4/.test(file.type) || /\.(mp3|m4a|ogg|wav|flac|aac)$/i.test(file.name)) { try { id = await files.run('readwrite', s => s.add({ name: file.name.replace(/\.\w+$/, ''), file })); } catch { this.failed = file.name; } } else this.failed = file.name;
    this.songs = await files.run('readonly', s => s.getAll()).catch(() => this.songs); if (id != null) this.pick(`own${id}`); else this.onChange?.();
  }
  async remove(id) { await files.run('readwrite', s => s.delete(id)).catch(() => {}); this.songs = this.songs.filter(s => s.id !== id); if (this.set.track === `own${id}`) { this.set.track = 'auto'; if (this.set.music) this.start(); } this.save(); }
}
