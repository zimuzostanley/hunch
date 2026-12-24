import t01 from './t01.js'; import t02 from './t02.js'; import t03 from './t03.js'; import t04 from './t04.js';
import t05 from './t05.js'; import t06 from './t06.js'; import t07 from './t07.js'; import t08 from './t08.js';
import t09 from './t09.js'; import t10 from './t10.js'; import t11 from './t11.js'; import t12 from './t12.js';
import * as hard from './thard.js';
const all = Object.assign({}, t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12);
/** The hard levels of hard-a.js: skill, place among its levels, check. */
for (const [id, at, check] of [['slow-decay', 3, hard.secondTerm], ['signs-that-help', 3, hard.blockSigns], ['contraction-for-integrals', 1, hard.madeToMeasure], ['thin-and-fat-sets', 3, hard.exactlyThere], ['returns-and-dimension', 1, hard.thinSums], ['growth-from-inequalities', 2, hard.slopeInside], ['sums-in-disguise', 1, hard.scales], ['sums-in-disguise', 3, hard.fastWave], ['bernstein-polynomials', 3, hard.onlyOneOverN], ['sums-at-the-edge', 2, hard.wideGaps], ['cotangents-digits-and-rates', 1, hard.broughtBack]]) all[id] = [...all[id].slice(0, at), check, ...all[id].slice(at)];
export default all;
