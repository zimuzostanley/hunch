// Skills that fill gaps in chapters 2, 7 and 8: what a result is called, choosing a way in, and contradictions that do no work.
import { cap, int, mc, nonzero, pick, plus, sample, shuffle, sort, times, uniq } from './lib.js';

// ---------- 2. Labels for results, and objects of the wrong kind
const FACT = (r) => { const a = int(r, 3, 19), m = int(r, 2, 9); return pick(r, [`every group of order $${a * a}$ is commutative`, `$${m}$ divides $n^{${m}} - n$ for many $n$`, `the sequence $\\frac{${a}}{n}$ tends to $0$`, `every graph with $${a}$ corners and $${a}$ edges has a loop`, `$x^{${2 * m}} + ${a}$ has no real root`, `the map $x \\mapsto ${m}x + ${a}$ is reversible`]); };
const LABEL = {
  T: (r) => [`${cap(FACT(r))}: proved, and the main result of the paper`, `Proved after ${int(r, 5, 60)} pages, this is what the whole chapter was written for: ${FACT(r)}`],
  L: (r) => [`${cap(FACT(r))}: proved on page ${int(r, 2, 40)} only because the main proof needs it`, `A technical step, proved separately and used once later: ${FACT(r)}`],
  C: (r) => [`${cap(FACT(r))}: this follows in one line from the result just proved`, `Put $n = ${int(r, 2, 40)}$ in the main result, and at once ${FACT(r)}`],
  J: (r) => [`${cap(FACT(r))}: checked for $${int(r, 2, 99)}$ million cases, no proof known`, `Everyone expects that ${FACT(r)}, but nobody can prove it`],
};
const labels = [[1200, 50, (r) => {
  const ks = r() < 0.5 ? shuffle(r, ['T', 'L', 'C', 'J']) : shuffle(r, ['J', pick(r, ['T', 'L', 'C']), pick(r, ['T', 'L', 'C'])]), its = ks.map((k) => [pick(r, LABEL[k](r)), k]); if (uniq(its.map((x) => x[0])).length < its.length) return null;
  return sort(r, 'What is each result normally called?', 'T theorem, L lemma, C corollary, J conjecture', its, ['A theorem is a main result. A lemma is a stepping stone towards one. A corollary drops out of one with almost no work.', 'Those three words tell the reader what a result is for. Logically they are the same: a proved statement.', 'A conjecture is different in kind. It has evidence but no proof, however many cases have been checked.']);
}]];
/** Sentences from proofs, sound or with an object of the wrong kind: [sentence, letter, reason]. */
const TYPES = (r) => { const [A, B] = pick(r, [['A', 'B'], ['S', 'T'], ['X', 'Y'], ['P', 'Q']]), [x, y] = pick(r, [['x', 'y'], ['a', 'b'], ['u', 'v'], ['s', 't']]), n = int(r, 2, 40), m = int(r, 2, 40), f = pick(r, ['f', 'g', 'h']); return [
  [`$${x} \\in ${A} \\cap ${B}$, so $${x} \\in ${A}$`, 'F', 'an element, then a statement about it'], [`$${x} \\in ${A} \\cap ${B}$, so $${x} \\cap ${A}$`, 'E', `$${x} \\cap ${A}$ is not even a statement`],
  [`$${f}(${x}) \\subseteq \\mathbb{R}$, so $${f}$ takes real values`, 'E', `$${f}(${x})$ is one number, so it needs $\\in$`], [`$${f}(${x}) \\in \\mathbb{R}$ for every $${x}$`, 'F', 'a number is a member of the set of numbers'],
  [`Let $${A} = \\{${x} \\in \\mathbb{R} : ${x} > ${n}\\}$. Then $${A}$ is true`, 'E', 'a set is a thing, and things are not true or false'], [`Let $${A} = \\{${x} \\in \\mathbb{R} : ${x} > ${n}\\}$. Then $${A}$ is not empty`, 'F', 'a property of a set'],
  [`If $${n} \\mid ${x}$, then $${n} \\mid ${times(m, x)}$`, 'F', 'the bar makes a statement, and "if" needs one'], [`If $${n} / ${x}$, then $${x} > 0$`, 'E', `$${n} / ${x}$ is a number, and "if" needs a statement`],
  [`$\\{${n}\\} \\subseteq \\{${n}, ${n + m}\\}$`, 'F', 'one set inside another'], [`$${n} \\subseteq \\{${n}, ${n + m}\\}$`, 'E', `$${n}$ is not a set of numbers`], [`$${x} + ${n} \\Rightarrow ${x} > ${m}$`, 'E', 'the arrow joins statements, and the left side is a number'], [`$${x} + ${n} = ${m} \\Rightarrow ${x} = ${m - n}$`, 'F', 'the arrow joins two equations'],
  [`Since $${A} \\subseteq ${B}$ and $${x} \\in ${A}$, $${x} \\in ${B}$`, 'F', 'all the kinds match'], [`Since $${A} \\subseteq ${B}$ and $${x} \\in ${A}$, $${x} \\subseteq ${B}$`, 'E', `$${x}$ is an element, not a set of elements`], [`$${A} \\cup ${B} = ${x} \\lor ${y}$`, 'E', 'the symbol $\\lor$ joins statements, and $\\cup$ joins sets'], [`$${x} \\in ${A} \\cup ${B}$ means $${x} \\in ${A} \\lor ${x} \\in ${B}$`, 'F', '$\\cup$ between sets, $\\lor$ between statements'],
]; };
const types = [[1300, 60, (r) => { const its = sample(r, TYPES(r), 4); if (uniq(its.map((x) => x[1])).length < 2) return null; return sort(r, 'Which lines are properly formed, and which put an object of the wrong kind somewhere? Do not judge whether they are true.', 'F formed properly, E type error', its, ['Ask of each symbol what it joins. $\\in$: an object and a set. $\\subseteq$, $\\cap$, $\\cup$: two sets. $\\Rightarrow$, $\\land$, $\\lor$: two statements.', ...its.map(([, k, why], i) => `(${i + 1}) ${k}: ${why}.`)]); }]];

