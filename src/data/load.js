import { parseGrappleMap } from './grapplemap.js';
import { understand } from './semantics.js';

export async function loadGraph(url = 'data/GrappleMap.txt') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load the technique data (${res.status}).`);
  return understand(parseGrappleMap(await res.text()));
}
