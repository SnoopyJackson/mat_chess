// Who makes a movement happen? The graph can be walked in both directions, but a film played backwards is not
// always a technique: the reverse of a guard pass is the passer walking back out by himself. A move is offered
// only to the player whose own body does the work.
import { J } from './grapplemap.js';
import { at, effort } from './anatomy.js';

const FALLS = /throw|takedown|take ?down|sweep|roll|flip|trip|toss|uchi|gari|goshi|otoshi|nage|gaeshi|seoi|jump|imanari|kick|launch|topple|upa|drag|shoot|snap|blast|choke|strike|scissor|drill|pull guard|kimura|triangle|arm ?bar|guillotine|heel|knee ?bar|toe|calf|crank|necktie|darce|plata|submit|finish|crush|twister|spladle|berimbolo|spiral|inver/i;
const hips = (f, p) => at(f, p, J.Core)[1];

/** What each player does in a film: { share: how much of the movement is player p's, me, them: metres, up, lift: how far p's and the other's hips rise }. */
export function work(frames, p) {
  const me = effort(frames, p), them = effort(frames, 1 - p), a = frames[0], b = frames[frames.length - 1];
  return { me, them, share: me / (me + them || 1), up: hips(b, p) - hips(a, p), lift: hips(b, 1 - p) - hips(a, 1 - p) };
}
/** Can player p take a transition back? Nobody un-falls, and nobody makes the other one let go by moving a little. */
export function takesBack(edge, p) { // p as in the edge's own frames
  if (FALLS.test(edge.title) || edge.own || edge.fromT.swap !== edge.toT.swap) return false;
  const q = work([...edge.frames].reverse(), p);
  return q.share >= 0.55 && Math.abs(q.lift) < 0.15 && q.up < 0.3;
}
/** A transition nobody is named for belongs to the one who does it; to both when they do it together. */
export function drives(edge, p, back = false) {
  const q = work(edge.frames, p); // the same share in both directions
  return q.share >= 0.42 || (q.me + q.them < 0.3 && q.share >= 0.3);
}
/** A small adjustment: from underneath a pin, only what the one underneath does. */
export function adjusts(a, b, p, pinned) { const q = work([a, b], p); return q.share >= (pinned ? 0.52 : 0.42) && Math.abs(q.lift) < 0.25; }
export const STRIKE = /strike|roundhouse|forearm block|punch/i;