// ---------- 7. Which way in?
const STRAT = (r) => {
  const n = pick(r, ['n', 'm', 'k']), x = pick(r, ['x', 'y', 't']), a = 2 * int(r, 1, 7) + 1, b = 2 * int(r, 0, 9) + 1, c = int(r, 4, 30), s = 2 * int(r, 3, 30), d = int(r, 3, 40), p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]);
  return pick(r, [
    { claim: `if $${n}$ is odd, then $${a}${n} + ${b}$ is even`, k: 'D', open: `Let $${n} = 2j + 1$ for an integer $j$.`, why: `The hypothesis unpacks at once into a formula for $${n}$, and the conclusion is about a formula in $${n}$.` },
    { claim: `if $${d} \\mid ${n}$, then $${d} \\mid ${plus([`${n}^2`, times(c, n)])}$`, k: 'D', open: `Let $${n} = ${d}j$ for an integer $j$.`, why: 'The hypothesis gives an equation to substitute, so go forwards.' },
    { claim: `if $${n}^2 + ${2 * c}$ is even, then $${n}$ is even`, k: 'C', open: `Let $${n} = 2j + 1$ for an integer $j$.`, why: `Going forwards means taking a square root of $2j - ${2 * c}$, which hides what matters. Starting from "$${n}$ is odd" gives plain algebra.` },
    { claim: `if $x + y > ${s}$, then $x > ${s / 2}$ or $y > ${s / 2}$`, k: 'C', open: `Suppose $x \\le ${s / 2}$ and $y \\le ${s / 2}$.`, why: 'The conclusion is an "or", which is awkward to reach. Its denial gives two facts at once, and they add up.' },
    { claim: `if $${x}$ is irrational, then $\\frac{${x}}{${d}}$ is irrational`, k: 'C', open: `Suppose $\\frac{${x}}{${d}} = \\frac{p}{q}$ with integers $p$, $q$ and $q \\ne 0$.`, why: '"Irrational" only says what a number is not. Denying the conclusion turns it into a fraction you can work with.' },
    { claim: `$\\sqrt{${p}}$ is irrational`, k: 'X', open: `Suppose $\\sqrt{${p}} = \\frac{a}{b}$ in lowest terms.`, why: 'There is no hypothesis to start from, and the claim says that something does not exist. So suppose it does.' },
    { claim: `there is no largest multiple of $${d}$`, k: 'X', open: `Suppose $M$ is the largest multiple of $${d}$.`, why: 'The claim says that something does not exist. Suppose it does, and use it to build something impossible: here, $M + ' + d + '$.' },
    { claim: `there are no integers $a$, $b$ with $${2 * d}a + ${2 * c}b = ${2 * int(r, 1, 20) + 1}$`, k: 'X', open: 'Suppose integers $a$ and $b$ satisfy the equation.', why: 'Only a denial of existence is on offer. Suppose a solution exists and look at parity.' },
  ]);
};
const NAME = { D: 'Directly', C: 'By the contrapositive', X: 'By contradiction' };
const strategy = [
  [1350, 60, (r) => { const S = STRAT(r), o = STRAT(r), W = [`Suppose the claim is true.`, `Test the first few cases and look for a pattern.`, S.k === 'D' ? 'Suppose the conclusion holds, and work back to the hypothesis.' : 'Suppose the conclusion holds.', ...(o.claim !== S.claim && o.open !== S.open ? [] : [])];
    return mc(r, `You want to prove: ${S.claim}. ${pick(r, ['Which first line gives you the most to work with?', 'Which first line opens a proof that can be finished?', 'How should the proof begin?', 'What do you write first?', 'Which opening leads somewhere?'])}`, S.open, [[W[0], 'That assumes what is to be proved.'], [W[1], 'Cases suggest a claim. They never prove one about infinitely many objects.'], [W[2], 'That starts from the wrong end: it can at best show the converse.']], [S.why, `This is a proof ${{ D: 'directly from the hypothesis', C: 'of the contrapositive', X: 'by contradiction' }[S.k]}.`, 'Choose the end that unpacks into something you can calculate with.']); }],
  [1500, 80, (r) => { const seen = [], ks = []; for (let i = 0; i < 40 && seen.length < 3; i++) { const S = STRAT(r); if (!ks.includes(S.k) || (seen.length === 2 && !seen.some((z) => z.claim.replace(/\d/g, '') === S.claim.replace(/\d/g, '')))) { seen.push(S); ks.push(S.k); } } if (seen.length < 3) return null; const its = shuffle(r, seen);
    return sort(r, 'What is the natural way to prove each claim?', 'D direct, C contrapositive, X contradiction with no hypothesis to use', its.map((S) => [S.claim, S.k]), its.map((S, i) => `(${i + 1}) ${NAME[S.k]}. ${S.why}`)); }],
];

