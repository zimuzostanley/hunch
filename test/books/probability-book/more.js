// Checks for the second-pass skills, and replacements for first-pass checks that were weak.
import { seeded } from '../../../site/books/kit.js';
import { assert, numsIn, solve } from './tools.js';
import { closureCheck } from './t17.js';
import t19, { tailCheck } from './t19.js';
import t01 from './t01.js';
import t02 from './t02.js';
import t03, { bonferroni } from './t03.js';
import t04 from './t04.js';
import t05 from './t05.js';
import t06 from './t06.js';
import t07 from './t07.js';
import t08 from './t08.js';
import t09 from './t09.js';
import t10 from './t10.js';
import t11 from './t11.js';
import t12 from './t12.js';
import t13 from './t13.js';
import t14 from './t14.js';
import t15 from './t15.js';
import t16 from './t16.js';
import t17 from './t17.js';
import t18 from './t18.js';
import t20 from './t20.js';
import t21 from './t21.js';
import t22 from './t22.js';
import t23 from './t23.js';
import t24 from './t24.js';
import t25 from './t25.js';
import t26 from './t26.js';
import t27 from './t27.js';
import t28 from './t28.js';
import t29 from './t29.js';
import t30 from './t30.js';
import t31 from './t31.js';
import t32 from './t32.js';
import t33 from './t33.js';
import t34 from './t34.js';
import t35 from './t35.js';
import t36 from './t36.js';
import t37 from './t37.js';
import t38 from './t38.js';
import t39 from './t39.js';
import t40 from './t40.js';
import deepA from './deep-a.js';
import deepB from './deep-b.js';
import deepC from './deep-c.js';
import deepD from './deep-d.js';
export default { ...t01, ...t02, ...t03, ...t04, ...t05, ...t06, ...t07, ...t08, ...t09, ...t10, ...t11, ...t12, ...t13, ...t14, ...t15, ...t16, ...t17, ...t18, ...t19, ...t20, ...t21, ...t22, ...t23, ...t24, ...t25, ...t26, ...t27, ...t28, ...t29, ...t30, ...t31, ...t32, ...t33, ...t34, ...t35, ...t36, ...t37, ...t38, ...t39, ...t40, ...deepA, ...deepB, ...deepC, ...deepD };

export const fixes = {
  // closure[0]: the two laws are convolved, and exactly the option marked right must describe the result.
  closure: (old) => [closureCheck, old[1]],
  // tail-proof[0]: each line is tried on variables that have the stated mean and variance.
  'tail-proof': () => [tailCheck],
  // countable-additivity[0]: the two bounds are rebuilt by summing over events and over pairs one at a time, and the
  // sandwich itself is tried on random events in a small space, where the union can be measured directly.
  'countable-additivity': (old) => [
    (q) => { const [n, p, s] = numsIn(q.ask); let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { s1 += p; for (let j = i + 1; j < n; j++) s2 += s; } const r = seeded(n * 1000 + Math.round(p * 1e4)), [a, b, u] = bonferroni(r, Math.min(n, 7)); assert.ok(a - b <= u + 1e-12 && u <= a + 1e-12); return [s1 - s2, s1]; },
    old[1], old[2],
  ],
  // higher-moments[0]: weights on four fixed points are solved for so that they have the stated moments, and the third
  // central moment is then measured on those points.
  'higher-moments': (old) => [
    (q) => { const [a, , b, , c] = numsIn(q.ask), at = [-3, 0, 2, 5], w = solve([0, 1, 2, 3].map((k) => at.map((x) => x ** k)), [1, a, b, c]); return { v: at.reduce((s, x, i) => s + w[i] * (x - a) ** 3, 0), tol: 1e-6 }; },
    old[1],
  ],
};
