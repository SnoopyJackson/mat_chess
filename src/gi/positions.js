// The gi positions: where each starts from (a GrappleMap pose), and what has to be true in it.
//   G = you, the guard player in the white gi.  T = your partner in the blue gi.
//   T's RIGHT side is opposite G's LEFT side, because they face each other.
// `sure` says where the grips come from: 3 = written teaching sources support them, 2 = sources show this
// version and others, 1 = sources are thin or disagree, 0 = general knowledge, no source looked up.
export const POSITIONS = {
  standing: {
    name: 'Standing: collar and sleeve', group: 'Standing', seed: 94, sure: 0,
    grips: ['G.R>T.lapelL', 'G.L>T.elbowR', 'T.R>G.lapelL', 'T.L>G.elbowR'],
    put: [], hold: 0.012,
  },
  closed: {
    name: 'Closed guard: cross collar and sleeve', group: 'Closed guard', seed: 265, sure: 2,
    grips: ['G.R>T.collarR', 'G.L>T.sleeveR', 'T.L>G.lapelR'],
    near: [['G.LAnkle', 'G.RAnkle', .13]],
  },
  crosschoke: {
    name: 'Cross collar choke', group: 'Closed guard', seed: 376, sure: 2, finish: 'G',
    grips: ['G.R>T.collarR', 'G.L>T.collarL'],
    near: [['G.LAnkle', 'G.RAnkle', .13], ['G.Head', 'T.Head', .3]],
  },
  collarsleeve: {
    name: 'Collar-sleeve guard', group: 'Open guard', seed: 185, sure: 2,
    grips: ['G.R>T.collarR', 'G.L>T.sleeveR'], feet: ['G.L>T.bicepsR', 'G.R>T.hipL'],
    apart: [['T.Core', 'G.Core', .9], ['G.LHip', 'G.LAnkle', .6], ['T.RShoulder', 'T.RWrist', .48]],
  },
  spider: {
    name: 'Spider guard: both feet on the biceps', group: 'Open guard', seed: 185, sure: 3,
    grips: ['G.L>T.sleeveR', 'G.R>T.sleeveL'], feet: ['G.L>T.bicepsR', 'G.R>T.bicepsL'],
    apart: [['G.LKnee', 'G.RKnee', .42], ['T.Core', 'G.Core', .98], ['G.LHip', 'G.LAnkle', .62], ['G.RHip', 'G.RAnkle', .62], ['T.RShoulder', 'T.RWrist', .5], ['T.LShoulder', 'T.LWrist', .5]],
  },
  spiderhip: {
    name: 'Spider guard: one foot on the hip', group: 'Open guard', seed: 185, sure: 0,
    grips: ['G.L>T.sleeveR', 'G.R>T.sleeveL'], feet: ['G.L>T.bicepsR', 'G.R>T.hipL'],
    apart: [['T.Core', 'G.Core', .98], ['G.LHip', 'G.LAnkle', .68], ['T.RShoulder', 'T.RWrist', .52]],
  },
  lasso: {
    name: 'Lasso guard', group: 'Open guard', seed: 185, sure: 2, loose: 0.55,
    grips: ['G.L>T.sleeveR', 'G.R>T.sleeveL'], feet: ['G.R>T.hipL'], lasso: true,
    apart: [['T.Core', 'G.Core', .85], ['T.RShoulder', 'T.RWrist', .46]],
  },
  dlr: {
    name: 'De La Riva: cuff and sleeve', group: 'De La Riva', seed: 21, sure: 3,
    grips: ['G.L>T.cuffR', 'G.R>T.sleeveL'], feet: ['G.R>T.hipL'],
  },
  dlrcollar: {
    name: 'De La Riva: cuff and collar', group: 'De La Riva', seed: 21, sure: 2,
    grips: ['G.L>T.cuffR', 'G.R>T.collarR'], feet: ['G.R>T.hipL'],
  },
  dlrlapel: {
    name: 'De La Riva with the lapel wrapped', group: 'Lapel guards', seed: 21, sure: 1,
    grips: ['G.L>T.cuffR', 'G.R>T.tailR'], feet: ['G.R>T.hipL'], wrap: 'leg', near: [['G.RHand', 'T.RKnee', .24]],
  },
  worm: {
    name: 'Worm guard', group: 'Lapel guards', seed: 21, sure: 1,
    grips: ['G.L>T.sleeveR', 'G.R>T.tailR'], feet: ['G.R>T.hipL'], wrap: 'worm', near: [['G.RHand', 'T.RKnee', .26]],
  },
  slx: {
    name: 'Single leg X with the sleeve', group: 'De La Riva', seed: 114, sure: 1,
    grips: ['G.R>T.sleeveL'], feet: ['G.L>T.hipR'],
  },
  triangle: {
    name: 'Triangle choke, holding the sleeve', group: 'Finishes', seed: 240, sure: 0, finish: 'G',
    grips: ['G.L>T.sleeveR', 'G.R>T.nape'],
  },
  back: {
    name: 'Back control: sliding collar choke', group: 'Finishes', seed: 276, swap: true, sure: 2, finish: 'G',
    grips: ['G.R>T.collarL', 'G.L>T.lapelR'],
    put: [['G.LAnkle', [.08, .18, -.45], .3], ['G.RAnkle', [.33, .25, -.45], .3], ['G.LToe', [-.04, .14, -.58], .15], ['G.RToe', [.45, .2, -.58], .15]], apart: [['G.LAnkle', 'G.RAnkle', .22], ['G.LToe', 'G.RToe', .34]],
  },
  ontop: {
    name: 'You swept: on top with cuff and sleeve', group: 'On top', seed: 185, swap: true, sure: 0,
    grips: ['G.L>T.cuffR', 'G.R>T.sleeveL'],
  },
  toreando: {
    name: 'Toreando: both trouser knees', group: 'Passing', seed: 440, sure: 3,
    grips: ['T.L>G.kneeR', 'T.R>G.kneeL'],
  },
  kneecut: {
    name: 'Knee cut: collar and trouser knee', group: 'Passing', seed: 48, sure: 2,
    grips: ['T.R>G.collarL', 'T.L>G.kneeR'],
  },
  side: {
    name: 'Side control: collar and belt', group: 'Pins', seed: 259, sure: 2,
    grips: ['T.L>G.nape', 'T.R>G.beltL'],
  },
  kob: {
    name: 'Knee on belly: collar and belt', group: 'Pins', seed: 192, sure: 3,
    grips: ['T.L>G.nape', 'T.R>G.beltL'],
  },
  mount: {
    name: 'Mount: first cross collar grip', group: 'Pins', seed: 150, sure: 0,
    grips: ['T.R>G.collarR'],
  },
  mountchoke: {
    name: 'Cross collar choke from mount', group: 'Finishes', seed: 150, sure: 0, finish: 'T',
    grips: ['T.R>G.collarR', 'T.L>G.collarL'], near: [['T.Head', 'G.Head', .42]],
  },
  armbar: {
    name: 'Armbar from the guard', group: 'Finishes', seed: 98, sure: 0, finish: 'G',
    grips: ['G.L>T.sleeveR', 'G.R>T.elbowR'], apart: [['T.RShoulder', 'T.RWrist', .5]],
  },
  single: {
    name: 'Single leg: knee and cuff', group: 'Standing', seed: 452, sure: 0,
    grips: ['T.L>G.kneeR', 'T.R>G.cuffR', 'G.L>T.nape'], put: [['G.RAnkle', [.07, .4, .3], .3], ['G.RKnee', [.14, .68, .25], .1]],
  },
  half: {
    name: 'Half guard: collar and sleeve', group: 'Half guard', seed: 155, sure: 0,
    grips: ['G.R>T.collarR', 'G.L>T.sleeveR', 'T.L>G.kneeR'],
  },
  halfflat: {
    name: 'Half guard: crossface against the belt', group: 'Half guard', seed: 460, sure: 0,
    grips: ['T.L>G.nape', 'G.R>T.beltL'],
  },
  butterfly: {
    name: 'Butterfly guard: collar and sleeve', group: 'Open guard', seed: 310, sure: 0,
    grips: ['G.R>T.collarR', 'G.L>T.sleeveR', 'T.L>G.kneeR'],
  },
  xguard: {
    name: 'X-guard: knee and cuff', group: 'De La Riva', seed: 299, sure: 2,
    grips: ['G.L>T.kneeR', 'G.R>T.cuffR'],
  },
  rdlr: {
    name: 'Reverse De La Riva: cuff and sleeve', group: 'De La Riva', seed: 46, sure: 2,
    grips: ['G.R>T.cuffR', 'G.L>T.sleeveR'],
  },
  omoplata: {
    name: 'Omoplata: holding the belt', group: 'Finishes', seed: 282, sure: 2, finish: 'G',
    grips: ['G.R>T.beltback', 'G.L>T.sleeveL'],
  },
  turtle: {
    name: 'Turtle: lapel and belt', group: 'Back and turtle', seed: 237, sure: 1,
    grips: ['T.L>G.lapelL', 'T.R>G.beltR'],
  },
  northsouth: {
    name: 'North-south: both sides of the belt', group: 'Pins', seed: 2, sure: 0,
    grips: ['T.L>G.beltL', 'T.R>G.beltR', 'G.L>T.beltL', 'G.R>T.beltR'],
  },
  legdrag: {
    name: 'Leg drag: collar and trouser knee', group: 'Passing', seed: 40, sure: 0,
    grips: ['T.L>G.collarR', 'T.R>G.kneeR'],
  },
  topbar: {
    name: 'Armbar from the top', group: 'Finishes', seed: 364, sure: 0, finish: 'T',
    grips: ['T.L>G.sleeveR', 'T.R>G.elbowR'], apart: [['G.RShoulder', 'G.RWrist', .5]],
  },
  bow: {
    name: 'Bow and arrow choke', group: 'Finishes', seed: 'bow', sure: 2, finish: 'G',
    grips: ['G.R>T.collarL', 'G.L>T.kneeL'],
  },
  rnc: {
    name: 'Rear naked choke in the gi', group: 'Finishes', seed: 5, swap: true, sure: 0, finish: 'G',
    grips: [],
  },
  clock: {
    name: 'Clock choke', group: 'Finishes', seed: 'clock', sure: 3, finish: 'T',
    grips: ['T.L>G.collarR', 'T.R>G.sleeveR'],
  },
  loop: {
    name: 'Loop choke', group: 'Finishes', seed: 'loop', sure: 2, finish: 'G',
    grips: ['G.R>T.collarR'], near: [['G.LHand', 'G.RWrist', .09]],
  },
  baseball: {
    name: 'Baseball bat choke', group: 'Finishes', seed: 'baseball', sure: 1, finish: 'T',
    grips: ['T.L>G.collarR', 'T.R>G.collarL'],
  },
  papercutter: {
    name: 'Paper cutter choke', group: 'Finishes', seed: 'papercutter', sure: 2, finish: 'T',
    grips: ['T.R>G.nape', 'T.L>G.collarL'],
  },
  kimura: {
    name: 'Kimura from the guard', group: 'Finishes', seed: 4, sure: 0, finish: 'G',
    grips: ['G.L>T.sleeveR'], near: [['G.RHand', 'G.LWrist', .075]],
  },
  kimuratop: {
    name: 'Kimura from side control', group: 'Finishes', seed: 256, sure: 0, finish: 'T',
    grips: ['T.R>G.sleeveL'], near: [['T.LHand', 'T.RWrist', .1]],
  },
  kneeshield: {
    name: 'Knee shield: collar and sleeve', group: 'Half guard', seed: 195, sure: 0,
    grips: ['G.R>T.collarR', 'G.L>T.sleeveR'],
  },
  deephalf: {
    name: 'Deep half guard: trousers and belt', group: 'Half guard', seed: 177, sure: 0,
    grips: ['G.L>T.kneeR', 'G.R>T.beltR'],
  },
  shins: {
    name: 'Shin on shin: trousers and sleeve', group: 'Open guard', seed: 435, sure: 0,
    grips: ['G.R>T.kneeL', 'G.L>T.sleeveR'],
  },
  fifty: {
    name: '50/50 guard in the gi', group: 'Open guard', seed: 598, swap: true, sure: 0,
    grips: ['G.R>T.sleeveL', 'T.R>G.lapelL'],
  },
  overunder: {
    name: 'Over-under pass: belt and trouser knee', group: 'Passing', seed: 187, sure: 0,
    grips: ['T.R>G.beltL', 'T.L>G.kneeR'],
  },
  doubleunder: {
    name: 'Double under pass: both sides of the belt', group: 'Passing', seed: 576, sure: 0,
    grips: ['T.L>G.beltR', 'T.R>G.beltL'],
  },
  standback: {
    name: 'Standing back control: lapel and belt', group: 'Standing', seed: 64, sure: 0,
    grips: ['T.L>G.lapelL', 'T.R>G.beltR'],
  },
  anaconda: {
    name: 'Anaconda choke', group: 'Finishes', seed: 84, sure: 0, finish: 'T',
    grips: ['T.L>T.bicepsR'],
  },
  crucifix: {
    name: 'Crucifix: sliding collar choke', group: 'Finishes', seed: 363, sure: 0, finish: 'T',
    grips: ['T.L>G.collarR', 'T.R>G.sleeveR'],
  },
  bodytriangle: {
    name: 'Back control with a body triangle', group: 'Finishes', seed: 'bodytriangle', sure: 0, finish: 'G',
    grips: ['G.R>T.collarL', 'G.L>T.lapelR'],
  },
  ezekiel: {
    name: 'Ezekiel choke with the sleeve', group: 'Finishes', seed: 727, sure: 0, finish: 'T',
    grips: ['T.L>T.sleeveR'],
  },
  kneebar: {
    name: 'Kneebar: holding the trouser cuff', group: 'Finishes', seed: 132, sure: 0, finish: 'T',
    grips: ['T.R>G.cuffL'], near: [['T.LHand', 'T.RWrist', .1]],
  },
  toehold: {
    name: 'Toe hold in the gi', group: 'Finishes', seed: 74, sure: 0, finish: 'T',
    grips: [], near: [['T.RHand', 'G.LToe', .08], ['T.LHand', 'T.RWrist', .08]],
  },
  overhook: {
    name: 'Closed guard: overhook and collar', group: 'Closed guard', seed: 476, sure: 1,
    grips: ['G.L>T.lapelL', 'G.R>T.collarR'], near: [['G.LAnkle', 'G.RAnkle', .13]],
  },
  lockdown: {
    name: 'Lockdown: both hands on the belt', group: 'Half guard', seed: 260, sure: 0,
    grips: ['G.L>T.beltback', 'G.R>T.beltL'],
  },
  zlapel: {
    name: 'Knee shield with the lapel wrapped', group: 'Lapel guards', seed: 195, sure: 0,
    grips: ['G.L>T.collarR', 'G.R>T.tailR'], wrap: 'leg', near: [['G.RHand', 'T.RKnee', .24]],
  },
  squid: {
    name: 'Squid guard', group: 'Lapel guards', seed: 46, sure: 1,
    grips: ['G.L>T.sleeveR', 'G.R>T.tailR'], feet: ['G.R>T.hipR'], wrap: 'squid', near: [['G.RHand', 'T.RKnee', .24]], apart: [['T.Core', 'G.Core', .8], ['G.RHip', 'G.RAnkle', .5], ['G.RAnkle', 'T.RHip', .2]],
  },
  situp: {
    name: 'Sit-up guard: collar and leg', group: 'Open guard', seed: 754, sure: 1,
    grips: ['G.R>T.collarR', 'G.L>T.kneeR'],
  },
  kguard: {
    name: 'K-guard in the gi: cuff and sleeve', group: 'Open guard', seed: 733, sure: 0,
    grips: ['G.L>T.cuffR', 'G.R>T.sleeveR'],
  },
  highguard: {
    name: 'High guard: collar and sleeve', group: 'Closed guard', seed: 756, sure: 2,
    grips: ['G.R>T.collarR', 'G.L>T.sleeveR'], near: [['G.LAnkle', 'G.RAnkle', .12]],
  },
  octopus: {
    name: 'Octopus half guard: arm round the back, on the belt', group: 'Half guard', seed: 19, sure: 1,
    grips: ['G.R>T.beltback'],
  },
  deepdlr: {
    name: 'Deep De La Riva: cuff and sleeve', group: 'De La Riva', seed: 758, sure: 2,
    grips: ['G.L>T.cuffR', 'G.R>T.sleeveR'],
  },
};
