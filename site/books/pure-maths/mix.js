// Puts the proofs of s.js, t.js and u.js into the hard levels of the earlier skills, next to what those levels asked
// before. Nothing is taken out: each level keeps its old problems and gets the new ones on top.
import { crackAny, prove } from './lib.js';
import { B8, B10, B15, B16, B17, B19, H19, B20, H20, B21, B22, B23, B24 } from './s.js';
import { B25, B28, B30, S30, B32 } from './t.js';
import { B29, B31, B33, H33, B34, H34, B35, H35, B36, B37, H37, B38, B39, B40, B41 } from './u.js';
import { W19, W20, W33, W34, W37 } from './w.js';

const bank = (B, r) => (typeof B === 'function' ? B(r) : B);
/** Level i of a skill, where `share` of the problems now come from the new bank. */
const add = (rungs, i, B, share) => rungs.map((x, k) => (k === i ? [x[0], x[1], (r) => (r() < share ? crackAny(bank(B, r))(r) : x[2](r))] : x));
/** The same for a level about putting a hard proof in order: some of the new proofs come in order form, some with a gap. */
const addOrder = (rungs, i, B) => rungs.map((x, k) => (k === i ? [x[0], x[1], (r) => { const t = r(); return t < 0.3 ? x[2](r) : t < 0.7 ? prove(B)(r) : crackAny(B)(r); }] : x));
/** An order level and a gap level: the gap level, the harder one, also has the proofs of w.js. */
const both = (rungs, B, W) => add(addOrder(rungs, 0, B), rungs.length - 1, [...B, ...W], 0.75);
/** The same level with another rating. */
const rate = (rungs, i, rating) => rungs.map((x, k) => (k === i ? [rating, ...x.slice(1)] : x));

/** Every new bank with the skills that use it. The tests go through this list. */
export const BANKS = { B8, B10, B15, B16, B17, B19, H19, B20, H20, B21, B22, B23, B24, B25, B28, B29, B30, S30, B31, B32, B33, H33, B34, H34, B35, H35, B36, B37, H37, B38, B39, B40, B41, W19, W20, W33, W34, W37 };
export default {
  replace: (now) => ({
    'gaps-in-contradictions': add(now('gaps-in-contradictions'), 0, B8, 0.35),
    'self-membership': add(now('self-membership'), 1, B10, 0.6),
    'gaps-in-class-proofs': add(now('gaps-in-class-proofs'), 0, B15, 0.55),
    'gaps-in-order-proofs': add(now('gaps-in-order-proofs'), 0, B16, 0.55),
    'false-inductions': add(now('false-inductions'), 0, B17, 0.4),
    'gaps-about-infinite-sets': add(now('gaps-about-infinite-sets'), 0, B19, 0.15),
    'no-map-onto-the-subsets': both(now('no-map-onto-the-subsets'), H19, W19),
    'gaps-in-limit-laws': add(now('gaps-in-limit-laws'), 0, B20, 0.35),
    'a-limit-at-every-point': both(now('a-limit-at-every-point'), H20, W20),
    'gaps-in-group-proofs': add(now('gaps-in-group-proofs'), 0, B21, 0.5),
    'gaps-in-open-set-proofs': add(now('gaps-in-open-set-proofs'), 0, B22, 0.45),
    'gaps-on-curved-spaces': add(now('gaps-on-curved-spaces'), 0, B23, 0.5),
    'gaps-in-ideal-proofs': add(now('gaps-in-ideal-proofs'), 0, B24, 0.35),
    'debug-proofs': now('debug-proofs').toSpliced(1, 0, [1650, 130, (r) => crackAny(B25(r))(r)]),
    'check-quantifier-order': add(now('check-quantifier-order'), 1, B28, 0.6),
    'gaps-in-uniform-proofs': add(now('gaps-in-uniform-proofs'), 0, B28, 0.6),
    'gaps-in-definitions': rate(add(now('gaps-in-definitions'), 0, B29, 0.45), 0, 1700),
    'check-cases': add(now('check-cases'), 1, B30, 0.5),
    'letters-out-of-scope': [...now('letters-out-of-scope'), [1900, 150, (r) => crackAny(S30(r))(r)]],
    'gaps-in-set-laws': rate(add(now('gaps-in-set-laws'), 0, B31, 0.45), 0, 1700),
    'check-homomorphisms': add(now('check-homomorphisms'), 1, B32, 0.4),
    'gaps-about-maps': add(now('gaps-about-maps'), 0, B32, 0.6),
    'gaps-on-quotients': add(now('gaps-on-quotients'), 0, B33, 0.45),
    'a-map-on-the-classes': both(now('a-map-on-the-classes'), H33, W33),
    'gaps-in-building-proofs': add(now('gaps-in-building-proofs'), 0, B34, 0.33),
    'least-combination': both(now('least-combination'), H34, W34),
    'gaps-in-analysis': add(now('gaps-in-analysis'), 0, B35, 0.4),
    'small-steps-far-away': addOrder(now('small-steps-far-away'), 0, H35),
    'unlawful-steps': add(now('unlawful-steps'), 0, B36, 0.45),
    'gaps-with-covers': add(now('gaps-with-covers'), 0, B37, 0.25),
    'pull-the-cover-back': both(now('pull-the-cover-back'), H37, W37),
    'gaps-about-manifolds': add(now('gaps-about-manifolds'), 0, B38, 0.25),
    'gaps-in-the-dictionary': add(now('gaps-in-the-dictionary'), 0, B39, 0.45),
    'scratch-paper-traps': rate(add(now('scratch-paper-traps'), 0, B40, 0.5), 0, 1650),
    'four-checks': rate(add(now('four-checks'), 0, B41, 0.6), 0, 1600),
  }),
};
