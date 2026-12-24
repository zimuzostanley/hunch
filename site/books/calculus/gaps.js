// The third pass: what an independent review found missing. Each g*.js covers one chapter, or a few, and exports
// { n: chapter, skills: [new skills], rungs: { 'skill-id': [more rungs] }, lessons: { 'skill-id': '4.3' } }, or a list of these.
// `fill` puts them into the chapters, and tells every order problem which other orders are right (needs.js), and names ideas as the book does (names.js). New rungs go in by rating, so no two rungs of a skill may share one.
import g02 from './g02.js'; import g04 from './g04.js'; import g08 from './g08.js'; import g09 from './g09.js'; import g10 from './g10.js'; import g16 from './g16.js'; import g20 from './g20.js'; import g25 from './g25.js'; import g28 from './g28.js'; import g29 from './g29.js'; import g30 from './g30.js'; import g32 from './g32.js'; import g35 from './g35.js'; import g41 from './g41.js';
import h01 from './h01.js'; import h06 from './h06.js'; import h11 from './h11.js'; import h18 from './h18.js'; import h24 from './h24.js'; import h27 from './h27.js'; import h35 from './h35.js';
import i26 from './i26.js'; import j08 from './j08.js'; import j15 from './j15.js'; import k01 from './k01.js';
import p from './p.js';
import needs, { withNeeds } from './needs.js'; import names, { withName } from './names.js'; import { tidy } from './tidy.js';

export default [g02, g04, g08, g09, g10, g16, g20, g25, g28, g29, g30, g32, g35, g41, h01, h06, h11, h18, h24, h27, h35, i26, j08, j15, k01, p].flat();

/** The lesson that teaches each older skill, where its chapter does not say so. */
const lessons = { 'trig-equations': '4.4', 'where-smooth': '10.2', 'rules-from-data': '11.2', 'power-forms': '18.2', 'newton-trouble': '19.2', 'moving-limits': '21.2', 'trig-integrals': '24.3', 'length-work': '26.3', 'lengths-and-chances': '26.4', 'design-a-rule': '27.2', 'phase-portraits': '39.4', 'closing-in': '41.3', 'archimedes-nesting': '41.2', 'sup-inf': '41.1',
  'average-to-instant': '10', 'rectangle-sums': '20', 'natural-domain': '2.3', transform: '2', 'undo-and-compose': '2.1', 'log-equations': '3.2', 'growth-time': '3.3', 'starting-slope': '3', 'inverse-trig': '4.2',
  'read-limits': '5', 'one-sided': '5', 'largest-delta': '6', 'epsilon-proofs': '6', 'zero-over-zero': '7', 'mend-breaks': '5', 'must-cross': '8', 'limits-at-infinity': '9', asymptotes: '9',
  'growth-race': '9.1', 'tangent-lines': '10', 'slopes-of-transcendentals': '12.1', 'log-differentiation': '12.2', 'implicit-slope': '13.1', 'related-rates': '13', 'tangent-estimates': '14', 'error-spread': '14', 'mvt-point': '15',
  'derivative-bounds': '15.1', 'slope-signs': '16', 'global-extremes': '16', inflections: '16', 'best-shape': '17', 'best-path': '17.1', 'lhopital-ratios': '18', 'newton-steps': '19', 'riemann-sums': '20',
  'integral-properties': '20.2', accumulation: '21', substitute: '22', symmetry: '22.1', parts: '23', reduction: '23.2', 'partial-fractions': '24', 'improper-values': '25', 'convergence-range': '25.1',
  'areas-volumes': '26', 'simpson-table': '27', 'strips-needed': '27', 'epsilon-n': '28.1', 'recursive-limits': '28', 'exact-sums': '29', 'series-coefficients': '30', 'taylor-error': '31.1', 'complex-radius': '31',
  partials: '32', 'path-limits': '32.1', directional: '33', 'chain-several': '33.1', 'classify-critical': '33.3', 'double-integrals': '34.1', 'big-theorems': '35', 'fit-solution': '36.3', 'slope-fields': '36',
  'law-from-words': '37', 'separable-linear': '37.1', 'rate-models': '37.2', 'separate-with-care': '36.2', characteristic: '38', forcing: '38.1', 'eigen-solutions': '39.1', 'algebra-tools': '40.1', induction: '40' };

export function fill(chapters, gaps) {
  for (const g of gaps) {
    const ch = chapters.find((c) => c.n === g.n), of = (id) => { const s = ch.skills.find((k) => k.id === id); if (!s) throw new Error(`no skill ${id} in chapter ${g.n}`); return s; };
    ch.skills.push(...(g.skills ?? []));
    for (const [id, more] of Object.entries(g.rungs ?? {})) { const s = of(id); s.rungs = [...s.rungs, ...more].sort((a, b) => a[0] - b[0]); if (new Set(s.rungs.map((x) => x[0])).size < s.rungs.length) throw new Error(`${id} has two rungs with one rating`); }
    for (const [id, lesson] of Object.entries(g.lessons ?? {})) of(id).lesson = lesson;
  }
  for (const s of chapters.flatMap((c) => c.skills)) {
    for (const k of [...Object.keys(needs[s.id] ?? {}), ...Object.keys(names[s.id] ?? {})]) if (!s.rungs.some(([rating]) => rating === Number(k))) throw new Error(`${s.id} has no rung ${k}`);
    s.lesson = lessons[s.id] ?? s.lesson; s.rungs = s.rungs.map(([rating, secs, make]) => [rating, secs, (r) => tidy(withName(names[s.id]?.[rating], withNeeds(needs[s.id]?.[rating], make(r))))]);
  }
}
