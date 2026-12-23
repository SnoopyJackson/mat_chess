// The music and sound panel, opened from any screen by a [data-sound] button.
import { TRACKS } from '../audio/tracks.js';
import { $, esc, onAct } from './dom.js';

export function soundPanel(sound, onImpacts) {
  const box = document.createElement('dialog'); box.className = 'sound'; document.body.append(box);
  const row = (id, name, sub) => `<button class="option" data-act="track" data-v="${id}" aria-pressed="${sound.set.music && sound.set.track === id}"><span class="name"><b>${esc(name)}</b><small>${esc(sub)}</small></span></button>`;
  const draw = () => {
    const s = sound.set, top = box.scrollTop;
    box.innerHTML = `<header><h2>Music and sound</h2><button data-act="close">Close</button></header>
      <button class="go wide" data-act="toggle">${s.music ? 'Turn music off' : 'Turn music on'}</button>
      <label>Music volume<input type="range" id="vol" min="0" max="1" step="0.05" value="${s.volume}"></label><label>Effects volume<input type="range" id="fx" min="0" max="1" step="0.05" value="${s.effects}"></label>
      <label class="check"><input type="checkbox" id="impacts" ${s.impacts ? 'checked' : ''}> Camera shake and slow motion</label>
      <h3>Tracks</h3><div class="list">${row('auto', 'Automatic', 'Changes with the screen and the opponent')}${TRACKS.map(t => row(t.id, t.name, t.mood)).join('')}</div>
      <h3>Your music</h3>${sound.songs.length ? `<div class="list">${sound.songs.map(f => `<div class="own">${row(`own${f.id}`, f.name, 'Your file')}<button data-act="remove" data-v="${f.id}" aria-label="Remove ${esc(f.name)}">Remove</button></div>`).join('')}</div>` : '<p class="note">Add songs you own, like a favourite film soundtrack. They stay in this browser.</p>'}
      ${sound.failed ? `<p class="warn">${esc(sound.failed)} could not be played. Try an MP3, M4A, OGG or WAV file.</p>` : ''}
      <label class="file">Add music files<input type="file" id="songs" accept="audio/*" multiple></label>`;
    box.scrollTop = top;
  };
  onAct(box, { close: () => box.close(), toggle: () => sound.toggle(), track: v => sound.pick(v), remove: v => sound.remove(+v) });
  box.addEventListener('input', e => { if (e.target.id === 'vol' || e.target.id === 'fx') { sound.set[e.target.id === 'vol' ? 'volume' : 'effects'] = +e.target.value; sound.levels(); } });
  box.addEventListener('change', e => { if (e.target.id === 'songs') sound.add([...e.target.files]); else if (e.target.id === 'impacts') { sound.set.impacts = e.target.checked; onImpacts(e.target.checked); sound.save(); } else { sound.save(); if (e.target.id === 'fx') sound.play('thud', 0.8); } });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  sound.onChange = () => { if (box.open) { const a = document.activeElement, sel = a?.id ? '#' + a.id : a?.dataset?.act ? `[data-act="${a.dataset.act}"]${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ''}` : null; draw(); if (sel) $(sel, box)?.focus(); } document.body.classList.toggle('music-on', sound.set.music); };
  document.addEventListener('click', e => { if (e.target.closest('[data-sound]')) { draw(); box.showModal(); } });
  sound.onChange();
}
