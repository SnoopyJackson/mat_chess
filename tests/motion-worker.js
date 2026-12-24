// Measures many movements off the main thread. job = { id, frames } or { id, ends } (an adjustment still to be worked out).
import { glide } from '../src/data/films.js';
import { motion, rest } from './motion.js';
onmessage = ({ data }) => { const frames = data.frames || glide(...data.ends); postMessage({ id: data.id, ...motion(frames, data.sub), ends: Math.max(rest(frames[0]), rest(frames[frames.length - 1])), n: frames.length }); };
