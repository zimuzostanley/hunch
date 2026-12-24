// Pure mathematics, following "Proofs From the Ground Up". Every problem is generated.
// ./pure-maths/v1.js holds the first pass. The deeper pass is in ./pure-maths/a.js onwards: each file gives
// { chapter number: [skills] }, mostly proof work (proofs to order, flawed arguments, missing hypotheses,
// counterexamples, statements to judge), and ./pure-maths/lib.js holds what they share.
// A later file may give `replace: { skillId: rungs }` to put better rungs in an earlier skill, keeping its id. It may also
// give a function that gets (id => the rungs so far) and returns such an object.
import v1 from './pure-maths/v1.js';
import a from './pure-maths/a.js';
import extra from './pure-maths/extra.js';
import b from './pure-maths/b.js';
import c from './pure-maths/c.js';
import d from './pure-maths/d.js';
import e from './pure-maths/e.js';
import f from './pure-maths/f.js';
import g from './pure-maths/g.js';
import h from './pure-maths/h.js';
import i from './pure-maths/i.js';
import j from './pure-maths/j.js';
import k from './pure-maths/k.js';
import l from './pure-maths/l.js';
import m from './pure-maths/m.js';
import n from './pure-maths/n.js';
import o from './pure-maths/o.js';
import p from './pure-maths/p.js';
import q from './pure-maths/q.js';
import mix from './pure-maths/mix.js';

const PARTS = [a, extra, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q, mix];
/** The lesson that goes with each skill of the first pass. */
const FILM = { 'pattern-breaks': '1', invariants: '1.2', 'truth-sets': '2.1', 'solutions-in': '2.1', 'quantify-over-domains': '2.1', 'classify-expressions': '2', 'jobs-of-is': '2', 'bound-variables': '3.1', 'free-letters': '3.1', dependence: '4', 'scope-errors': '3', 'variable-roles': '4', 'relation-tables': '4', 'parameter-truth': '4', 'proof-skeletons': '4', negation: '5.1', refuting: '5.1', 'negate-definitions': '5.1', 'divides-edge-cases': '6', 'apply-a-definition': '6', 'certain-divisor': '6', 'check-divisibility-proofs': '6', 'definition-gates': '6', 'redundant-conditions': '6.1', 'four-forms': '7', 'necessary-sufficient': '7', 'check-if-then-proofs': '7', 'truth-of-implications': '7.2', 'nothing-to-check': '7.2', 'direction-errors': '7.1', 'prime-power-trap': '8', 'check-contradictions': '8', 'phantom-contradictions': '8.1', 'build-contradictions': '8.1', 'phantom-suppositions': '8', 'smallest-counterexample': '9', 'count-counterexamples': '9', 'test-objects': '9', 'standard-test-cases': '9', 'matrix-counterexamples': '9.1', 'name-the-result': '2.2', 'set-sizes': '10.1', 'element-or-subset': '10.1', 'count-the-sets': '10', 'build-an-inclusion': '11', 'compare-set-expressions': '11', 'chase-elements': '11', 'count-functions': '12', 'missing-values': '12.1', 'the-diagonal': '19.1', 'how-infinite': '19.1', 'check-countability': '19.1', 'find-delta': '20.1', 'debug-proofs': '25', 'truth-tables': '27', 'english-to-logic': '27.1', 'equivalent-formulas': '27', 'find-the-assignment': '27', 'metric-axioms': '29', 'which-axiom-fails': '29', 'build-proofs': '30', 'check-cases': '30', 'count-by-structure': '34', 'recursive-sets': '34', 'sup-and-inf': '35', 'infinite-unions': '35', 'check-analysis': '35', 'linear-congruences': '36', conjugation: '36.3', 'normal-or-not': '36.3', 'special-elements': '36', 'check-modular-algebra': '36', 'choose-the-opening': '40', 'final-examination': '40',
  'relation-properties': '15.4', 'order-or-not': '15.4', 'linear-extensions': '16.2', 'interior-closure': '22.4', 'real-line-sets': '22.4', 'open-closed-both-neither': '22.4', 'make-a-topology': '22.5', 'powers-in-an-ideal': '24.5', 'ideal-or-radical': '24.5', 'proofs-by-lemmas': '30.1', 'proofs-as-programs': '30.3', 'indicator-arithmetic': '31.2', 'cauchy-or-not': '35.2', 'small-steps-far-away': '35.2', 'compact-or-not': '37.2', 'prove-with-covers': '37.2', 'pull-the-cover-back': '37.2', 'is-it-a-tangent-vector': '38.3', 'gaps-about-manifolds': '38.4', 'prime-or-maximal': '39.2', 'gaps-in-the-dictionary': '39.2' };
/** Chapters whose one lesson, with the chapter's own number, goes with every skill that names no other. */
const ONE = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 28, 31, 32, 33, 37, 38, 39];
/** Chapters that the first pass folded into chapter 40. */
const NEW = { 26: 'A readiness plan', 41: 'Final examination' };

const chapters = v1.chapters.map((ch) => ({ ...ch, skills: [...ch.skills] })), better = {}, now = (id) => better[id] ?? chapters.flatMap((c) => c.skills).find((s) => s.id === id).rungs;
for (const part of PARTS) for (const [n, skills] of Object.entries(part)) {
  if (n === 'replace') { Object.assign(better, typeof skills === 'function' ? skills(now) : skills); continue; }
  let ch = chapters.find((x) => x.n === Number(n));
  if (!ch) { ch = { n: Number(n), title: NEW[n], skills: [] }; chapters.push(ch); }
  ch.skills.push(...skills);
}
for (const ch of chapters) ch.skills = ch.skills.map((k) => ({ ...k, ...(FILM[k.id] ?? k.lesson ?? (ONE.includes(ch.n) ? String(ch.n) : null) ? { lesson: FILM[k.id] ?? k.lesson ?? String(ch.n) } : {}), ...(better[k.id] ? { rungs: better[k.id] } : {}) }));
chapters.sort((x, y) => x.n - y.n);

export default { id: 'pure-maths', name: 'Pure mathematics', chapters };
