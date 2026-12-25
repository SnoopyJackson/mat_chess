// Gi movements worked out ahead of time (tests/gi-films.js makes them) and stored in data/gi-films.bin,
// in millimetres. Each number is how far a joint strays from moving straight on, so most fit in one byte.
import { FRAME } from '../data/grapplemap.js';

const SWAP = 1, FREE = 2, HIGH = 4 /* the higher flags count 256 moves each */, FAR = -128, HEAD = 6;
/** list: [{ id, swap, free, letGo, frames }] -> bytes */
export function pack(list) {
  const out = [list.length >> 8, list.length & 255], word = v => out.push((v >> 8) & 255, v & 255);
  for (const { id, swap, free, letGo, frames } of list) {
    out.push(id & 255, (swap ? SWAP : 0) | (free ? FREE : 0) | (id >> 8) * HIGH, frames.length, letGo === Infinity ? 255 : letGo); const at = out.length; out.push(0, 0, 0); let p = null, q = null;
    for (const f of frames) { const now = Int16Array.from(f, v => Math.round(v * 1000)); for (let k = 0; k < FRAME; k++) { if (!p) { word(now[k]); continue; } const d = now[k] - (q ? 2 * p[k] - q[k] : p[k]); if (d > -128 && d < 128) out.push(d & 255); else { out.push(FAR & 255); word(now[k]); } } q = p; p = now; }
    const size = out.length - at - 3; out[at] = size >> 16; out[at + 1] = (size >> 8) & 255; out[at + 2] = size & 255;
  }
  return Uint8Array.from(out);
}
/** bytes -> { '12': { free, letGo, frames() }, '12s': ... }. Frames are read when they are first needed. */
export function unpack(bytes) {
  const all = {}, count = bytes[0] * 256 + bytes[1]; let at = 2;
  for (let i = 0; i < count; i++) {
    const [low, flags, n, letGo, a, b] = bytes.subarray(at, at + HEAD), id = low + (flags >> 2) * 256, size = a * 65536 + b * 256 + bytes[at + HEAD], from = at + HEAD + 1; at = from + size;
    all[id + (flags & SWAP ? 's' : '')] = { free: !!(flags & FREE), letGo: letGo === 255 ? Infinity : letGo, frames: () => read(bytes, from, n) };
  }
  return all;
}
function read(bytes, at, n) {
  const word = () => { const v = bytes[at] * 256 + bytes[at + 1]; at += 2; return v > 32767 ? v - 65536 : v; }, frames = []; let p = null, q = null;
  for (let i = 0; i < n; i++) { const now = new Int16Array(FRAME); for (let k = 0; k < FRAME; k++) { if (!p) { now[k] = word(); continue; } const d = (bytes[at++] << 24) >> 24; now[k] = d === FAR ? word() : d + (q ? 2 * p[k] - q[k] : p[k]); } q = p; p = now; frames.push(Float32Array.from(now, v => v / 1000)); }
  return frames;
}
/** The saved films, or none if the file cannot be read: then the graph makes them itself, as rougher sketches. */
export async function loadFilms(url = new URL('../../data/gi-films.bin', import.meta.url)) {
  try { const res = await fetch(url); return res.ok ? unpack(new Uint8Array(await res.arrayBuffer())) : {}; } catch { return {}; }
}
