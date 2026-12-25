// One call to set the console up for the sweeps: import('/tests/sweep-setup.js').then(m => m.up(app)). Films survive a reload in this tab.
export async function up(app, set = 'sweep') {
  const w = window; await (await import('./worked.js')).open(app, set); [w.W, w.GF, w.NA, w.GS] = await Promise.all(['./worked.js', './gi-films.js', './natural.js', './guard-sweeps.js'].map(x => import(x)));
  const store = (k, o) => sessionStorage.setItem(k, JSON.stringify(Object.fromEntries(Object.entries(o).map(([n, x]) => [n, { ...x, frames: x.frames.map(f => [...f].map(v => Math.round(v * 1e4))) }]))));
  const fetchd = k => Object.fromEntries(Object.entries(JSON.parse(sessionStorage.getItem(k) || '{}')).map(([n, x]) => [n, { ...x, frames: x.frames.map(f => Float32Array.from(f, v => v / 1e4)) }]));
  w.BEST = fetchd(set + '-best'); w.save = () => { store(set + '-best', w.BEST); return Object.keys(w.BEST).length; }; w.TR = '';
  w.go = (names, seeds = [13, 101], ms = 12000) => { w.TR = 'run'; const t = Date.now(); w.W.tries(names.map(n => w.RW[n]), seeds, ms, 6).then(o => { for (const x of o) if (!w.BEST[x.name] || x.v < w.BEST[x.name].v) w.BEST[x.name] = x; w.save(); w.TR = `${(Date.now() - t) / 1000 | 0}s\n` + w.W.report(names.map(n => w.BEST[n])); }).catch(e => { w.TR = 'ERR ' + e.stack; }); };
  w.show = (names, o = w.BEST, n = 8) => w.strips(names.map(k => o[k]), { n, across: n, w: 100, h: 100 });
  return 'ready ' + Object.keys(w.BEST).length;
}