// ---------- 8. Does the contradiction do any work?
const PHANTOM = (r) => {
  const a = int(r, 2, 9), b = nonzero(r, -9, 12), c = int(r, 1, 9), d = int(r, 2, 9), n = pick(r, ['n', 'm', 'k']), x = pick(r, ['x', 'y', 't']), v = a * c + b, E = plus([times(a, x), `${b}`]);
  return pick(r, [
    [`"If $${x} > ${c}$, then $${E} > ${v}$. Suppose not, so $${E} \\le ${v}$. As $${x} > ${c}$, multiplying and adding gives $${E} > ${v}$, a contradiction."`, 'P', `the lines after "suppose not" prove $${E} > ${v}$ outright, without using the supposition`],
    [`"If $${n}$ is even, so is $${d}${n}$. Suppose $${d}${n}$ is odd. As $${n} = 2j$, $${d}${n} = 2(${d}j)$ is even, a contradiction."`, 'P', `$${d}${n} = 2(${d}j)$ is already a direct proof`],
    [`"There is no smallest positive number. Suppose $${x}$ is the smallest. Then $\\frac{${x}}{${d}}$ is positive and smaller, a contradiction."`, 'U', `the supposed number $${x}$ is what the proof builds on`],
    [`"No integer $${n}$ has $${2 * a}${n} = ${2 * c + 1}$. Suppose one does. Then $${2 * c + 1} = 2(${a}${n})$ would be even, a contradiction."`, 'U', 'without the supposed integer there is nothing to calculate with'],
    [`"If $${x}$ is irrational, so is $${x} + ${d}$. Suppose $${x} + ${d} = \\frac{p}{q}$. Then $${x} = \\frac{p - ${d}q}{q}$ is rational, a contradiction."`, 'U', 'the supposed fraction is used to find the other one'],
    [`"If $${a} \\mid ${n}$, then $${a} \\mid ${times(d, n)}$. Suppose not. But $${n} = ${a}j$ gives $${times(d, n)} = ${a}(${d}j)$, so it does, a contradiction."`, 'P', 'the calculation starts from the hypothesis and never touches the supposition'],
  ]);
};
const phantoms = [[1450, 80, (r) => { const p = PHANTOM(r), q = PHANTOM(r); if (p[0].slice(0, 14) === q[0].slice(0, 14)) return null; return sort(r, 'In which proofs is the supposition used, and in which is it a phantom, with a direct proof hiding inside?', 'U used, P phantom', [p, q], ['The test: cover up the line that begins "suppose". If the rest still proves the claim, the contradiction does no work.', `(1) ${cap(p[2])}.`, `(2) ${cap(q[2])}.`, 'A phantom proof is valid but longer than it need be. Delete the first and last lines and a direct proof is left.']); }]];

export default {
  2: [{ id: 'name-the-result', name: 'Theorem, lemma, corollary, conjecture', rungs: labels }, { id: 'type-errors', name: 'Objects of the wrong kind', lesson: '2', rungs: types }],
  7: [{ id: 'choose-a-strategy', name: 'Choose the way in', lesson: '7.1', rungs: strategy }],
  8: [{ id: 'phantom-suppositions', name: 'Does the contradiction do any work?', rungs: phantoms }],
};
