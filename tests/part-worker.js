// Runs one independent part of the checks off the main thread, so the slow parts go side by side. See checks.js.
import { loadGraph } from '../src/data/load.js';
import { extraChecks } from './extra-checks.js';
import { giChecks, giMatches } from './gi-checks.js';

const PARTS = { extra: extraChecks, gi: giChecks, matches: giMatches };
onmessage = ({ data }) => (async () => {
  const g = await loadGraph(new URL('../data/GrappleMap.txt', import.meta.url)), out = [];
  await PARTS[data](g, (what, ok, note = '') => out.push([what, !!ok, String(note)])); postMessage(out);
})().catch(e => setTimeout(() => { throw e; })); // so the page hears about it
