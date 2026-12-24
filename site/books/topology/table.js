// Standard spaces against properties, each cell settled by hand. A property is a letter: capital in yes, missing from both strings means "never asked".
import { pick, shuffle, tidy } from './lib.js';

export const PROP = {
  H: ['Hausdorff', 'Hausdorff: different points have disjoint neighbourhoods.'], C: ['compact', 'Compact: every open cover has a finite subcover.'], Q: ['sequentially compact', 'Sequentially compact: every sequence has a convergent subsequence.'], K: ['countably compact', 'Countably compact: every countable open cover has a finite subcover.'], P: ['limit point compact', 'Limit point compact: every infinite subset has a limit point.'],
  L: ['locally compact', 'Locally compact: every point has a compact neighbourhood.'], N: ['connected', 'Connected: no separation into two non-empty open sets.'], W: ['path-connected', 'Path-connected: any two points are joined by a path.'], F: ['first countable', 'First countable: every point has a countable base of neighbourhoods.'], T: ['second countable', 'Second countable: there is a countable base.'],
  S: ['separable', 'Separable: there is a countable dense subset.'], D: ['Lindelöf', 'Lindelöf: every open cover has a countable subcover.'], R: ['regular', 'Regular: a point and a closed set without it have disjoint neighbourhoods.'], O: ['normal', 'Normal: disjoint closed sets have disjoint neighbourhoods.'], M: ['metrisable', 'Metrisable: some metric gives the topology.'], A: ['paracompact', 'Paracompact: every open cover has a locally finite open refinement.'],
};
/** name, yes, no, the reason in one line, and the chapter from which it may be used. */
export const SPACES = [
  ['$\\mathbb R$', 'HLNWFTSDROMA', 'CQKP', 'A metric space with the countable base of rational intervals. $1, 2, 3, \\dots$ has no limit point.', 2],
  ['$[0, 1]$', 'HCQKPLNWFTSDROMA', '', 'A compact interval has all of these properties.', 2],
  ['$\\mathbb Q$ as a subspace of $\\mathbb R$', 'HFTSDROMA', 'CQKPLNW', 'Countable and metric. Each irrational number is a hole at which it splits, and no neighbourhood is compact.', 2],
  ['$\\mathbb Z$, discrete', 'HLFTSDROMA', 'CQKPNW', 'Every point is open. The cover by single points has no finite subcover.', 2],
  ['$\\mathbb R$ with the discrete topology', 'HLFROMA', 'CQKPNWTSD', 'Every point is open, and there are uncountably many points.', 2],
  ['the half-open line $\\mathbb R_\\ell$', 'HFSDROA', 'CQKPLNWTM', 'The rationals are dense, but a base needs a set $[x, \\dots)$ for every $x$. It splits at every point.', 2],
  ['$\\mathbb R$ with the cofinite topology', 'CQKPLNWSDA', 'HFTROM', 'Every subset is compact, and any two non-empty open sets meet.', 2],
  ['$\\mathbb Z$ with the cofinite topology', 'CQKPLNFTSDA', 'HWROM', 'Compact with countably many open sets, but a path would cut $[0, 1]$ into countably many disjoint closed sets.', 2],
  ['$\\mathbb R$ with the cocountable topology', 'ND', 'HCQKPLWFTSROMA', 'Compact sets are finite, so paths are constant. Countable sets are closed, so none is dense.', 2],
  ['$[0, \\omega_1)$', 'HQKPLFRO', 'CTSDNWMA', 'A countable set of countable ordinals has a countable bound, so sequences stay in a compact piece. The sets $[0, \\alpha)$ have no countable subcover.', 2],
  ['$[0, \\omega_1]$', 'HCQKPLDROA', 'FTSNWM', 'Compact, but no sequence of smaller ordinals reaches $\\omega_1$.', 2],
  ['$\\{0\\} \\cup \\{\\frac1n : n \\ge 1\\}$ in $\\mathbb R$', 'HCQKPLFTSDROMA', 'NW', 'Closed and bounded in $\\mathbb R$, and in infinitely many pieces.', 2],
  ['the Cantor set', 'HCQKPLFTSDROMA', 'NW', 'Closed and bounded in $\\mathbb R$, and it contains no interval.', 2],
  ['$\\mathbb R$ with only $\\varnothing$ and $\\mathbb R$ open', 'CQKPLNWFTSDROA', 'HM', 'With so few open sets everything converges and no two points can be separated.', 2],
  ['the open interval $(0, 1)$', 'HLNWFTSDROMA', 'CQKP', 'Homeomorphic to $\\mathbb R$. $\\frac12, \\frac13, \\dots$ has no limit point in it.', 2],
  ['$\\{0, 1\\}^{[0, 1]}$', 'HCKPLSDROA', 'QFTMNW', 'Compact by Tychonoff. The binary digits give a sequence without a convergent subsequence.', 3],
  ['$[0, 1]^{[0, 1]}$', 'HCKPLSDROANW', 'QFTM', 'Compact by Tychonoff, and too large for countable neighbourhood bases.', 3],
  ['$\\mathbb R^{\\mathbb N}$, product topology', 'HNWFTSDROMA', 'CQKPL', 'A countable product of metric spaces. A neighbourhood contains whole lines, so none is compact.', 3],
  ['$\\mathbb R^{\\mathbb N}$, box topology', 'HR', 'CQKPLNWFTSM', 'Bounded sequences form an open and closed set. A diagonal argument defeats every countable neighbourhood base.', 3],
  ['the Sorgenfrey plane $\\mathbb R_\\ell^2$', 'HFSR', 'CQKPLNWTDOMA', 'The rational points are dense, but the line $x + y = 0$ is an uncountable closed discrete subset.', 3],
  ['$\\beta\\mathbb N$', 'HCKPLSDROA', 'QFTMNW', 'Compact, with $\\mathbb N$ dense in it. No sequence of distinct points converges.', 3],
  ['bounded real sequences with $\\sup|x_n - y_n|$', 'HNWFROMA', 'CQKPLTSD', 'The sequences of zeros and ones are uncountably many points at mutual distance 1.', 3],
  ['continuous functions on $[0, 1]$ with $\\sup|f - g|$', 'HNWFTSDROMA', 'CQKPL', 'Polynomials with rational coefficients are dense. Closed balls are not compact.', 3],
  ['the closed long ray', 'HQKPLNWFRO', 'CTSDMA', 'Uncountably many intervals $[0, 1)$ in a row, one for each countable ordinal. Every sequence stays below some point.', 3],
  ['$\\mathbb R$ with the sets $(a, b)$ and $(a, b) \\setminus \\{\\frac1n\\}$ as a base', 'HFTSDN', 'CQKPLWROMA', 'The set $\\{\\frac1n\\}$ is closed, and cannot be separated from 0.', 3],
];
/** Which of the drawn spaces have the first property (and not the second)? */
export const tableQ = (r, props, ch, n = 5) => {
  const a = pick(r, [...props]), b = pick(r, [...props]); if (a === b) return null; const know = SPACES.filter((s) => s[4] <= ch && [a, b].every((p) => (s[1] + s[2]).includes(p))), yes = (s) => s[1].includes(a) && s[2].includes(b), hit = know.filter(yes), miss = know.filter((s) => !yes(s)); if (!hit.length && r() < 0.95) return null;
  const k = Math.min(hit.length, 1 + Math.floor(r() * 3)), rows = shuffle(r, [...shuffle(r, hit).slice(0, k), ...shuffle(r, miss).slice(0, n - k)]); if (rows.length < n) return null; const A = PROP[a][0], B = PROP[b][0];
  return { kind: 'text', ask: `Which of these spaces are ${A} but not ${B}? Type the numbers in order, or the word none.`, show: { table: { head: ['', 'Space'], rows: rows.map((s, i) => [i + 1, s[0]]) } }, answer: rows.map((s, i) => (yes(s) ? i + 1 : '')).filter(Boolean).join(' ') || 'none', hint: 'like 1 3, or none', steps: [`${PROP[a][1]} ${PROP[b][1]}`, ...rows.map((s, i) => `${i + 1}: ${s[1].includes(a) ? '' : 'not '}${A}, ${s[1].includes(b) ? '' : 'not '}${B}. ${s[3]}`)].map(tidy).slice(0, 6) };
};
