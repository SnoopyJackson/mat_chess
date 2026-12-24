// Works out movements away from the page, newest wishes first, so nothing freezes while you play.
import { glide } from './films.js';

let queue = [], busy = false;
const step = () => {
  const job = queue.shift(); if (!job) { busy = false; return; }
  let frames = null; try { frames = glide(...job.ends); } catch { /* the page makes this one itself */ }
  postMessage({ id: job.id, frames }); setTimeout(step, 0);
};
onmessage = ({ data }) => { queue = data; if (!busy) { busy = true; step(); } };
