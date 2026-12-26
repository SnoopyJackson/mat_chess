// The same idea without the gi and in the gi: Learn topic -> gi positions.
export const TWINS = {
  closed: ['closed', 'overhook', 'crosschoke'], half: ['half', 'halfflat'], zguard: ['kneeshield', 'zlapel'], lockdown: ['lockdown'], kguard: ['kguard'], shinonshin: ['shins', 'situp'], rdlr: ['rdlr', 'squid'], deephalf: ['deephalf'], butterfly: ['butterfly'], dlr: ['dlr', 'dlrcollar', 'dlrlapel', 'worm'],
  xguard: ['xguard', 'slx'], open: ['collarsleeve', 'spider', 'lasso', 'shins'], legs: ['fifty'], kneeslice: ['kneecut'], overunder: ['overunder', 'doubleunder'], legdrag: ['legdrag'], xpass: ['toreando'],
  single: ['single'], throws: ['standing', 'standback'], armdrag: ['standback'], pull: ['standing', 'collarsleeve'], sweeps: ['ontop', 'spider', 'lasso'], side: ['side'], mount: ['mount', 'mountchoke'], kob: ['kob'], ns: ['northsouth'], back: ['back', 'bow'],
  turtle: ['turtle', 'clock'], armbar: ['armbar', 'topbar'], triangle: ['triangle'], kimura: ['kimura', 'kimuratop'], omoplata: ['omoplata'], guillotine: ['loop'], rnc: ['rnc', 'bow'], escside: ['side'], escmount: ['mount'], escback: ['back'], escturtle: ['turtle'],
  highguard: ['highguard'], octopus: ['octopus'], deepdlr: ['deepdlr'], williams: ['overhook'], overhead: ['collarsleeve', 'spider', 'butterfly', 'lasso', 'dlr'], tripod: ['collarsleeve', 'rdlr', 'dlr', 'spider'], halfsweeps: ['half', 'octopus', 'lockdown', 'kneeshield'], bigsweeps: ['triangle', 'kimura', 'omoplata'], standsweep: ['closed'],
  mermaid: ['closed'], shouldercrunch: ['butterfly'], floatpass: ['half', 'toreando'], babybolo: ['dlr'], kissdragon: ['rdlr'],
  crucifix: ['crucifix'], bodytriangle: ['bodytriangle'], ezekiel: ['ezekiel'], kneebar: ['kneebar', 'toehold'], darce: ['anaconda'], headquarters: ['kneecut'],
};
/** The topics that go with a gi position. Escapes and guard pulls start from it, but are not about it. */
export const topicsOf = key => Object.keys(TWINS).filter(id => TWINS[id].includes(key) && !/^(esc|pull|sweeps)/.test(id));
