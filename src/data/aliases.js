// Other names for the same thing. GrappleMap uses one name for each technique, often a 10th Planet one; people
// search for the name their own gym uses. Tested against a position's or move's names, spelled out or not.
const ALSO = [
  [/broomstick/, 'mat return'], [/foot block knee pick/, 'knee tap'], [/ankle to ankle/, 'shin to shin guard'], [/double ankle pick/, 'double ankle sweep lumberjack'],
  [/honey hole/, 'saddle inside sankaku 411 cross ashi'], [/honey hole heel hook/, 'inside heel hook'], [/50\/50 heel hook/, 'inside heel hook'], [/^outside ashi/, 'outside ashi garami'], [/ashi/, 'ashi garami'],
  [/back ?step/, 'long step'], [/pendulum/, 'flower sweep'], [/calf crank/, 'calf slicer'], [/rear naked|\brnc\b/, 'rnc mata leao'], [/d'?arce/, 'brabo choke'], [/arm triangle/, 'kata gatame head and arm choke'],
  [/arm ?bar|spider ?web/, 'juji gatame'], [/(?<!arm |body )triangle/, 'sankaku'], [/omoplata/, 'sankaku garami'], [/kimura/, 'ude garami double wrist lock'], [/americana/, 'ude garami keylock paintbrush'], [/ezekiel/, 'sode guruma jime'],
  [/straight ankle lock/, 'achilles lock foot lock botinha'], [/knee ?slice|sliced knee/, 'knee cut knee slide knee through'], [/knee on belly/, 'knee ride knee on stomach'], [/double under pass/, 'stack pass'], [/bull ?fighter|toreando/, 'toreando torreando matador'],
  [/hip escape/, 'shrimp'], [/shrimp/, 'hip escape'], [/circle to back/, 'go behind'], [/inside trip/, 'ouchi gari'], [/osoto/, 'outside trip'], [/z[- ]guard/, 'knee shield 93 guard'], [/anaconda/, 'gator roll'], [/gator roll/, 'anaconda choke'],
  [/false reap/, 'falsereap k guard entry'], [/backside 50\/50/, 'backside fifty fifty reverse 50 50'], [/harai goshi/, 'sweeping hip throw'], [/tai otoshi/, 'body drop'], [/tomoe nage/, 'circle throw sacrifice throw'], [/sumi gaeshi/, 'corner reversal hook sacrifice throw'], [/uchi-?mata/, 'inner thigh throw'], [/fireman/, 'kata guruma'], [/bow and arrow/, 'yumi gatame'], [/baseball bat/, 'baseball choke'], [/paper cutter/, 'bread cutter choke'], [/loop choke/, 'lapel loop choke'],
  [/kiss of the dragon/, 'reverse de la riva spin back take inversion'], [/k-guard/, 'k guard'], [/^matrix/, 'matrix back take leg hook'], [/gift wrap/, 'arm wrap technical mount seated mount'], [/rolled onto side in mount/, 'technical mount seated mount'],
  [/scarf hold|kesa/, 'kesa gatame'], [/north[-\/ ]south/, 'north south kami shiho gatame'], [/single leg x|\bslx\b/, 'slx single leg x'], [/upa|bridge/, 'upa bridge'], [/collar[- ]tie/, 'clinch'], [/two-on-one|2-on-1/, 'russian tie'], [/technical stand/, 'get up'],
];
/** The other names that fit a text, as words to search in. */
export const also = text => { const t = text.toLowerCase(); return ALSO.filter(([re]) => re.test(t)).map(x => x[1]).join(' '); };
