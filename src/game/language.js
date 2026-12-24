// Understands moves typed in plain words by scoring them against what is possible right now.
import { also } from '../data/aliases.js';
const SYNONYMS = [
  [/tackle|blast|level change|shoot|shot|bring (him|her|them) down/g, ' takedown double leg single '], [/get (up|to my feet)|stand (back )?up/g, ' stand up '],
  [/(get|go) (to|for|on) (his|her|their|the) back|backtake/g, ' back take '], [/get past|get around|around (his|her|their) (legs|guard)/g, ' pass '],
  [/get out|survive|run away|bail/g, ' escape '], [/strangle|squeeze|tap|submit|crank/g, ' finish '], [/rest|wait|breathe|recover|hold/g, ' brace breathe '],
  [/arm ?bar/g, ' armbar '], [/rnc/g, ' rear naked choke '], [/crush|smash|weight/g, ' pressure '], [/half ?guard/g, ' half guard '],
  [/\brdlr\b/g, ' reverse de la riva '], [/\bdlr\b/g, ' de la riva '], [/\bslx\b|ashi/g, ' single leg x ashi '], [/\bkob\b/g, ' knee on belly '], [/mata ?leao/g, ' rear naked choke '], [/torr?eando|bull ?fighter/g, ' toreando bull fighter '],
  [/jump guard/g, ' pull guard '], [/shrimp|elbow (knee )?escape/g, ' hip escape '], [/upa\b/g, ' bridge roll '], [/technical stand/g, ' stand up '], [/\bz ?guard|knee ?shield/g, ' z guard knee shield '],
];
const STOP = new Set('i a an the to my his her their them him of and then with w vs on in into for from go try attempt do want get take his now at it'.split(' '));
export const words = s => s.toLowerCase().replace(/[^a-z0-9¼¾]+/g, ' ').split(' ').filter(w => w && !STOP.has(w));

export function near(a, b) { // equal, prefix, or one typo per four letters
  if (a === b) return 1;
  if (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a))) return 0.85;
  const max = Math.floor(Math.max(a.length, b.length) / 4);
  if (!max || Math.abs(a.length - b.length) > max) return 0;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = row[j]; row[j] = Math.min(t + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1)); diag = t; }
  }
  return row[b.length] <= max ? 0.7 : 0;
}

/** Options ranked by how well they match the text; empty when nothing fits. */
export function understandMove(text, options, kinds) {
  let t = ' ' + text.toLowerCase() + ' ';
  for (const [re, to] of SYNONYMS) t = t.replace(re, m => m + to);
  const query = [...new Set(words(t))];
  if (!query.length) return [];
  const plain = [...new Set(words(text))];
  const score = (q, target, weight) => { const w = words(target); return q.reduce((s, x) => s + Math.max(0, ...w.map(y => near(x, y))) * weight, 0); };
  const other = o => (o.type && o.type !== 'move' && !o.sub ? '' : also(`${o.name} ${o.old || ''} ${o.dest?.name || ''}`));
  const hits = options.map(o => [o, score(query, o.name, 3) + score(query, kinds[o.kind].name, 1.6) + (o.dest ? score(query, o.dest.name + ' ' + (o.old || '') + ' ' + (o.dest.title || '') + ' ' + o.dest.tags.join(' ').replace(/_/g, ' '), 1.2) : 0) + score(plain, other(o), 1.2)])
    .filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1] || b[0].chance - a[0].chance);
  // Every plain word should count: "pull guard" is not a question about every guard there is.
  const all = o => { const w = words(`${o.name} ${kinds[o.kind].name} ${o.old || ''} ${o.dest ? o.dest.name + ' ' + (o.dest.title || '') + ' ' + o.dest.tags.join(' ').replace(/_/g, ' ') : ''} ${other(o)}`); return plain.every(q => w.some(y => near(q, y))); };
  const full = hits.filter(x => all(x[0])), list = full.length ? full : hits, best = list.filter(x => x[1] >= list[0][1] * 0.45).map(x => x[0]); best.full = full.length > 0; return best; // full: every word was found
}
