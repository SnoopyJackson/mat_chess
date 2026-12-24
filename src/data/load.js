import { parseGrappleMap } from './grapplemap.js';
import { understand } from './semantics.js';

/** GrappleMap, then our own additions in the same format (MatChess.txt, next to it). */
export async function loadGraph(url = 'data/GrappleMap.txt') {
  const texts = await Promise.all([url, String(url).replace('GrappleMap.txt', 'MatChess.txt')].map(async u => {
    const res = await fetch(u);
    if (!res.ok) throw new Error(`Could not load the technique data (${res.status}).`);
    return res.text();
  }));
  return understand(parseGrappleMap(...texts));
}
