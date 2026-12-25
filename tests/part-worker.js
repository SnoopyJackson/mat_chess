// Runs one independent part of the checks off the main thread, so the slow parts go side by side. See checks.js.
// The parts are loaded after the message came in: gi-checks.js waits for the film file, and a message sent meanwhile would be lost.
const PARTS = { extra: ['./extra-checks.js', 'extraChecks'], gi: ['./gi-checks.js', 'giChecks'], matches: ['./gi-checks.js', 'giMatches'] };
onmessage = ({ data }) => (async () => {
  const [file, name] = PARTS[data], [{ loadGraph }, part] = await Promise.all([import('../src/data/load.js'), import(file)]);
  const g = await loadGraph(new URL('../data/GrappleMap.txt', import.meta.url)), out = [];
  await part[name](g, (what, ok, note = '') => out.push([what, !!ok, String(note)])); postMessage(out);
})().catch(e => setTimeout(() => { throw e; })); // so the page hears about it
